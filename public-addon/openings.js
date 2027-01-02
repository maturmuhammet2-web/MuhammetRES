/* Satranç — En İyi Açılış Matları & Tuzaklar (İnteraktif Öğretici + Pratik Modu) */
(function () {
  if (window.__satrancOpeningsLoaded) return;
  window.__satrancOpeningsLoaded = true;

  var DONE_KEY = 'satranc-openings-done';
  var START_FEN = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w';
  var PIECE_SYM = {
    k: '♚', q: '♛', r: '♜', b: '♝', n: '♞', p: '♟',
    K: '♔', Q: '♕', R: '♖', B: '♗', N: '♘', P: '♙'
  };

  function getLang() {
    var l = '';
    try { l = window.__lang || localStorage.getItem('satranc-lang') || 'tr'; } catch (e) { l = 'tr'; }
    return /^en/i.test(l) ? 'en' : 'tr';
  }

  function isEN() { return getLang() === 'en'; }

  function T(tr, en) { return isEN() ? en : tr; }

  function loadDone() {
    try { return JSON.parse(localStorage.getItem(DONE_KEY) || '{}') || {}; }
    catch (e) { return {}; }
  }
  function markDone(id) {
    var d = loadDone();
    d[id] = true;
    try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch (e) {}
  }

  /* 6 Popüler Açılış Matı & Tuzağı (hepsi yasal hamle ve gerçek mat olarak doğrulandı) */
  var OPENINGS = [
    {
      id: 'scholars',
      icon: '♛',
      nameTr: 'Çoban Matı',
      nameEn: "Scholar's Mate",
      movesCount: 4,
      diff: 'easy',
      playerSide: 'w',
      descTr: 'Satrançtaki en meşhur hızlı mat. Vezir ve filin f7 karesine ortak saldırısıyla kurulur.',
      descEn: 'The most famous quick mate, uniting queen and bishop on the weak f7 square.',
      plies: [
        { uci: 'e2e4', san: '1. e4', tr: 'Beyaz merkez piyonunu iki kare ilerletip vezir ve filin yolunu açar.', en: 'White opens the center and frees the queen and bishop.' },
        { uci: 'e7e5', san: '1... e5', tr: 'Siyah aynı şekilde merkezde yer tutarak yanıt verir.', en: 'Black mirrors the move to contest the center.' },
        { uci: 'd1h5', san: '2. Vh5', tr: 'Vezir hızla h5 karesine çıkarak e5 piyonuna ve zayıf f7 karesine baskı yapar.', en: 'The queen attacks e5 and eyes the weak f7 square.' },
        { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah e5 piyonunu korur, ancak vezirin f7 üzerindeki tehdidi devam eder.', en: 'Black defends e5, but the f7 threat remains.' },
        { uci: 'f1c4', san: '3. Fc4', tr: 'Fil c4 karesinden f7 piyonuna nişan alır. Şimdi Vxf7# mat tehdidi var!', en: 'The bishop aims at f7, creating an immediate mate threat.' },
        { uci: 'g8f6', san: '3... Af6??', tr: 'Siyah büyük hata yaparak veziri kovalamaya çalışır; f7 karesini korumasız bırakır.', en: 'Black chases the queen and forgets to defend f7.' },
        { uci: 'h5f7', san: '4. Vxf7#', tr: 'ŞAH MAT! Vezir c4 filinin koruması altında f7 karesinden mat eder.', en: 'CHECKMATE! The queen mates on f7, protected by the bishop on c4.' }
      ]
    },
    {
      id: 'fools',
      icon: '⚡',
      nameTr: 'Aptal Matı',
      nameEn: "Fool's Mate",
      movesCount: 2,
      diff: 'easy',
      playerSide: 'b',
      descTr: 'Satranç tarihindeki en kısa mat! Beyazın şah kanadını dikkatsizce açmasını cezalandırır.',
      descEn: 'The fastest possible checkmate, punishing careless kingside pawn moves.',
      plies: [
        { uci: 'f2f3', san: '1. f3', tr: 'Beyaz şahın önündeki f piyonunu oynatarak e1-h4 çaprazını zayıflatır.', en: 'White weakens the e1-h4 diagonal around the king.' },
        { uci: 'e7e5', san: '1... e5', tr: 'Siyah merkezi kontrol eder ve vezirinin h4 çaprazını açar.', en: 'Black takes the center and opens the queen diagonal.' },
        { uci: 'g2g4', san: '2. g4??', tr: 'Çok ağır hata! Şah kanadı tamamen savunmasız kaldı.', en: 'A fatal blunder leaving the kingside wide open.' },
        { uci: 'd8h4', san: '2... Vh4#', tr: 'ŞAH MAT! Beyaz şahın kaçacak karesi veya şahı kapatacak taşı yok.', en: 'CHECKMATE! White has no escape square and no block.' }
      ]
    },
    {
      id: 'legals',
      icon: '♞',
      nameTr: 'Legal Matı',
      nameEn: "Legal's Mate",
      movesCount: 7,
      diff: 'medium',
      playerSide: 'w',
      descTr: 'Klasik bir vezir fedası tuzağı. Rakip veziri aldığında iki at ve fil ile şah mat gelir.',
      descEn: 'A classic queen sacrifice trap finishing with two knights and a bishop.',
      plies: [
        { uci: 'e2e4', san: '1. e4', tr: 'Merkez piyonuyla hızlı gelişim başlar.', en: 'Rapid development begins with the king pawn.' },
        { uci: 'e7e5', san: '1... e5', tr: 'Siyah merkezde eşitlik arar.', en: 'Black stakes a claim in the center.' },
        { uci: 'g1f3', san: '2. Af3', tr: 'At e5 piyonuna saldırarak gelişir.', en: 'The knight develops with an attack on e5.' },
        { uci: 'd7d6', san: '2... d6', tr: 'Siyah Philidor Savunması ile e5 piyonunu destekler.', en: 'Black defends e5 with the Philidor Defense.' },
        { uci: 'f1c4', san: '3. Fc4', tr: 'Fil c4 karesinden zayıf f7 karesine baskı kurar.', en: 'The bishop targets the vulnerable f7 square.' },
        { uci: 'c8g4', san: '3... Fg4', tr: 'Siyah fili çıkarak f3 atını vezire karşı açmaza alır.', en: 'Black pins the knight to the queen.' },
        { uci: 'b1c3', san: '4. Ac3', tr: 'Beyaz bir taş daha geliştirir ve d5 karesini kontrol eder.', en: 'White develops another piece eyeing d5.' },
        { uci: 'g7g6', san: '4... g6?', tr: 'Siyah yavaş kalır ve filin f7 tehdidini gözden kaçırır.', en: 'Black plays too slowly, ignoring the tactical danger.' },
        { uci: 'f3e5', san: '5. Axe5!', tr: 'HARİKA VEZİR FEDASI! Beyaz açmazdaki atı oynayarak veziri feda eder.', en: 'A brilliant queen sacrifice breaking the pin!' },
        { uci: 'g4d1', san: '5... Fxd1', tr: 'Siyah veziri kabul edip tuzağa düşer.', en: 'Black grabs the queen and walks into the mate.' },
        { uci: 'c4f7', san: '6. Fxf7+', tr: 'Fil f7 karesinden şah çeker; at e5 karesinden fili korur.', en: 'The bishop checks on f7, protected by the knight.' },
        { uci: 'e8e7', san: '6... Şe7', tr: 'Siyah şahın gidebileceği tek kare e7.', en: 'Black is forced to play Ke7.' },
        { uci: 'c3d5', san: '7. Ad5#', tr: 'ŞAH MAT! İki at ve fil muhteşem bir işbirliğiyle matı tamamlar.', en: 'CHECKMATE! The two knights and bishop seal the win.' }
      ]
    },
    {
      id: 'smothered',
      icon: '🐴',
      nameTr: 'Boğmaca Matı',
      nameEn: 'Smothered Mate (Caro-Kann)',
      movesCount: 6,
      diff: 'medium',
      playerSide: 'w',
      descTr: 'Caro-Kann açılışında rakip şahın kendi taşları arasında sıkışıp tek bir at tarafından mat edilmesi.',
      descEn: 'The black king is trapped by its own pieces and mated by a lone knight.',
      plies: [
        { uci: 'e2e4', san: '1. e4', tr: 'Beyaz merkez kontrolünü alarak oyuna başlar.', en: 'White opens with the king pawn.' },
        { uci: 'c7c6', san: '1... c6', tr: 'Siyah sağlam Caro-Kann Savunmasını tercih eder.', en: 'Black chooses the solid Caro-Kann Defense.' },
        { uci: 'd2d4', san: '2. d4', tr: 'Beyaz iki piyonla merkezi tamamen ele geçirir.', en: 'White occupies the full center.' },
        { uci: 'd7d5', san: '2... d5', tr: 'Siyah e4 piyonuna saldırarak merkeze meydan okur.', en: 'Black challenges the e4 pawn.' },
        { uci: 'b1c3', san: '3. Ac3', tr: 'Beyaz e4 piyonunu atıyla geliştirerek korur.', en: 'White defends e4 while developing.' },
        { uci: 'd5e4', san: '3... dxe4', tr: 'Siyah merkezdeki piyonu kırar.', en: 'Black captures the e4 pawn.' },
        { uci: 'c3e4', san: '4. Axe4', tr: 'At tekrar e4 karesinde merkezleşir.', en: 'White recaptures actively with the knight.' },
        { uci: 'b8d7', san: '4... Ad7', tr: 'Siyah g8 atını f6 karesine hazırlamak için atı d7 karesine oynar.', en: 'Black prepares Ngf6 without hanging doubled pawns.' },
        { uci: 'd1e2', san: '5. Ve2', tr: 'Sinsi tuzak! Vezir e hattından şaha bakarak e7 piyonunu açmaza alır.', en: 'A sneaky trap pinning the e7 pawn to the king!' },
        { uci: 'g8f6', san: '5... Agf6??', tr: 'Büyük hata! Siyah e7 piyonunun açmazda olduğunu unutur.', en: 'A blunder forgetting the e7 pawn is pinned.' },
        { uci: 'e4d6', san: '6. Ad6#', tr: 'BOĞMACA MATI! e7 piyonu vezir yüzünden atı alamaz, şah kendi taşlarına sıkıştı!', en: 'SMOTHERED MATE! e7 is pinned by the queen and the king is trapped.' }
      ]
    },
    {
      id: 'blackburne',
      icon: '🪤',
      nameTr: 'Blackburn Shilling Tuzağı',
      nameEn: 'Blackburne Shilling Trap',
      movesCount: 7,
      diff: 'hard',
      playerSide: 'b',
      descTr: 'İtalyan açılışında bedava piyon gibi görünen e5 karesini alan beyazı cezalandıran ölümcül tuzak.',
      descEn: 'A deadly Italian Game trap punishing White for grabbing the poisoned e5 pawn.',
      plies: [
        { uci: 'e2e4', san: '1. e4', tr: 'Beyaz merkez piyonuyla başlar.', en: 'White opens with the king pawn.' },
        { uci: 'e7e5', san: '1... e5', tr: 'Siyah aynı şekilde yanıt verir.', en: 'Black replies symmetrically.' },
        { uci: 'g1f3', san: '2. Af3', tr: 'Beyaz e5 piyonuna saldırır.', en: 'White attacks the e5 pawn.' },
        { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah piyonunu atıyla korur.', en: 'Black defends e5 with the knight.' },
        { uci: 'f1c4', san: '3. Fc4', tr: 'İtalyan Açılışı: fil f7 karesine bakar.', en: 'The Italian Game, eyeing f7.' },
        { uci: 'c6d4', san: '3... Ad4!', tr: 'Tuzak kuruldu! Siyah e5 piyonunu yem olarak bırakır.', en: 'The bait is set! Black leaves e5 hanging.' },
        { uci: 'f3e5', san: '4. Axe5??', tr: 'Beyaz yeme kanıp bedava piyonu alır.', en: 'White falls for the trap and takes the pawn.' },
        { uci: 'd8g5', san: '4... Vg5!', tr: 'Vezir hem e5 atına hem de savunmasız g2 piyonuna saldırır.', en: 'The queen forks the e5 knight and g2 pawn.' },
        { uci: 'e5f7', san: '5. Axf7??', tr: 'Beyaz vezir ve kaleyi çatalladığını sanır ama büyük hata yapar.', en: 'White tries a fork but misses the counterattack.' },
        { uci: 'g5g2', san: '5... Vxg2', tr: 'Siyah g2 piyonunu alıp h1 kalesine saldırır.', en: 'Black captures g2 and attacks the rook.' },
        { uci: 'h1f1', san: '6. Kf1', tr: 'Beyaz kalesini kurtarmaya çalışır.', en: 'White saves the rook on f1.' },
        { uci: 'g2e4', san: '6... Vxe4+', tr: 'Vezir e4 karesinden şah çeker.', en: 'The queen checks on e4.' },
        { uci: 'c4e2', san: '7. Fe2', tr: 'Beyaz fili kapatmak zorunda (Vezirle kapatırsa kaybeder).', en: 'White blocks with the bishop (Qe2 loses the queen).' },
        { uci: 'd4f3', san: '7... Af3#', tr: 'ŞAH MAT! e2 fili vezir tarafından açmaza alındığı için atı alamaz!', en: 'CHECKMATE! The bishop on e2 is pinned to the king!' }
      ]
    },
    {
      id: 'englund',
      icon: '⚔',
      nameTr: 'Englund Gambiti Matı',
      nameEn: 'Englund Gambit Mate',
      movesCount: 8,
      diff: 'hard',
      playerSide: 'b',
      descTr: '1. d4 hamlesine karşı oynanan agresif gambit tuzağı. Hızlı çatal ve açmazlarla c1 karesinde mat!',
      descEn: 'An aggressive gambit trap against 1. d4 ending with a surprise mate on c1.',
      plies: [
        { uci: 'd2d4', san: '1. d4', tr: 'Beyaz vezir piyonuyla başlar.', en: 'White opens with the queen pawn.' },
        { uci: 'e7e5', san: '1... e5', tr: 'Englund Gambiti! Siyah hemen piyon feda ederek dinamik oyun arar.', en: 'The Englund Gambit sacrifices a pawn for fast counterplay.' },
        { uci: 'd4e5', san: '2. dxe5', tr: 'Beyaz gambiti kabul eder.', en: 'White accepts the gambit.' },
        { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah gelişirken e5 piyonuna saldırır.', en: 'Black develops and attacks e5.' },
        { uci: 'g1f3', san: '3. Af3', tr: 'Beyaz piyonu atıyla savunur.', en: 'White defends e5 with the knight.' },
        { uci: 'd8e7', san: '3... Ve7', tr: 'Vezir e5 üzerindeki baskıyı artırır ve b4 karesini kollar.', en: 'The queen adds pressure on e5 and prepares Qb4+.' },
        { uci: 'c1f4', san: '4. Ff4', tr: 'Beyaz filiyle e5 piyonunu korur, ama b4 şahına açık verir.', en: 'White defends e5 again but allows a check on b4.' },
        { uci: 'e7b4', san: '4... Vb4+', tr: 'Çatal şah! Vezir aynı anda şaha, f4 filine ve b2 piyonuna saldırır.', en: 'A triple fork attacking the king, Bf4, and b2!' },
        { uci: 'f4d2', san: '5. Fd2', tr: 'Beyaz şahı kapatıp f4 filini kurtarır.', en: 'White blocks the check and saves the bishop.' },
        { uci: 'b4b2', san: '5... Vxb2', tr: 'Siyah b2 piyonunu alıp a1 kalesini tehdit eder.', en: 'Black takes b2 and threatens the a1 rook.' },
        { uci: 'd2c3', san: '6. Fc3', tr: 'Beyaz vezire saldırıp kaleyi korumaya çalışır.', en: 'White attacks the queen while guarding a1.' },
        { uci: 'f8b4', san: '6... Fb4!', tr: 'Mükemmel açmaz! c3 fili şaha karşı açmaza alındı.', en: 'A crushing pin against the white king!' },
        { uci: 'd1d2', san: '7. Vd2', tr: 'Beyaz c3 filini veziriyle destekler.', en: 'White defends the pinned bishop with the queen.' },
        { uci: 'b4c3', san: '7... Fxc3', tr: 'Siyah fili alarak beyaz veziri tuzağa çeker.', en: 'Black removes the defender.' },
        { uci: 'd2c3', san: '8. Vxc3', tr: 'Beyaz veziriyle geri alır ama arka sırayı boş bırakır.', en: 'White recaptures but leaves the back rank undefended.' },
        { uci: 'b2c1', san: '8... Vc1#', tr: 'ŞAH MAT! Siyah vezir arka sıradan c1 karesinde mat eder!', en: 'CHECKMATE! The queen mates on the back rank at c1!' }
      ]
    }
  ];

  /* --- Minimal Satranç Motoru (Tahta & Yasal Hamle Doğrulama) --- */
  function parseFen(fen) {
    var parts = fen.split(' ');
    var rows = parts[0].split('/');
    var b = [];
    for (var r = 0; r < 8; r++) {
      var row = [];
      for (var i = 0; i < rows[r].length; i++) {
        var ch = rows[r][i];
        if (ch >= '1' && ch <= '8') {
          for (var k = 0; k < Number(ch); k++) row.push(null);
        } else row.push(ch);
      }
      b.push(row);
    }
    return { b: b, w: parts[1] === 'w' };
  }
  function cloneB(b) { return b.map(function (r) { return r.slice(); }); }
  function isW(p) { return !!p && p === p.toUpperCase(); }
  function isEnemy(p, w) { return !!p && (w ? !isW(p) : isW(p)); }
  function inB(r, c) { return r >= 0 && r < 8 && c >= 0 && c < 8; }
  function sqRC(s) { return [8 - Number(s[1]), s.charCodeAt(0) - 97]; }
  function rcSq(r, c) { return String.fromCharCode(97 + c) + (8 - r); }

  function attacks(b, r, c, w) {
    var p = b[r][c]; if (!p) return [];
    var t = p.toLowerCase(), res = [], i, nr, nc, dr, dc;
    if (t === 'p') {
      var dir = w ? -1 : 1;
      if (inB(r + dir, c - 1)) res.push([r + dir, c - 1]);
      if (inB(r + dir, c + 1)) res.push([r + dir, c + 1]);
    } else if (t === 'n') {
      var ns = [[-2,-1],[-2,1],[-1,-2],[-1,2],[1,-2],[1,2],[2,-1],[2,1]];
      for (i = 0; i < ns.length; i++) {
        nr = r + ns[i][0]; nc = c + ns[i][1];
        if (inB(nr, nc)) res.push([nr, nc]);
      }
    } else if (t === 'k') {
      for (dr = -1; dr <= 1; dr++) for (dc = -1; dc <= 1; dc++) {
        if ((dr || dc) && inB(r + dr, c + dc)) res.push([r + dr, c + dc]);
      }
    } else {
      var dirs = [];
      if (t === 'b' || t === 'q') dirs.push([-1,-1],[-1,1],[1,-1],[1,1]);
      if (t === 'r' || t === 'q') dirs.push([-1,0],[1,0],[0,-1],[0,1]);
      for (i = 0; i < dirs.length; i++) {
        nr = r + dirs[i][0]; nc = c + dirs[i][1];
        while (inB(nr, nc)) {
          res.push([nr, nc]);
          if (b[nr][nc]) break;
          nr += dirs[i][0]; nc += dirs[i][1];
        }
      }
    }
    return res;
  }
  function findK(b, w) {
    var k = w ? 'K' : 'k';
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) if (b[r][c] === k) return [r, c];
    return null;
  }
  function inCheck(b, w) {
    var k = findK(b, w); if (!k) return false;
    for (var r = 0; r < 8; r++) for (var c = 0; c < 8; c++) {
      var p = b[r][c]; if (!p || isW(p) === w) continue;
      var ats = attacks(b, r, c, !w);
      for (var i = 0; i < ats.length; i++) if (ats[i][0] === k[0] && ats[i][1] === k[1]) return true;
    }
    return false;
  }
  function legalFrom(b, r, c, w) {
    var p = b[r][c]; if (!p || isW(p) !== w) return [];
    var t = p.toLowerCase(), cand = [], i;
    if (t === 'p') {
      var dir = w ? -1 : 1, sr = w ? 6 : 1;
      if (inB(r + dir, c) && !b[r + dir][c]) {
        cand.push([r + dir, c]);
        if (r === sr && !b[r + 2 * dir][c]) cand.push([r + 2 * dir, c]);
      }
      if (inB(r + dir, c - 1) && isEnemy(b[r + dir][c - 1], w)) cand.push([r + dir, c - 1]);
      if (inB(r + dir, c + 1) && isEnemy(b[r + dir][c + 1], w)) cand.push([r + dir, c + 1]);
    } else {
      var ats = attacks(b, r, c, w);
      for (i = 0; i < ats.length; i++) {
        var nr = ats[i][0], nc = ats[i][1];
        if (!b[nr][nc] || isEnemy(b[nr][nc], w)) cand.push([nr, nc]);
      }
    }
    var out = [];
    for (i = 0; i < cand.length; i++) {
      var nb = cloneB(b); nb[cand[i][0]][cand[i][1]] = p; nb[r][c] = null;
      if (!inCheck(nb, w)) out.push(cand[i]);
    }
    return out;
  }

  function stateAtPly(opening, plyCount) {
    var st = parseFen(START_FEN);
    var last = null;
    for (var i = 0; i < plyCount; i++) {
      var u = opening.plies[i].uci;
      var f = sqRC(u.slice(0, 2)), t = sqRC(u.slice(2, 4));
      var cap = st.b[t[0]][t[1]];
      st.b[t[0]][t[1]] = st.b[f[0]][f[1]];
      st.b[f[0]][f[1]] = null;
      st.w = !st.w;
      last = { from: u.slice(0, 2), to: u.slice(2, 4), captured: cap, san: opening.plies[i].san };
    }
    return { b: st.b, w: st.w, last: last, isCheck: inCheck(st.b, st.w), isMate: plyCount === opening.plies.length };
  }

  function playMoveSound(moveObj) {
    try {
      if (window.__audio && typeof window.__audio.playMove === 'function') {
        window.__audio.playMove(moveObj || {});
      }
    } catch (e) {}
  }

  /* --- DOM Yardımcıları --- */
  function el(tag, cls, txt) {
    var d = document.createElement(tag);
    if (cls) d.className = cls;
    if (txt != null) d.textContent = txt;
    return d;
  }
  function diffLabel(diff) {
    if (diff === 'easy') return T('Kolay', 'Easy');
    if (diff === 'medium') return T('Orta', 'Medium');
    return T('Zor', 'Hard');
  }

  var backdrop = null, fab = null;
  var activeOpening = null;
  var mode = 'watch'; // 'watch' | 'practice'
  var ply = 0;
  var flipped = false;
  var selectedSq = null;
  var hintShown = false;
  var wrongWarn = false;
  var replyTimer = null;
  var animating = false;

  function clearReplyTimer() {
    if (replyTimer) { clearTimeout(replyTimer); replyTimer = null; }
  }

  function spawnConfetti(stage) {
    var wrap = el('div', 'om-confetti');
    var colors = ['#12efab', '#2dd4ee', '#fbbf24', '#f472b6', '#ffffff'];
    for (var i = 0; i < 24; i++) {
      var p = document.createElement('i');
      p.style.left = (Math.random() * 96) + '%';
      p.style.background = colors[i % colors.length];
      p.style.animationDelay = (Math.random() * 0.35) + 's';
      p.style.animationDuration = (1.05 + Math.random() * 0.55) + 's';
      wrap.appendChild(p);
    }
    stage.appendChild(wrap);
    setTimeout(function () { if (wrap.parentNode) wrap.remove(); }, 1800);
  }

  function animateSlide(boardEl, stageEl, uci, pieceCode, flip, onDone) {
    var fromSq = uci.slice(0, 2), toSq = uci.slice(2, 4);
    var fromEl = boardEl.querySelector('[data-sq="' + fromSq + '"]');
    var toEl = boardEl.querySelector('[data-sq="' + toSq + '"]');
    if (!fromEl || !toEl) { onDone(); return; }
    var stageRect = stageEl.getBoundingClientRect();
    var fr = fromEl.getBoundingClientRect();
    var tr = toEl.getBoundingClientRect();
    if (!fr.width || !tr.width) { onDone(); return; }

    var mover = el('div', 'om-anim-piece om-piece ' + (isW(pieceCode) ? 'w' : 'b'), PIECE_SYM[pieceCode]);
    mover.style.width = fr.width + 'px';
    mover.style.height = fr.height + 'px';
    mover.style.left = (fr.left - stageRect.left) + 'px';
    mover.style.top = (fr.top - stageRect.top) + 'px';
    mover.style.transform = 'translate(0px, 0px)';

    var srcPiece = fromEl.querySelector('.om-piece');
    if (srcPiece) srcPiece.style.visibility = 'hidden';

    stageEl.appendChild(mover);
    mover.getBoundingClientRect(); // force reflow
    var dx = tr.left - fr.left;
    var dy = tr.top - fr.top;
    mover.style.transform = 'translate(' + dx + 'px, ' + dy + 'px)';

    animating = true;
    setTimeout(function () {
      mover.remove();
      animating = false;
      onDone();
    }, 250);
  }

  function openModal() {
    if (!backdrop) buildModal();
    activeOpening = null;
    clearReplyTimer();
    backdrop.classList.add('open');
    render();
  }
  function closeModal() {
    clearReplyTimer();
    if (backdrop) backdrop.classList.remove('open');
  }

  function buildModal() {
    backdrop = el('div', 'om-backdrop');
    backdrop.id = 'om-backdrop';
    var modal = el('div', 'om-modal');
    modal.setAttribute('role', 'dialog');
    modal.setAttribute('aria-modal', 'true');

    var head = el('div', 'om-head');
    var tw = el('div', 'om-title-wrap');
    tw.appendChild(el('h2', 'om-title', ''));
    tw.appendChild(el('p', 'om-subtitle', ''));
    head.appendChild(tw);

    var close = el('button', 'om-close', '×');
    close.type = 'button';
    close.onclick = closeModal;
    head.appendChild(close);
    modal.appendChild(head);

    var body = el('div', 'om-body');
    body.id = 'om-body';
    modal.appendChild(body);
    backdrop.appendChild(modal);

    backdrop.addEventListener('click', function (e) { if (e.target === backdrop) closeModal(); });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && backdrop.classList.contains('open')) closeModal(); });
    document.body.appendChild(backdrop);
  }

  function render() {
    if (!backdrop) return;
    var titleEl = backdrop.querySelector('.om-title');
    var subEl = backdrop.querySelector('.om-subtitle');
    var body = backdrop.querySelector('#om-body');
    body.textContent = '';

    if (!activeOpening) {
      titleEl.textContent = T('En İyi Açılış Matları', 'Best Opening Mates');
      subEl.textContent = T('İzle, öğren ve tahtada kendin dene', 'Watch, learn and practice on the board');
      renderList(body);
    } else {
      titleEl.textContent = isEN() ? activeOpening.nameEn : activeOpening.nameTr;
      subEl.textContent = activeOpening.movesCount + ' ' + T('Hamle', 'Moves') + ' • ' + diffLabel(activeOpening.diff) + ' • ' + (activeOpening.playerSide === 'w' ? T('Beyaz ile oyna', 'Play as White') : T('Siyah ile oyna', 'Play as Black'));
      renderTrainer(body);
    }
  }

  function renderList(body) {
    var done = loadDone();
    var grid = el('div', 'om-grid');
    OPENINGS.forEach(function (op) {
      var card = el('button', 'om-card' + (done[op.id] ? ' done' : ''));
      card.type = 'button';

      var top = el('div', 'om-card-top');
      top.appendChild(el('div', 'om-card-icon', op.icon));
      if (done[op.id]) top.appendChild(el('span', 'om-done-badge', '✓ ' + T('Tamamlandı', 'Done')));
      card.appendChild(top);

      var nameWrap = el('div');
      nameWrap.appendChild(el('div', 'om-card-name', isEN() ? op.nameEn : op.nameTr));
      nameWrap.appendChild(el('div', 'om-card-en', isEN() ? op.nameTr : op.nameEn));
      card.appendChild(nameWrap);

      var meta = el('div', 'om-card-meta');
      meta.appendChild(el('span', 'om-pill moves', op.movesCount + ' ' + T('Hamle', 'Moves')));
      meta.appendChild(el('span', 'om-pill diff-' + op.diff, diffLabel(op.diff)));
      meta.appendChild(el('span', 'om-pill ' + (op.playerSide === 'w' ? 'side-w' : 'side-b'), op.playerSide === 'w' ? '♔ ' + T('Beyaz', 'White') : '♚ ' + T('Siyah', 'Black')));
      card.appendChild(meta);

      card.onclick = function () {
        activeOpening = op;
        mode = 'watch';
        ply = 0;
        flipped = op.playerSide === 'b';
        selectedSq = null;
        hintShown = false;
        wrongWarn = false;
        clearReplyTimer();
        render();
      };
      grid.appendChild(card);
    });
    body.appendChild(grid);
  }

  function startPracticeMode() {
    clearReplyTimer();
    mode = 'practice';
    ply = 0;
    flipped = activeOpening.playerSide === 'b';
    selectedSq = null;
    hintShown = false;
    wrongWarn = false;
    render();
    // Eğer oyuncu siyahsa beyazın ilk hamlesini otomatik oyna
    if (activeOpening.playerSide === 'b' && activeOpening.plies.length > 0) {
      queueOpponentMove();
    }
  }

  function queueOpponentMove() {
    clearReplyTimer();
    if (!activeOpening || ply >= activeOpening.plies.length) return;
    replyTimer = setTimeout(function () {
      if (!activeOpening || mode !== 'practice' || ply >= activeOpening.plies.length) return;
      var stage = backdrop && backdrop.querySelector('.om-board-stage');
      var boardEl = backdrop && backdrop.querySelector('.om-board');
      var nextPly = activeOpening.plies[ply];
      var st = stateAtPly(activeOpening, ply);
      var f = sqRC(nextPly.uci.slice(0, 2));
      var pieceCode = st.b[f[0]][f[1]];
      if (stage && boardEl && pieceCode) {
        animateSlide(boardEl, stage, nextPly.uci, pieceCode, flipped, function () {
          ply++;
          var after = stateAtPly(activeOpening, ply);
          playMoveSound({ captured: after.last && after.last.captured, san: nextPly.san });
          selectedSq = null;
          hintShown = false;
          wrongWarn = false;
          render();
        });
      } else {
        ply++;
        render();
      }
    }, 520);
  }

  function renderTrainer(body) {
    var op = activeOpening;
    var st = stateAtPly(op, ply);
    var totalPlies = op.plies.length;
    var isPlayerTurn = (st.w ? 'w' : 'b') === op.playerSide;
    var expected = ply < totalPlies ? op.plies[ply] : null;
    var practiceDone = mode === 'practice' && st.isMate;

    // Üst çubuk: Listeye Dön + Tahtayı Çevir
    var topbar = el('div', 'om-topbar');
    var backBtn = el('button', 'om-btn', '← ' + T('Listeye Dön', 'Back to List'));
    backBtn.type = 'button';
    backBtn.onclick = function () { clearReplyTimer(); activeOpening = null; render(); };
    topbar.appendChild(backBtn);

    var flipBtn = el('button', 'om-btn', '⇅ ' + T('Çevir', 'Flip'));
    flipBtn.type = 'button';
    flipBtn.onclick = function () { flipped = !flipped; render(); };
    topbar.appendChild(flipBtn);
    body.appendChild(topbar);

    // Mod seçici: Adım Adım İzle / Kendin Dene
    var tabs = el('div', 'om-mode-tabs');
    var wTab = el('button', 'om-mode-tab' + (mode === 'watch' ? ' active' : ''), '👁 ' + T('Adım Adım İzle', 'Watch Step-by-Step'));
    wTab.type = 'button';
    wTab.onclick = function () {
      clearReplyTimer();
      mode = 'watch';
      selectedSq = null;
      hintShown = false;
      wrongWarn = false;
      render();
    };
    var pTab = el('button', 'om-mode-tab' + (mode === 'practice' ? ' active' : ''), '🎯 ' + T('Kendin Dene', 'Practice Yourself'));
    pTab.type = 'button';
    pTab.onclick = startPracticeMode;
    tabs.appendChild(wTab);
    tabs.appendChild(pTab);
    body.appendChild(tabs);

    // İlerleme çubuğu
    var prog = el('div', 'om-progress');
    var fill = el('div', 'om-progress-fill');
    fill.style.width = Math.round((ply / totalPlies) * 100) + '%';
    prog.appendChild(fill);
    body.appendChild(prog);

    // Tahta sahnesi
    var stage = el('div', 'om-board-stage');
    var board = el('div', 'om-board');
    var legalTargets = [];
    if (mode === 'practice' && selectedSq) {
      var src = sqRC(selectedSq);
      legalTargets = legalFrom(st.b, src[0], src[1], st.w).map(function (rc) { return rcSq(rc[0], rc[1]); });
    }
    var checkedKingSq = st.isCheck ? (function () { var k = findK(st.b, st.w); return k ? rcSq(k[0], k[1]) : null; })() : null;
    var hintFrom = (mode === 'practice' && hintShown && expected) ? expected.uci.slice(0, 2) : null;
    var hintTo = (mode === 'practice' && hintShown && expected) ? expected.uci.slice(2, 4) : null;

    for (var vr = 0; vr < 8; vr++) {
      for (var vc = 0; vc < 8; vc++) {
        var r = flipped ? 7 - vr : vr;
        var c = flipped ? 7 - vc : vc;
        var sqName = rcSq(r, c);
        var cls = 'om-sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        if (st.last && (sqName === st.last.from || sqName === st.last.to)) cls += ' last';
        if (selectedSq === sqName) cls += ' sel';
        if (hintFrom === sqName) cls += ' hint-from';
        if (hintTo === sqName) cls += ' hint-to';
        if (checkedKingSq === sqName) cls += st.isMate ? ' mate' : ' check';

        var cell = el('div', cls);
        cell.setAttribute('data-sq', sqName);

        if (vc === 0) cell.appendChild(el('span', 'om-coord-r', String(8 - r)));
        if (vr === 7) cell.appendChild(el('span', 'om-coord-f', String.fromCharCode(97 + c)));

        var p = st.b[r][c];
        if (p) {
          cell.appendChild(el('span', 'om-piece ' + (isW(p) ? 'w' : 'b'), PIECE_SYM[p]));
        }
        if (legalTargets.indexOf(sqName) >= 0) {
          cell.appendChild(el('span', 'om-dot' + (p ? ' cap' : '')));
        }

        if (mode === 'practice' && !st.isMate && isPlayerTurn) {
          (function (clickedSq, pieceHere) {
            cell.addEventListener('click', function () {
              if (animating) return;
              if (selectedSq && legalTargets.indexOf(clickedSq) >= 0) {
                var attempted = selectedSq + clickedSq;
                if (expected && attempted === expected.uci) {
                  // Doğru hamle!
                  var srcRC = sqRC(selectedSq);
                  var movedPiece = st.b[srcRC[0]][srcRC[1]];
                  selectedSq = null;
                  hintShown = false;
                  wrongWarn = false;
                  animateSlide(board, stage, attempted, movedPiece, flipped, function () {
                    ply++;
                    var after = stateAtPly(op, ply);
                    playMoveSound({ captured: after.last && after.last.captured, san: expected.san });
                    if (after.isMate) {
                      markDone(op.id);
                      render();
                      var stg = backdrop.querySelector('.om-board-stage');
                      if (stg) spawnConfetti(stg);
                    } else {
                      render();
                      queueOpponentMove();
                    }
                  });
                } else {
                  // Yanlış hamle!
                  wrongWarn = true;
                  selectedSq = null;
                  render();
                  var stg2 = backdrop.querySelector('.om-board-stage');
                  if (stg2) {
                    stg2.classList.remove('shake');
                    stg2.offsetWidth;
                    stg2.classList.add('shake');
                  }
                }
                return;
              }
              if (pieceHere && (isW(pieceHere) === st.w)) {
                selectedSq = (selectedSq === clickedSq) ? null : clickedSq;
              } else {
                selectedSq = null;
              }
              render();
            });
          })(sqName, p);
        }
        board.appendChild(cell);
      }
    }
    stage.appendChild(board);
    body.appendChild(stage);

    if (mode === 'watch') {
      // Adım Adım İzle butonları
      var ctrls = el('div', 'om-controls');
      var prevBtn = el('button', 'om-btn', '◀ ' + T('Önceki Hamle', 'Previous Move'));
      prevBtn.type = 'button';
      prevBtn.disabled = ply <= 0;
      prevBtn.onclick = function () {
        if (ply <= 0 || animating) return;
        ply--;
        playMoveSound({});
        render();
      };
      var nextBtn = el('button', 'om-btn om-btn-primary', T('Sonraki Hamle', 'Next Move') + ' ▶');
      nextBtn.type = 'button';
      nextBtn.disabled = ply >= totalPlies;
      nextBtn.onclick = function () {
        if (ply >= totalPlies || animating) return;
        var np = op.plies[ply];
        var f = sqRC(np.uci.slice(0, 2));
        var pieceCode = st.b[f[0]][f[1]];
        animateSlide(board, stage, np.uci, pieceCode, flipped, function () {
          ply++;
          var after = stateAtPly(op, ply);
          playMoveSound({ captured: after.last && after.last.captured, san: np.san });
          render();
          if (after.isMate) {
            var stg = backdrop.querySelector('.om-board-stage');
            if (stg) spawnConfetti(stg);
          }
        });
      };
      ctrls.appendChild(prevBtn);
      ctrls.appendChild(nextBtn);
      body.appendChild(ctrls);

      // Açıklama kutusu
      var info = el('div', 'om-info' + (st.isMate ? ' ok' : ''));
      var ih = el('div', 'om-info-head');
      ih.appendChild(el('span', 'om-move-tag', ply > 0 ? op.plies[ply - 1].san : T('Başlangıç', 'Start')));
      ih.appendChild(el('span', '', ply + ' / ' + totalPlies));
      info.appendChild(ih);
      var txt = ply === 0
        ? (isEN() ? op.descEn : op.descTr)
        : (isEN() ? op.plies[ply - 1].en : op.plies[ply - 1].tr);
      info.appendChild(el('p', 'om-info-text', txt));
      body.appendChild(info);
    } else {
      // Kendin Dene (Pratik) modu — açıklama gizli!
      var pInfo = el('div', 'om-info' + (practiceDone ? ' ok' : (wrongWarn ? ' warn' : '')));
      var ph = el('div', 'om-info-head');
      ph.appendChild(el('span', 'om-move-tag', practiceDone ? T('MAT! 🎉', 'MATE! 🎉') : T('Pratik', 'Practice')));
      ph.appendChild(el('span', '', ply + ' / ' + totalPlies));
      pInfo.appendChild(ph);

      if (practiceDone) {
        pInfo.appendChild(el('p', 'om-info-text', T(
          'Tebrikler! "' + op.nameTr + '" matını başarıyla tamamladın!',
          'Congratulations! You completed ' + op.nameEn + '!'
        )));
      } else if (wrongWarn) {
        pInfo.appendChild(el('p', 'om-info-text', T(
          'Bu hamle doğru değil, ipucu ister misin?',
          'That move is not right. Would you like a hint?'
        )));
        var ia = el('div', 'om-info-actions');
        var hb = el('button', 'om-btn om-btn-hint', '💡 ' + T('İpucu', 'Hint'));
        hb.type = 'button';
        hb.onclick = function () { hintShown = true; render(); };
        ia.appendChild(hb);
        pInfo.appendChild(ia);
      } else if (!isPlayerTurn) {
        pInfo.appendChild(el('p', 'om-info-text', T('Rakip düşünüyor…', 'Opponent is playing…')));
      } else {
        pInfo.appendChild(el('p', 'om-info-text', T(
          'Sıradaki doğru hamleyi tahtada oyna!',
          'Play the next correct move on the board!'
        )));
        if (!hintShown) {
          var ia2 = el('div', 'om-info-actions');
          var hb2 = el('button', 'om-btn om-btn-hint', '💡 ' + T('İpucu', 'Hint'));
          hb2.type = 'button';
          hb2.onclick = function () { hintShown = true; render(); };
          ia2.appendChild(hb2);
          pInfo.appendChild(ia2);
        } else if (expected) {
          pInfo.appendChild(el('p', 'om-info-text', T(
            'Vurgulanan taşı sarı kareye oynat.',
            'Move the highlighted piece to the glowing square.'
          )));
        }
      }
      body.appendChild(pInfo);
    }

    // Her zaman erişilebilir alt butonlar: Tekrar Dene & Listeye Dön
    var footer = el('div', 'om-footer-actions');
    var retryBtn = el('button', 'om-btn', '↻ ' + T('Tekrar Dene', 'Try Again'));
    retryBtn.type = 'button';
    retryBtn.onclick = function () {
      clearReplyTimer();
      ply = 0;
      selectedSq = null;
      hintShown = false;
      wrongWarn = false;
      render();
      if (mode === 'practice' && op.playerSide === 'b') queueOpponentMove();
    };
    var listBtn = el('button', 'om-btn', '☰ ' + T('Listeye Dön', 'Opening List'));
    listBtn.type = 'button';
    listBtn.onclick = function () { clearReplyTimer(); activeOpening = null; render(); };
    footer.appendChild(retryBtn);
    footer.appendChild(listBtn);
    body.appendChild(footer);
  }

  function updateFabLabel() {
    if (!fab) return;
    fab.innerHTML = '<span class="om-crown">♔</span>' + T('Açılış Matları', 'Opening Mates');
  }

  function mount() {
    if (document.getElementById('om-fab-btn')) return;
    fab = el('button', 'om-fab');
    fab.id = 'om-fab-btn';
    fab.type = 'button';
    updateFabLabel();
    fab.setAttribute('aria-label', T('En İyi Açılış Matları', 'Best Opening Mates'));
    fab.onclick = openModal;
    document.body.appendChild(fab);

    // Dil değişiminde buton etiketini güncelle
    var origCh = window.__chLang;
    if (typeof origCh === 'function' && !window.__omWrappedLang) {
      window.__omWrappedLang = true;
      window.__chLang = function (v) {
        var r = origCh.apply(this, arguments);
        setTimeout(updateFabLabel, 80);
        return r;
      };
    }
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
  else mount();

  window.SatrancOpenings = {
    open: openModal,
    close: closeModal,
    list: OPENINGS
  };
})();
