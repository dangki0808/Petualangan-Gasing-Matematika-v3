/* Generator soal Petualangan Gasing. Berjalan di browser (global GM) dan di Node (untuk uji). */
(function (root) {
  'use strict';
  const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));
  const pick = a => a[ri(0, a.length - 1)];
  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  function shuffle(a) { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = ri(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; }

  const GEAR = '<svg class="gear" viewBox="0 0 64 64" aria-hidden="true"><g fill="#7c5cff">' +
    [0, 45, 90, 135].map(r => '<rect x="26" y="2" width="12" height="60" rx="3" transform="rotate(' + r + ' 32 32)"/>').join('') +
    '<circle cx="32" cy="32" r="20"/></g><circle cx="32" cy="32" r="8" fill="#fff"/></svg>';

  /* ---------- Suku x^n dengan koefisien pecahan ---------- */
  function norm(p, q) { if (q < 0) { p = -p; q = -q; } const g = gcd(p, q) || 1; return [p / g, q / g]; }
  function fracHtml(p, q) { return '<span class="fr"><i>' + p + '</i><i>' + q + '</i></span>'; }
  function mono(p, q, n, v) {
    [p, q] = norm(p, q);
    let c;
    if (q === 1) c = (n > 0 && p === 1) ? '' : (n > 0 && p === -1 ? '−' : String(p).replace('-', '−'));
    else c = fracHtml(p, q);
    const x = n === 0 ? '' : (n === 1 ? v : v + '<sup>' + n + '</sup>');
    return c + x;
  }
  const mkey = (p, q, n) => { [p, q] = norm(p, q); return p + '/' + q + '|' + n; };

  /* ---------- 1. Kali tanpa menyimpan ---------- */
  function qKali1(tier) {
    const b = tier >= 3 ? pick([2, 3, 4, 5]) : pick([2, 3, 4]);
    const maxd = Math.floor(9 / b);
    const nd = tier >= 2 ? pick([2, 3]) : 2;
    const digits = []; for (let i = 0; i < nd; i++) digits.push(ri(1, maxd));
    const n = Number(digits.join(''));
    const ans = n * b;
    const prods = digits.map(d => d * b);
    const steps = digits.map(d => d + '×' + b + ' = ' + d * b).join(', ');
    return {
      ch: 'kali1', tier, type: 'num', prompt: '<div class="qq">' + n + ' × ' + b + ' = ?</div>', answer: ans,
      hint: 'Kalikan tiap angka sendiri-sendiri dengan ' + b + ': ' + steps + '. Lalu gandeng hasilnya.',
      explain: steps + '. Gandeng: <b>' + prods.join('') + '</b>.'
    };
  }

  /* ---------- 2. Kali dengan menyimpan (gandengan naik) ---------- */
  function qKali2(tier) {
    let a, b, k, c;
    for (let t = 0; t < 200; t++) {
      a = ri(1, 9); b = ri(2, 9); k = ri(2, 9);
      if (b * k < 10) continue;
      c = Math.floor(b * k / 10);
      if (tier === 1 && a * k + c > 9) continue;
      if (tier === 2 && a * k + c > 40) continue;
      break;
    }
    const n = 10 * a + b, ans = n * k;
    const P1 = a * k, P2 = b * k, unit = P2 % 10;
    return {
      ch: 'kali2', tier, type: 'num', prompt: '<div class="qq">' + n + ' × ' + k + ' = ?</div>', answer: ans,
      hint: 'Kalikan tiap angka: ' + a + '×' + k + ' = ' + P1 + ' dan ' + b + '×' + k + ' = ' + P2 + '. Angka ' + c + ' dari ' + P2 + ' naik ke kolom kiri.',
      explain: a + '×' + k + ' = ' + P1 + ' dan ' + b + '×' + k + ' = ' + P2 + '. Angka ' + c + ' naik: ' + P1 + ' + ' + c + ' = ' + (P1 + c) + ', sisanya ' + unit + '. Gandeng: <b>' + (P1 + c) + '' + unit + '</b>.'
    };
  }

  /* ---------- 3. Kuadrat kilat ---------- */
  function qSquare(tier) {
    let x, mode;
    if (tier === 1) { x = 10 * ri(1, 9) + 5; mode = 'lima'; }
    else if (tier === 2) {
      const t = ri(2, 9) * 10, d = ri(1, 3);
      x = Math.random() < 0.5 ? t + d : t - d; mode = 'geser';
    } else { x = ri(11, 99); mode = x % 10 === 5 ? 'lima' : 'geser'; }
    const ans = x * x;
    let hint, explain;
    if (mode === 'lima') {
      const n = (x - 5) / 10;
      hint = 'Jurus Lima: ' + n + ' × ' + (n + 1) + ' lalu gandeng 25.';
      explain = n + ' × ' + (n + 1) + ' = ' + n * (n + 1) + '. Gandeng 25 → <b>' + n * (n + 1) + '25</b>.';
    } else {
      const tn = Math.round(x / 10) * 10, d = Math.abs(x - tn);
      const lo = x - d, hi = x + d;
      hint = 'Jurus Geser: ' + x + ' dekat ' + tn + ' (selisih ' + d + '). Hitung ' + lo + ' × ' + hi + ', lalu tambah ' + d + '² = ' + d * d + '.';
      explain = lo + ' × ' + hi + ' = ' + lo * hi + '. Tambah ' + d + '² = ' + d * d + ' → <b>' + ans + '</b>.';
    }
    return { ch: 'kuadrat', tier, type: 'num', prompt: '<div class="qq">' + x + '<sup>2</sup> = ?</div>', answer: ans, hint, explain };
  }

  /* ---------- 4. Kunci kembar (akar persamaan kuadrat) ---------- */
  function fmtQuad(b, c) {
    let s = 'x<sup>2</sup>';
    if (b) s += (b > 0 ? ' + ' : ' − ') + (Math.abs(b) === 1 ? '' : Math.abs(b)) + 'x';
    if (c) s += (c > 0 ? ' + ' : ' − ') + Math.abs(c);
    return s + ' = 0';
  }
  function qRoots(tier) {
    let r, s, kind = 'std';
    if (tier === 1) { r = ri(1, 9); s = ri(1, 9); }
    else if (tier === 2) { do { r = ri(-9, 9); s = ri(-9, 9); } while (!r || !s); }
    else if (Math.random() < 0.4) { r = ri(2, 12); kind = 'sq'; }
    else { do { r = ri(-12, 12); s = ri(-12, 12); } while (!r || !s); }
    if (kind === 'sq') {
      const k = r * r;
      return {
        ch: 'akar', tier, type: 'pair', prompt: '<div class="qq">x<sup>2</sup> = ' + k + '</div><div class="small">Ada dua kunci kembar!</div>', answer: [-r, r],
        hint: 'Cari bilangan yang jika dikuadratkan hasilnya ' + k + '. Ingat: bilangan negatif juga bisa!',
        explain: r + '×' + r + ' = ' + k + ' dan (−' + r + ')×(−' + r + ') = ' + k + '. Kuncinya <b>' + r + '</b> dan <b>−' + r + '</b>.'
      };
    }
    const S = r + s, P = r * s, b = -S, c = P;
    const pairs = [];
    const A = Math.abs(P);
    for (let u = 1; u * u <= A; u++) if (A % u === 0) {
      const v = A / u;
      if (P > 0) { pairs.push([u, v], [-u, -v]); } else { pairs.push([-u, v], [u, -v]); }
    }
    const list = pairs.filter((p, i, a) => a.findIndex(q => (q[0] === p[1] && q[1] === p[0]) || (q[0] === p[0] && q[1] === p[1])) === i)
      .map(p => p[0] + ' dan ' + p[1] + ' (jumlah ' + (p[0] + p[1]) + (p[0] + p[1] === S ? ' ✓' : '') + ')').join('; ');
    return {
      ch: 'akar', tier, type: 'pair', prompt: '<div class="qq sm">' + fmtQuad(b, c) + '</div><div class="small">Cari dua kunci (akar)</div>', answer: [r, s],
      hint: 'Cari dua bilangan yang <b>jumlahnya ' + S + '</b> dan <b>hasil kalinya ' + P + '</b>.',
      explain: 'Jumlah = ' + S + ', kali = ' + P + '. Pasangan kali ' + P + ': ' + list + '. Kuncinya <b>' + r + '</b> dan <b>' + s + '</b>.'
    };
  }

  /* ---------- 5. Mesin ajaib kalkulus ---------- */
  function machine(inHtml, label) {
    return '<div class="machine"><div class="fin">' + inHtml + '</div><div><span class="mn">' + label + '</span>' + GEAR + '</div><div class="fout">?</div></div>';
  }
  function qCalc(tier) {
    const mode = tier === 1 ? pick(['turunan', 'turunan', 'integral']) : pick(['turunan', 'integral']);
    const v = tier >= 3 ? pick(['x', 't']) : 'x';
    let n, p;
    let cp, cq, cn, pool, hint, explain;
    if (mode === 'turunan') {
      n = ri(2, tier >= 3 ? 6 : 5);
      p = tier === 1 ? 1 : ri(1, tier === 2 ? 5 : 8);
      [cp, cq, cn] = [p * n, 1, n - 1];
      pool = [[p, 1, n - 1], [p * n, 1, n], [p * (n - 1), 1, n - 1], [p * n, 1, n + 1], [p * (n + 1), 1, n]];
      if (n >= 2) pool.push([p * n, 1, n - 2]);
      hint = 'Pangkat <b>' + n + '</b> turun ke depan jadi pengali' + (p > 1 ? ' (kalikan dengan ' + p + ')' : '') + ', lalu pangkatnya dikurangi 1.';
      explain = (p > 1 ? p + ' × ' + n + ' = ' + p * n + '; ' : n + ' di depan; ') + 'pangkat ' + n + ' − 1 = ' + (n - 1) + '. Hasil: <b>' + mono(cp, cq, cn, v) + '</b>.';
    } else {
      n = ri(1, tier >= 3 ? 5 : 4);
      if (tier === 1) p = 1;
      else if (tier === 2) p = (n + 1) * ri(1, 3);
      else p = ri(1, 6);
      [cp, cq, cn] = [p, n + 1, n + 1];
      pool = [[p, 1, n + 1], [p * (n + 1), 1, n + 1], [p, n + 1, n], [p, n, n + 1], [p, n + 2, n + 1]];
      hint = 'Pangkat <b>' + n + '</b> naik 1 jadi ' + (n + 1) + ', lalu bagi dengan pangkat yang baru (' + (n + 1) + ').';
      explain = 'Pangkat ' + n + ' + 1 = ' + (n + 1) + '. Bagi ' + (p > 1 ? p + ' dengan ' : 'dengan ') + (n + 1) + '. Hasil: <b>' + mono(cp, cq, cn, v) + '</b> (tanpa + C dulu).';
    }
    const correct = mono(cp, cq, cn, v), ckey = mkey(cp, cq, cn);
    const seen = new Set([ckey]), wrong = [];
    for (const w of shuffle(pool)) {
      if (w[2] < 0) continue;
      const k = mkey(w[0], w[1], w[2]);
      if (seen.has(k)) continue;
      seen.add(k); wrong.push(mono(w[0], w[1], w[2], v));
      if (wrong.length === 3) break;
    }
    let guard = 0;
    while (wrong.length < 3 && guard++ < 50) {
      const w = [ri(1, 12), pick([1, 1, 2, 3, 4]), ri(1, 6)];
      const k = mkey(w[0], w[1], w[2]);
      if (seen.has(k)) continue; seen.add(k); wrong.push(mono(w[0], w[1], w[2], v));
    }
    const choices = shuffle([correct].concat(wrong));
    const inHtml = mono(p, 1, n, v);
    return {
      ch: 'kalkulus', tier, type: 'mc', prompt: machine(inHtml, mode === 'turunan' ? 'Mesin Turunan' : 'Mesin Integral'),
      answer: choices.indexOf(correct), choices, hint, explain, _mode: mode
    };
  }

  const GEN = { kali1: qKali1, kali2: qKali2, kuadrat: qSquare, akar: qRoots, kalkulus: qCalc };
  const neg = t => t.replace(/(^|[\s(;,])-(?=\d)/g, '$1−');
  function gen(ch, tier) { const q = GEN[ch](tier); q.id = Math.random().toString(36).slice(2); q.hint = neg(q.hint); q.explain = neg(q.explain); return q; }

  function check(q, input) {
    if (q.type === 'num') return Number(input) === q.answer;
    if (q.type === 'mc') return input === q.answer;
    if (q.type === 'pair') {
      const a = [Number(input[0]), Number(input[1])].sort((x, y) => x - y);
      const b = q.answer.slice().sort((x, y) => x - y);
      return a[0] === b[0] && a[1] === b[1];
    }
    return false;
  }
  function answerText(q) {
    if (q.type === 'num') return String(q.answer);
    if (q.type === 'mc') return q.choices[q.answer];
    const s = q.answer.slice().sort((x, y) => x - y);
    return 'x = ' + String(s[0]).replace('-', '−') + ' dan x = ' + String(s[1]).replace('-', '−');
  }

  root.GM = { gen, check, answerText, mono, fracHtml, GEAR, ri, pick, shuffle, GEN };
  if (typeof module !== 'undefined') module.exports = root.GM;
})(typeof window !== 'undefined' ? window : globalThis);
