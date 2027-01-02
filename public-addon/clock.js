/* Satranç — Chess.com Tarzı Oyun Saati */
(function () {
  if (window.__satrancClockLoaded) return;
  window.__satrancClockLoaded = true;

  var KEY = 'satranc-clock-preset';
  var PRESETS = [
    { id: '1+0', label: '1+0', base: 60, inc: 0 },
    { id: '3+2', label: '3+2', base: 180, inc: 2 },
    { id: '5+0', label: '5+0', base: 300, inc: 0 },
    { id: '10+0', label: '10+0', base: 600, inc: 0 },
    { id: 'off', label: '∞', base: 0, inc: 0 }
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
  var fab = null, panel = null, topBadge = null, botBadge = null, flagBanner = null;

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

  function toggleRun() {
    if (state.running) { stopLoop(); updateUI(); }
    else startClock();
  }

  function updateUI() {
    var p = getPreset();
    var timed = p.id !== 'off';

    if (fab) {
      fab.textContent = timed ? ('⏱ ' + p.label) : '⏱ Süresiz';
    }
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
      panel.querySelectorAll('.ck-preset').forEach(function (b) {
        b.classList.toggle('active', b.getAttribute('data-id') === presetId);
      });
      var runBtn = panel.querySelector('#ck-run');
      if (runBtn) runBtn.textContent = state.running ? '⏸ Duraklat' : '▶ Başlat';
    }
  }

  function build() {
    fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'ck-fab';
    fab.id = 'ck-fab-btn';
    fab.onclick = function () { panel.classList.add('open'); updateUI(); };
    document.body.appendChild(fab);

    // Chess.com tarzı iki köşe saat rozeti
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

    panel = document.createElement('div');
    panel.className = 'ck-panel';
    panel.innerHTML =
      '<div class="ck-card">' +
      '  <div class="ck-head">' +
      '    <h3 class="ck-title">⏱ Süre Ayarı</h3>' +
      '    <button type="button" class="ck-close" id="ck-close">Kapat</button>' +
      '  </div>' +
      '  <div class="ck-presets">' +
      PRESETS.map(function (p) {
        return '<button type="button" class="ck-preset" data-id="' + p.id + '">' + p.label + '</button>';
      }).join('') +
      '  </div>' +
      '  <div class="ck-actions">' +
      '    <button type="button" class="ck-btn primary" id="ck-run">▶ Başlat</button>' +
      '    <button type="button" class="ck-btn" id="ck-switch">⇄ Sıra Geç</button>' +
      '    <button type="button" class="ck-btn" id="ck-reset">↻ Sıfırla</button>' +
      '  </div>' +
      '  <p class="ck-note">Maç başlayınca saatler Chess.com gibi köşede görünür. Sıra geçmek için saate dokun.</p>' +
      '</div>';

    panel.addEventListener('click', function (e) { if (e.target === panel) panel.classList.remove('open'); });
    panel.querySelector('#ck-close').onclick = function () { panel.classList.remove('open'); };
    panel.querySelector('#ck-run').onclick = function () { state.visible = true; toggleRun(); panel.classList.remove('open'); };
    panel.querySelector('#ck-switch').onclick = switchTurn;
    panel.querySelector('#ck-reset').onclick = resetClock;
    panel.querySelectorAll('.ck-preset').forEach(function (b) {
      b.onclick = function () {
        presetId = b.getAttribute('data-id');
        try { localStorage.setItem(KEY, presetId); } catch (e) {}
        state.visible = presetId !== 'off';
        resetClock();
      };
    });
    document.body.appendChild(panel);
    updateUI();

    document.addEventListener('click', function (e) {
      var btn = e.target && e.target.closest ? e.target.closest('button') : null;
      if (!btn || panel.contains(btn) || btn === fab || btn === topBadge || btn === botBadge) return;
      if (btn.closest('.om-backdrop') || btn.closest('.hs-bg')) return;
      var txt = (btn.textContent || '').trim();
      if (/^(başlat|start|maça başla)/i.test(txt)) {
        var p = getPreset();
        if (p.id !== 'off') {
          resetClock();
          state.visible = true;
          startClock();
        }
      }
    }, true);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();
})();
