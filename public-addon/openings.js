/* Satranç — En İyi Açılış Matları, Karşı Savunmalar & Varyasyonlar (Öğretici + Pratik) */
(function () {
  if (window.__satrancOpeningsLoaded) return;
  window.__satrancOpeningsLoaded = true;

  var DONE_KEY = 'satranc-openings-done-v2';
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
  function markDone(opId, varId) {
    var d = loadDone();
    d[opId + ':' + varId] = true;
    try { localStorage.setItem(DONE_KEY, JSON.stringify(d)); } catch (e) {}
  }

  /* 6 Açılış + 17 Doğrulanmış Hat (Mat, Karşı Savunma ve Varyasyonlar) */
  var OPENINGS = [
    {
      id: 'scholars',
      icon: '♛',
      nameTr: 'Çoban Matı',
      nameEn: "Scholar's Mate",
      movesCount: 4,
      diff: 'easy',
      playerSide: 'w',
      variations: [
        {
          id: 'main',
          kind: 'mate',
          labelTr: 'Mat Hattı',
          labelEn: 'Mate Line',
          playerSide: 'w',
          isMateLine: true,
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
          id: 'atk_g6',
          kind: 'attack_var',
          labelTr: 'Saldırı A (3... g6)',
          labelEn: 'Attack A (3... g6)',
          playerSide: 'w',
          isMateLine: false,
          blockedMate: true,
          deviationPly: 5,
          attackPlanTr: 'Rakip 3... g6 ile matı engelledi. Veziri f3 karesine çekip f7/h7 baskısını sürdür veya Af3/Fc4 ile gelişim üstünlüğünü koru.',
          attackPlanEn: 'Opponent blocked mate with 3... g6. Retreat the queen to f3 to keep f7/h7 pressure or develop with Nf3/Bc4.',
          descTr: 'Saldırı Notu: Rakip 3... g6 ile savunursa veziri geri çekip f7/h7 baskısını sürdür veya merkezden fil-at kombinasyonuna geç.',
          descEn: 'Attack Note: If Black defends with 3... g6, retreat the queen to maintain f7/h7 pressure and keep developing.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Merkez piyonuyla başla, vezir ve filin önünü aç.', en: 'Open the center for queen and bishop.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah merkezde yanıt verir.', en: 'Black replies in the center.' },
            { uci: 'd1h5', san: '2. Vh5', tr: 'Vezir e5 ve f7 karelerine baskı kurar.', en: 'Queen pressures e5 and f7.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah e5 piyonunu atla korur.', en: 'Black defends e5.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'Fil f7 karesine nişan alır; mat tehdidi doğar.', en: 'Bishop targets f7, threatening mate.' },
            { uci: 'g7g6', san: '3... g6', tr: 'SAPMA NOKTASI! Siyah matı engelledi ve vezire saldırdı.', en: 'DEVIATION POINT! Black blocks mate and attacks the queen.' },
            { uci: 'h5f3', san: '4. Vf3', tr: 'Veziri f3 karesine çekerek f7 mat tehdidini yeniden kur!', en: 'Retreat to f3 to renew the f7 mate threat!' },
            { uci: 'g8f6', san: '4... Af6', tr: 'Siyah f7 karesini atla kapatır.', en: 'Black blocks the f7 threat with the knight.' },
            { uci: 'g1e2', san: '5. Ae2', tr: 'Saldırı devam planı: Af3/d3 ve kısa rok ile merkezde sağlam üstünlük kur.', en: 'Continuation plan: develop Ne2/d3 and castle safely.' }
          ]
        },
        {
          id: 'atk_qe7',
          kind: 'attack_var',
          labelTr: 'Saldırı B (3... Ve7)',
          labelEn: 'Attack B (3... Qe7)',
          playerSide: 'w',
          isMateLine: false,
          blockedMate: true,
          deviationPly: 5,
          attackPlanTr: 'Rakip 3... Ve7 ile f7 karesini korudu. 4. Af3 ile gelişimi hızlandır, ardından kısa rok ve merkez kontrolüyle üstünlüğü sürdür.',
          attackPlanEn: 'Opponent defended f7 with 3... Qe7. Speed up development with 4. Nf3, then castle and control the center.',
          descTr: 'Saldırı Notu: Rakip 3... Ve7 ile veziri korursa 4. Af3 ile gelişimi hızlandır ve kısa rok/merkez kontrolüne geç.',
          descEn: 'Attack Note: Against 3... Qe7, accelerate development with 4. Nf3 and aim for kingside castling.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Merkez piyonuyla başla.', en: 'Open with the king pawn.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah merkezde eşitlik arar.', en: 'Black contests the center.' },
            { uci: 'd1h5', san: '2. Vh5', tr: 'Erken vezir baskısı.', en: 'Early queen pressure.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah e5 piyonunu korur.', en: 'Black protects e5.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'f7 mat tehdidi.', en: 'Threatens Qxf7#.' },
            { uci: 'd8e7', san: '3... Ve7', tr: 'SAPMA NOKTASI! Siyah vezirle hem f7 hem e5 karesini korudu.', en: 'DEVIATION POINT! Black defends f7 and e5 with the queen.' },
            { uci: 'g1f3', san: '4. Af3', tr: 'Gelişimi hızlandır! Siyah filinin önünü kapattığı için rahat oyun elde edersin.', en: 'Accelerate development! Black blocked their own bishop.' },
            { uci: 'g8f6', san: '4... Af6', tr: 'Siyah vezire saldırarak gelişir.', en: 'Black attacks the queen.' },
            { uci: 'h5h4', san: '5. Vh4', tr: 'Veziri güvene al; kısa rok ve d3 ile güçlü merkez planı hazır.', en: 'Keep the queen active and prepare castling with d3.' }
          ]
        },
        {
          id: 'atk_classic',
          kind: 'attack_var',
          labelTr: 'Saldırı C (Fc4 + Af3 + Ag5)',
          labelEn: 'Attack C (Bc4 + Nf3 + Ng5)',
          playerSide: 'w',
          isMateLine: false,
          blockedMate: false,
          deviationPly: 2,
          attackPlanTr: 'Klasik fil-at saldırısı: 4. Ag5 ile f7 karesine çifte baskı kur (Fried Liver / Traxler öncesi saldırı fikri).',
          attackPlanEn: 'Classical bishop-knight attack: double up on f7 with 4. Ng5 (pre-Fried Liver / Traxler attack).',
          descTr: 'Saldırı Notu: Klasik Fil + At Alternatifi — 2. Fc4, 3. Af3, 4. Ag5 ile f7 karesine çifte baskı.',
          descEn: 'Attack Note: Classical Bishop + Knight alternative — 2. Bc4, 3. Nf3, 4. Ng5 doubling on f7.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Merkez piyonuyla başla.', en: 'Start with e4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah e5 oynar.', en: 'Black plays e5.' },
            { uci: 'f1c4', san: '2. Fc4', tr: 'SAPMA NOKTASI! Erken vezir yerine fili f7 çaprazına geliştir.', en: 'DEVIATION POINT! Develop the bishop first instead of the queen.' },
            { uci: 'g8f6', san: '2... Af6', tr: 'Siyah merkezdeki e4 piyonuna baskı yapar.', en: 'Black attacks e4.' },
            { uci: 'g1f3', san: '3. Af3', tr: 'Atı geliştirerek e5 piyonunu hedef al.', en: 'Develop the knight and attack e5.' },
            { uci: 'b8c6', san: '3... Ac6', tr: 'Siyah e5 piyonunu korur.', en: 'Black defends e5.' },
            { uci: 'f3g5', san: '4. Ag5!', tr: 'Fil ve at f7 karesine çifte baskı kurdu! Fried Liver saldırısının temeli.', en: 'Bishop and knight double on f7! The heart of the Fried Liver Attack.' }
          ]
        },
        {
          id: 'def_g6',
          kind: 'defense',
          labelTr: 'Savunma (3... g6!)',
          labelEn: 'Defense (3... g6!)',
          playerSide: 'b',
          isMateLine: false,
          descTr: 'Çoban matını durdurmanın en etkili yolu: 3... g6! ile veziri kovala ve ardından Af6 ile geliş.',
          descEn: 'The best defense: kick the queen with 3... g6! and develop with Nf6.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz merkez piyonuyla başlar.', en: 'White opens with the king pawn.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah merkezde eşitlik sağlar.', en: 'Black contests the center.' },
            { uci: 'd1h5', san: '2. Vh5', tr: 'Beyaz erken vezir çıkarak çoban matı kurmaya çalışır.', en: 'White brings out the queen early.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Önce e5 piyonunu atla koru! (Hemen g6 oynarsan Vxe5+ gelir.)', en: 'Defend e5 first! (Immediate g6 drops e5 with check.)' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'Beyaz f7 matını tehdit ediyor.', en: 'White threatens mate on f7.' },
            { uci: 'g7g6', san: '3... g6!', tr: 'HARİKA SAVUNMA! Hem f7 yolunu kapatır hem de beyaz vezire saldırır.', en: 'GREAT DEFENSE! Blocks the mate and kicks the queen.' },
            { uci: 'h5f3', san: '4. Vf3', tr: 'Beyaz veziri geri çekip tekrar f7 karesine bakar.', en: 'White retreats the queen to aim at f7 again.' },
            { uci: 'g8f6', san: '4... Af6!', tr: 'Siyah atı geliştirerek f7 tehdidini tamamen bitirir ve tempo kazanır!', en: 'Black develops the knight, ending the threat with tempo!' }
          ]
        },
        {
          id: 'def_qe7',
          kind: 'variation',
          labelTr: 'Savunma (3... Ve7)',
          labelEn: 'Defense (3... Qe7)',
          playerSide: 'b',
          isMateLine: false,
          descTr: 'Şah kanadında zayıflık yaratmadan vezirle f7 karesini koruyan sağlam alternatif savunma.',
          descEn: 'A solid alternative defending f7 with the queen without weakening g6.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz e4 ile başlar.', en: 'White plays e4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah e5 ile yanıtlar.', en: 'Black replies e5.' },
            { uci: 'd1h5', san: '2. Vh5', tr: 'Erken vezir saldırısı.', en: 'Early queen attack.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah e5 piyonunu korur.', en: 'Black guards e5.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'Mat tehdidi oluştu.', en: 'White threatens Qxf7#.' },
            { uci: 'd8e7', san: '3... Ve7!', tr: 'Vezir hem f7 hem de e5 karesini korur; g6 piyonuna dokunulmaz.', en: 'The queen guards both f7 and e5 solidly.' },
            { uci: 'g1f3', san: '4. Af3', tr: 'Beyaz gelişmeye çalışır.', en: 'White develops the knight.' },
            { uci: 'g8f6', san: '4... Af6!', tr: 'Siyah vezire saldırarak gelişir ve üstünlüğü alır!', en: 'Black attacks the queen with rapid development!' }
          ]
        },
        {
          id: 'var_bc4',
          kind: 'variation',
          labelTr: 'Saldırı (2. Fc4)',
          labelEn: 'Attack (2. Bc4)',
          playerSide: 'w',
          isMateLine: true,
          descTr: 'Aynı çoban matı tuzağını önce fili (2. Fc4), sonra veziri (3. Vh5) çıkarak kur!',
          descEn: 'Set the exact same mate trap by developing the bishop (2. Bc4) before the queen!',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Merkez açılışı.', en: 'King pawn opening.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah simetrik yanıt verir.', en: 'Black mirrors with e5.' },
            { uci: 'f1c4', san: '2. Fc4', tr: 'Önce fil çıkarak f7 karesine baskı başlatılır.', en: 'Develop the bishop first to eye f7.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah gelişmeye devam eder.', en: 'Black develops the knight.' },
            { uci: 'd1h5', san: '3. Vh5', tr: 'Şimdi vezir devreye girip 4. Vxf7# matını tehdit eder!', en: 'Now the queen joins to threaten Qxf7#!' },
            { uci: 'g8f6', san: '3... Af6??', tr: 'Siyah vezire saldırır ama f7 piyonunu unutur.', en: 'Black chases the queen and drops f7.' },
            { uci: 'h5f7', san: '4. Vxf7#', tr: 'ŞAH MAT! Fil destekli çoban matı!', en: 'CHECKMATE! Bishop-supported Scholar’s Mate!' }
          ]
        }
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
      variations: [
        {
          id: 'main',
          kind: 'mate',
          labelTr: 'Mat Hattı',
          labelEn: 'Mate Line',
          playerSide: 'b',
          isMateLine: true,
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
          id: 'atk_early',
          kind: 'attack_var',
          labelTr: 'Saldırı (Erken Baskı)',
          labelEn: 'Attack (Early Pressure)',
          playerSide: 'w',
          isMateLine: false,
          blockedMate: true,
          deviationPly: 6,
          attackPlanTr: 'Rakip f7 matını savundu. 4. Ag5 ile d7/f7 çaprazını zorlamaya devam et ve taş üstünlüğü/gelişim avantajını koru.',
          attackPlanEn: 'Opponent defended the f7 mate. Keep pressuring d7/f7 with 4. Ng5 and maintain your development edge.',
          descTr: 'Saldırı Notu: Erken kanat saldırısı — f7 ve d7 çaprazını Ag5 ile zorla.',
          descEn: 'Attack Note: Early flank pressure — challenge the f7 and d7 squares with Ng5.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Merkez piyonuyla başla.', en: 'Open with the king pawn.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah merkezde yanıt verir.', en: 'Black responds in the center.' },
            { uci: 'g1f3', san: '2. Af3', tr: 'Atı geliştirerek e5 piyonuna saldır.', en: 'Develop the knight attacking e5.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah e5 piyonunu korur.', en: 'Black defends e5.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'Fil f7 karesine baskı kurar.', en: 'Bishop targets the weak f7 square.' },
            { uci: 'g8f6', san: '3... Af6', tr: 'Siyah gelişmeye devam eder.', en: 'Black develops the kingside knight.' },
            { uci: 'f3g5', san: '4. Ag5!', tr: 'SAPMA NOKTASI! Vezir matı yerine 4. Ag5 ile d7/f7 çaprazını zorla.', en: 'DEVIATION POINT! Force the f7/d7 squares with 4. Ng5.' }
          ]
        },
        {
          id: 'def_e3',
          kind: 'defense',
          labelTr: 'Savunma (2. e3)',
          labelEn: 'Defense (2. e3)',
          playerSide: 'w',
          isMateLine: false,
          descTr: '1. f3 oynadıktan sonra asla g4 oynama! Merkez piyonunu açarak çaprazı kontrol et.',
          descEn: 'After 1. f3 never play g4! Open the center and reinforce the kingside.',
          plies: [
            { uci: 'f2f3', san: '1. f3', tr: 'Beyaz biraz pasif bir açılış yaptı.', en: 'White started passively with f3.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah Vh4+ tehdidi hazırlıyor.', en: 'Black prepares Qh4+ ideas.' },
            { uci: 'e2e3', san: '2. e3!', tr: 'DOĞRU SAVUNMA! g4 yerine e3 oynayarak f1-a6 ve d1-h5 hatlarını açar.', en: 'SOLID! Avoids weakening g4 and opens lines safely.' },
            { uci: 'd7d5', san: '2... d5', tr: 'Siyah merkezi genişletir.', en: 'Black takes more central space.' },
            { uci: 'g2g3', san: '3. g3!', tr: 'Beyaz h4 karesini tamamen kapatır; mat tehdidi yok olur.', en: 'White shuts down the h4 diagonal completely.' },
            { uci: 'g8f6', san: '3... Af6', tr: 'Normal gelişim oyunu devam eder.', en: 'A normal game continues.' }
          ]
        },
        {
          id: 'var_white3',
          kind: 'variation',
          labelTr: 'Beyaz Mat (3 Hamle)',
          labelEn: 'White Mate (3 Moves)',
          playerSide: 'w',
          isMateLine: true,
          descTr: 'Aynı mat temasının Beyaz ile oynanan 3 hamlelik ters versiyonu!',
          descEn: 'The reversed version where White delivers Fool’s Mate in 3 moves!',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz merkez piyonuyla başlar.', en: 'White opens with e4.' },
            { uci: 'f7f6', san: '1... f6?', tr: 'Siyah şah kanadını tehlikeli biçimde açar.', en: 'Black dangerously weakens the kingside.' },
            { uci: 'd2d4', san: '2. d4', tr: 'Beyaz merkezi tamamen ele geçirir.', en: 'White takes the whole center.' },
            { uci: 'g7g5', san: '2... g5??', tr: 'Siyah h5 karesini tamamen korumasız bıraktı!', en: 'Black leaves the e8-h5 diagonal wide open!' },
            { uci: 'd1h5', san: '3. Vh5#', tr: 'ŞAH MAT! Beyaz vezir 3 hamlede mat etti!', en: 'CHECKMATE! White wins in just 3 moves!' }
          ]
        }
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
      variations: [
        {
          id: 'main',
          kind: 'mate',
          labelTr: 'Mat Hattı (4... g6)',
          labelEn: 'Mate Line (4... g6)',
          playerSide: 'w',
          isMateLine: true,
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
          id: 'atk_dxe5',
          kind: 'attack_var',
          labelTr: 'Sapma (5... dxe5 → 6. Vxg4)',
          labelEn: 'Deviation (5... dxe5 → 6. Qxg4)',
          playerSide: 'w',
          isMateLine: false,
          blockedMate: true,
          deviationPly: 9,
          attackPlanTr: 'Rakip 5... dxe5 ile vezir fedasını reddetti. 6. Vxg4 ile fili (ve piyonu) kazanarak taş üstünlüğü ve açık hat saldırısıyla devam et!',
          attackPlanEn: 'Opponent declined the queen trap with 5... dxe5. Capture the bishop with 6. Qxg4 for a winning material edge and open-file attack!',
          descTr: 'Saldırı Notu: Rakip 5... dxe5 alırsa 6. Vxg4 ile taş kazancı ve açık hat saldırısına geç.',
          descEn: 'Attack Note: If Black captures 5... dxe5, play 6. Qxg4 to win material with an open-file attack.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Merkez piyonuyla başla.', en: 'Open with the king pawn.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah e5 oynar.', en: 'Black plays e5.' },
            { uci: 'g1f3', san: '2. Af3', tr: 'At e5 piyonuna saldırır.', en: 'Knight attacks e5.' },
            { uci: 'd7d6', san: '2... d6', tr: 'Siyah Philidor Savunması ile e5 piyonunu korur.', en: 'Black guards e5 with d6.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'Fil f7 karesine baskı yapar.', en: 'Bishop aims at f7.' },
            { uci: 'c8g4', san: '3... Fg4', tr: 'Siyah atı açmaza alır.', en: 'Black pins the knight.' },
            { uci: 'b1c3', san: '4. Ac3', tr: 'Beyaz bir taş daha geliştirir.', en: 'White develops Nc3.' },
            { uci: 'g7g6', san: '4... g6', tr: 'Siyah yavaş kalır.', en: 'Black plays slowly.' },
            { uci: 'f3e5', san: '5. Axe5!', tr: 'Vezir fedası tuzağı kuruldu!', en: 'Queen sacrifice trap is set!' },
            { uci: 'd6e5', san: '5... dxe5', tr: 'SAPMA NOKTASI! Siyah veziri almak yerine atı aldı.', en: 'DEVIATION POINT! Black declined the queen and took the knight.' },
            { uci: 'd1g4', san: '6. Vxg4!', tr: 'Harika devam! g4 filini alarak net taş üstünlüğü ve açık hat saldırısı elde ettin.', en: 'Great follow-up! Win the g4 bishop and keep the open-file attack.' }
          ]
        },
        {
          id: 'def_dxe5',
          kind: 'defense',
          labelTr: 'Savunma (5... dxe5)',
          labelEn: 'Defense (5... dxe5)',
          playerSide: 'b',
          isMateLine: false,
          descTr: 'Vezir tuzağına düşme! 5. Axe5! hamlesinde veziri almak yerine 5... dxe5 ile atı al.',
          descEn: 'Refuse the queen trap! Capture the knight with 5... dxe5 instead of Bxd1.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz e4 ile başlar.', en: 'White plays e4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah e5 ile yanıtlar.', en: 'Black plays e5.' },
            { uci: 'g1f3', san: '2. Af3', tr: 'Beyaz atı geliştirir.', en: 'White develops Nf3.' },
            { uci: 'd7d6', san: '2... d6', tr: 'Siyah e5 piyonunu korur.', en: 'Black guards e5.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'Fil f7 karesine bakar.', en: 'Bishop aims at f7.' },
            { uci: 'c8g4', san: '3... Fg4', tr: 'Siyah atı açmaza alır.', en: 'Black pins the knight.' },
            { uci: 'b1c3', san: '4. Ac3', tr: 'Beyaz gelişir.', en: 'White develops Nc3.' },
            { uci: 'g7g6', san: '4... g6', tr: 'Siyah fianchetto hazırlar.', en: 'Black prepares Bg7.' },
            { uci: 'f3e5', san: '5. Axe5!', tr: 'Beyaz veziri feda edip mat tuzağını kurdu!', en: 'White offers the queen as bait!' },
            { uci: 'd6e5', san: '5... dxe5!', tr: 'AKILLI SAVUNMA! Veziri alsaydın 2 hamlede mat olurdun. Atı alarak matı önledin!', en: 'SMART DEFENSE! Taking the knight avoids checkmate completely.' },
            { uci: 'd1g4', san: '6. Vxg4', tr: 'Beyaz sadece bir piyon önde; mat yok.', en: 'White only wins a pawn instead of checkmate.' },
            { uci: 'g8f6', san: '6... Af6', tr: 'Siyah gelişerek oyunda kalır.', en: 'Black stays in the game with development.' }
          ]
        },
        {
          id: 'var_h6',
          kind: 'variation',
          labelTr: 'Varyasyon (4... h6?)',
          labelEn: 'Variation (4... h6?)',
          playerSide: 'w',
          isMateLine: true,
          descTr: 'Siyah 4... h6? oynasa bile aynı güzel Legal Matı motifi çalışır!',
          descEn: 'Even if Black plays 4... h6?, the exact same Legal’s Mate works!',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Merkez açılışı.', en: 'King pawn opening.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Simetrik yanıt.', en: 'Symmetric reply.' },
            { uci: 'g1f3', san: '2. Af3', tr: 'At e5 piyonuna saldırır.', en: 'Attacks e5.' },
            { uci: 'd7d6', san: '2... d6', tr: 'Philidor savunması.', en: 'Philidor Defense.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'Fil f7 hedefinde.', en: 'Bishop targets f7.' },
            { uci: 'c8g4', san: '3... Fg4', tr: 'At açmaza alınır.', en: 'Pin on the knight.' },
            { uci: 'b1c3', san: '4. Ac3', tr: 'Beyaz d5 karesini kontrol eder.', en: 'White controls d5.' },
            { uci: 'h7h6', san: '4... h6?', tr: 'Siyah filini korumaya çalışır ama matı unutur.', en: 'Black wastes a tempo with h6.' },
            { uci: 'f3e5', san: '5. Axe5!', tr: 'Vezir fedası!', en: 'Queen sacrifice!' },
            { uci: 'g4d1', san: '5... Fxd1', tr: 'Siyah veziri alır.', en: 'Black accepts the queen.' },
            { uci: 'c4f7', san: '6. Fxf7+', tr: 'Zorunlu şah.', en: 'Forcing check.' },
            { uci: 'e8e7', san: '6... Şe7', tr: 'Tek kaçış karesi.', en: 'Only legal move.' },
            { uci: 'c3d5', san: '7. Ad5#', tr: 'ŞAH MAT! İkinci varyasyonda da aynı güzel mat!', en: 'CHECKMATE! Same gorgeous pattern!' }
          ]
        }
      ]
    },
    {
      id: 'smothered',
      icon: '🐴',
      nameTr: 'Boğmaca Matı',
      nameEn: 'Smothered Mate',
      movesCount: 6,
      diff: 'medium',
      playerSide: 'w',
      variations: [
        {
          id: 'main',
          kind: 'mate',
          labelTr: 'Caro-Kann Matı',
          labelEn: 'Caro-Kann Mate',
          playerSide: 'w',
          isMateLine: true,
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
            { uci: 'b8d7', san: '4... Ad7', tr: 'Siyah g8 atını f6 karesine hazırlamak için atı d7 karesine oynar.', en: 'Black prepares Ngf6 without doubled pawns.' },
            { uci: 'd1e2', san: '5. Ve2', tr: 'Sinsi tuzak! Vezir e hattından şaha bakarak e7 piyonunu açmaza alır.', en: 'A sneaky trap pinning the e7 pawn to the king!' },
            { uci: 'g8f6', san: '5... Agf6??', tr: 'Büyük hata! Siyah e7 piyonunun açmazda olduğunu unutur.', en: 'A blunder forgetting the e7 pawn is pinned.' },
            { uci: 'e4d6', san: '6. Ad6#', tr: 'BOĞMACA MATI! e7 piyonu vezir yüzünden atı alamaz, şah kendi taşlarına sıkıştı!', en: 'SMOTHERED MATE! e7 is pinned by the queen and the king is trapped.' }
          ]
        },
        {
          id: 'atk_e6',
          kind: 'attack_var',
          labelTr: 'Sapma (5... e6)',
          labelEn: 'Deviation (5... e6)',
          playerSide: 'w',
          isMateLine: false,
          blockedMate: true,
          deviationPly: 9,
          attackPlanTr: 'Rakip 5... e6 ile açmazı kapattı. 6. Af3 ile gelişimi hızlandır ve d5/c4 merkez kontrolüyle saldırı avantajını sürdür.',
          attackPlanEn: 'Opponent blocked the pin with 5... e6. Develop with 6. Nf3 and keep central pressure.',
          descTr: 'Saldırı Notu: Rakip 5... e6 ile boğmaca matını engellerse 6. Af3 ile gelişim üstünlüğünü koru.',
          descEn: 'Attack Note: If Black stops the smothered mate with 5... e6, develop with 6. Nf3 and keep your edge.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz merkez piyonuyla başlar.', en: 'White plays e4.' },
            { uci: 'c7c6', san: '1... c6', tr: 'Caro-Kann Savunması.', en: 'Caro-Kann Defense.' },
            { uci: 'd2d4', san: '2. d4', tr: 'Merkez kontrolü.', en: 'Central space.' },
            { uci: 'd7d5', san: '2... d5', tr: 'Siyah merkeze saldırır.', en: 'Black challenges e4.' },
            { uci: 'b1c3', san: '3. Ac3', tr: 'Beyaz e4 piyonunu korur.', en: 'White defends e4.' },
            { uci: 'd5e4', san: '3... dxe4', tr: 'Siyah piyonu alır.', en: 'Black captures.' },
            { uci: 'c3e4', san: '4. Axe4', tr: 'At e4 karesinde merkezleşir.', en: 'Knight centralizes.' },
            { uci: 'b8d7', san: '4... Ad7', tr: 'Siyah diğer atı hazırlar.', en: 'Black prepares Ngf6.' },
            { uci: 'd1e2', san: '5. Ve2', tr: 'Ad6# boğmaca matı tehdidi kuruldu.', en: 'Nd6# threat is set.' },
            { uci: 'e7e6', san: '5... e6', tr: 'SAPMA NOKTASI! Siyah açmazı kapatarak matı engelledi.', en: 'DEVIATION POINT! Black blocks the pin and stops mate.' },
            { uci: 'g1f3', san: '6. Af3', tr: 'Saldırı devam planı: Af3/g3/Fg2 ve kısa rok ile güçlü merkez oyunu.', en: 'Continuation plan: develop Nf3/g3/Bg2 and castle.' }
          ]
        },
        {
          id: 'def_e6',
          kind: 'defense',
          labelTr: 'Savunma (5... e6)',
          labelEn: 'Defense (5... e6)',
          playerSide: 'b',
          isMateLine: false,
          descTr: '5. Ve2 tuzağına karşı 5... e6! oynayarak e hattındaki açmazı hemen kapat.',
          descEn: 'Against 5. Qe2, play 5... e6! to break the e-file pin immediately.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz e4 ile başlar.', en: 'White plays e4.' },
            { uci: 'c7c6', san: '1... c6', tr: 'Caro-Kann Savunması.', en: 'Caro-Kann Defense.' },
            { uci: 'd2d4', san: '2. d4', tr: 'Merkez kontrolü.', en: 'Central space.' },
            { uci: 'd7d5', san: '2... d5', tr: 'Siyah merkeze saldırır.', en: 'Black strikes the center.' },
            { uci: 'b1c3', san: '3. Ac3', tr: 'Beyaz atı çıkar.', en: 'White develops Nc3.' },
            { uci: 'd5e4', san: '3... dxe4', tr: 'Siyah piyonu kırar.', en: 'Black captures.' },
            { uci: 'c3e4', san: '4. Axe4', tr: 'At e4 karesinde.', en: 'Knight centralizes.' },
            { uci: 'b8d7', san: '4... Ad7', tr: 'Siyah diğer atı hazırlar.', en: 'Black prepares Ngf6.' },
            { uci: 'd1e2', san: '5. Ve2', tr: 'Beyaz Ad6# boğmaca matı kurdu!', en: 'White sets the Nd6# trap!' },
            { uci: 'e7e6', san: '5... e6!', tr: 'HARİKA SAVUNMA! d6 karesini ve şahı güvenceye alır; artık Ad6 mat değil!', en: 'GREAT DEFENSE! Stops the pin and secures the king!' },
            { uci: 'g1f3', san: '6. Af3', tr: 'Beyaz normal gelişime döner.', en: 'White returns to normal play.' },
            { uci: 'g8f6', san: '6... Af6', tr: 'Siyah şimdi güvenle gelişebilir!', en: 'Now Black develops Ngf6 safely!' }
          ]
        },
        {
          id: 'var_budapest',
          kind: 'variation',
          labelTr: 'Budapeşte Matı',
          labelEn: 'Budapest Mate',
          playerSide: 'b',
          isMateLine: true,
          descTr: 'Budapeşte Gambitinde Siyah ile oynanan nefis bir 8 hamlelik boğmaca matı!',
          descEn: 'A stunning 8-move smothered mate for Black in the Budapest Gambit!',
          plies: [
            { uci: 'd2d4', san: '1. d4', tr: 'Beyaz d4 ile başlar.', en: 'White plays d4.' },
            { uci: 'g8f6', san: '1... Af6', tr: 'Hint açılışı.', en: 'Indian Defense.' },
            { uci: 'c2c4', san: '2. c4', tr: 'Beyaz c4 sürer.', en: 'White plays c4.' },
            { uci: 'e7e5', san: '2... e5', tr: 'Budapeşte Gambiti!', en: 'Budapest Gambit!' },
            { uci: 'd4e5', san: '3. dxe5', tr: 'Beyaz piyonu alır.', en: 'White takes the pawn.' },
            { uci: 'f6g4', san: '3... Ag4', tr: 'Siyah e5 piyonuna saldırır.', en: 'Black attacks e5.' },
            { uci: 'c1f4', san: '4. Ff4', tr: 'Beyaz filiyle piyonu korur.', en: 'White defends e5.' },
            { uci: 'b8c6', san: '4... Ac6', tr: 'Siyah bir taş daha çıkar.', en: 'Black adds pressure.' },
            { uci: 'g1f3', san: '5. Af3', tr: 'Beyaz e5 karesini bir kez daha korur.', en: 'White defends e5 again.' },
            { uci: 'f8b4', san: '5... Fb4+', tr: 'Siyah şah çeker.', en: 'Black checks on b4.' },
            { uci: 'b1d2', san: '6. Abd2', tr: 'Beyaz atla kapatır.', en: 'White blocks with the knight.' },
            { uci: 'd8e7', san: '6... Ve7', tr: 'Siyah e hattından açmaz hazırlar!', en: 'Black lines up on the e-file!' },
            { uci: 'a2a3', san: '7. a3', tr: 'Beyaz fili kovalıyor.', en: 'White kicks the bishop.' },
            { uci: 'g4e5', san: '7... Agxe5', tr: 'Siyah piyonu geri alır ve tuzak kurulur.', en: 'Black recaptures and sets the trap.' },
            { uci: 'a3b4', san: '8. axb4??', tr: 'Büyük hata! Beyaz e2 piyonunun açmazda olduğunu görmedi.', en: 'Blunder! White forgets the e2 pawn is pinned!' },
            { uci: 'e5d3', san: '8... Ad3#', tr: 'BOĞMACA MATI! e2 piyonu siyah vezir yüzünden atı alamaz!', en: 'SMOTHERED MATE! e2 is pinned by the queen on e7!' }
          ]
        }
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
      variations: [
        {
          id: 'main',
          kind: 'mate',
          labelTr: 'Mat Hattı',
          labelEn: 'Mate Line',
          playerSide: 'b',
          isMateLine: true,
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
          id: 'atk_nxd4',
          kind: 'attack_var',
          labelTr: 'Sapma (4. Axd4)',
          labelEn: 'Deviation (4. Nxd4)',
          playerSide: 'b',
          isMateLine: false,
          blockedMate: true,
          deviationPly: 6,
          attackPlanTr: 'Rakip 4. Axd4 ile tuzağı reddetti. 4... exd4 sonrası c3 hamlesine karşı d6/Vf6/Af6 ile gelişimi tamamla ve merkezde oyunda kal.',
          attackPlanEn: 'Opponent refused the trap with 4. Nxd4. Recapture 4... exd4 and complete development with d6/Nf6.',
          descTr: 'Saldırı Notu: Rakip 4. Axd4 alırsa hızlı gelişim ve merkez mücadelesine geç.',
          descEn: 'Attack Note: If White takes 4. Nxd4, recapture and transition to active development.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz merkez piyonuyla başlar.', en: 'White plays e4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah e5 oynar.', en: 'Black plays e5.' },
            { uci: 'g1f3', san: '2. Af3', tr: 'Beyaz e5 piyonuna saldırır.', en: 'White attacks e5.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah piyonu korur.', en: 'Black defends e5.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'İtalyan Açılışı.', en: 'Italian Game.' },
            { uci: 'c6d4', san: '3... Ad4', tr: 'Blackburn tuzağı kuruldu.', en: 'Trap is set.' },
            { uci: 'f3d4', san: '4. Axd4', tr: 'SAPMA NOKTASI! Beyaz yemi almadı ve atı kırıştı.', en: 'DEVIATION POINT! White avoids the trap and takes the knight.' },
            { uci: 'e5d4', san: '4... exd4', tr: 'Saldırı devam planı: piyonu geri al, ardından d6 ve Af6 ile geliş.', en: 'Continuation plan: recapture with the pawn and develop with d6/Nf6.' }
          ]
        },
        {
          id: 'def_nxd4',
          kind: 'defense',
          labelTr: 'Savunma (4. Axd4!)',
          labelEn: 'Defense (4. Nxd4!)',
          playerSide: 'w',
          isMateLine: false,
          descTr: 'Tuzağı tek hamlede çürüt! e5 piyonu yerine 4. Axd4! ile doğrudan atı al.',
          descEn: 'Refute the trap in one move! Take the knight with 4. Nxd4! instead of Nxe5.',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz e4 ile başlar.', en: 'White plays e4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah e5 oynar.', en: 'Black plays e5.' },
            { uci: 'g1f3', san: '2. Af3', tr: 'Beyaz gelişir.', en: 'White develops Nf3.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah atı çıkar.', en: 'Black plays Nc6.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'İtalyan açılışı.', en: 'Italian Game.' },
            { uci: 'c6d4', san: '3... Ad4', tr: 'Siyah Blackburn tuzağını kuruyor!', en: 'Black sets the trap!' },
            { uci: 'f3d4', san: '4. Axd4!', tr: 'HARİKA SAVUNMA! Zehirli e5 piyonunu almadan tuzağı tamamen bozar.', en: 'REFUTATION! Avoids the poisoned e5 pawn completely.' },
            { uci: 'e5d4', san: '4... exd4', tr: 'Siyah piyonuyla geri alır.', en: 'Black recaptures with the pawn.' },
            { uci: 'c2c3', san: '5. c3!', tr: 'Beyaz merkez piyonuna saldırarak güçlü bir konum kurar.', en: 'White challenges d4 and builds a great center.' },
            { uci: 'd7d6', san: '5... d6', tr: 'Siyah filinin yolunu açar.', en: 'Black opens the bishop.' },
            { uci: 'd1b3', san: '6. Vb3!', tr: 'Beyaz f7 karesine büyük baskı kurar; tüm avantaj Beyazda!', en: 'White pressures f7 with a strong advantage!' },
            { uci: 'd8f6', san: '6... Vf6', tr: 'Siyah savunmaya çekilmek zorunda kalır.', en: 'Black is pushed onto the defensive.' }
          ]
        },
        {
          id: 'var_qe2',
          kind: 'variation',
          labelTr: 'Saldırı (7. Ve2?)',
          labelEn: 'Attack (7. Qe2?)',
          playerSide: 'b',
          isMateLine: false,
          descTr: 'Beyaz 7. Fe2 yerine veziri kapatırsa (7. Ve2??) Siyah atla veziri kazanır!',
          descEn: 'If White blocks with the queen (7. Qe2??), Black wins the queen with Nxe2!',
          plies: [
            { uci: 'e2e4', san: '1. e4', tr: 'Beyaz e4 ile başlar.', en: 'White opens e4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Siyah e5 oynar.', en: 'Black replies e5.' },
            { uci: 'g1f3', san: '2. Af3', tr: 'Beyaz e5 piyonuna saldırır.', en: 'White attacks e5.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'Siyah e5 piyonunu korur.', en: 'Black defends e5.' },
            { uci: 'f1c4', san: '3. Fc4', tr: 'İtalyan açılışı.', en: 'Italian Game.' },
            { uci: 'c6d4', san: '3... Ad4!', tr: 'Blackburn tuzağı kurulur.', en: 'The trap is set.' },
            { uci: 'f3e5', san: '4. Axe5??', tr: 'Beyaz yeme kanar.', en: 'White takes the bait.' },
            { uci: 'd8g5', san: '4... Vg5!', tr: 'At ve g2 piyonuna çifte saldırı.', en: 'Double attack on Ne5 and g2.' },
            { uci: 'e5f7', san: '5. Axf7??', tr: 'Beyaz yanlış karşı saldırıya geçer.', en: 'White miscalculates Nxf7.' },
            { uci: 'g5g2', san: '5... Vxg2', tr: 'Siyah g2 piyonunu alır.', en: 'Black grabs g2.' },
            { uci: 'h1f1', san: '6. Kf1', tr: 'Beyaz kaleyi kaçırır.', en: 'White saves the rook.' },
            { uci: 'g2e4', san: '6... Vxe4+', tr: 'Vezir e4 karesinden şah çeker.', en: 'Check on e4.' },
            { uci: 'd1e2', san: '7. Ve2??', tr: 'Büyük hata! Beyaz matı önleyeyim derken vezirini bırakır.', en: 'Blunder! Blocking with the queen drops it.' },
            { uci: 'd4e2', san: '7... Axe2!', tr: 'VEZİR KAZANILDI! Siyah ezici üstünlükle oyunu kazanır!', en: 'QUEEN WON! Black has a crushing advantage!' }
          ]
        }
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
      variations: [
        {
          id: 'main',
          kind: 'mate',
          labelTr: 'Mat Hattı',
          labelEn: 'Mate Line',
          playerSide: 'b',
          isMateLine: true,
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
        },
        {
          id: 'atk_nc3',
          kind: 'attack_var',
          labelTr: 'Sapma (6. Ac3)',
          labelEn: 'Deviation (6. Nc3)',
          playerSide: 'b',
          isMateLine: false,
          blockedMate: true,
          deviationPly: 10,
          attackPlanTr: 'Rakip 6. Ac3 ile Fc3 açmazından kaçtı. 6... Fb4 ile baskıyı sürdür, 7. Kb1 sonrası veziri 7... Va3 karesine çekerek aktif kal.',
          attackPlanEn: 'Opponent avoided the Bc3 pin with 6. Nc3. Keep pressure with 6... Bb4 and retreat actively with 7... Qa3.',
          descTr: 'Saldırı Notu: Rakip 6. Ac3 oynarsa 6... Fb4 ile baskıyı sürdür.',
          descEn: 'Attack Note: If White plays 6. Nc3, maintain active pressure with 6... Bb4.',
          plies: [
            { uci: 'd2d4', san: '1. d4', tr: 'Beyaz d4 ile başlar.', en: 'White plays d4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Englund Gambiti.', en: 'Englund Gambit.' },
            { uci: 'd4e5', san: '2. dxe5', tr: 'Beyaz piyonu alır.', en: 'White takes.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'e5 piyonuna saldırı.', en: 'Attacks e5.' },
            { uci: 'g1f3', san: '3. Af3', tr: 'Beyaz piyonu korur.', en: 'Defends e5.' },
            { uci: 'd8e7', san: '3... Ve7', tr: 'Vezir b4 şahını hazırlar.', en: 'Prepares Qb4+.' },
            { uci: 'c1f4', san: '4. Ff4', tr: 'Beyaz gelişir.', en: 'Develops bishop.' },
            { uci: 'e7b4', san: '4... Vb4+', tr: 'Çatal şah!', en: 'Triple fork check!' },
            { uci: 'f4d2', san: '5. Fd2', tr: 'Şah kapatılır.', en: 'Blocks check.' },
            { uci: 'b4b2', san: '5... Vxb2', tr: 'b2 piyonu alınır.', en: 'Captures b2.' },
            { uci: 'b1c3', san: '6. Ac3', tr: 'SAPMA NOKTASI! Beyaz 6. Fc3 tuzağına düşmedi.', en: 'DEVIATION POINT! White avoids the 6. Bc3 pin trap.' },
            { uci: 'f8b4', san: '6... Fb4', tr: 'Saldırı devam planı: c3 atını açmaza alıp aktif baskıyı sürdür.', en: 'Continuation plan: pin the c3 knight and keep pressure.' }
          ]
        },
        {
          id: 'def_nc3',
          kind: 'defense',
          labelTr: 'Savunma (6. Ac3!)',
          labelEn: 'Defense (6. Nc3!)',
          playerSide: 'w',
          isMateLine: false,
          descTr: '6. Fc3 tuzağına düşme! 6. Ac3! ve 7. Kb1! ile siyah veziri kovala ve oyunu kazan.',
          descEn: 'Avoid 6. Bc3! Play 6. Nc3! and 7. Rb1! to drive away the black queen.',
          plies: [
            { uci: 'd2d4', san: '1. d4', tr: 'Beyaz d4 ile başlar.', en: 'White opens d4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Englund Gambiti.', en: 'Englund Gambit.' },
            { uci: 'd4e5', san: '2. dxe5', tr: 'Piyon kabul edilir.', en: 'White takes.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'e5 piyonuna saldırı.', en: 'Attacks e5.' },
            { uci: 'g1f3', san: '3. Af3', tr: 'Piyon savunulur.', en: 'Defends e5.' },
            { uci: 'd8e7', san: '3... Ve7', tr: 'Vezir b4 şahını hazırlar.', en: 'Prepares Qb4+.' },
            { uci: 'c1f4', san: '4. Ff4', tr: 'Beyaz gelişir.', en: 'Develops bishop.' },
            { uci: 'e7b4', san: '4... Vb4+', tr: 'Çatal şah!', en: 'Triple fork check!' },
            { uci: 'f4d2', san: '5. Fd2', tr: 'Şah kapatılır.', en: 'Blocks check.' },
            { uci: 'b4b2', san: '5... Vxb2', tr: 'Siyah b2 piyonunu alır.', en: 'Black takes b2.' },
            { uci: 'b1c3', san: '6. Ac3!', tr: 'HARİKA SAVUNMA! Fil açmaza girmeden vezir tehdidini ve kaleyi yönetir.', en: 'BEST MOVE! Avoids the Bc3 pin and prepares Rb1.' },
            { uci: 'f8b4', san: '6... Fb4', tr: 'Siyah ata baskı yapar.', en: 'Black pins Nc3.' },
            { uci: 'a1b1', san: '7. Kb1!', tr: 'Kale kaçıp vezire saldırır; Beyaz büyük avantaj elde eder!', en: 'Rook escapes attacking the queen — huge edge for White!' },
            { uci: 'b2a3', san: '7... Va3', tr: 'Siyah vezir geri çekilmek zorunda.', en: 'Black’s queen must retreat.' }
          ]
        },
        {
          id: 'var_qd5',
          kind: 'variation',
          labelTr: 'Erken Savunma (4. Vd5)',
          labelEn: 'Early Refute (4. Qd5)',
          playerSide: 'w',
          isMateLine: false,
          descTr: 'Çatala hiç izin vermemek için 4. Ff4 yerine doğrudan 4. Vd5! ile merkezi tut.',
          descEn: 'Prevent the entire Qb4+ fork with 4. Qd5! right away.',
          plies: [
            { uci: 'd2d4', san: '1. d4', tr: 'Beyaz d4 ile başlar.', en: 'White plays d4.' },
            { uci: 'e7e5', san: '1... e5', tr: 'Englund Gambiti.', en: 'Englund Gambit.' },
            { uci: 'd4e5', san: '2. dxe5', tr: 'Piyon alınır.', en: 'Takes pawn.' },
            { uci: 'b8c6', san: '2... Ac6', tr: 'e5 hedeflenir.', en: 'Targets e5.' },
            { uci: 'g1f3', san: '3. Af3', tr: 'Piyon korunur.', en: 'Defends e5.' },
            { uci: 'd8e7', san: '3... Ve7', tr: 'Siyah Vb4+ planlıyor.', en: 'Black plans Qb4+.' },
            { uci: 'd1d5', san: '4. Vd5!', tr: 'AKILLI VARYASYON! Hem e5 piyonunu korur hem de b4 şahını tamamen engeller.', en: 'Clever move defending e5 and stopping Qb4+!' },
            { uci: 'f7f6', san: '4... f6', tr: 'Siyah e5 piyonunu sökmeye çalışır.', en: 'Black tries to undermine e5.' },
            { uci: 'e5f6', san: '5. exf6', tr: 'Beyaz piyonu alır.', en: 'White trades pawns.' },
            { uci: 'g8f6', san: '5... Af6', tr: 'Siyah vezire saldırır.', en: 'Black hits the queen.' },
            { uci: 'd5d1', san: '6. Vd1', tr: 'Beyaz piyon fazlasıyla güvenli konuma çekilir!', en: 'White retreats safely with a clean extra pawn!' }
          ]
        }
      ]
    }
  ];

  /* --- Minimal Satranç Motoru --- */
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

  function stateAtPly(variation, plyCount) {
    var st = parseFen(START_FEN);
    var last = null;
    for (var i = 0; i < plyCount; i++) {
      var u = variation.plies[i].uci;
      var f = sqRC(u.slice(0, 2)), t = sqRC(u.slice(2, 4));
      var cap = st.b[t[0]][t[1]];
      st.b[t[0]][t[1]] = st.b[f[0]][f[1]];
      st.b[f[0]][f[1]] = null;
      st.w = !st.w;
      last = { from: u.slice(0, 2), to: u.slice(2, 4), captured: cap, san: variation.plies[i].san };
    }
    var chk = inCheck(st.b, st.w);
    return {
      b: st.b,
      w: st.w,
      last: last,
      isCheck: chk,
      isFinished: plyCount === variation.plies.length,
      isMate: !!(variation.isMateLine && plyCount === variation.plies.length && chk)
    };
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
  function kindIcon(kind) {
    if (kind === 'defense') return '🛡';
    if (kind === 'attack_var') return '🔥';
    if (kind === 'variation') return '🔀';
    return '⚔';
  }

  var backdrop = null, fab = null;
  var activeOpening = null;
  var activeVarIdx = 0;
  var mode = 'watch'; // 'watch' | 'practice'
  var ply = 0;
  var flipped = false;
  var selectedSq = null;
  var hintShown = false;
  var wrongWarn = false;
  var replyTimer = null;
  var animating = false;

  function curVar() {
    if (!activeOpening) return null;
    return activeOpening.variations[activeVarIdx] || activeOpening.variations[0];
  }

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

  function animateSlide(boardEl, stageEl, uci, pieceCode, onDone) {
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
    mover.getBoundingClientRect();
    mover.style.transform = 'translate(' + (tr.left - fr.left) + 'px, ' + (tr.top - fr.top) + 'px)';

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
      subEl.textContent = T('Matlar, karşı savunmalar ve varyasyonlar', 'Mates, counter-defenses & variations');
      renderList(body);
    } else {
      var v = curVar();
      titleEl.textContent = isEN() ? activeOpening.nameEn : activeOpening.nameTr;
      subEl.textContent = (isEN() ? v.labelEn : v.labelTr) + ' • ' + (v.playerSide === 'w' ? T('Beyaz ile oyna', 'Play as White') : T('Siyah ile oyna', 'Play as Black'));
      renderTrainer(body);
    }
  }

  function renderList(body) {
    var done = loadDone();
    var grid = el('div', 'om-grid');
    OPENINGS.forEach(function (op) {
      var doneCount = op.variations.filter(function (v) { return !!done[op.id + ':' + v.id]; }).length;
      var allDone = doneCount === op.variations.length;
      var card = el('button', 'om-card' + (allDone ? ' done' : ''));
      card.type = 'button';

      var top = el('div', 'om-card-top');
      top.appendChild(el('div', 'om-card-icon', op.icon));
      if (doneCount > 0) {
        top.appendChild(el('span', 'om-done-badge', (allDone ? '✓ ' : '') + doneCount + '/' + op.variations.length));
      }
      card.appendChild(top);

      var nameWrap = el('div');
      nameWrap.appendChild(el('div', 'om-card-name', isEN() ? op.nameEn : op.nameTr));
      nameWrap.appendChild(el('div', 'om-card-en', isEN() ? op.nameTr : op.nameEn));
      card.appendChild(nameWrap);

      var meta = el('div', 'om-card-meta');
      meta.appendChild(el('span', 'om-pill moves', op.movesCount + ' ' + T('Hamle', 'Moves')));
      meta.appendChild(el('span', 'om-pill diff-' + op.diff, diffLabel(op.diff)));
      meta.appendChild(el('span', 'om-pill var-count', op.variations.length + ' ' + T('Hat', 'Lines')));
      card.appendChild(meta);

      card.onclick = function () {
        activeOpening = op;
        activeVarIdx = 0;
        mode = 'watch';
        ply = 0;
        flipped = curVar().playerSide === 'b';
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
    var v = curVar();
    mode = 'practice';
    ply = 0;
    flipped = v.playerSide === 'b';
    selectedSq = null;
    hintShown = false;
    wrongWarn = false;
    render();
    if (v.playerSide === 'b' && v.plies.length > 0) {
      queueOpponentMove();
    }
  }

  function queueOpponentMove() {
    clearReplyTimer();
    var v = curVar();
    if (!v || ply >= v.plies.length) return;
    replyTimer = setTimeout(function () {
      var cv = curVar();
      if (!cv || mode !== 'practice' || ply >= cv.plies.length) return;
      var stage = backdrop && backdrop.querySelector('.om-board-stage');
      var boardEl = backdrop && backdrop.querySelector('.om-board');
      var nextPly = cv.plies[ply];
      var st = stateAtPly(cv, ply);
      var f = sqRC(nextPly.uci.slice(0, 2));
      var pieceCode = st.b[f[0]][f[1]];
      if (stage && boardEl && pieceCode) {
        animateSlide(boardEl, stage, nextPly.uci, pieceCode, function () {
          ply++;
          var after = stateAtPly(cv, ply);
          playMoveSound({ captured: after.last && after.last.captured, san: nextPly.san });
          selectedSq = null;
          hintShown = false;
          wrongWarn = false;
          if (after.isFinished) {
            markDone(activeOpening.id, cv.id);
            render();
            var stg = backdrop.querySelector('.om-board-stage');
            if (stg) spawnConfetti(stg);
          } else {
            render();
          }
        });
      } else {
        ply++;
        render();
      }
    }, 520);
  }

  function renderTrainer(body) {
    var op = activeOpening;
    var v = curVar();
    var st = stateAtPly(v, ply);
    var totalPlies = v.plies.length;
    var isPlayerTurn = (st.w ? 'w' : 'b') === v.playerSide;
    var expected = ply < totalPlies ? v.plies[ply] : null;
    var practiceDone = mode === 'practice' && st.isFinished;
    var done = loadDone();

    // Üst çubuk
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

    // Varyasyon / Saldırı Varyasyonları & Karşı Savunma Seçici
    if (op.variations.length > 1) {
      var vwrap = el('div', 'om-var-section');
      var vhead = el('div', 'om-var-head');
      vhead.appendChild(el('span', 'om-var-title', T('Hat Seçimi', 'Choose Line')));
      var firstAtkIdx = -1;
      for (var ai = 0; ai < op.variations.length; ai++) {
        if (op.variations[ai].kind === 'attack_var') { firstAtkIdx = ai; break; }
      }
      if (firstAtkIdx >= 0) {
        var isOnMain = activeVarIdx === 0;
        var toggleBtn = el('button', 'om-var-toggle', isOnMain
          ? ('⇄ ' + T('Varyasyona Geç', 'Switch to Variation'))
          : ('⇄ ' + T('Ana Hatta Dön', 'Back to Main Line')));
        toggleBtn.type = 'button';
        toggleBtn.onclick = function () {
          clearReplyTimer();
          activeVarIdx = isOnMain ? firstAtkIdx : 0;
          ply = 0;
          flipped = op.variations[activeVarIdx].playerSide === 'b';
          selectedSq = null;
          hintShown = false;
          wrongWarn = false;
          render();
          if (mode === 'practice' && op.variations[activeVarIdx].playerSide === 'b') queueOpponentMove();
        };
        vhead.appendChild(toggleBtn);
      }
      vwrap.appendChild(vhead);

      var groups = [
        { key: 'mate', title: T('⚔ Ana Hat', '⚔ Main Line'), match: function (k) { return k === 'mate'; } },
        { key: 'attack', title: T('🔥 Saldırı Varyasyonları', '🔥 Attacking Variations'), match: function (k) { return k === 'attack_var' || k === 'variation'; } },
        { key: 'defense', title: T('🛡 Savunma Hattı', '🛡 Defense'), match: function (k) { return k === 'defense'; } }
      ];
      groups.forEach(function (g) {
        var items = [];
        op.variations.forEach(function (vr, idx) { if (g.match(vr.kind)) items.push({ vr: vr, idx: idx }); });
        if (!items.length) return;
        var grow = el('div', 'om-var-group');
        grow.appendChild(el('span', 'om-var-group-label', g.title));
        var gbar = el('div', 'om-var-bar');
        items.forEach(function (it) {
          var isDone = !!done[op.id + ':' + it.vr.id];
          var pill = el('button', 'om-var-pill kind-' + it.vr.kind + (it.idx === activeVarIdx ? ' active' : ''));
          pill.type = 'button';
          pill.textContent = (isEN() ? it.vr.labelEn : it.vr.labelTr) + (isDone ? ' ✓' : '');
          pill.onclick = function () {
            clearReplyTimer();
            activeVarIdx = it.idx;
            ply = 0;
            flipped = it.vr.playerSide === 'b';
            selectedSq = null;
            hintShown = false;
            wrongWarn = false;
            render();
            if (mode === 'practice' && it.vr.playerSide === 'b') queueOpponentMove();
          };
          gbar.appendChild(pill);
        });
        grow.appendChild(gbar);
        vwrap.appendChild(grow);
      });
      body.appendChild(vwrap);
    }

    // Mod seçici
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

    // Tahta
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
    var hasDeviation = typeof v.deviationPly === 'number';
    var atDeviation = hasDeviation && ply === v.deviationPly + 1;
    var devSqFrom = atDeviation && v.plies[v.deviationPly] ? v.plies[v.deviationPly].uci.slice(0, 2) : null;
    var devSqTo = atDeviation && v.plies[v.deviationPly] ? v.plies[v.deviationPly].uci.slice(2, 4) : null;

    for (var vr = 0; vr < 8; vr++) {
      for (var vc = 0; vc < 8; vc++) {
        var r = flipped ? 7 - vr : vr;
        var c = flipped ? 7 - vc : vc;
        var sqName = rcSq(r, c);
        var cls = 'om-sq ' + ((r + c) % 2 === 0 ? 'light' : 'dark');
        if (st.last && (sqName === st.last.from || sqName === st.last.to)) cls += ' last';
        if (devSqFrom === sqName || devSqTo === sqName) cls += ' deviation';
        if (selectedSq === sqName) cls += ' sel';
        if (hintFrom === sqName) cls += ' hint-from';
        if (hintTo === sqName) cls += ' hint-to';
        if (checkedKingSq === sqName) cls += st.isMate ? ' mate' : ' check';

        var cell = el('div', cls);
        cell.setAttribute('data-sq', sqName);
        if (vc === 0) cell.appendChild(el('span', 'om-coord-r', String(8 - r)));
        if (vr === 7) cell.appendChild(el('span', 'om-coord-f', String.fromCharCode(97 + c)));

        var p = st.b[r][c];
        if (p) cell.appendChild(el('span', 'om-piece ' + (isW(p) ? 'w' : 'b'), PIECE_SYM[p]));
        if (legalTargets.indexOf(sqName) >= 0) cell.appendChild(el('span', 'om-dot' + (p ? ' cap' : '')));

        if (mode === 'practice' && !st.isFinished && isPlayerTurn) {
          (function (clickedSq, pieceHere) {
            cell.addEventListener('click', function () {
              if (animating) return;
              if (selectedSq && legalTargets.indexOf(clickedSq) >= 0) {
                var attempted = selectedSq + clickedSq;
                if (expected && attempted === expected.uci) {
                  var srcRC = sqRC(selectedSq);
                  var movedPiece = st.b[srcRC[0]][srcRC[1]];
                  selectedSq = null;
                  hintShown = false;
                  wrongWarn = false;
                  animateSlide(board, stage, attempted, movedPiece, function () {
                    ply++;
                    var after = stateAtPly(v, ply);
                    playMoveSound({ captured: after.last && after.last.captured, san: expected.san });
                    if (after.isFinished) {
                      markDone(op.id, v.id);
                      render();
                      var stg = backdrop.querySelector('.om-board-stage');
                      if (stg) spawnConfetti(stg);
                    } else {
                      render();
                      queueOpponentMove();
                    }
                  });
                } else {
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
        var np = v.plies[ply];
        var f = sqRC(np.uci.slice(0, 2));
        var pieceCode = st.b[f[0]][f[1]];
        animateSlide(board, stage, np.uci, pieceCode, function () {
          ply++;
          var after = stateAtPly(v, ply);
          playMoveSound({ captured: after.last && after.last.captured, san: np.san });
          render();
          if (after.isFinished) {
            var stg = backdrop.querySelector('.om-board-stage');
            if (stg) spawnConfetti(stg);
          }
        });
      };
      ctrls.appendChild(prevBtn);
      ctrls.appendChild(nextBtn);
      body.appendChild(ctrls);

      var info = el('div', 'om-info' + (st.isFinished ? ' ok' : (atDeviation ? ' dev' : '')));
      var ih = el('div', 'om-info-head');
      var headLeft = el('div', 'om-info-badges');
      headLeft.appendChild(el('span', 'om-move-tag', ply > 0 ? v.plies[ply - 1].san : T('Başlangıç', 'Start')));
      if (v.kind === 'attack_var') {
        headLeft.appendChild(el('span', 'om-note-badge', T('Saldırı Notu', 'Attack Note')));
      }
      if (atDeviation) {
        headLeft.appendChild(el('span', 'om-dev-badge', T('Sapma Noktası', 'Deviation Point')));
      }
      ih.appendChild(headLeft);
      ih.appendChild(el('span', '', ply + ' / ' + totalPlies));
      info.appendChild(ih);
      var txt = ply === 0
        ? (isEN() ? v.descEn : v.descTr)
        : (isEN() ? v.plies[ply - 1].en : v.plies[ply - 1].tr);
      info.appendChild(el('p', 'om-info-text', txt));
      body.appendChild(info);

      if (v.blockedMate && hasDeviation && ply >= v.deviationPly + 1) {
        var bmCard = el('div', 'om-blocked-card');
        bmCard.appendChild(el('div', 'om-blocked-title', T('🛡 Mat engellendi — Saldırı devam planına geç', '🛡 Mate blocked — Switch to continuation plan')));
        bmCard.appendChild(el('p', 'om-blocked-text', isEN() ? v.attackPlanEn : v.attackPlanTr));
        body.appendChild(bmCard);
      }
    } else {
      var pInfo = el('div', 'om-info' + (practiceDone ? ' ok' : (wrongWarn ? ' warn' : '')));
      var ph = el('div', 'om-info-head');
      var tag = practiceDone
        ? (v.isMateLine ? T('MAT! 🎉', 'MATE! 🎉') : T('TAMAM! 🛡️', 'SOLVED! 🛡️'))
        : T('Pratik', 'Practice');
      ph.appendChild(el('span', 'om-move-tag', tag));
      ph.appendChild(el('span', '', ply + ' / ' + totalPlies));
      pInfo.appendChild(ph);

      if (practiceDone) {
        var winMsg = v.kind === 'defense'
          ? T('Harika savunma! Mat tuzağını başarıyla bozdun!', 'Great defense! You successfully refuted the mate trap!')
          : (v.isMateLine
            ? T('Tebrikler! "' + op.nameTr + '" matını başarıyla tamamladın!', 'Congratulations! You completed ' + op.nameEn + '!')
            : T('Tebrikler! Bu varyasyonu başarıyla tamamladın!', 'Congratulations! You completed this variation!'));
        pInfo.appendChild(el('p', 'om-info-text', winMsg));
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
        pInfo.appendChild(el('p', 'om-info-text', v.kind === 'defense'
          ? T('Matı engellemek için doğru savunma hamlesini oyna!', 'Play the right defensive move to stop the mate!')
          : T('Sıradaki doğru hamleyi tahtada oyna!', 'Play the next correct move on the board!')));
        if (!hintShown) {
          var ia2 = el('div', 'om-info-actions');
          var hb2 = el('button', 'om-btn om-btn-hint', '💡 ' + T('İpucu', 'Hint'));
          hb2.type = 'button';
          hb2.onclick = function () { hintShown = true; render(); };
          ia2.appendChild(hb2);
          pInfo.appendChild(ia2);
        } else {
          pInfo.appendChild(el('p', 'om-info-text', T(
            'Vurgulanan taşı sarı kareye oynat.',
            'Move the highlighted piece to the glowing square.'
          )));
        }
      }
      body.appendChild(pInfo);

      if (v.blockedMate && hasDeviation && ply >= v.deviationPly + 1) {
        var bmCardP = el('div', 'om-blocked-card');
        bmCardP.appendChild(el('div', 'om-blocked-title', T('🛡 Mat engellendi — Saldırı devam planına geç', '🛡 Mate blocked — Switch to continuation plan')));
        bmCardP.appendChild(el('p', 'om-blocked-text', isEN() ? v.attackPlanEn : v.attackPlanTr));
        body.appendChild(bmCardP);
      }
    }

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
      if (mode === 'practice' && v.playerSide === 'b') queueOpponentMove();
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

    var origCh = window.__chLang;
    if (typeof origCh === 'function' && !window.__omWrappedLang) {
      window.__omWrappedLang = true;
      window.__chLang = function () {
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
