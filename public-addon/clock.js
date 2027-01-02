/* Satranç — Chess.com Tarzı Yeni Oyun & Tahta Yanı Oyun Saati */
(function () {
  if (window.__satrancClockLoaded) return;
  window.__satrancClockLoaded = true;

  var KEY = 'satranc-clock-preset';
  var PRESETS = [
    { id: '1+0', label: '1 dk', base: 60, inc: 0 },
    { id: '3+2', label: '3+2', base: 180, inc: 2 },
    { id: '5+0', label: '5 dk', base: 300, inc: 0 },
    { id: '10+0', label: '10 dk', base: 600, inc: 0 },
    { id: '15+10', label: '15+10', base: 900, inc: 10 },
    { id: 'off', label: '∞ Süresiz', base: 0, inc: 0 }
  ];

  var presetId = '10+0';
  try {
    var saved = localStorage.getItem(KEY);
    if (saved && PRESETS.some(function (p) { return p.id === saved; })) presetId = saved;
  } catch (e) {}

  function getPreset() {
    for (var i = 0; i < PRESETS.length; i++) if (PRESETS[i].id === presetId) return PRESETS[i];
    return PRESETS[3];
  }

  var state = {
    w: getPreset().base,
    b: getPreset().base,
    turn: 'w',
    running: false,
    visible: false,
    flagged: null
  };
  var timer = null;
  var ac = null;
  var bypassStart = false;
  var pendingStartBtn = null;
  var panel = null, dock = null, bBadge = null, wBadge = null, flagBanner = null;

  function beep(low) {
    try {
      if (window.__audio && window.__audio.state && window.__audio.state.sfx === false) return;
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!ac) ac = new AC();
      if (ac.state === 'suspended') ac.resume().catch(function () {});
      var o = ac.createOscillator(), g = ac.createGain();
      o.type = 'sine';
      o.frequency.value = low ? 440 : 880;
      g.gain.setValueAtTime(0.08, ac.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ac.currentTime + 0.09);
      o.connect(g); g.connect(ac.destination);
      o.start(); o.stop(ac.currentTime + 0.1);
    } catch (e) {}
  }

  function fmt(sec) {
    var p = getPreset();
    if (p.id === 'off') return '∞';
    sec = Math.max(0, Math.floor(sec));
    var m = Math.floor(sec / 60), s = sec % 60;
    return m + ':' + (s < 10 ? '0' : '') + s;
  }

  function stopLoop() {
    if (timer) { clearInterval(timer); timer = null; }
    state.running = false;
  }

  function resetClock() {
    stopLoop();
    var p = getPreset();
    state.w = p.base;
    state.b = p.base;
    state.turn = 'w';
    state.flagged = null;
    updateUI();
  }

  function switchTurn() {
    var p = getPreset();
    if (p.id === 'off' || state.flagged) return;
    if (state.running) state[state.turn] += p.inc;
    state.turn = state.turn === 'w' ? 'b' : 'w';
    if (!state.running) startClock();
    beep(true);
    updateUI();
  }

  function startClock() {
    var p = getPreset();
    if (p.id === 'off' || state.flagged) return;
    state.visible = true;
    if (state.running) return;
    state.running = true;
    timer = setInterval(function () {
      if (!state.running || state.flagged) return;
      state[state.turn] -= 1;
      if (state[state.turn] <= 0) {
        state[state.turn] = 0;
        state.flagged = state.turn;
        stopLoop();
        beep(false);
      } else if (state[state.turn] <= 10) {
        beep(false);
      }
      updateUI();
    }, 1000);
    updateUI();
  }

  /* "Sıra: Beyaz" / "Sıra: Siyah" satırını bulup saatleri hemen sağına yerleştir */
  function attachDock() {
    if (!dock) return false;
    var els = document.querySelectorAll('div, p, span, h2, h3');
    var target = null;
    for (var i = 0; i < els.length; i++) {
      var el = els[i];
      if (panel && panel.contains(el)) continue;
      if (dock.contains(el)) continue;
      var txt = (el.textContent || '').trim();
      if (/^(Sıra:|Turn:)\s*(Beyaz|Siyah|White|Black)/i.test(txt) && el.children.length <= 3) {
        target = el;
        break;
      }
    }
    if (!target) {
      if (dock.parentNode) dock.parentNode.removeChild(dock);
      return false;
    }
    target.style.display = 'flex';
    target.style.alignItems = 'center';
    target.style.justifyContent = 'space-between';
    target.style.gap = '8px';
    target.style.width = '100%';
    if (dock.parentNode !== target) target.appendChild(dock);
    return true;
  }

  function updateUI() {
    var p = getPreset();
    var timed = p.id !== 'off';
    var inGame = attachDock();

    if (dock && bBadge && wBadge) {
      var show = inGame && state.visible && timed;
      dock.classList.toggle('visible', show);
      bBadge.textContent = '♚ ' + fmt(state.b);
      wBadge.textContent = '♔ ' + fmt(state.w);
      bBadge.classList.toggle('active', show && state.turn === 'b' && !state.flagged);
      wBadge.classList.toggle('active', show && state.turn === 'w' && !state.flagged);
      bBadge.classList.toggle('low', show && state.b > 0 && state.b <= 10);
      wBadge.classList.toggle('low', show && state.w > 0 && state.w <= 10);
    }
    if (flagBanner) {
      if (inGame && state.flagged === 'w') {
        flagBanner.textContent = 'Süre Doldu — Siyah Kazandı';
        flagBanner.classList.add('show');
      } else if (inGame && state.flagged === 'b') {
        flagBanner.textContent = 'Süre Doldu — Beyaz Kazandı';
        flagBanner.classList.add('show');
      } else {
        flagBanner.classList.remove('show');
      }
    }
    if (panel) {
      var lbl = panel.querySelector('#ck-selected-label');
      if (lbl) lbl.textContent = p.label;
      panel.querySelectorAll('.ck-preset').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-id') === presetId);
      });
    }
  }

  function build() {
    dock = document.createElement('span');
    dock.className = 'ck-inline-dock';

    bBadge = document.createElement('button');
    bBadge.type = 'button';
    bBadge.className = 'ck-badge';
    bBadge.onclick = function (e) { e.stopPropagation(); if (state.turn === 'b') switchTurn(); else startClock(); };

    wBadge = document.createElement('button');
    wBadge.type = 'button';
    wBadge.className = 'ck-badge';
    wBadge.onclick = function (e) { e.stopPropagation(); if (state.turn === 'w') switchTurn(); else startClock(); };

    dock.appendChild(wBadge);
    dock.appendChild(bBadge);

    flagBanner = document.createElement('div');
    flagBanner.className = 'ck-flag-banner';
    document.body.appendChild(flagBanner);

    panel = document.createElement('div');
    panel.className = 'ck-panel';
    panel.innerHTML =
      '<div class="ck-topbar">' +
      '  <button type="button" class="ck-back" id="ck-back" aria-label="Geri">←</button>' +
      '  <h3 class="ck-title">♟ Yeni Oyun</h3>' +
      '</div>' +
      '<div class="ck-body">' +
      '  <button type="button" class="ck-select-row" id="ck-drop-btn">' +
      '    <span class="ck-select-left"><span>⏱</span><span id="ck-selected-label">10 dk</span></span>' +
      '    <span class="ck-chev">▾</span>' +
      '  </button>' +
      '  <div class="ck-presets" id="ck-presets">' +
      PRESETS.map(function (p) {
        return '<button type="button" class="ck-preset" data-id="' + p.id + '">' + p.label + '</button>';
      }).join('') +
      '  </div>' +
      '  <button type="button" class="ck-start-btn" id="ck-go">Oyunu Başlatın</button>' +
      '  <p class="ck-note">Maç başlayınca saatler tahtanın hemen altında sağda görünür.</p>' +
      '</div>';

    var presetsEl = panel.querySelector('#ck-presets');
    panel.querySelector('#ck-back').onclick = function () {
      panel.classList.remove('open');
      pendingStartBtn = null;
    };
    panel.querySelector('#ck-drop-btn').onclick = function () {
      presetsEl.classList.toggle('open');
    };
    panel.querySelectorAll('.ck-preset').forEach(function (b) {
      b.onclick = function () {
        presetId = b.getAttribute('data-id');
        try { localStorage.setItem(KEY, presetId); } catch (e) {}
        presetsEl.classList.remove('open');
        resetClock();
      };
    });
    panel.querySelector('#ck-go').onclick = function () {
      panel.classList.remove('open');
      var p = getPreset();
      resetClock();
      if (p.id !== 'off') {
        state.visible = true;
        startClock();
      } else {
        state.visible = false;
        updateUI();
      }
      if (pendingStartBtn) {
        var btnToClick = pendingStartBtn;
        pendingStartBtn = null;
        bypassStart = true;
        btnToClick.click();
        setTimeout(function () {
          bypassStart = false;
          updateUI();
        }, 180);
      }
    };
    document.body.appendChild(panel);
    updateUI();

    document.addEventListener('click', function (e) {
      if (bypassStart) return;
      var btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || panel.contains(btn) || (dock && dock.contains(btn))) return;
      if (btn.closest('.om-backdrop') || btn.closest('.hs-bg')) return;
      var txt = (btn.textContent || '').trim();
      if (/^(ana menü|main menu)/i.test(txt)) {
        stopLoop();
        state.visible = false;
        setTimeout(updateUI, 120);
        return;
      }
      if (/^(yeni oyun|new game)/i.test(txt)) {
        resetClock();
        if (getPreset().id !== 'off') {
          state.visible = true;
          startClock();
        }
        setTimeout(updateUI, 120);
        return;
      }
      if (/^(başlat|start|maça başla)/i.test(txt)) {
        e.preventDefault();
        e.stopPropagation();
        pendingStartBtn = btn;
        presetsEl.classList.remove('open');
        panel.classList.add('open');
        updateUI();
      }
    }, true);

    setInterval(function () {
      if (state.visible) updateUI();
    }, 600);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
