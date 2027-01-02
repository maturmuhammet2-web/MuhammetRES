/* Satranç — Chess.com Tarzı Yeni Oyun & Oyun Saati */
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
  var panel = null, topBadge = null, botBadge = null, flagBanner = null;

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

  function updateUI() {
    var p = getPreset();
    var timed = p.id !== 'off';

    if (topBadge && botBadge) {
      var show = state.visible && timed;
      topBadge.classList.toggle('visible', show);
      botBadge.classList.toggle('visible', show);
      topBadge.textContent = fmt(state.b);
      botBadge.textContent = fmt(state.w);
      topBadge.classList.toggle('active', show && state.turn === 'b' && !state.flagged);
      botBadge.classList.toggle('active', show && state.turn === 'w' && !state.flagged);
      topBadge.classList.toggle('low', show && state.b > 0 && state.b <= 10);
      botBadge.classList.toggle('low', show && state.w > 0 && state.w <= 10);
    }
    if (flagBanner) {
      if (state.flagged === 'w') {
        flagBanner.textContent = 'Süre Doldu — Siyah Kazandı';
        flagBanner.classList.add('show');
      } else if (state.flagged === 'b') {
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
    // Chess.com tarzı iki köşe saat rozeti (maçta görünür, YouTube butonuna değmez)
    topBadge = document.createElement('button');
    topBadge.type = 'button';
    topBadge.className = 'ck-badge ck-badge-top';
    topBadge.onclick = function () { if (state.turn === 'b') switchTurn(); else startClock(); };
    document.body.appendChild(topBadge);

    botBadge = document.createElement('button');
    botBadge.type = 'button';
    botBadge.className = 'ck-badge ck-badge-bottom';
    botBadge.onclick = function () { if (state.turn === 'w') switchTurn(); else startClock(); };
    document.body.appendChild(botBadge);

    flagBanner = document.createElement('div');
    flagBanner.className = 'ck-flag-banner';
    document.body.appendChild(flagBanner);

    // Chess.com tarzı "Yeni Oyun" ekranı (Başlat'a basınca açılır)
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
      '  <p class="ck-note">Maç başladığında saatler sağ köşede görünür.</p>' +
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
        setTimeout(function () { bypassStart = false; }, 100);
      }
    };
    document.body.appendChild(panel);
    updateUI();

    document.addEventListener('click', function (e) {
      if (bypassStart) return;
      var btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || panel.contains(btn) || btn === topBadge || btn === botBadge) return;
      if (btn.closest('.om-backdrop') || btn.closest('.hs-bg')) return;
      var txt = (btn.textContent || '').trim();
      if (/^(başlat|start|maça başla)/i.test(txt)) {
        e.preventDefault();
        e.stopPropagation();
        pendingStartBtn = btn;
        presetsEl.classList.remove('open');
        panel.classList.add('open');
        updateUI();
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
