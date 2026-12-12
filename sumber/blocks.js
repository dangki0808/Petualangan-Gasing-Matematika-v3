/* Dunia Blok: tekstur piksel, adegan misi tiap bab, dan Dunia Saya.
   Semua gambar dibuat sendiri (generik bergaya blok/voxel). */
(function (root) {
  'use strict';

  /* ---------- tekstur 8x8 ---------- */
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function mk(fn) { const a = []; for (let y = 0; y < 8; y++) for (let x = 0; x < 8; x++) a.push(fn(x, y)); return a; }
  function spk(base, alts, seed, dens) { const r = rng(seed); return mk(function () { return r() < dens ? alts[Math.floor(r() * alts.length)] : base; }); }
  function stamp(arr, pts, col) { pts.forEach(function (p) { arr[p[1] * 8 + p[0]] = col; }); return arr; }

  const TEX = {};
  TEX.tanah = spk('#8b5a34', ['#774b2a', '#9d6b3f', '#6b4326'], 1, .45);
  TEX.batu = spk('#8d8f94', ['#7b7d82', '#9fa1a6', '#6c6e73'], 2, .5);
  (function () {
    const r = rng(3), d = spk('#8b5a34', ['#774b2a', '#9d6b3f', '#6b4326'], 31, .45);
    TEX.rumput = mk(function (x, y) {
      if (y < 2) return r() < .5 ? '#5fb04a' : '#4f9c3c';
      if (y === 2 && x % 3 !== 1) return '#4f9c3c';
      return d[y * 8 + x];
    });
  })();
  TEX.emas = stamp(spk('#8d8f94', ['#7b7d82', '#9fa1a6', '#6c6e73'], 4, .5), [[1, 1], [2, 1], [1, 2], [5, 3], [6, 3], [5, 4], [2, 5], [3, 5], [3, 6]], '#ffd24a');
  stamp(TEX.emas, [[2, 2], [6, 4], [2, 6]], '#e0a800');
  (function () {
    const r = rng(5);
    TEX.bata = mk(function (x, y) {
      if (y % 4 === 3) return '#d9cbb2';
      const off = y < 3 ? 0 : 2;
      if ((x + off) % 4 === 3) return '#d9cbb2';
      return r() < .5 ? '#b84a3a' : '#a8412f';
    });
    const q = rng(6);
    TEX.kayu = mk(function (x, y) {
      if (y % 4 === 3) return '#7a5230';
      if (x === 3 && y < 3) return '#8f6a3d';
      if (x === 7 && y > 3 && y < 7) return '#8f6a3d';
      return q() < .3 ? '#aa7d47' : '#b98a52';
    });
  })();
  TEX.mangga = stamp(spk('#ffb62e', ['#ff8a3d', '#ffd24a'], 7, .4), [[0, 0], [1, 0], [0, 1], [7, 0], [6, 0]], '#3f9a3a');
  TEX.kristal = mk(function (x, y) {
    const d = Math.abs(x - 3.5) + Math.abs(y - 3.5);
    return d <= 1.5 ? '#c9f2ff' : d <= 3 ? '#7c5cff' : '#3a2b7d';
  });
  stamp(TEX.kristal, [[0, 0], [7, 7], [7, 0]], '#9b82ff');
  TEX.lava = spk('#ff7a1a', ['#ffb02e', '#ffd24a', '#e8541a'], 8, .5);
  TEX.air = spk('#2f7fe0', ['#4b9bf0', '#2468c0', '#7ec0ff'], 9, .4);
  TEX.daun = spk('#3d8c3a', ['#2f7430', '#4ea64a', '#296a2c'], 10, .5);
  TEX.kaca = mk(function (x, y) { return (x === 0 || y === 0 || x === 7 || y === 7) ? '#7cc3e6' : '#cdeeff'; });
  stamp(TEX.kaca, [[1, 1], [2, 2], [1, 3], [3, 1]], '#ffffff');
  TEX.lampu = mk(function (x, y) {
    if (x === 0 || y === 0 || x === 7 || y === 7) return '#ffb62e';
    return (x > 1 && x < 6 && y > 1 && y < 6) ? '#fff6c9' : '#ffe27a';
  });
  TEX.lampuMati = mk(function (x, y) {
    if (x === 0 || y === 0 || x === 7 || y === 7) return '#37324d';
    return (x > 1 && x < 6 && y > 1 && y < 6) ? '#5d5878' : '#4a4560';
  });
  TEX.gerbang = spk('#6f4cf0', ['#9b82ff', '#5a38d0', '#c5b6ff'], 11, .55);

  const NAME = { tanah: 'Tanah', batu: 'Batu', rumput: 'Rumput', air: 'Air', kaca: 'Kaca', daun: 'Daun', emas: 'Emas', bata: 'Bata', kayu: 'Kayu', mangga: 'Mangga', kristal: 'Kristal' };
  const BASIC = { rumput: 1, tanah: 1, batu: 1, air: 1, kaca: 1, daun: 1 };
  const ORDER = ['rumput', 'tanah', 'batu', 'air', 'kaca', 'daun', 'emas', 'bata', 'mangga', 'kayu', 'kristal'];

  function symbolDefs() {
    let s = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>';
    Object.keys(TEX).forEach(function (k) {
      s += '<symbol id="b-' + k + '" viewBox="0 0 8 8" shape-rendering="crispEdges">';
      for (let y = 0; y < 8; y++) {
        let x = 0;
        while (x < 8) {
          const c = TEX[k][y * 8 + x]; let w = 1;
          while (x + w < 8 && TEX[k][y * 8 + x + w] === c) w++;
          s += '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="1" fill="' + c + '"/>';
          x += w;
        }
      }
      s += '</symbol>';
    });
    return s + '</defs></svg>';
  }
  function mount() {
    if (document.getElementById('b-emas')) return;
    document.body.insertAdjacentHTML('afterbegin', symbolDefs());
  }
  const icon = function (t, size) {
    return '<svg class="bico" viewBox="0 0 8 8" width="' + (size || 18) + '" height="' + (size || 18) + '" shape-rendering="crispEdges"><use href="#b-' + t + '" width="8" height="8"/></svg>';
  };
  const B = function (t, x, y, s) { s = s || 10; return '<use href="#b-' + t + '" x="' + x + '" y="' + y + '" width="' + s + '" height="' + s + '"/>'; };
  const R = function (x, y, w, h, f, c) { return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + f + '"' + (c ? ' class="' + c + '"' : '') + '/>'; };

  /* ---------- karakter ---------- */
  function hero(x, y, cls) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="' + (cls || '') + '">' +
      R(1, 6, 6, 4, '#19b5a5') + R(0, 6, 1, 3, '#ff8a3d') + R(7, 6, 1, 3, '#ff8a3d') + R(1, 9, 6, 1, '#ffd24a') +
      R(1, 10, 3, 2, '#1d2b53') + R(4, 10, 3, 2, '#1d2b53') +
      R(1, 0, 6, 6, '#ff8a3d') + R(3, -1, 2, 1, '#1d2b53') + R(2, 2, 1, 1, '#1d2b53') + R(5, 2, 1, 1, '#1d2b53') + R(3, 4, 2, 1, '#1d2b53') +
      '</g></g>';
  }
  function mob(x, y, cls) {
    return '<g transform="translate(' + x + ' ' + y + ')"><g class="' + (cls || '') + '">' +
      R(1, -2, 2, 2, '#4b2aa0') + R(4, -2, 2, 2, '#4b2aa0') + R(7, -2, 2, 2, '#4b2aa0') + R(0, 0, 9, 9, '#6a3dd0') +
      R(1, 3, 3, 3, '#ffffff') + R(5, 3, 3, 3, '#ffffff') + R(2, 4, 1, 2, '#1d2b53') + R(6, 4, 1, 2, '#1d2b53') + R(2, 7, 5, 1, '#2b1a66') +
      '</g></g>';
  }
  function sparks(list) {
    return list.map(function (p, i) { return '<g class="spark" style="animation-delay:' + (i * .25) + 's">' + R(p[0], p[1] - 1, 1, 3, '#fff3a0') + R(p[0] - 1, p[1], 3, 1, '#fff3a0') + '</g>'; }).join('');
  }
  const cloud = function (x, y) { return R(x, y, 14, 4, '#fff') + R(x + 3, y - 3, 8, 3, '#fff'); };
  const svg = function (inner, label) { return '<svg class="sc" viewBox="0 0 160 80" shape-rendering="crispEdges" role="img" aria-label="' + label + '">' + inner + '</svg>'; };
  const sky = function () { return R(0, 0, 160, 80, '#8fdcff') + cloud(18, 9) + cloud(104, 14); };
  function ground(rows) { let s = ''; for (let c = 0; c < 16; c++) { s += B('rumput', c * 10, 60) + B('tanah', c * 10, 70); } return s; }

  /* ---------- adegan ---------- */
  const SC = {};
  SC.kali1 = function (p, d, o) {
    let s = R(0, 0, 160, 80, '#2f2a38');
    for (let c = 0; c < 16; c++) {
      s += B('rumput', c * 10, 0) + B('batu', c * 10, 10) + B('tanah', c * 10, 20) + B('batu', c * 10, 30);
      s += B('batu', c * 10, 60) + B('batu', c * 10, 70);
    }
    s += B('emas', 20, 10) + B('emas', 90, 20) + B('emas', 130, 10);
    for (let c = 4; c <= 13; c++) {
      if (c < 4 + p) continue;
      for (let r = 4; r <= 5; r++) s += B(((c * 7 + r * 3) % 5 === 0) ? 'emas' : (r === 4 ? 'tanah' : 'batu'), c * 10, r * 10);
    }
    s += B('emas', 140, 40) + B('emas', 150, 40) + B('emas', 140, 50) + B('emas', 150, 50);
    const hx = (3 + p) * 10 + 1;
    if (d > 0) s += mob(Math.max(0, hx - (d === 1 ? 40 : 20)), 51, o.shake ? 'shk' : '');
    s += hero(hx, 48, o.pop ? 'hop' : '');
    if (p >= 10) s += sparks([[142, 38], [155, 46], [146, 58]]);
    return svg(s, 'Terowongan tambang emas, ' + p + ' dari 10 blok digali');
  };
  SC.kali2 = function (p, d, o) {
    let s = sky() + ground();
    s += B('kayu', 20, 50, 5) + B('kayu', 20, 55, 5) + B('daun', 15, 40, 15) + B('daun', 15, 30, 15) + B('daun', 20, 25, 5);
    for (let i = 0; i < p; i++) {
      const y = 60 - 4 * (i + 1), last = i === p - 1 && o.pop;
      s += '<g class="' + (last ? 'pop' : '') + '">' + B('bata', 74, y, 4) + B('bata', 78, y, 4) + B('bata', 82, y, 4) + '</g>';
    }
    if (d > 0) s += mob(d === 1 ? 30 : 52, 51, o.shake ? 'shk' : '');
    s += hero(76, 60 - 4 * p - 12, o.pop ? 'hop' : '');
    if (p >= 10) s += sparks([[68, 14], [94, 20], [80, 6]]);
    return svg(s, 'Menara bata setinggi ' + p + ' blok');
  };
  SC.kuadrat = function (p, d, o) {
    let s = R(0, 0, 160, 80, '#7ac35f');
    for (let c = 0; c < 16; c++) { for (let r = 0; r < 6; r++) s += B('rumput', c * 10, r * 10); s += B('tanah', c * 10, 60) + B('air', c * 10, 70); }
    for (let i = 0; i < 10; i++) {
      const c = i % 5, r = Math.floor(i / 5), x = 42 + c * 16, y = 8 + r * 16, on = i < p;
      s += '<g class="' + (on && i === p - 1 && o.pop ? 'pop' : '') + '">' + B(on ? 'mangga' : 'tanah', x, y, 14) + '</g>';
    }
    s += B('kayu', 36, 4, 4) + B('kayu', 36, 40, 4);
    if (d > 0) s += mob(d === 1 ? 128 : 100, 51, o.shake ? 'shk' : '');
    s += hero(14, 48, o.pop ? 'hop' : '');
    if (p >= 10) s += sparks([[40, 20], [124, 24], [82, 4]]);
    return svg(s, 'Kebun mangga, ' + p + ' dari 10 petak tertanam');
  };
  SC.akar = function (p, d, o) {
    let s = sky();
    for (let c = 0; c < 16; c++) {
      const cliff = c <= 2 || c >= 13;
      if (cliff) s += B('rumput', c * 10, 60) + B('tanah', c * 10, 70);
      else {
        s += B('lava', c * 10, 70);
        if (c - 3 >= p) s += B('lava', c * 10, 60);
      }
    }
    for (let c = 3; c < 3 + p; c++) s += '<g class="' + (c === 2 + p && o.pop ? 'pop' : '') + '">' + B('kayu', c * 10, 60) + '</g>';
    s += B('batu', 130, 20) + B('batu', 140, 20) + B('batu', 150, 20) + B('batu', 130, 30) + B('batu', 150, 30) + B('batu', 130, 40) + B('batu', 150, 40) + B('batu', 130, 50) + B('batu', 150, 50);
    s += '<g class="' + (p >= 10 ? 'glow' : '') + '">' + B('gerbang', 140, 30) + B('gerbang', 140, 40) + B('gerbang', 140, 50) + '</g>';
    const hx = (3 + p) * 10 - 9;
    if (d > 0) s += mob(Math.max(0, hx - (d === 1 ? 40 : 20)), 51, o.shake ? 'shk' : '');
    s += hero(hx, 48, o.pop ? 'hop' : '');
    if (p >= 10) s += sparks([[135, 24], [156, 36], [146, 16]]);
    return svg(s, 'Jembatan kayu menuju gerbang, ' + p + ' dari 10 papan terpasang');
  };
  SC.kalkulus = function (p, d, o) {
    let s = R(0, 0, 160, 80, '#2b2640');
    for (let c = 0; c < 16; c++) s += B('batu', c * 10, 60) + B('batu', c * 10, 70);
    s += R(9, 34, 142, 2, '#5b4f80');
    for (let i = 0; i < 10; i++) {
      const x = 5 + i * 15, on = i < p;
      s += R(x + 4, 20, 2, 14, on ? '#ffd24a' : '#5b4f80');
      s += '<g class="' + (on && i === p - 1 && o.pop ? 'pop' : '') + '">' + B(on ? 'lampu' : 'lampuMati', x, 10) + '</g>';
    }
    let g = '<circle cx="80" cy="50" r="9" fill="#9b82ff"/><circle cx="80" cy="50" r="4" fill="#2b2640"/>';
    for (let a = 0; a < 360; a += 45) g += '<rect x="78" y="38" width="4" height="5" fill="#c5b6ff" transform="rotate(' + a + ' 80 50)"/>';
    s += '<g class="' + (p >= 10 ? 'gspin' : '') + '" style="transform-origin:80px 50px">' + g + '</g>';
    if (d > 0) s += mob(d === 1 ? 128 : 104, 51, o.shake ? 'shk' : '');
    s += hero(8, 48, o.pop ? 'hop' : '');
    if (p >= 10) s += sparks([[60, 44], [100, 44], [80, 28]]);
    return svg(s, 'Mesin kristal, ' + p + ' dari 10 lampu menyala');
  };
  SC.arena = SC.kali2;

  const QUEST = {
    kali1: { name: 'Tambang Emas', block: 'emas', line: 'gali terowongan menuju harta emas', intro: 'Selamat datang di Dunia Blok! Tiap jawaban benar membuat aku menggali 1 blok terowongan. Ayo capai harta emas di ujung, dan bawa pulang blok emasnya!' },
    kali2: { name: 'Menara Bata', block: 'bata', line: 'bangun menara bata setinggi 10 blok', intro: 'Di Dunia Blok, tiap jawaban benar menambah 1 lapis menara bata. Kalau salah, Gumpal Ungu mendekat. Ayo bangun setinggi mungkin!' },
    kuadrat: { name: 'Kebun Mangga', block: 'mangga', line: 'tanam 10 petak kebun mangga', intro: 'Tiap jawaban benar menanam 1 petak pohon mangga. Panenlah blok mangga untuk Dunia Saya!' },
    akar: { name: 'Jembatan Gerbang', block: 'kayu', line: 'bentangkan jembatan menuju gerbang ungu', intro: 'Lava di bawah! Tiap jawaban benar memasang 1 papan jembatan. Sampai di gerbang ungu, misi selesai!' },
    kalkulus: { name: 'Mesin Kristal', block: 'kristal', line: 'nyalakan 10 lampu mesin ajaib', intro: 'Tiap jawaban benar menyalakan 1 lampu kristal. Kalau sepuluh-sepuluhnya menyala, roda mesin berputar!' },
    arena: { name: 'Menara Campuran', block: null, line: 'bangun menara dari semua jurus', intro: '' }
  };

  /* ---------- Dunia Saya ---------- */
  const WC = 16, WR = 8; // kolom, baris bisa dipasang (baris 8-9 adalah tanah tetap)
  function world(map) {
    let s = R(0, 0, 160, 100, '#8fdcff') + cloud(12, 8) + cloud(110, 14);
    for (let c = 0; c < 16; c++) s += B('rumput', c * 10, 80) + B('tanah', c * 10, 90);
    for (let r = 0; r < WR; r++) for (let c = 0; c < WC; c++) {
      const t = map[c + ',' + r];
      if (t) s += B(t, c * 10, r * 10);
      else s += '<rect x="' + (c * 10) + '" y="' + (r * 10) + '" width="10" height="10" fill="none" stroke="rgba(29,43,83,.08)" stroke-width=".4"/>';
    }
    for (let r = 0; r < WR; r++) for (let c = 0; c < WC; c++) s += '<rect class="wt" data-act="wtile" data-c="' + c + '" data-r="' + r + '" x="' + (c * 10) + '" y="' + (r * 10) + '" width="10" height="10" fill="transparent"/>';
    return '<svg class="sc" viewBox="0 0 160 100" shape-rendering="crispEdges" role="img" aria-label="Dunia Saya">' + s + '</svg>';
  }

  root.GB = { mount: mount, icon: icon, scene: function (ch, p, o) { o = o || {}; p = Math.max(0, Math.min(10, p | 0)); return (SC[ch] || SC.kali2)(p, Math.max(0, Math.min(3, o.d | 0)), o); }, hero: hero, world: world, QUEST: QUEST, NAME: NAME, BASIC: BASIC, ORDER: ORDER, TEX: TEX };
  if (typeof module !== 'undefined') module.exports = root.GB;
})(typeof window !== 'undefined' ? window : globalThis);
