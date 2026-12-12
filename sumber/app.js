/* Petualangan Gasing: belajar matematika lewat cerita, jurus, dan game. */
(function () {
  'use strict';
  const GM = window.GM, GB = window.GB;
  GB.mount();
  const SX = window.SemestaMod, PX = SX.pasukan;
  const $app = document.getElementById('app');
  const KEY = 'gasingMatika.v1';

  /* ================= Penyimpanan ================= */
  const defaults = () => ({ xp: 0, stars: {}, hist: {}, streak: 0, lastDay: '', badges: {}, sound: true, stories: {}, fast: 0, plays: 0, pbest: {}, pstyle: 'cgi', inv: { emas: 3, bata: 3, mangga: 3, kayu: 3, kristal: 3 }, world: {}, wsel: 'rumput', earned: 0 });
  let P = defaults();
  try { const r = localStorage.getItem(KEY); if (r) P = Object.assign(defaults(), JSON.parse(r)); } catch (e) { /* abaikan */ }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(P)); } catch (e) { /* abaikan */ } }
  const lvlOf = xp => Math.floor(xp / 120) + 1;

  /* ================= Util tampilan ================= */
  function toast(msg, ms) {
    const t = document.getElementById('toast'); t.textContent = msg; t.classList.remove('hidden');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.add('hidden'), ms || 2200);
  }
  function modal(title, text, okLabel, onOk, cancelLabel) {
    const m = document.getElementById('modal');
    m.innerHTML = '<div class="box"><h2>' + title + '</h2><p>' + text + '</p><div class="row">' +
      (cancelLabel ? '<button class="btn ghost small" data-m="no">' + cancelLabel + '</button>' : '') +
      '<button class="btn small" data-m="ok">' + okLabel + '</button></div></div>';
    m.classList.remove('hidden');
    m.onclick = e => {
      const b = e.target.closest('[data-m]'); if (!b) return;
      m.classList.add('hidden'); m.onclick = null;
      if (b.dataset.m === 'ok' && onOk) onOk();
    };
  }
  function closeModal() { const m = document.getElementById('modal'); if (m.classList.contains('hidden')) return false; m.classList.add('hidden'); m.onclick = null; return true; }
  function confetti(n) {
    const cols = ['#ff8a3d', '#ffd24a', '#19b5a5', '#7c5cff', '#ff5d5d', '#3b8bff'];
    for (let i = 0; i < (n || 36); i++) {
      const d = document.createElement('div'); d.className = 'conf';
      d.style.left = Math.random() * 100 + 'vw'; d.style.background = cols[i % cols.length];
      d.style.animationDuration = 1.6 + Math.random() * 1.6 + 's'; d.style.animationDelay = Math.random() * .4 + 's';
      document.body.appendChild(d); setTimeout(() => d.remove(), 3800);
    }
  }
  let AC = null;
  function tone(seq) {
    if (!P.sound) return;
    try {
      AC = AC || new (window.AudioContext || window.webkitAudioContext)();
      let t = AC.currentTime;
      seq.forEach(([f, d]) => {
        const o = AC.createOscillator(), g = AC.createGain();
        o.type = 'triangle'; o.frequency.value = f; g.gain.setValueAtTime(.0001, t);
        g.gain.exponentialRampToValueAtTime(.18, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + d);
        o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t + d + .02); t += d * .9;
      });
    } catch (e) { /* abaikan */ }
  }
  const sOk = () => tone([[660, .12], [880, .18]]), sNo = () => tone([[220, .22]]), sWin = () => tone([[523, .12], [659, .12], [784, .12], [1047, .3]]);

  function gasi(mood, cls) {
    const mouth = mood === 'cheer'
      ? '<path d="M38 55 Q50 76 62 55 Z" fill="#7a1f2b" stroke="#1d2b53" stroke-width="3" stroke-linejoin="round"/>'
      : mood === 'think'
        ? '<path d="M42 62 Q50 58 58 62" stroke="#1d2b53" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
        : '<path d="M38 56 Q50 68 62 56" stroke="#1d2b53" stroke-width="3.5" fill="none" stroke-linecap="round"/>';
    return '<svg class="gasi ' + (cls || 'wob') + '" viewBox="0 0 100 110" role="img" aria-label="Gasi si gasing"><rect x="43" y="3" width="14" height="15" rx="4" fill="#1d2b53"/>' +
      '<path d="M50 16 C76 16 92 32 92 50 C92 68 70 84 50 106 C30 84 8 68 8 50 C8 32 24 16 50 16Z" fill="#ff8a3d" stroke="#1d2b53" stroke-width="4" stroke-linejoin="round"/>' +
      '<path d="M12 70 Q50 88 88 70 L80 80 Q50 96 20 80Z" fill="#ffd24a"/>' +
      '<circle cx="35" cy="42" r="8" fill="#fff"/><circle cx="65" cy="42" r="8" fill="#fff"/><circle cx="37" cy="43" r="4" fill="#1d2b53"/><circle cx="63" cy="43" r="4" fill="#1d2b53"/>' +
      '<circle cx="24" cy="56" r="5" fill="#ff6b6b" opacity=".45"/><circle cx="76" cy="56" r="5" fill="#ff6b6b" opacity=".45"/>' + mouth + '</svg>';
  }

  /* ================= Seni cerita ================= */
  const mangoGrp = (t, o) => '<div class="grp">' + '<div class="box10">10</div>'.repeat(t) + '<div class="mango"></div>'.repeat(o) + '</div>';
  const groups = (t, o, c) => '<div class="grps">' + mangoGrp(t, o).repeat(c) + '</div>';
  const cells = (arr, cls) => '<table class="col"><tr>' + arr.map(x => '<td class="' + (cls || '') + '">' + x + '</td>').join('') + '</tr></table>';
  const sq = (n) => n + '<sup>2</sup>';
  function garden() {
    const s = 12, a = 10, d = 3;
    return '<svg viewBox="0 0 310 176" width="100%" style="max-width:340px" role="img" aria-label="Kebun persegi dipotong dan disusun jadi persegi panjang">' +
      '<rect x="10" y="10" width="' + (a - d) * s + '" height="' + a * s + '" fill="#19b5a5" stroke="#1d2b53" stroke-width="2"/>' +
      '<rect x="' + (10 + (a - d) * s) + '" y="10" width="' + d * s + '" height="' + (a - d) * s + '" fill="#ff8a3d" stroke="#1d2b53" stroke-width="2"/>' +
      '<rect x="' + (10 + (a - d) * s) + '" y="' + (10 + (a - d) * s) + '" width="' + d * s + '" height="' + d * s + '" fill="#ffd24a" stroke="#1d2b53" stroke-width="2"/>' +
      '<text x="' + (10 + a * s / 2) + '" y="' + (10 + a * s + 18) + '" text-anchor="middle" font-size="13" font-weight="800" fill="#1d2b53">kebun a × a</text>' +
      '<path d="M146 70 h24" stroke="#1d2b53" stroke-width="3" fill="none"/><path d="M164 63 l8 7 l-8 7" stroke="#1d2b53" stroke-width="3" fill="none"/>' +
      '<rect x="184" y="10" width="' + (a - d) * s + '" height="' + a * s + '" fill="#19b5a5" stroke="#1d2b53" stroke-width="2"/>' +
      '<rect x="184" y="' + (10 + a * s) + '" width="' + (a - d) * s + '" height="' + d * s + '" fill="#ff8a3d" stroke="#1d2b53" stroke-width="2"/>' +
      '<rect x="' + (184 + (a - d) * s + 10) + '" y="' + (10 + a * s) + '" width="' + d * s + '" height="' + d * s + '" fill="#ffd24a" stroke="#1d2b53" stroke-width="2"/>' +
      '<text x="' + (184 + (a - d) * s / 2) + '" y="' + (10 + (a + d) * s + 18) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#1d2b53">(a−d) × (a+d)</text>' +
      '<text x="' + (184 + (a - d) * s + 10 + d * s / 2) + '" y="' + (10 + a * s - 6) + '" text-anchor="middle" font-size="12" font-weight="800" fill="#1d2b53">+ d²</text></svg>';
  }
  const mach = (i, o, l) => '<div class="machine"><div class="fin">' + i + '</div><div><span class="mn">' + l + '</span>' + GM.GEAR + '</div><div class="fout" style="color:var(--ink)">' + o + '</div></div>';
  const mono = GM.mono;

  /* ================= Bab ================= */
  const CH = [
    {
      id: 'kali1', name: 'Lumbung Mangga', desc: 'Kali tanpa menyimpan', color: '#ff8a3d', glyph: '×', time: 15,
      tip: 'Di Lumbung Mangga, semua dihitung pakai kotak berisi 10. Yuk kita bantu Pak Tani!',
      jurus: { t: 'Kali, Kali, Gandeng!', b: 'Kalikan tiap angka sendiri-sendiri, lalu <b>gandeng</b> hasilnya.', ex: '12 × 4 → 1×4=4 dan 2×4=8 → <b>48</b>' },
      story: [
        { mood: 'cheer', art: groups(1, 2, 1) + '<div class="eq">12 = 1 kotak + 2 lepas</div>', say: 'Halo, aku <b>Gasi</b>! Di Lumbung Mangga, 10 mangga dimasukkan ke 1 kotak. Jadi 12 mangga = <b>1 kotak + 2 mangga lepas</b>.' },
        { mood: 'happy', art: groups(1, 2, 4) + '<div class="eq">12 × 4</div>', say: 'Pak Tani membeli <b>4 kelompok</b> seperti itu. Berapa semuanya? Kita hitung kotak dan mangga lepas secara terpisah!', steps: ['Kotak dulu: 1 kotak × 4 = <b class="hl">4 kotak</b>.', 'Mangga lepas: 2 × 4 = <b class="hl2">8 mangga</b>.', '4 kotak berarti 40, ditambah 8 lepas = <b>48 mangga</b>!'] },
        { mood: 'happy', art: cells(['1', '2'], 'o') + '<div class="eq"><small>dikali 4</small></div>' + cells(['4', '8'], 'g'), say: 'Perhatikan: 4 itu hasil <b>1 × 4</b>, dan 8 itu hasil <b>2 × 4</b>. Tidak perlu menyimpan apa-apa. Tinggal <b>gandeng</b>: 4 dan 8 jadi <b>48</b>!' },
        { mood: 'cheer', art: '<div class="eq">22 × 3 = <span class="hl">66</span></div><div class="eq">24 × 2 = <span class="hl2">48</span></div><div class="eq">33 × 3 = <span class="hl3">99</span></div>', say: 'Coba tebak dulu di kepalamu, lalu tekan lanjut untuk melihat jurusnya.', steps: ['22 × 3: 2×3=6 dan 2×3=6 → gandeng <b>66</b>.', '24 × 2: 2×2=4 dan 4×2=8 → gandeng <b>48</b>.', '33 × 3: 3×3=9 dan 3×3=9 → gandeng <b>99</b>.'] },
        { mood: 'think', art: '<div class="eq">15 × 4 = ?</div>', say: 'Hati-hati! Jurus ini jalan mulus kalau hasil kali tiap angka <b>tidak lebih dari 9</b>. Untuk 5 × 4 = 20 kita butuh jurus baru di pulau berikutnya: <b>Gandengan Naik</b>.' },
        { jurus: true }
      ]
    },
    {
      id: 'kali2', name: 'Gandengan Naik', desc: 'Kali dengan menyimpan', color: '#19b5a5', glyph: '↑', time: 20,
      tip: 'Kalau satu kolom hasilnya lebih dari 9, angkanya naik tangga ke kolom tetangga.',
      jurus: { t: 'Naik Tangga!', b: 'Kalau hasil satu kolom dua angka, <b>angka puluhannya naik</b> ke kolom kiri.', ex: '15 × 4 → 4 | 20 → (4+2) | 0 → <b>60</b>' },
      story: [
        { mood: 'happy', art: groups(1, 5, 4) + '<div class="eq">15 × 4</div>', say: '15 mangga = 1 kotak + 5 lepas. Kita ambil 4 kelompok.', steps: ['Kotak: 1 × 4 = <b class="hl">4 kotak</b>.', 'Lepas: 5 × 4 = <b class="hl2">20 mangga</b>. Wah, banyak!', '20 mangga lepas bisa dibungkus jadi <b>2 kotak baru</b>. Jadi 4 + 2 = <b>6 kotak</b>, sisa 0 lepas = <b>60</b>.'] },
        { mood: 'cheer', art: cells(['1', '5'], 'o') + '<div class="eq"><small>dikali 4</small></div>' + cells(['4', '20'], 'g'), say: 'Di kertas: tulis <b>4</b> dan <b>20</b> berdampingan. Karena 20 punya dua angka, angka <b>2</b> naik ke kolom kiri.', steps: ['4 + 2 = <b>6</b> (di kolom kiri).', 'Kolom kanan tinggal <b>0</b>.', 'Gandeng: <b>60</b>. Cocok dengan cerita mangga tadi!'] },
        { mood: 'happy', art: '<div class="eq">38 × 2</div>' + cells(['6', '16'], 'g'), say: 'Satu lagi: <b>38 × 2</b>. Lihat kolomnya.', steps: ['3 × 2 = 6 dan 8 × 2 = 16.', 'Angka 1 dari 16 naik: 6 + 1 = <b>7</b>, sisa <b>6</b>.', 'Jawabannya <b>76</b>.'] },
        { jurus: true }
      ]
    },
    {
      id: 'kuadrat', name: 'Taman Kuadrat', desc: 'Kuadrat kilat', color: '#7c5cff', glyph: '²', time: 25,
      tip: 'Taman Kuadrat penuh kebun persegi. Dengan dua jurus, kamu bisa menghitung luasnya sekejap.',
      jurus: { t: 'Lima-Lima & Geser', b: '<b>Lima-lima:</b> n×(n+1) lalu gandeng 25.<br><b>Geser:</b> (a−d)×(a+d) + d².', ex: '65² → 6×7=42 → <b>4225</b><br>63² → 60×66+9 = <b>3969</b>' },
      story: [
        { mood: 'happy', art: '<div class="eq">5<sup>2</sup> = 5 × 5 = 25</div>', say: 'Kuadrat artinya mengalikan sebuah bilangan dengan <b>dirinya sendiri</b>, seperti luas kebun persegi.' },
        { mood: 'cheer', art: '<div class="eq">35<sup>2</sup></div>', say: '<b>Jurus Lima-lima</b>: untuk bilangan yang berakhiran 5, ambil angka depannya.', steps: ['35: angka depannya <b>3</b>. Kalikan dengan tetangganya: 3 × 4 = <b class="hl">12</b>.', 'Gandeng <b>25</b> di belakangnya: <b>1225</b>.', '65<sup>2</sup>: 6×7 = 42 → <b>4225</b>. 85<sup>2</sup>: 8×9 = 72 → <b>7225</b>.'] },
        { mood: 'happy', art: garden(), say: '<b>Jurus Geser</b>: potong sebagian kebun lalu tempel ke sisi lain. Kebun a×a berubah jadi persegi panjang <b>(a−d) × (a+d)</b>, ditambah satu petak kecil <b>d × d</b>.' },
        { mood: 'cheer', art: '<div class="eq">63<sup>2</sup></div>', say: 'Pilih puluhan terdekat: 63 dekat <b>60</b>, selisihnya d = 3.', steps: ['(63 − 3) × (63 + 3) = 60 × 66 = <b class="hl">3960</b>.', 'Tambah d² = 3² = <b class="hl2">9</b>.', '3960 + 9 = <b>3969</b>!'] },
        { mood: 'happy', art: '<div class="eq">48<sup>2</sup></div><div class="eq">97<sup>2</sup></div>', say: 'Dua lagi untuk latihan otak.', steps: ['48 dekat 50 (d = 2): 46 × 50 = 2300, + 4 = <b>2304</b>.', '97 dekat 100 (d = 3): 94 × 100 = 9400, + 9 = <b>9409</b>.'] },
        { jurus: true }
      ]
    },
    {
      id: 'akar', name: 'Kunci Kembar', desc: 'Akar persamaan kuadrat', color: '#3b8bff', glyph: '🔑', time: 30,
      tip: 'Gerbang di ujung negeri punya dua kunci kembar. Kita cari keduanya tanpa rumus panjang.',
      jurus: { t: 'Jumlah dan Kali', b: 'Dua kunci: <b>jumlahnya = −b</b> dan <b>hasil kalinya = c</b>.', ex: 'x² − 5x + 6 = 0 → jumlah 5, kali 6 → <b>2 dan 3</b>' },
      story: [
        { mood: 'happy', art: '<div class="eq">x<sup>2</sup> − 5x + 6 = 0</div>', say: 'Persamaan ini seperti gerbang dengan <b>dua kunci</b>. Kunci itu bilangan yang membuat hasilnya menjadi 0. Namanya <b>akar</b>.' },
        { mood: 'cheer', art: '<div class="eq">x<sup>2</sup> − 5x + 6 = 0</div>', say: 'Rahasia Gasing: dua kunci jika <b>dijumlahkan</b> menjadi −b, dan jika <b>dikalikan</b> menjadi c.', steps: ['Di sini jumlah = <b class="hl">5</b> dan kali = <b class="hl2">6</b>.', 'Pasangan yang kalinya 6: 1×6 (jumlah 7), 2×3 (jumlah <b>5</b> ✓).', 'Kuncinya <b>2 dan 3</b>. Cek: 2² − 5·2 + 6 = 0 ✓'] },
        { mood: 'think', art: '<div class="eq">x<sup>2</sup> + x − 6 = 0</div>', say: 'Kalau ada tanda minus, perhatikan baik-baik!', steps: ['Jumlah = −1 dan kali = −6.', 'Kali negatif berarti kedua kunci <b>berbeda tanda</b>.', 'Yang cocok: <b>−3 dan 2</b> (jumlah −1, kali −6).'] },
        { mood: 'happy', art: '<div class="eq">x<sup>2</sup> = 49</div>', say: 'Yang ini lebih mudah: bilangan apa yang dikuadratkan menjadi 49?', steps: ['7 × 7 = 49.', 'Tapi (−7) × (−7) juga 49!', 'Kuncinya <b>7 dan −7</b>. Selalu ada dua!'] },
        { jurus: true }
      ]
    },
    {
      id: 'kalkulus', name: 'Mesin Ajaib', desc: 'Kalkulus: turunan dan integral', color: '#e0457b', glyph: '⚙', time: 20,
      tip: 'Kalkulus itu mudah! Anggap saja sebuah mesin: masukkan satu fungsi, keluar fungsi lain.',
      jurus: { t: 'Turun, Naik', b: '<b>Turunan:</b> pangkat jadi pengali, pangkat dikurangi 1.<br><b>Integral:</b> pangkat naik 1, lalu bagi pangkat baru.', ex: 'x³ → 3x²<br>x³ → ¼x⁴' },
      story: [
        { mood: 'cheer', art: mach('Fungsi 1', 'Fungsi 2', 'Kalkulus'), say: 'Kalkulus adalah cabang matematika yang mempelajari bagaimana satu fungsi <b>berubah menjadi fungsi lain</b>. Bayangkan sebuah mesin ajaib!' },
        { mood: 'happy', art: mach(mono(1, 1, 2, 'x'), mono(2, 1, 1, 'x'), 'Turunan') + mach(mono(1, 1, 3, 'x'), mono(3, 1, 2, 'x'), 'Turunan') + mach(mono(1, 1, 4, 'x'), mono(4, 1, 3, 'x'), 'Turunan'), say: 'Mesin <b>Turunan</b> bekerja dengan pola. Lihat x², x³, x⁴ dan hasilnya.', steps: ['Angka <b>pangkat turun ke depan</b> menjadi pengali.', 'Lalu pangkatnya <b>dikurangi 1</b>.', 'Jadi x⁴ menjadi <b>4x³</b>. Gampang, kan?'] },
        { mood: 'happy', art: mach(mono(3, 1, 2, 'x'), '?', 'Turunan') + mach(mono(2, 1, 3, 't'), '?', 'Turunan'), say: 'Kalau ada angka di depan, kalikan juga. Dan variabelnya boleh <b>t</b>, tidak harus x!', steps: ['3x²: 3 × 2 = 6, pangkat 2 − 1 = 1 → <b>6x</b>.', '2t³: 2 × 3 = 6, pangkat 3 − 1 = 2 → <b>6t²</b>.'] },
        { mood: 'cheer', art: mach(mono(1, 1, 2, 'x'), mono(1, 3, 3, 'x'), 'Integral') + mach(mono(1, 1, 3, 'x'), mono(1, 4, 4, 'x'), 'Integral') + mach(mono(1, 1, 4, 'x'), mono(1, 5, 5, 'x'), 'Integral'), say: 'Mesin <b>Integral</b> adalah kebalikannya!', steps: ['Pangkat <b>naik 1</b>: x² menjadi x³.', 'Lalu <b>bagi dengan pangkat yang baru</b>: x³ dibagi 3, ditulis ⅓x³.', 'Catatan: di kelas nanti ada tambahan "+ C" di akhir. Kita lewati dulu supaya fokus pada polanya.'] },
        { jurus: true }
      ]
    }
  ];
  const chById = id => CH.find(c => c.id === id);
  CH.forEach(c => c.story.unshift({ mood: 'cheer', art: '<div class="scene mini" style="width:100%">' + GB.scene(c.id, 4, {}) + '</div>', say: GB.QUEST[c.id].intro }));

  /* ================= Progres ================= */
  function mastery(id) { const h = P.hist[id] || []; if (h.length < 3) return Math.round(h.filter(Boolean).length / 3 * 40); return Math.round(h.filter(Boolean).length / h.length * 100); }
  function addXp(n) {
    const before = lvlOf(P.xp); P.xp += n; const after = lvlOf(P.xp);
    if (after > before) { setTimeout(() => { toast('Naik ke Level ' + after + '!'); confetti(24); sWin(); }, 400); }
  }
  function touchStreak() {
    const today = new Date().toDateString();
    if (P.lastDay === today) return;
    const y = new Date(Date.now() - 864e5).toDateString();
    P.streak = P.lastDay === y ? P.streak + 1 : 1; P.lastDay = today;
  }
  const BADGES = [
    { id: 'first', n: 'Langkah Pertama', t: () => P.plays >= 1 },
    { id: 'star3', n: 'Bintang Tiga', t: () => Object.values(P.stars).some(s => s >= 3) },
    { id: 'kilat', n: 'Kilat (5 jawaban < 3 detik)', t: () => P.fast >= 5 },
    { id: 'rajin', n: 'Rajin (3 hari beruntun)', t: () => P.streak >= 3 },
    { id: 'semua', n: 'Penjelajah (semua bab)', t: () => CH.every(c => (P.stars[c.id] || 0) >= 1) },
    { id: 'lv5', n: 'Level 5', t: () => lvlOf(P.xp) >= 5 },
    { id: 'komandan', n: 'Komandan (3 bintang di Pasukan Angka)', t: () => Object.values(P.pbest || {}).some(s => s >= 3) },
    { id: 'arsitek', n: 'Arsitek (25 blok terpasang)', t: () => Object.keys(P.world).length >= 25 },
    { id: 'penambang', n: 'Penambang (50 blok didapat)', t: () => P.earned >= 50 }
  ];
  function checkBadges() {
    BADGES.forEach(b => { if (!P.badges[b.id] && b.t()) { P.badges[b.id] = 1; setTimeout(() => toast('Lencana baru: ' + b.n), 900); } });
  }

  /* ================= Navigasi ================= */
  let view = { name: 'home' }; const stack = [];
  function go(name, params, replaceAll) {
    if (replaceAll) stack.length = 0; else stack.push(view);
    view = Object.assign({ name }, params || {}); render(); window.scrollTo(0, 0);
  }
  function back() {
    if (view.name === 'result') { go('home', {}, true); return true; }
    if (view.name === 'play' && S && !S.done) { confirmQuit(); return true; }
    const v = stack.pop(); if (!v) return false; view = v; render(); window.scrollTo(0, 0); return true;
  }
  window.handleBack = function () { if (closeModal()) return true; return back(); };

  /* ================= Layar ================= */
  const stars = (n, big) => '<span class="' + (big ? 'bigstars' : 'stars') + '">' + [1, 2, 3].map(i => '<span class="' + (i <= n ? '' : 'off') + '">★</span>').join('') + '</span>';
  const head = (title, sub, noBack) => '<div class="top">' + (noBack ? '' : '<button class="iconbtn" data-act="back" aria-label="Kembali">←</button>') +
    '<div><div class="ttl">' + title + '</div>' + (sub ? '<div class="sub">' + sub + '</div>' : '') + '</div></div>';

  function recommended() {
    const c = CH.filter(x => (P.stars[x.id] || 0) < 3).sort((a, b) => mastery(a.id) - mastery(b.id) || CH.indexOf(a) - CH.indexOf(b));
    return c[0] ? c[0].id : null;
  }
  function rHome() {
    const lv = lvlOf(P.xp), within = P.xp % 120, rec = recommended();
    const first = P.plays === 0 && !Object.keys(P.stories).length;
    const msg = first ? 'Halo, aku <b>Gasi</b>! Matematika itu <b>Gampang, Asyik, Menyenangkan</b>. Pilih satu pulau untuk mulai petualangan!'
      : P.streak >= 2 ? 'Wah, sudah <b>' + P.streak + ' hari</b> beruntun! Lanjut ke <b>' + chById(rec || 'kali1').name + '</b> yuk.'
        : 'Selamat datang kembali! Hari ini kita latihan <b>' + chById(rec || 'kali1').name + '</b>?';
    return '<div class="top"><div class="ttl">Petualangan Gasing<div class="sub">Belajar matematika lewat cerita dan game</div></div><button class="iconbtn" data-act="settings" aria-label="Pengaturan">⚙</button></div>' +
      '<div class="stats"><span class="pill">Level ' + lv + '</span><span class="pill star">★ ' + Object.values(P.stars).reduce((a, b) => a + b, 0) + '</span><span class="pill fire">🔥 ' + P.streak + ' hari</span><span class="pill">' + P.xp + ' XP</span></div>' +
      '<div class="xpbar"><i style="width:' + within / 120 * 100 + '%"></i></div>' +
      '<div class="hero">' + gasi(first ? 'cheer' : 'happy') + '<div class="bubble">' + msg + '</div></div>' +
      CH.map(c => '<button class="chap ' + (c.id === rec ? 'rec' : '') + '" data-act="chapter" data-id="' + c.id + '"><div class="ico" style="background:' + c.color + '">' + c.glyph + '</div>' +
        '<div class="info"><div class="nm">' + c.name + '</div><div class="ds">' + c.desc + '</div><div class="mbar"><i style="width:' + mastery(c.id) + '%;background:' + c.color + '"></i></div></div>' + stars(P.stars[c.id] || 0) + '</button>').join('') +
      '<button class="btn" style="background:linear-gradient(180deg,#ff5d5d,#d12b2b);margin-top:10px" data-act="ppick">⚔ Pasukan Angka (game aksi)</button>' +
      '<button class="btn" style="background:linear-gradient(180deg,#7c5cff,#5a38d0);margin-top:10px" data-act="semesta">' + GB.icon('gerbang', 22) + ' Semesta Blok 3D</button>' +
      '<button class="btn" style="background:#8b5a34;margin-top:10px" data-act="world">' + GB.icon('rumput', 22) + ' Dunia Saya</button>' +
      '<div class="row"><button class="btn purple" data-act="arena">Arena Campuran</button><button class="btn teal" data-act="jurus">Buku Jurus</button></div>' +
      '<div class="card mt"><b>Lencana</b><div class="badges mt">' + BADGES.map(b => '<span class="badge ' + (P.badges[b.id] ? '' : 'lock') + '">' + b.n + '</span>').join('') + '</div></div>';
  }
  function rChapter() {
    const c = chById(view.id);
    return head(c.name, c.desc) + '<div class="hero">' + gasi('happy') + '<div class="bubble">' + c.tip + '</div></div>' +
      '<div class="mission">' + GB.icon(GB.QUEST[c.id].block, 34) + '<div><b>Misi ' + GB.QUEST[c.id].name + '</b><br>' + GB.QUEST[c.id].line + '. Jawaban benar memberi blok <b>' + GB.NAME[GB.QUEST[c.id].block] + '</b> untuk Dunia Saya.</div></div>' +
      '<button class="stage" data-act="story" data-id="' + c.id + '"><div class="n" style="background:' + c.color + '">1</div><div><div class="t">Cerita bareng Gasi</div><div class="d">' + (P.stories[c.id] ? 'Sudah dibaca. Ulangi kapan saja.' : 'Mulai dari sini. Belajar lewat cerita.') + '</div></div></button>' +
      '<button class="stage" data-act="practice" data-id="' + c.id + '"><div class="n" style="background:' + c.color + '">2</div><div><div class="t">Latihan santai</div><div class="d">8 soal, tanpa waktu, ada petunjuk.</div></div></button>' +
      '<button class="stage" data-act="challenge" data-id="' + c.id + '"><div class="n" style="background:' + c.color + '">3</div><div><div class="t">Tantangan kilat</div><div class="d">10 soal, ' + c.time + ' detik tiap soal, 3 nyawa. Raih ' + stars(3) + '</div></div></button>' +
      '<div class="jurus mt"><div class="jt">JURUS ' + c.name.toUpperCase() + '</div><div class="jb">' + c.jurus.t + '</div></div>' +
      '<div class="small center mt">Nilai terbaik: ' + stars(P.stars[c.id] || 0) + ' · Penguasaan ' + mastery(c.id) + '%</div>';
  }
  function jurusSlide(c) {
    return '<div class="art"><div class="jurus" style="width:100%"><div class="jt">JURUS BARU</div><div class="jb">' + c.jurus.t + '</div><div style="margin-top:8px;line-height:1.5">' + c.jurus.b + '</div></div><div class="eq" style="font-size:20px">' + c.jurus.ex + '</div></div>';
  }
  function rStory() {
    const c = chById(view.id), sl = c.story[view.i], n = c.story.length;
    const shown = view.shown || 0, steps = sl.jurus ? [] : (sl.steps || []);
    const art = sl.jurus ? jurusSlide(c) : '<div class="art">' + sl.art + '</div>';
    const say = sl.jurus ? 'Simpan jurus ini baik-baik. Kamu bisa membukanya lagi di <b>Buku Jurus</b>.' : sl.say;
    const last = view.i === n - 1 && shown >= steps.length;
    const label = shown < steps.length ? 'Lanjut' : (last ? 'Selesai' : 'Berikutnya');
    return head(c.name, 'Cerita ' + (view.i + 1) + ' dari ' + n) +
      '<div class="dots">' + c.story.map((_, i) => '<i class="' + (i === view.i ? 'on' : '') + '"></i>').join('') + '</div>' + art +
      '<div class="hero">' + gasi(sl.mood || 'happy') + '<div class="bubble">' + say + '</div></div>' +
      '<div class="steps">' + steps.slice(0, shown).map(s => '<div class="st">' + s + '</div>').join('') + '</div>' +
      '<div class="row mt">' + (view.i > 0 && shown === 0 ? '<button class="btn ghost" data-act="sprev">Kembali</button>' : '') + '<button class="btn" style="background:' + c.color + '" data-act="snext">' + label + '</button></div>';
  }
  function rJurus() {
    return head('Buku Jurus', 'Rangkuman supaya mudah diingat') + CH.map(c => '<div class="jcard"><div class="jh" style="background:' + c.color + '">' + c.name + ': ' + c.jurus.t + '</div><div class="jbd">' + c.jurus.b + '<div class="ex">' + c.jurus.ex + '</div></div></div>').join('') +
      '<div class="small center">Tips mengingat: ucapkan jurusnya keras-keras sambil menulis satu contoh. Besok ulangi tanpa melihat.</div>';
  }
  function rWorld() {
    const pals = GB.ORDER.map(t => {
      const basic = GB.BASIC[t], n = P.inv[t] || 0;
      return '<button class="pal ' + (P.wsel === t ? 'on' : '') + (!basic && n < 1 ? ' out' : '') + '" data-act="wsel" data-t="' + t + '">' + GB.icon(t, 30) + GB.NAME[t] + '<span class="c">' + (basic ? '∞' : '×' + n) + '</span></button>';
    }).join('');
    return head('Dunia Saya', 'Pasang blok hasil belajarmu') + '<div class="scene">' + GB.world(P.world) + '</div>' +
      '<div class="pals">' + pals + '</div>' +
      '<div class="small center">Pilih blok, lalu ketuk kotak kosong untuk memasangnya. Ketuk blok untuk membongkarnya. Blok emas, bata, mangga, kayu, dan kristal didapat dari jawaban benar.</div>' +
      '<div class="row mt"><button class="btn ghost small" data-act="wclear">Bersihkan dunia</button></div>';
  }
  function plain(h) {
    return String(h).replace(/<span class="fr"><i>(.*?)<\/i><i>(.*?)<\/i><\/span>/g, '$1/$2').replace(/<sup>(.*?)<\/sup>/g, (m, x) => x.replace(/[0-9]/g, k => '⁰¹²³⁴⁵⁶⁷⁸⁹'[k])).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').replace(/-(?=\d)/g, '−').trim();
  }
  function makeGateQ(chId) {
    const id = chId === 'campur' ? CH[Math.floor(Math.random() * CH.length)].id : chId;
    const q = GM.gen(id, 1 + Math.floor(Math.random() * 2));
    let text, right, wrong;
    if (q.type === 'num') {
      text = plain(q.prompt); right = String(q.answer);
      const c = [q.answer + 10, q.answer - 10, q.answer + 1, q.answer - 1, q.answer + 2, q.answer - 2, q.answer + 100].filter(x => x !== q.answer && x > 0);
      wrong = String(c[Math.floor(Math.random() * c.length)]);
    } else if (q.type === 'pair') {
      const f = n => String(n).replace('-', '−'); text = plain(q.prompt).replace(/Cari dua kunci.*$/, '').trim();
      const a = q.answer[0], b = q.answer[1]; right = f(a) + ' & ' + f(b);
      const w = [[a + 1, b], [-a, -b], [a, b + 1], [a - 1, b]].filter(p => !(p[0] === a && p[1] === b) && !(p[0] === b && p[1] === a));
      const p = w[Math.floor(Math.random() * w.length)]; wrong = f(p[0]) + ' & ' + f(p[1]);
    } else {
      const fin = q.prompt.match(/class="fin">(.*?)<\/div>/)[1], mn = q.prompt.match(/class="mn">(.*?)<\/span>/)[1];
      text = plain(mn).replace('Mesin ', '') + ' dari ' + plain(fin) + ' = ?'; right = plain(q.choices[q.answer]);
      const o = q.choices.map(plain).filter((x, i) => i !== q.answer && x !== right); wrong = o[Math.floor(Math.random() * o.length)] || right + '!';
    }
    let ex = plain(q.explain); if (ex.length > 110) ex = ex.slice(0, 107) + '…';
    return { text: text, choices: [right, wrong], correct: 0, explain: 'Jawaban ' + right + '. ' + ex, ch: id };
  }
  function rPick() {
    const cg = P.pstyle !== 'blok';
    return head('Pasukan Angka', 'Game aksi: tembak, pilih gerbang yang benar, kalahkan raksasa') +
      (cg ? '<img class="pimg" src="pasukan.png" alt="" aria-hidden="true">' : '') +
      '<div class="seg" role="group" aria-label="Pilih tampilan"><button class="' + (cg ? 'on' : '') + '" data-act="pstyle" data-v="cgi">Tampilan CGI</button><button class="' + (cg ? '' : 'on') + '" data-act="pstyle" data-v="blok">Tampilan Blok</button></div>' +
      '<div class="card small">Geser jari ke kiri atau kanan untuk menggerakkan pasukan. Tembak tong merah untuk menambah prajurit. Di setiap gerbang, <b>lewati sisi yang jawabannya benar</b>: benar menambah prajurit, salah mengurangi. Di ujung jembatan menunggu raksasa!</div>' +
      CH.map(c => '<button class="chap" data-act="pgo" data-id="' + c.id + '"><div class="ico" style="background:' + c.color + '">' + c.glyph + '</div><div class="info"><div class="nm">' + c.name + '</div><div class="ds">Gerbang berisi soal ' + c.desc.toLowerCase() + '</div></div>' + stars((P.pbest || {})[c.id] || 0) + '</button>').join('') +
      '<button class="chap" data-act="pgo" data-id="campur"><div class="ico" style="background:#1d2b53">★</div><div class="info"><div class="nm">Campuran semua bab</div><div class="ds">Soal acak dari kelima bab</div></div>' + stars((P.pbest || {}).campur || 0) + '</button>';
  }
  function startPasukan(id) {
    const lvl = Math.min(3, 1 + ((P.pbest || {})[id] || 0));
    try {
      PX.start(document.getElementById('pxroot'), {
        level: lvl, cfg: P.pstyle === 'blok' ? {} : { cgi: true, gateText: 1.2 }, makeQ: () => makeGateQ(id), onExit: () => back(), onAgain: () => startPasukan(id),
        onFinish: r => {
          P.plays++; touchStreak(); P.pbest = P.pbest || {};
          if (r.stars > (P.pbest[id] || 0)) P.pbest[id] = r.stars;
          const xp = r.win ? 20 + r.stars * 15 + r.correct * 5 : 5 + r.correct * 5; addXp(xp);
          const bt = id === 'campur' ? 'emas' : GB.QUEST[id].block, bn = r.win ? 2 + r.stars * 2 : 1; P.inv[bt] = (P.inv[bt] || 0) + bn; P.earned += bn;
          checkBadges(); save();
          return '<p class="px-rw">+' + xp + ' XP · +' + bn + ' ' + GB.icon(bt, 20) + ' ' + GB.NAME[bt] + '</p>';
        }
      });
    } catch (e) { toast('Perangkat ini belum mendukung game 3D (WebGL).'); setTimeout(() => back(), 300); }
  }
  function rSemesta() { return '<div class="sx" id="sxroot"></div>'; }
  function startSemesta() {
    const progress = {};
    CH.forEach(c => { const s = P.stars[c.id] || 0; progress[c.id] = Math.min(10, Math.max(Math.round(mastery(c.id) / 10), s ? s * 3 + 1 : 0)); });
    try {
      SX.start(document.getElementById('sxroot'), {
        progress: progress,
        onExit: () => back(),
        onEnter: id => { if (id === 'arena') startSession('arena', null); else if (id === 'world') go('world'); else go('chapter', { id: id }); }
      });
    } catch (e) {
      toast('Perangkat ini belum mendukung dunia 3D (WebGL).'); setTimeout(() => back(), 300);
    }
  }
  function rSettings() {
    return head('Pengaturan') + '<div class="card"><div class="tog"><span>Suara</span><button class="sw ' + (P.sound ? 'on' : '') + '" data-act="sound" aria-label="Suara"></button></div>' +
      '<div class="tog"><span>Hapus semua progres</span><button class="btn small ghost" style="width:auto" data-act="reset">Hapus</button></div></div>' +
      '<div class="card small"><b>Tentang</b><br>Aplikasi belajar yang terinspirasi metode <b>Gasing</b> (Gampang, Asyik, Menyenangkan) dari Prof. Yohanes Surya. Ini aplikasi tidak resmi dan bukan produk dari beliau atau lembaganya.<br><br>Isi: perkalian tanpa dan dengan menyimpan, kuadrat kilat, akar persamaan kuadrat, dan dasar turunan dan integral.</div>';
  }

  /* ================= Sesi bermain ================= */
  let S = null;
  function startSession(mode, chId) {
    stopTimer();
    S = { mode, ch: chId, total: mode === 'practice' ? 8 : 10, i: 0, hearts: 3, correct: 0, wrong: 0, combo: 0, xp: 0, okStreak: 0, got: {}, pop: false, shake: false, done: false, tok: 0, q: null, input: '', input2: '', active: 0, answered: false, hint: false, fb: null, hintUsed: false, retry: [] };
    P.plays++; touchStreak(); save();
    stack.push(view); view = { name: 'play' }; nextQ(); window.scrollTo(0, 0);
  }
  function pickArenaCh() {
    const w = CH.map(c => Math.max(8, 110 - mastery(c.id)));
    let r = Math.random() * w.reduce((a, b) => a + b, 0);
    for (let i = 0; i < CH.length; i++) { r -= w[i]; if (r <= 0) return CH[i].id; }
    return CH[0].id;
  }
  function tierFor() {
    if (S.mode === 'practice') { const base = mastery(S.ch) >= 75 ? 2 : 1; return Math.min(3, base + Math.floor(S.okStreak / 3)); }
    return S.i < 3 ? 1 : S.i < 7 ? 2 : 3;
  }
  function nextQ() {
    if (S.i >= S.total || S.hearts <= 0) { finish(); return; }
    const chId = S.mode === 'arena' ? pickArenaCh() : S.ch;
    S.q = (S.retry.length && S.i >= 4 && Math.random() < .5) ? S.retry.shift() : GM.gen(chId, tierFor());
    S.input = ''; S.input2 = ''; S.active = 0; S.answered = false; S.hint = false; S.fb = null; S.hintUsed = false; S.pop = false; S.shake = false; S.tok++;
    S.limit = S.mode === 'practice' ? 0 : chById(S.q.ch).time; S.t0 = Date.now();
    render(); startTimer();
  }
  let timerId = null;
  function stopTimer() { clearInterval(timerId); timerId = null; }
  function startTimer() {
    stopTimer(); if (!S || !S.limit) return;
    const tok = S.tok;
    timerId = setInterval(() => {
      if (!S || S.tok !== tok || S.answered) { stopTimer(); return; }
      const left = S.limit - (Date.now() - S.t0) / 1000, bar = document.getElementById('tbar');
      if (bar) { bar.style.width = Math.max(0, left / S.limit * 100) + '%'; bar.classList.toggle('low', left < 5); }
      if (left <= 0) { stopTimer(); answer(null, true); }
    }, 100);
  }
  function press(k) {
    if (S.answered) return;
    const f = S.q.type === 'pair' && S.active === 1 ? 'input2' : 'input';
    let v = S[f];
    if (k === 'del') v = v.slice(0, -1);
    else if (k === 'neg') v = v.startsWith('-') ? v.slice(1) : '-' + v;
    else if (v.replace('-', '').length < 6) v += k;
    S[f] = v; renderAnswerArea();
  }
  function answer(val, timeout) {
    if (S.answered) return;
    const q = S.q; let ok = false;
    if (!timeout) {
      if (q.type === 'num') { if (S.input === '' || S.input === '-') return; ok = GM.check(q, S.input); }
      else if (q.type === 'pair') { if (!/\d/.test(S.input) || !/\d/.test(S.input2)) { toast('Isi kedua kunci dulu ya'); return; } ok = GM.check(q, [S.input, S.input2]); }
      else { ok = GM.check(q, val); S.pick = val; }
    }
    S.answered = true; stopTimer();
    const secs = (Date.now() - S.t0) / 1000;
    const h = P.hist[q.ch] = (P.hist[q.ch] || []).concat(ok).slice(-12);
    if (ok) {
      S.correct++; S.okStreak++; S.combo++;
      let gain = S.mode === 'practice' ? (S.hintUsed ? 3 : 5) : 10 + Math.min(5, S.combo - 1) + (S.limit ? Math.round(Math.max(0, 1 - secs / S.limit) * 5) : 0);
      if (secs < 3 && !S.hintUsed) P.fast++;
      const bt = GB.QUEST[q.ch].block, bn = 1 + ((S.mode !== 'practice' && secs < 4 && !S.hintUsed) ? 1 : 0);
      P.inv[bt] = (P.inv[bt] || 0) + bn; P.earned += bn; S.got[bt] = (S.got[bt] || 0) + bn; S.pop = true;
      S.xp += gain; addXp(gain); sOk();
      S.fb = { ok: true, text: '<h3>Benar! +' + gain + ' XP</h3>' + (S.combo >= 3 ? 'Kombo ' + S.combo + ' beruntun!<br>' : '') + '<span class="got">+' + bn + ' ' + GB.icon(bt, 20) + ' ' + GB.NAME[bt] + (bn > 1 ? ' (cepat!)' : '') + '</span>' };
    } else {
      S.wrong++; S.okStreak = 0; S.combo = 0; if (S.mode !== 'practice') S.hearts--; S.retry.push(Object.assign({}, q)); S.shake = true;
      sNo();
      S.fb = { ok: false, text: '<h3>' + (timeout ? 'Waktu habis' : 'Belum tepat') + '</h3>Jawabannya <b>' + GM.answerText(q) + '</b>.<br>' + q.explain };
    }
    save(); checkBadges(); render();
    if (ok && S.mode !== 'practice') { const tok = S.tok; setTimeout(() => { if (S && S.tok === tok && !S.done && view.name === 'play') { S.i++; nextQ(); } }, 800); }
  }
  function finish() {
    stopTimer(); S.done = true;
    let st = 0;
    if (S.mode !== 'practice') {
      st = S.correct >= 9 ? 3 : S.correct >= 8 ? 2 : S.correct >= 6 ? 1 : 0;
      if (S.mode === 'challenge') P.stars[S.ch] = Math.max(P.stars[S.ch] || 0, st);
      const bonus = st * 10; S.xp += bonus; addXp(bonus);
      if (S.mode === 'challenge' && st > 0) { const bt = GB.QUEST[S.ch].block; P.inv[bt] = (P.inv[bt] || 0) + st * 2; P.earned += st * 2; S.got[bt] = (S.got[bt] || 0) + st * 2; }
    } else { addXp(10); S.xp += 10; }
    checkBadges(); save();
    if (st >= 2 || S.mode === 'practice') { confetti(40); sWin(); }
    S.stars = st; go('result', {}, true);
  }
  function confirmQuit() { modal('Berhenti dulu?', 'Progres sesi ini tidak disimpan, tapi XP yang sudah kamu dapat tetap aman.', 'Berhenti', () => { stopTimer(); S.done = true; go('home', {}, true); }, 'Lanjut main'); }

  /* ================= Layar bermain ================= */
  function answerHtml() {
    const q = S.q; if (q.type === 'mc') return '';
    const st = S.answered ? (S.fb.ok ? 'ok' : 'no') : '';
    const box = (id, val, on, lab) => '<button class="abox ' + (on ? 'on' : '') + ' ' + st + '" data-act="focus" data-f="' + id + '">' + (lab ? '<span class="small" style="margin-right:6px">' + lab + '</span>' : '') + (val === '' ? '<span style="opacity:.25">?</span>' : val.replace('-', '−')) + '</button>';
    return '<div class="answer">' + (q.type === 'pair' ? box(0, S.input, S.active === 0, 'x₁') + box(1, S.input2, S.active === 1, 'x₂') : box(0, S.input, true)) + '</div>' +
      '<div class="pad">' + ['1', '2', '3', '4', '5', '6', '7', '8', '9'].map(k => '<button data-act="key" data-k="' + k + '">' + k + '</button>').join('') +
      '<button data-act="key" data-k="neg" ' + (q.type === 'num' && !S.q.allowNeg ? 'style="visibility:hidden"' : '') + '>±</button><button data-act="key" data-k="0">0</button><button class="del" data-act="key" data-k="del">⌫</button></div>' +
      '<button class="btn teal" data-act="submit">Jawab</button>';
  }
  function renderAnswerArea() { const a = document.getElementById('ans'); if (a) a.innerHTML = answerHtml(); }
  function sceneCh() { return S.mode === 'arena' ? 'arena' : S.ch; }
  function sceneProg() { return Math.min(10, Math.round(S.correct * 10 / S.total)); }
  function sceneBlock() {
    const p = sceneProg(), d = S.mode === 'practice' ? 0 : 3 - S.hearts, qs = GB.QUEST[sceneCh()];
    return '<div class="scene">' + GB.scene(sceneCh(), p, { d: d, pop: S.pop, shake: S.shake }) + '</div><div class="scap">Misi: <b>' + qs.line + '</b> · ' + p + '/10</div>';
  }
  function rPlay() {
    const q = S.q, c = chById(q.ch);
    const mc = q.type === 'mc' ? '<div class="mc">' + q.choices.map((t, i) => '<button data-act="mc" data-i="' + i + '" class="' + (S.answered ? (i === q.answer ? 'ok' : (i === S.pick ? 'no' : '')) : '') + '">' + t + '</button>').join('') + '</div>' : '';
    const hearts = S.mode === 'practice' ? '' : '<span class="hearts">' + [0, 1, 2].map(i => '<span class="' + (i < S.hearts ? '' : 'off') + '">♥</span>').join('') + '</span>';
    return '<div class="qtop"><button class="iconbtn" data-act="back" aria-label="Keluar">✕</button><div class="prog"><i style="width:' + (S.i / S.total * 100) + '%"></i></div>' + hearts + '</div>' +
      (S.limit ? '<div class="timer"><i id="tbar" style="width:' + (S.answered ? 0 : 100) + '%"></i></div>' : '') +
      sceneBlock() +
      '<div class="qcard"><div class="qp">' + c.name.toUpperCase() + ' · SOAL ' + (S.i + 1) + '/' + S.total + '</div>' + q.prompt + '</div>' +
      (S.hint && !S.answered ? '<div class="fb hint"><h3>Petunjuk Gasi</h3>' + q.hint + '</div>' : '') +
      (S.fb ? '<div class="fb ' + (S.fb.ok ? 'ok' : 'no') + '">' + S.fb.text + '</div>' : '') +
      mc + '<div id="ans">' + answerHtml() + '</div>' +
      (S.answered ? (S.fb.ok && S.mode !== 'practice' ? '' : '<button class="btn" data-act="next">Lanjut</button>') :
        (S.mode === 'practice' && !S.hint ? '<button class="btn ghost small" data-act="hint">Minta petunjuk</button>' : ''));
  }
  function rResult() {
    const pr = S.mode === 'practice', ch = S.mode === 'arena' ? null : chById(S.ch);
    const title = pr ? 'Latihan selesai!' : S.hearts <= 0 ? 'Gasi capek, ayo coba lagi!' : S.stars >= 3 ? 'Luar biasa!' : S.stars >= 1 ? 'Bagus sekali!' : 'Semangat, coba lagi!';
    const again = S.mode === 'arena' ? 'arena' : S.mode;
    const earned = Object.keys(S.got).map(t => '<span>+' + S.got[t] + ' ' + GB.icon(t, 20) + ' ' + GB.NAME[t] + '</span>').join('');
    return '<div class="scene">' + GB.scene(sceneCh(), sceneProg(), { d: 0, pop: false }) + '</div>' + (earned ? '<div class="earned">' + earned + '</div>' : '') +
      '<div class="res"><div class="hero" style="justify-content:center">' + gasi(S.stars >= 2 || pr ? 'cheer' : 'think', S.stars >= 2 || pr ? 'jump' : 'wob') + '</div><h2>' + title + '</h2>' +
      (pr ? '' : stars(S.stars, true)) +
      '<div class="kv"><div>' + S.correct + '/' + S.i + (S.hearts > 0 && !pr ? '' : '') + '<span>benar</span></div><div>+' + S.xp + '<span>XP</span></div><div>Lv ' + lvlOf(P.xp) + '<span>level</span></div></div>' +
      (ch ? '<div class="small">Penguasaan ' + ch.name + ': ' + mastery(ch.id) + '%</div>' : '') + '</div>' +
      '<div class="row mt"><button class="btn ghost" data-act="home">Peta</button><button class="btn" data-act="again" data-mode="' + again + '" data-id="' + (S.ch || '') + '">Main lagi</button></div>';
  }

  /* ================= Render dan event ================= */
  function render() {
    const r = { home: rHome, world: rWorld, semesta: rSemesta, ppick: rPick, pplay: () => '<div class="sx" id="pxroot"></div>', chapter: rChapter, story: rStory, jurus: rJurus, settings: rSettings, play: rPlay, result: rResult }[view.name];
    if (view.name !== 'semesta' && SX.active()) SX.stop();
    if (view.name !== 'pplay' && PX.active()) PX.stop();
    $app.innerHTML = r();
    if (view.name === 'semesta') startSemesta();
    if (view.name === 'pplay') startPasukan(view.id);
  }
  $app.addEventListener('click', e => {
    const b = e.target.closest('[data-act]'); if (!b) return;
    const a = b.dataset.act, d = b.dataset;
    if (a === 'back') { back(); }
    else if (a === 'home') { go('home', {}, true); }
    else if (a === 'settings') go('settings');
    else if (a === 'world') go('world');
    else if (a === 'semesta') go('semesta');
    else if (a === 'ppick') go('ppick');
    else if (a === 'pgo') go('pplay', { id: d.id });
    else if (a === 'pstyle') { P.pstyle = d.v === 'blok' ? 'blok' : 'cgi'; save(); render(); }
    else if (a === 'wsel') { P.wsel = d.t; save(); render(); }
    else if (a === 'wtile') {
      const key = d.c + ',' + d.r, cur = P.world[key], sel = P.wsel;
      if (cur) { delete P.world[key]; if (!GB.BASIC[cur]) P.inv[cur] = (P.inv[cur] || 0) + 1; tone([[330, .08]]); }
      else if (sel && (GB.BASIC[sel] || (P.inv[sel] || 0) > 0)) { P.world[key] = sel; if (!GB.BASIC[sel]) P.inv[sel]--; tone([[520, .08]]); }
      else toast('Blok ' + GB.NAME[sel] + ' habis. Selesaikan misi untuk mendapat lagi!');
      save(); checkBadges(); render();
    }
    else if (a === 'wclear') modal('Bersihkan Dunia Saya?', 'Semua blok akan kembali ke persediaanmu.', 'Bersihkan', () => { Object.keys(P.world).forEach(k => { const t = P.world[k]; if (!GB.BASIC[t]) P.inv[t] = (P.inv[t] || 0) + 1; }); P.world = {}; save(); render(); }, 'Batal');
    else if (a === 'jurus') go('jurus');
    else if (a === 'chapter') go('chapter', { id: d.id });
    else if (a === 'story') go('story', { id: d.id, i: 0, shown: 0 });
    else if (a === 'practice') startSession('practice', d.id);
    else if (a === 'challenge') startSession('challenge', d.id);
    else if (a === 'arena') startSession('arena', null);
    else if (a === 'again') startSession(d.mode, d.id || null);
    else if (a === 'sound') { P.sound = !P.sound; save(); render(); if (P.sound) sOk(); }
    else if (a === 'reset') modal('Hapus semua progres?', 'XP, bintang, dan lencana akan dihapus. Tindakan ini tidak bisa dibatalkan.', 'Hapus', () => { P = defaults(); save(); go('home', {}, true); toast('Progres dihapus'); }, 'Batal');
    else if (a === 'sprev') { view.i--; view.shown = 0; render(); window.scrollTo(0, 0); }
    else if (a === 'snext') {
      const c = chById(view.id), sl = c.story[view.i], steps = sl.jurus ? [] : (sl.steps || []);
      if ((view.shown || 0) < steps.length) { view.shown = (view.shown || 0) + 1; render(); window.scrollTo(0, document.body.scrollHeight); }
      else if (view.i < c.story.length - 1) { view.i++; view.shown = 0; render(); window.scrollTo(0, 0); }
      else { if (!P.stories[c.id]) { P.stories[c.id] = 1; addXp(15); toast('Cerita selesai! +15 XP'); confetti(20); } save(); back(); }
    }
    else if (a === 'key') press(d.k);
    else if (a === 'focus') { if (S.q.type === 'pair' && !S.answered) { S.active = Number(d.f); renderAnswerArea(); } }
    else if (a === 'submit') answer();
    else if (a === 'mc') answer(Number(d.i));
    else if (a === 'hint') { S.hint = true; S.hintUsed = true; render(); }
    else if (a === 'next') { S.i++; nextQ(); }
  });

  if (/[?&]test/.test(location.search)) window.__T = { S: () => S, P: () => P, view: () => view };
  document.addEventListener('keydown', e => {
    if (view.name !== 'play' || !S || S.done || S.q.type === 'mc' || document.getElementById('modal').classList.contains('hidden') === false) return;
    if (S.answered) { if (e.key === 'Enter') { const n = document.querySelector('[data-act=next]'); if (n) n.click(); } return; }
    if (/^[0-9]$/.test(e.key)) press(e.key);
    else if (e.key === 'Backspace') press('del');
    else if (e.key === '-' && (S.q.type === 'pair')) press('neg');
    else if (e.key === 'Tab' && S.q.type === 'pair') { e.preventDefault(); S.active = 1 - S.active; renderAnswerArea(); }
    else if (e.key === 'Enter') answer();
  });
  document.addEventListener('visibilitychange', () => { if (document.hidden) save(); });
  render();
})();
