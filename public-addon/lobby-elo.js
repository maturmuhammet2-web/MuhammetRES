/* Satranç — Açık Lobi, Hızlı Eşleşme, ELO Profil & Liderlik Tablosu */
(function () {
  if (window.__satrancLobbyEloLoaded) return;
  window.__satrancLobbyEloLoaded = true;

  function myName() {
    var n = '';
    try { n = localStorage.getItem('satranc-hesap-ad') || ''; } catch (e) {}
    if (!n && window.__playerName) n = window.__playerName;
    if (!n) {
      var b = document.querySelector('#hs-hesap span');
      if (b) n = b.textContent;
    }
    return String(n || 'Misafir').trim().slice(0, 24) || 'Misafir';
  }

  function apiFetch(path, options) {
    if (window.SatrancServer && typeof window.SatrancServer.api === 'function') {
      return window.SatrancServer.api(path, options);
    }
    var base = '';
    try { base = localStorage.getItem('satranc-server-url') || ''; } catch (e) {}
    base = String(base || (window.location && /^https?:$/i.test(window.location.protocol) ? window.location.origin : 'http://localhost:3000')).replace(/\/+$/, '');
    options = options || {};
    return fetch(base + path, {
      method: options.method || 'GET',
      headers: Object.assign({ 'content-type': 'application/json' }, options.headers || {}),
      body: options.body !== undefined ? JSON.stringify(options.body) : undefined
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (d) {
        if (!r.ok) throw new Error(d.error || ('HTTP ' + r.status));
        return d;
      });
    });
  }

  function esc(s) {
    return String(s || '').replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }

  function fmtAgo(ts) {
    var sec = Math.max(0, Math.round((Date.now() - (ts || Date.now())) / 1000));
    if (sec < 60) return sec + ' sn önce';
    var min = Math.round(sec / 60);
    if (min < 60) return min + ' dk önce';
    return Math.round(min / 60) + ' sa önce';
  }

  function createUI() {
    var fab = document.createElement('button');
    fab.type = 'button';
    fab.className = 'sl-fab';
    fab.id = 'sl-fab-btn';
    fab.textContent = '🌐 Lobi & ELO';
    document.body.appendChild(fab);

    var backdrop = document.createElement('div');
    backdrop.className = 'sl-backdrop';
    backdrop.id = 'sl-backdrop';
    backdrop.innerHTML =
      '<div class="sl-modal" role="dialog" aria-modal="true" aria-label="Açık Lobi ve ELO">' +
        '<div class="sl-head">' +
          '<div class="sl-title">♟ Lobi, ELO &amp; Sıralama</div>' +
          '<button type="button" class="sl-close" id="sl-close" aria-label="Kapat">×</button>' +
        '</div>' +
        '<div class="sl-tabs">' +
          '<button type="button" class="sl-tab active" data-tab="lobby">🌐 Açık Lobi</button>' +
          '<button type="button" class="sl-tab" data-tab="profile">👤 Profil</button>' +
          '<button type="button" class="sl-tab" data-tab="board">🏆 Sıralama</button>' +
        '</div>' +
        '<div class="sl-body" id="sl-body"></div>' +
      '</div>';
    document.body.appendChild(backdrop);

    var bodyEl = backdrop.querySelector('#sl-body');
    var activeTab = 'lobby';
    var lastMsg = '';
    var lastMsgType = '';

    function setMsg(text, type) {
      lastMsg = text || '';
      lastMsgType = type || '';
    }

    function open() {
      backdrop.classList.add('open');
      render();
    }
    function close() {
      backdrop.classList.remove('open');
    }

    fab.addEventListener('click', open);
    backdrop.querySelector('#sl-close').addEventListener('click', close);
    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) close(); });

    backdrop.querySelectorAll('.sl-tab').forEach(function (btn) {
      btn.addEventListener('click', function () {
        activeTab = btn.getAttribute('data-tab');
        lastMsg = '';
        backdrop.querySelectorAll('.sl-tab').forEach(function (b) { b.classList.toggle('active', b === btn); });
        render();
      });
    });

    function renderMsgHtml() {
      if (!lastMsg) return '';
      return '<div class="sl-msg ' + esc(lastMsgType) + '">' + esc(lastMsg) + '</div>';
    }

    function renderLobby() {
      bodyEl.innerHTML =
        '<button type="button" class="sl-btn sl-btn-primary" id="sl-quick-btn">⚡ Tek Tıkla Rakip Bul</button>' +
        '<div style="display:flex;justify-content:space-between;align-items:center;margin-top:12px;">' +
          '<strong style="font-size:13px;color:#cbd5e1;">Açık Odalar</strong>' +
          '<button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" id="sl-refresh-btn">Yenile</button>' +
        '</div>' +
        renderMsgHtml() +
        '<div id="sl-lobby-list"><div class="sl-empty">Yükleniyor...</div></div>';

      bodyEl.querySelector('#sl-refresh-btn').addEventListener('click', renderLobby);
      bodyEl.querySelector('#sl-quick-btn').addEventListener('click', function () {
        setMsg('Rakip aranıyor...', '');
        renderLobby();
        apiFetch('/api/lobby/quick-match', {
          method: 'POST',
          body: { playerName: myName() }
        }).then(function (data) {
          if (data.matched) {
            setMsg('Eşleşme bulundu! Oda: ' + data.room + ' — Rakip: ' + (data.opponent ? data.opponent.name : ''), 'ok');
            window.__satrancActiveRoom = data;
          } else {
            setMsg('Açık oda oluşturuldu. Oda kodu: ' + data.room + ' (Rakip bekleniyor)', 'ok');
            window.__satrancActiveRoom = data;
          }
          renderLobby();
        }).catch(function (err) {
          setMsg('Hızlı eşleşme hatası: ' + err.message, 'err');
          renderLobby();
        });
      });

      apiFetch('/api/lobby').then(function (data) {
        var listEl = bodyEl.querySelector('#sl-lobby-list');
        if (!listEl) return;
        var rooms = data.rooms || [];
        if (!rooms.length) {
          listEl.innerHTML = '<div class="sl-empty">Şu anda açık oda yok. "Tek Tıkla Rakip Bul" ile hemen oda açabilirsin.</div>';
          return;
        }
        listEl.innerHTML = rooms.map(function (r) {
          return '<div class="sl-row">' +
            '<div class="sl-row-main">' +
              '<div class="sl-row-name">' + esc(r.hostName) + ' <span style="color:#34d399;">(' + esc(r.hostElo) + ' ELO)</span></div>' +
              '<div class="sl-row-sub">Oda #' + esc(r.room) + ' • ' + fmtAgo(r.updatedAt) + '</div>' +
            '</div>' +
            '<button type="button" class="sl-btn sl-btn-secondary sl-btn-sm" data-join="' + esc(r.room) + '">Katıl</button>' +
          '</div>';
        }).join('');

        listEl.querySelectorAll('[data-join]').forEach(function (jb) {
          jb.addEventListener('click', function () {
            var code = jb.getAttribute('data-join');
            apiFetch('/join', {
              method: 'POST',
              body: { room: code, playerName: myName() }
            }).then(function (res) {
              setMsg('Oda ' + code + ' içine katıldın!', 'ok');
              window.__satrancActiveRoom = res;
              renderLobby();
            }).catch(function (err) {
              setMsg('Katılma hatası: ' + err.message, 'err');
              renderLobby();
            });
          });
        });
      }).catch(function (err) {
        var listEl = bodyEl.querySelector('#sl-lobby-list');
        if (listEl) listEl.innerHTML = '<div class="sl-empty">Lobi alınamadı: ' + esc(err.message) + '</div>';
      });
    }

    function renderProfile() {
      var name = myName();
      bodyEl.innerHTML = '<div class="sl-empty">Profil yükleniyor...</div>';
      apiFetch('/api/profile?name=' + encodeURIComponent(name)).then(function (data) {
        var p = data.profile;
        var trophiesHtml = (p.trophies && p.trophies.length)
          ? p.trophies.map(function (t) {
              return '<span class="sl-trophy">🏆 ' + esc(t.title) + '</span>';
            }).join('')
          : '<div class="sl-empty" style="padding:12px 0;">Henüz turnuva kupası yok.</div>';

        bodyEl.innerHTML =
          '<div class="sl-row" style="margin-top:0;">' +
            '<div class="sl-row-main">' +
              '<div class="sl-row-name" style="font-size:16px;">' + esc(p.name) + '</div>' +
              '<div class="sl-row-sub">Sıralama: #' + esc(p.rank) + ' • Kazanma Oranı: %' + esc(p.winRate) + '</div>' +
            '</div>' +
            '<div style="font-size:22px;font-weight:900;color:#34d399;">' + esc(p.elo) + '</div>' +
          '</div>' +
          '<div class="sl-stats-grid">' +
            '<div class="sl-stat-card"><div class="sl-stat-val">' + esc(p.wins) + '</div><div class="sl-stat-lbl">Galibiyet</div></div>' +
            '<div class="sl-stat-card"><div class="sl-stat-val" style="color:#f87171;">' + esc(p.losses) + '</div><div class="sl-stat-lbl">Mağlubiyet</div></div>' +
            '<div class="sl-stat-card"><div class="sl-stat-val" style="color:#fbbf24;">' + esc(p.draws) + '</div><div class="sl-stat-lbl">Beraberlik</div></div>' +
          '</div>' +
          '<div style="margin-top:12px;">' +
            '<strong style="font-size:13px;color:#cbd5e1;">Turnuva Kupaları &amp; Rozetler (' + esc(p.trophyCount) + ')</strong>' +
            '<div style="margin-top:6px;">' + trophiesHtml + '</div>' +
          '</div>';
      }).catch(function (err) {
        bodyEl.innerHTML = '<div class="sl-empty">Profil alınamadı: ' + esc(err.message) + '</div>';
      });
    }

    function renderLeaderboard() {
      bodyEl.innerHTML = '<div class="sl-empty">Sıralama yükleniyor...</div>';
      apiFetch('/api/leaderboard?limit=50').then(function (data) {
        var list = data.leaderboard || [];
        if (!list.length) {
          bodyEl.innerHTML = '<div class="sl-empty">Henüz sıralamaya giren oyuncu yok.</div>';
          return;
        }
        bodyEl.innerHTML = list.map(function (p) {
          var badge = p.trophyCount > 0 ? ' • 🏆' + p.trophyCount : '';
          return '<div class="sl-row">' +
            '<div style="width:28px;font-weight:900;color:#fbbf24;">#' + esc(p.rank) + '</div>' +
            '<div class="sl-row-main">' +
              '<div class="sl-row-name">' + esc(p.name) + badge + '</div>' +
              '<div class="sl-row-sub">' + esc(p.wins) + 'G / ' + esc(p.losses) + 'M / ' + esc(p.draws) + 'B</div>' +
            '</div>' +
            '<div style="font-size:16px;font-weight:800;color:#34d399;">' + esc(p.elo) + '</div>' +
          '</div>';
        }).join('');
      }).catch(function (err) {
        bodyEl.innerHTML = '<div class="sl-empty">Sıralama alınamadı: ' + esc(err.message) + '</div>';
      });
    }

    function render() {
      if (activeTab === 'lobby') renderLobby();
      else if (activeTab === 'profile') renderProfile();
      else renderLeaderboard();
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', createUI);
  } else {
    createUI();
  }

  window.SatrancLobbyElo = {
    refreshLobby: function () { return apiFetch('/api/lobby'); },
    quickMatch: function (name) {
      return apiFetch('/api/lobby/quick-match', { method: 'POST', body: { playerName: name || myName() } });
    },
    getProfile: function (name) { return apiFetch('/api/profile?name=' + encodeURIComponent(name || myName())); },
    getLeaderboard: function (limit) { return apiFetch('/api/leaderboard?limit=' + (limit || 50)); },
    reportResult: function (white, black, result) {
      return apiFetch('/api/match-result', { method: 'POST', body: { white: white, black: black, result: result } });
    },
    awardTrophy: function (name, title) {
      return apiFetch('/api/tournaments/champion', { method: 'POST', body: { playerName: name, title: title } });
    }
  };
})();
