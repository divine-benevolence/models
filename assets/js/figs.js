/* Sprues, figures and labs. Arithmetic lives in core.js; the shelf data in shelf.js. */
(function () {
  'use strict';
  var C = window.C || globalThis.C, F = V.fmt, R = V.rect, T = V.t, SH = window.SHELF || globalThis.SHELF || [], K = {}; SH.forEach(function (k) { K[k.id] = k; }); V.kits = K;
  function S(w, h, k) { return V.svg(w, h, k); }
  function put(b, s, k) { s.appendChild(V.g(0, 0, k)); b.appendChild(s); return s; }
  function key(x, y, it) { var g = [], cx = x; it.forEach(function (i) { g.push(R(cx, y - 9, 11, 11, i[0])); g.push(T(cx + 16, y, i[1], 'sm')); cx += 30 + i[1].length * 6.1; }); return g; }
  function gb(x) { return x >= 1e12 ? F(x / 1e12, 1) + ' TB' : x >= 1e9 ? F(x / 1e9, x < 1e10 ? 1 : 0) + ' GB' : x >= 1e6 ? F(x / 1e6, 0) + ' MB' : F(x / 1e3, 0) + ' KB'; }
  function bn(x) { return x >= 1e12 ? F(x / 1e12, 2) + ' trillion' : x >= 1e9 ? F(x / 1e9, x < 1e10 ? 1 : 0) + ' billion' : F(x / 1e6, 0) + ' million'; }
  function kn(x) { return x >= 1e6 ? F(x / 1048576, 0) + 'M' : x >= 1000 ? F(x / 1024, 0) + 'K' : String(x); }
  V.nice = { gb: gb, bn: bn, kn: kn };
  var LK = { full: ['l-full', 'sees everything'], window: ['l-window', 'last few words'], sparse: ['l-sparse', 'chosen few'], linear: ['l-linear', 'running summary'], conv: ['l-conv', 'neighbours'] };
  var PC = { attention: ['f1', 'attention'], state: ['f6', 'running memory'], ffn: ['f3', 'thinking layers'], experts: ['f4', 'experts'], vocab: ['f2', 'word tables'], lookup: ['f5', 'phrase book'], senses: ['l-conv', 'eyes and ears'], other: ['off', 'other'] };

  /* ---------- the sprue: one layer of a kit as moulded parts on a runner ---------- */
  function tag(x, y, s) { return V.g(x, y, [V.dot(0, 0, 9, 'tg'), T(0, 3.8, s, 'm b tgx')]); }
  function layers(k, x, y, w, h) {
    var n = k.layers || 1, seq = [], ks = Object.keys(k.lay), acc = {}, i; ks.forEach(function (a) { acc[a] = 0; });
    for (i = 0; i < n; i++) { var best = ks[0] || 'full', bv = -1e9; ks.forEach(function (a) { acc[a] += k.lay[a] / n; if (acc[a] > bv + 1e-9) { bv = acc[a]; best = a; } }); if (ks.length) acc[best] -= 1; seq.push(best); }
    return seq.map(function (a, i) { return R(x + i * w / n, y, Math.max(1.2, w / n - (n > 70 ? .8 : 1.4)), h, LK[a][0]); });
  }
  V.sprue = function (k, o) {
    o = o || {}; var g = [], i, tags = o.tags !== false, s = V.svg(420, 262, null, { class: 'spr', style: '--pl:' + C.fam[k.fam][1] });
    /* runner */
    [['run', 0], ['runh', -2]].forEach(function (r) { var d = r[1]; g.push(V.path('M' + (18 + d) + ' 10H402Q410 10 410 18V244Q410 252 402 252H18Q10 252 10 244V18Q10 10 18 10ZM10 ' + (204 + d) + 'H410M' + (168 + d) + ' 10V204', r[0])); });
    function gate(x1, y1, x2, y2) { g.push(V.line(x1, y1, x2, y2, 'run gt2')); }
    /* A: attention heads, grouped by the notes they share */
    var H = k.heads || 0, nk = k.kv || H;
    if (k.attn === 'none' || !H) { gate(90, 10, 90, 50); g.push(V.path('M90 50a42 42 0 1 1 -30 12l-10 -2M60 62l3 -13', 'pt lp')); g.push(T(90, 96, 'one', 'm b')); g.push(T(90, 110, 'memory', 'm b')); }
    else {
      var q = Math.min(H, 128), co = q <= 16 ? 4 : q <= 32 ? 8 : 16, ro = Math.ceil(q / co), pw = 128 / co, ph = Math.min(pw, 92 / ro), y0 = 26, per = H / nk; gate(40, 10, 40, 28); gate(136, 10, 136, 28);
      for (i = 0; i < q; i++) { var x = 26 + i % co * pw, y = y0 + Math.floor(i / co) * ph; g.push(R(x + pw * .1, y + ph * .1, pw * .8, ph * .8, k.attn === 'mla' || k.attn === 'mha' ? 'pt' : Math.floor(i / per) % 2 ? 'pt' : 'pt p2', { rx: Math.min(2, pw * .15) })); }
      var ny = y0 + ro * ph + 8, rows = Math.max(24, 190 - ny);
      if (k.attn === 'mla') { g.push(V.path('M30 ' + ny + 'H150L104 ' + (ny + 22) + 'V' + (ny + 34) + 'H76V' + (ny + 22) + 'Z', 'pt nt')); if (rows > 50) g.push(T(90, ny + 48, 'folded notes', 'm sm dim')); }
      else { var nw = 128 / nk; for (i = 0; i < nk; i++) g.push(R(26 + i * nw + nw * .06, ny, nw * .88, 16, 'pt nt', { rx: 1.5 })); if (rows > 40) g.push(T(90, ny + 31, nk === 1 ? 'one set of notes' : nk + ' sets of notes', 'm sm dim')); }
    }
    /* B: the thinking part */
    if (k.experts) {
      var n = k.experts, cc = Math.ceil(Math.sqrt(n * 208 / 150)), rr = Math.ceil(n / cc), cw = 212 / cc, ch = Math.min(150 / rr, cw * 1.2), on = {}; for (i = 0; i < k.pick; i++) on[Math.floor((i + .37) * n / k.pick + (i * 7) % 5) % n] = 1; [200, 290, 380].forEach(function (x) { gate(x, 10, x, 30); });
      for (i = 0; i < n; i++) g.push(R(184 + i % cc * cw + cw * .09, 26 + Math.floor(i / cc) * ch + ch * .09, cw * .82, ch * .82, on[i] ? 'hot' : 'pt', { rx: Math.min(2, cw * .12) }));
      g.push(T(290, 194, n + ' experts, ' + k.pick + ' at work', 'm sm dim'));
    } else if (k.ff !== 'none') {
      [215, 365].forEach(function (x) { gate(x, 10, x, 36); }); g.push(V.path('M196 34H384V' + 168 + 'H196ZM214 52a9 9 0 1 0 .1 0M366 52a9 9 0 1 0 .1 0M214 132a9 9 0 1 0 .1 0M366 132a9 9 0 1 0 .1 0', 'pt', { 'fill-rule': 'evenodd' })); g.push(R(240, 62, 100, 78, 'pt p2', { rx: 3 })); g.push(T(290, 98, k.ff === 'mlp' ? 'two' : 'three', 'm b')); g.push(T(290, 113, 'plates', 'm b')); g.push(T(290, 194, 'one thick layer', 'm sm dim'));
    } else g.push(T(290, 104, 'no second part', 'm dim'));
    /* C: the layers */
    if (Object.keys(k.lay).length) g = g.concat(layers(k, 26, 216, 368, 24)); else g.push(T(210, 233, (k.layers || '') + ' layers', 'm sm dim'));
    if (tags) { g.push(tag(168, 28, 'A')); g.push(tag(402, 28, 'B')); g.push(tag(18, 212, 'C')); }
    s.appendChild(V.g(0, 0, g)); s.setAttribute('aria-label', k.name + ' drawn as a sprue of parts'); return s;
  };
  function split(k, w, h) { var x = 0, g = []; Object.keys(PC).forEach(function (p) { var v = k.parts[p] || 0; if (!v) return; var q = v / k.total * w; g.push(R(x, 0, q, h, PC[p][0])); x += q; }); return g; }
  V.splitBar = split; V.PC = PC; V.LK = LK;

  /* ---------- figures ---------- */
  V.fig('box', function (b) { b.appendChild(V.sprue(K['glm-5.3-flash'], {})); });
  V.fig('family', function (b, V, el) {
    var ks = SH.filter(function (k) { return k.fam === el.dataset.fam; }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : a.total - b.total; }), box = V.h('div', { class: 'famrow' });
    ks.forEach(function (k) { box.appendChild(V.h('a', { href: window.KIT.base + '/parts_chart#' + k.id, class: 'famkit' }, [V.sprue(k, { tags: false }), V.h('b', {}, k.name), V.h('span', {}, k.date.slice(0, 4) + ', ' + bn(k.total) + (k.active < k.total * .9 ? ', ' + F(k.active / 1e9, 0) + ' at work' : ''))])); }); b.appendChild(box);
  });
  V.fig('sharing', function (b) {
    var g = [], P = [['Own notes', 8, 8, 'mha'], ['Shared', 8, 2, 'gqa'], ['One set', 8, 1, 'mqa'], ['Folded', 8, 0, 'mla']]; P.forEach(function (p, i) { var x = 14 + i * 188, j; g.push(T(x, 18, p[0], 'b')); for (j = 0; j < 8; j++) { var kx = x + 8 + j * 20; g.push(V.dot(kx, 48, 8, 'f1')); var gi = p[2] ? Math.floor(j / (8 / p[2])) : 0, w = p[2] ? 160 / p[2] : 0, tx = p[2] ? x - 2 + gi * w + w / 2 : x + 78; g.push(V.line(kx, 56, p[2] ? tx : kx * .8 + (x + 78) * .2, 96, 'ln')); } if (p[2]) for (j = 0; j < p[2]; j++) g.push(R(x - 2 + j * 160 / p[2] + 2, 96, 160 / p[2] - 4, 34, 't4 bd')); else { g.push(V.path('M' + (x + 14) + ' 96H' + (x + 142) + 'L' + (x + 92) + ' 118H' + (x + 64) + 'Z', 't4 bd')); g.push(R(x + 64, 118, 28, 14, 'f4')); } g.push(T(x + 78, 156, ['8 sets kept', '2 sets kept', '1 set kept', 'a short code kept'][i], 'm sm')); });
    put(b, S(760, 172), g);
  });
  V.fig('experts', function (b) {
    var g = [T(20, 24, 'the', 'b'), T(20, 98, 'cat', 'b'), T(20, 172, '7 × 8', 'b')], w = [[3, 11], [6, 17], [1, 20]], i; g.push(R(110, 10, 90, 180, 't6 bd')); g.push(T(155, 96, 'router', 'm b')); g.push(T(155, 112, 'scores all,', 'm sm dim')); g.push(T(155, 126, 'picks two', 'm sm dim'));
    for (i = 0; i < 24; i++) { var used = -1; w.forEach(function (q, r) { if (q.indexOf(i) >= 0) used = r; }); g.push(R(330 + i % 6 * 46, 14 + Math.floor(i / 6) * 44, 38, 36, used < 0 ? 'off' : ['f1', 'f4', 'f2'][used])); }
    w.forEach(function (q, r) { g.push(V.arrow(70, 20 + r * 74, 108, 20 + r * 74)); q.forEach(function (e) { g.push(V.path('M200 ' + (20 + r * 74) + 'C270 ' + (20 + r * 74) + ' 280 ' + (32 + Math.floor(e / 6) * 44) + ' ' + (330 + e % 6 * 46) + ' ' + (32 + Math.floor(e / 6) * 44), ['s1', 's4', 's2'][r])); }); }); g.push(T(630, 30, '24 experts exist.', 'b')); g.push(T(630, 48, 'Each word pays', 'sm')); g.push(T(630, 62, 'for two.', 'sm')); put(b, S(760, 200), g);
  });
  V.fig('spine', function (b) {
    var g = [], i; ['One lane', 'Several lanes, mixed', 'Looking back at layers'].forEach(function (t, c) { var x = 20 + c * 250; g.push(T(x, 18, t, 'b')); for (i = 0; i < 4; i++) { var y = 176 - i * 40; g.push(R(x + 90, y - 12, 70, 24, 't' + (c + 1) + ' bd')); g.push(T(x + 125, y + 4, 'layer ' + (i + 1), 'm sm')); if (c === 0) { g.push(V.arrow(x + 30, y + 12, x + 88, y)); g.push(V.arrow(x + 90, y - 6, x + 34, y - 16)); } if (c === 1) { g.push(V.path('M' + (x + 10) + ' ' + (y + 14) + 'L' + (x + 24) + ' ' + (y - 10) + 'M' + (x + 24) + ' ' + (y + 14) + 'L' + (x + 38) + ' ' + (y - 10) + 'M' + (x + 38) + ' ' + (y + 14) + 'L' + (x + 10) + ' ' + (y - 10), 'ln')); g.push(V.arrow(x + 44, y, x + 88, y)); } if (c === 2) { for (var j = 0; j < i; j++) g.push(V.path('M' + (x + 90) + ' ' + (176 - j * 40) + 'C' + (x + 50 - (i - j) * 12) + ' ' + (176 - j * 40) + ' ' + (x + 50 - (i - j) * 12) + ' ' + y + ' ' + (x + 90) + ' ' + y, 'ln')); } } if (c === 0) g.push(V.arrow(x + 30, 200, x + 30, 34)); if (c === 1) [10, 24, 38].forEach(function (d) { g.push(V.arrow(x + d, 200, x + d, 34)); }); }); put(b, S(760, 208), g);
  });
  V.fig('patches', function (b) {
    var g = [], i, p = pic(0, 0, 168); g.push(V.g(10, 14, p)); for (i = 1; i < 7; i++) { g.push(V.line(10 + i * 24, 14, 10 + i * 24, 182, 'cut')); g.push(V.line(10, 14 + i * 24, 178, 14 + i * 24, 'cut')); } g.push(V.arrow(190, 98, 226, 98)); for (i = 0; i < 9; i++) { g.push(V.s('svg', { x: 240 + i * 38, y: 84, width: 30, height: 30, viewBox: (i % 7) * 24 + ' ' + (3 + Math.floor(i / 7)) * 24 + ' 24 24' }, pic(0, 0, 168))); g.push(T(255 + i * 38, 132, String(i + 22), 'm sm dim')); } g.push(T(590, 104, '…', 'b')); g.push(V.arrow(614, 98, 646, 98)); g.push(R(652, 60, 96, 76, 't1 bd')); g.push(T(700, 95, 'an ordinary', 'm')); g.push(T(700, 111, 'transformer', 'm')); g.push(T(10, 206, 'A picture becomes a line of tiles, each with its place written on the back.', 'dim')); put(b, S(760, 214), g);
  });
  V.fig('eyes', function (b) {
    var g = [], D = [['Bolt on', 'A finished eye, a finished language kit, and a small adapter trained between them.'], ['Grow together', 'Pictures and words are mixed from the first day of training.'], ['No separate eye', 'Tiles go straight into the language kit. Simple, and hungry for data.']]; D.forEach(function (d, c) { var x = 12 + c * 250; g.push(T(x, 18, d[0], 'b')); g.push(V.s('svg', { x: x, y: 32, width: 60, height: 60, viewBox: '0 0 168 168' }, pic(0, 0, 168))); if (c < 2) { g.push(V.arrow(x + 64, 62, x + 78, 62)); g.push(V.path('M' + (x + 80) + ' 40L' + (x + 118) + ' 50V74L' + (x + 80) + ' 84Z', c ? 'f1' : 'f2')); } g.push(V.arrow(x + (c < 2 ? 122 : 64), 62, x + 152, 62)); if (!c) { g.push(R(x + 130, 54, 10, 16, 'f5')); } g.push(R(x + 154, 34, 74, 56, 'f1')); g.push(T(x + 191, 66, 'language', 'm b on-c')); g = g.concat(V.tw(x, 112, d[1], 36, 15, 'sm')); }); put(b, S(760, 164), g);
  });
  V.fig('drive', function (b) {
    var g = [], i; for (i = 0; i < 4; i++) g.push(V.g(10, 14 + i * 42, road(i))); g.push(V.arrow(72, 90, 96, 90)); g.push(R(100, 20, 210, 140, 't1 bd')); g.push(T(205, 44, 'Seeing and reasoning', 'm b')); g.push(T(205, 60, '8.2 billion parameters', 'm sm dim')); ['A cone blocks my lane.', 'The left lane is clear.', 'So: slow, then move left.'].forEach(function (t, j) { g.push(R(114, 72 + j * 27, 182, 21, 'pn')); g.push(T(122, 87 + j * 27, t, 'sm')); }); g.push(V.arrow(312, 90, 346, 90)); g.push(R(350, 40, 150, 100, 't4 bd')); g.push(T(425, 66, 'Action expert', 'm b')); g.push(T(425, 82, '2.3 billion', 'm sm dim')); g.push(T(425, 106, 'noise in,', 'm sm')); g.push(T(425, 120, 'a smooth path out', 'm sm')); g.push(V.arrow(502, 90, 536, 90)); g.push(R(546, 10, 200, 160, 'sk')); g.push(V.path('M600 170L632 10M700 170L664 10M650 170V10', 'gr dash')); g.push(V.path('M676 160C676 100 634 110 640 30', 's4')); for (i = 0; i < 8; i++) g.push(V.dot([676, 674, 666, 654, 644, 639, 638, 640][i], [160, 142, 124, 108, 92, 72, 52, 30][i], 4, 'f4')); g.push(V.path('M668 84l8 -20l8 20z', 'f3')); put(b, S(760, 182), g);
  });
  function road(i) { return [R(0, 0, 58, 36, 't2'), V.path('M0 36L' + (22 + i * 3) + ' 14H' + (32 + i * 3) + 'L58 36Z', 'sk'), R(0, 0, 58, 14, 't1'), T(4, 11, ['front', 'left', 'right', 'rear'][i], 'xs')]; }
  V.fig('state', function (b) {
    var g = [T(10, 18, 'Attention: reread the notes', 'b'), T(10, 128, 'Running summary: rewrite one card', 'b')], i, w = ['the', 'dog', 'that', 'chased', 'the', 'cat', 'was', '?']; w.forEach(function (t, i) { var x = 20 + i * 92; g.push(R(x, 62, 74, 26, i < 7 ? 't1 bd' : 'f1')); g.push(T(x + 37, 80, t, 'm b' + (i < 7 ? '' : ' on-c'))); if (i < 7) g.push(V.path('M' + (20 + 7 * 92 + 37) + ' 60C' + (560 - i * 6) + ' ' + (26 + i * 4) + ' ' + (x + 90) + ' ' + (26 + i * 4) + ' ' + (x + 37) + ' 60', 'ln')); g.push(R(x, 142, 74, 40, 't6 bd')); for (var j = 0; j <= i; j++) g.push(R(x + 6 + j * 8, 172 - 24 * Math.pow(.72, i - j), 6, 24 * Math.pow(.72, i - j), 'f6')); if (i < 7) g.push(V.arrow(x + 75, 162, x + 91, 162)); }); put(b, S(760, 194), g);
  });
  /* a small picture used by several figures: hills, a sun, a house */
  function pic() { return [R(0, 0, 168, 168, 't1'), V.dot(128, 38, 18, 'f3'), V.path('M0 104L46 58L88 104L120 76L168 118V168H0Z', 'f2'), V.path('M0 128Q60 108 168 132V168H0Z', 't2'), R(58, 104, 46, 38, 't4'), V.path('M50 106L81 80L112 106Z', 'f4'), R(74, 120, 14, 22, 'f1')]; }

  /* ---------- 1 what is in the box ---------- */
  function opts(f) { return SH.filter(f || Boolean).map(function (k) { return [k.id, k.name]; }); }
  V.lab('scales', {
    title: 'The kitchen scales', ask: 'Put a kit on the scales. The bar shows where its parameters sit, and the sprue shows one layer.',
    controls: [{ k: 'a', label: 'Kit', type: 'select', opts: opts(), v: 'llama3-8b' }],
    draw: function (st, el, say) {
      var k = K[st.a], d = V.h('div', { class: 'two' }), s = S(400, 236), g = [], y = 78; d.appendChild(V.sprue(k)); g.push(V.g(4, 20, split(k, 390, 32))); Object.keys(PC).forEach(function (p) { var v = (k.parts[p] || 0) / k.total; if (v < .0005) return; g.push(R(4, y - 10, 12, 12, PC[p][0])); g.push(T(22, y, PC[p][1])); g.push(T(394, y, F(v * 100, 1) + '%', 'e b')); y += 20; }); s.appendChild(V.g(0, 0, g)); d.appendChild(s); el.appendChild(d);
      say('<p><b>' + k.name + '</b>, ' + k.by + ', ' + k.date.slice(0, 4) + ': <b>' + bn(k.total) + '</b> parameters' + (k.active < k.total * .9 ? ', of which <b>' + bn(k.active) + '</b> work on any one word piece' : '') + '. ' + k.note + '</p><p>At 16 bits each, the box weighs ' + gb(k.total * 2) + '. ' + (k.experts ? 'Nearly everything is experts.' : 'The thinking layers are the heavy part, not attention.') + '</p>');
    }
  });
  V.lab('own', {
    title: 'Mould your own', ask: 'Five numbers fix the size of an ordinary kit. They are the same five you will find in its config file.',
    controls: [{ k: 'l', label: 'Layers', min: 2, max: 128, v: 32 }, { k: 'h', label: 'Width of a word vector', min: 256, max: 16384, step: 256, v: 4096 }, { k: 'q', label: 'Query heads per set of notes', type: 'seg', opts: [1, 2, 4, 8], v: 4 }, { k: 'f', label: 'Thinking layer, times the width', min: 1, max: 6, step: .25, v: 3.5, f: function (v) { return F(v) + '×'; } }, { k: 'v', label: 'Words in the vocabulary', min: 32, max: 256, step: 8, v: 128, f: function (v) { return v + 'K'; } }],
    draw: function (st, el, say) {
      var heads = st.h / 128, o = { h: st.h, l: st.l, heads: heads, kv: heads / st.q, hd: 128, ff: st.f * st.h, v: st.v * 1000 }, p = C.params(o), s = S(760, 86), x = 10, g = []; [['att', 'f1', 'attention'], ['ffn', 'f3', 'thinking layers'], ['voc', 'f2', 'word tables']].forEach(function (q) { var w = p[q[0]] / p.total * 740; g.push(R(x, 14, w, 34, q[1])); if (w > 110) g.push(T(x + 8, 36, q[2] + ' ' + F(p[q[0]] / p.total * 100, 0) + '%', 'b on-c')); x += w; }); put(el, s, g.concat(key(10, 74, [['f1', 'attention'], ['f3', 'thinking layers'], ['f2', 'word tables']])));
      var near = SH.filter(function (k) { return !k.experts && k.fam !== 'sight' && k.ff === 'swiglu'; }).sort(function (a, b) { return Math.abs(Math.log(a.total / p.total)) - Math.abs(Math.log(b.total / p.total)); })[0]; say('<p><b>' + bn(p.total) + '</b> parameters. Closest dense kit on the shelf: <b>' + near.name + '</b>.</p><p>Double the layers and the size doubles. Double the width and it roughly quadruples, because nearly every part is a square sheet.</p>');
    }
  });

  /* ---------- 2 attention ---------- */
  V.lab('notes', {
    title: 'Notes for a long talk', ask: 'Attention keeps notes on every word so far. How much memory do they take for one conversation?',
    controls: [{ k: 'n', label: 'Length of the text (word pieces)', min: 10, max: 20, step: .25, v: 17, f: function (v) { return F(Math.pow(2, v), 0); } }],
    draw: function (st, el, say) {
      var n = Math.pow(2, st.n), L = ['llama-7b', 'llama3-8b', 'qwen3-8b', 'gemma3-27b', 'deepseek-v3', 'mimo-v2-flash', 'qwen3.5-35b', 'kimi-linear-48b'], x = V.log(1e6, 1e12, 180, 640), g = [], s = S(760, 262); [1e6, 1e7, 1e8, 1e9, 1e10, 1e11, 1e12].forEach(function (v) { g.push(V.line(x(v), 8, x(v), 232, 'gr')); g.push(T(x(v), 250, gb(v), 'm sm dim')); });
      L.forEach(function (id, i) { var k = K[id], v = C.notes(k, n), y = 14 + i * 28; g.push(T(172, y + 14, k.name, 'e')); g.push(R(180, y, Math.max(2, x(Math.max(v, 1e6)) - 180), 20, k.lay.linear ? 'f6' : k.attn === 'mla' ? 'f4' : k.lay.window ? 'f3' : k.attn === 'gqa' ? 'f1' : 'f5')); g.push(T(x(Math.max(v, 1e6)) + 6, y + 14, gb(v), 'b')); }); put(el, s, g); var a = C.notes(K['llama-7b'], n), b = C.notes(K['kimi-linear-48b'], n); el.appendChild(put(V.h('div'), S(760, 22), key(180, 14, [['f5', 'own notes'], ['f1', 'shared'], ['f3', 'window'], ['f4', 'folded'], ['f6', 'summary']])));
      say('<p>LLaMA 7B would need <b>' + gb(a) + '</b> and Kimi Linear <b>' + gb(b) + '</b>, ' + F(a / b, 0) + ' times less, although Kimi Linear is seven times the size.</p><p>Two bytes per number. The fixed-size summaries of linear layers are left out: they do not grow. LLaMA was only trained for 2,048 pieces; the bar shows what its design would cost.</p>');
    }
  });
  V.lab('reach', {
    title: 'Who looks at whom', ask: 'Each row is a word, each column a word it may look at. A filled square costs one comparison.',
    controls: [{ k: 'm', label: 'Kind of layer', type: 'seg', opts: [['full', 'Everything'], ['window', 'Last few'], ['sparse', 'Chosen few'], ['linear', 'Summary']], v: 'full' }, { k: 'w', label: 'How many earlier words are kept', min: 2, max: 16, v: 6 }],
    draw: function (st, el, say) {
      var n = 32, c = 9.2, g = [], i, j, r = V.rng(4), sc = [], cnt = 0; for (j = 0; j < n; j++) sc.push(r()); for (i = 0; i < n; i++) { var pick = {}; if (st.m === 'sparse') { var a = []; for (j = 0; j <= i; j++) a.push([j, sc[j] + (j === i ? 9 : 0) + .35 * Math.sin(i * j)]); a.sort(function (p, q) { return q[1] - p[1]; }); a.slice(0, st.w).forEach(function (p) { pick[p[0]] = 1; }); } for (j = 0; j <= i; j++) { var on = st.m === 'full' || st.m === 'window' && i - j < st.w || st.m === 'sparse' && pick[j] || st.m === 'linear' && i === j; if (on) cnt++; g.push(R(14 + j * c, 10 + i * c, c - 1, c - 1, on ? (i === j ? 'f4' : 'f1') : 'off')); } }
      var ns = [1000, 10000, 100000, 1000000], x0 = 390; g.push(T(x0, 24, 'Comparisons per layer', 'b')); g.push(T(x0, 46, 'text length', 'sm dim')); g.push(T(580, 46, 'this kind', 'e sm dim')); g.push(T(735, 46, 'against everything', 'e sm dim')); var w = { window: 1024, sparse: 2048 }[st.m] || 0; ns.forEach(function (v, i) { var p = C.pairs(st.m === 'sparse' ? 'window' : st.m, v, w), f = C.pairs('full', v); g.push(V.line(x0, 58 + i * 34, 735, 58 + i * 34, 'gr')); g.push(T(x0, 80 + i * 34, F(v))); g.push(T(580, 80 + i * 34, V.si(p), 'e b')); g.push(T(735, 80 + i * 34, p === f ? 'the same' : F(f / p, f / p < 10 ? 1 : 0) + ' times fewer', 'e')); }); put(el, S(760, 312), g);
      say('<p>' + { full: 'Ten times the text costs a hundred times the work. Nothing is missed.', window: 'Cost grows in step with length. The table uses a window of 1,024 words, as Gemma 3 does. A fact outside the window is invisible to this layer.', sparse: 'A small indexer scores every earlier word cheaply, and attention reads the best 2,048, as DeepSeek-V3.2 does. The scoring itself is not counted here.', linear: 'No looking back at all: each word updates a fixed-size summary. Cheapest, and exact recall suffers.' }[st.m] + '</p>');
    }
  });

  /* ---------- 3 experts ---------- */
  V.lab('route', {
    title: 'Sorting office', ask: 'Each word piece goes to a few experts. Add experts and see what grows, and what does not.',
    controls: [{ k: 'n', label: 'Experts', min: 4, max: 9, v: 6, f: function (v) { return F(Math.pow(2, v), 0); } }, { k: 'k', label: 'Experts per word', min: 1, max: 8, v: 4 }, { k: 'b', label: 'Next words', type: 'button', run: function (st) { st.s++; } }], init: function (st) { st.s = 1; },
    draw: function (st, el, say) {
      var n = Math.pow(2, st.n), W = ['The', 'old', 'clock', 'struck', '12', ',', 'def', 'main', '(', ')', 'Bonjour', '东'], g = [], r = V.rng(st.s * 99 + st.n), use = [], i, co = Math.ceil(Math.sqrt(n * 2.2)), cw = 560 / co, ch = Math.min(cw, 190 / Math.ceil(n / co)); for (i = 0; i < n; i++) use.push(0); W.forEach(function (w, wi) { var seen = {}; for (var j = 0; j < Math.min(st.k, n); j++) { var e; do { e = Math.floor(Math.pow(r(), 1.25) * n); } while (seen[e]); seen[e] = 1; use[e]++; } g.push(R(10 + (wi % 2) * 78, 8 + Math.floor(wi / 2) * 32, 72, 26, 't1 bd')); g.push(T(46 + (wi % 2) * 78, 25 + Math.floor(wi / 2) * 32, w, 'm b')); });
      for (i = 0; i < n; i++) g.push(R(186 + i % co * cw + 1, 8 + Math.floor(i / co) * ch + 1, cw - 2, ch - 2, use[i] ? 'f4' : 'off', { style: use[i] ? 'opacity:' + Math.min(1, .35 + use[i] * .22) : '' })); put(el, S(760, 206), g); var m = C.moe(n, st.k, 3 * 7168 * 2048 * 58, 17.1e9), idle = use.filter(function (u) { return !u; }).length;
      say('<p><b>' + bn(m.total) + '</b> parameters in the box, <b>' + bn(m.active) + '</b> working on each word. ' + idle + ' of ' + n + ' experts had nothing to do for these twelve words.</p><p>Expert layers here are as large as DeepSeek-V3’s: 44 million parameters each, in 58 layers. Set 256 experts and 8 per word to get its published sizes. The routing in the drawing is random; real routers learn it.</p>');
    }
  });
  V.lab('active', {
    title: 'In the box, and at work', ask: 'Every kit with experts, by total size and by the part that works on each word piece. Point at a dot.',
    controls: [{ k: 'f', label: 'Highlight', type: 'select', opts: [['', 'Nobody']].concat(Object.keys(C.fam).filter(function (f) { return SH.some(function (k) { return k.fam === f && k.experts; }); }).map(function (f) { return [f, C.fam[f][0]]; })), v: 'deepseek' }],
    draw: function (st, el, say, V) {
      var labs = [], x = V.log(15, 2000, 60, 740), y = V.log(2, 80, 270, 16), g = V.axes({ x: 60, y: 16, w: 680, h: 254, sx: x, sy: y, xt: [20, 50, 100, 200, 500, 1000, 2000], yt: [2, 5, 10, 20, 50], xl: 'parameters in the box, billions', yl: 'at work per word piece, billions' }); [[.1, 'one tenth'], [.03, 'one thirtieth']].forEach(function (q) { var a = Math.max(15, 2 / q[0]), b = Math.min(2000, 80 / q[0]); g.push(V.line(x(a), y(a * q[0]), x(b), y(b * q[0]), 'gr dash')); var m = Math.sqrt(a * b) * .8; g.push(T(x(m) + 8, y(m * q[0]) + 12, q[1], 'sm dim')); });
      SH.filter(function (k) { return k.experts; }).sort(function (a, b) { return (a.fam === st.f) - (b.fam === st.f); }).forEach(function (k) { var on = k.fam === st.f, d = V.dot(x(k.total / 1e9), y(k.active / 1e9), on ? 7 : 5, '', { style: 'fill:' + C.fam[k.fam][1] + ';opacity:' + (on || !st.f ? 1 : .45), tabindex: 0, on: { mouseenter: tell, focus: tell, click: tell } }); function tell() { say('<p><b>' + k.name + '</b>, ' + k.date.slice(0, 4) + ': ' + bn(k.total) + ' in the box, ' + bn(k.active) + ' at work, or ' + F(k.active / k.total * 100, 1) + '%. ' + k.experts + ' experts, ' + k.pick + ' per word piece.</p>'); } g.push(d); var lx = x(k.total / 1e9), ly = y(k.active / 1e9), free = on && !labs.some(function (p) { return Math.abs(p[0] - lx) < 90 && Math.abs(p[1] - ly) < 13; }); if (free) labs.push([lx, ly]); if (free) g.push(T(x(k.total / 1e9) + (k.total > 9e11 ? -10 : 10), y(k.active / 1e9) + 4, k.name, k.total > 9e11 ? 'e sm' : 'sm')); }); put(el, S(760, 310), g); say('<p>From Mixtral to DeepSeek-V4 Pro the box grew 34-fold. The working part stayed between 3 and 55 billion, because that is what sets the speed.</p>');
    }
  });

  /* ---------- 4 frame ---------- */
  V.lab('clock', {
    title: 'Clock hands', ask: 'Rotary positions turn each vector by an angle set by its place. Move both words together, then move one.',
    controls: [{ k: 'a', label: 'Place of the first word', min: 0, max: 60, v: 12 }, { k: 'b', label: 'Place of the second', min: 0, max: 60, v: 20 }],
    draw: function (st, el, say) {
      var g = [], i, sum = 0; for (i = 0; i < 6; i++) { var cx = 66 + i * 126, th = 1 / Math.pow(10000, i / 6 * .75), A = st.a * th - Math.PI / 2, B = st.b * th - Math.PI / 2; g.push(V.dot(cx, 66, 46, 'sk')); [[A, 's1'], [B, 's4']].forEach(function (q) { g.push(V.line(cx, 66, cx + 40 * Math.cos(q[0]), 66 + 40 * Math.sin(q[0]), q[1])); }); var c = Math.cos((st.a - st.b) * th); sum += c; g.push(T(cx, 132, ['fast hand', '', '', '', '', 'slow hand'][i], 'm sm dim')); g.push(T(cx, 150, F(c, 2), 'm b')); } put(el, S(760, 162), g); say('<p>Agreement of the hands: <b>' + F(sum / 6, 2) + '</b> out of 1. It depends only on the distance, <b>' + Math.abs(st.a - st.b) + '</b>, not on the places.</p><p>Fast hands tell neighbours apart. Slow hands tell chapters apart. To read longer texts than it trained on, a kit is usually given slower hands.</p>');
    }
  });
  V.lab('lanes', {
    title: 'Mixing lanes without an explosion', ask: 'Four parallel lanes are mixed at every layer. What happens to the strength of the signal?',
    controls: [{ k: 'l', label: 'Layers', min: 1, max: 80, v: 60 }, { k: 'm', label: 'Mixing rule', type: 'seg', opts: [['free', 'Unrestricted'], ['bal', 'Rows and columns sum to one']], v: 'free' }, { k: 'b', label: 'Roll again', type: 'button', run: function (st) { st.s++; } }], init: function (st) { st.s = 1; },
    draw: function (st, el, say) {
      var r = V.rng(st.s * 7), v = [1, .6, 1.4, 1], pts = [], i; for (i = 0; i <= 80; i++) { pts.push(v.slice()); var m = [0, 1, 2, 3].map(function (a) { return [0, 1, 2, 3].map(function (b) { return (a === b ? .8 : .05) + r() * .16; }); }); if (st.m === 'bal') m = C.sinkhorn(m, 12); v = C.mul(m, v); } var mx = Math.max.apply(null, [].concat.apply([], pts.slice(0, st.l + 1))), mn = Math.min.apply(null, [].concat.apply([], pts.slice(0, st.l + 1))), lo = Math.min(.1, mn), hi = Math.max(10, mx), x = V.lin(0, Math.max(5, st.l), 70, 740), y = V.log(lo, hi, 200, 16), tk = []; for (i = -6; i <= 9; i++) if (Math.pow(10, i) >= lo && Math.pow(10, i) <= hi) tk.push(Math.pow(10, i)); var g = V.axes({ x: 70, y: 16, w: 670, h: 184, sx: x, sy: y, xt: [0, Math.round(st.l / 2), st.l], yt: tk, yf: V.si, xl: 'layer', yl: 'strength of each lane' }); [0, 1, 2, 3].forEach(function (a) { g.push(V.path(V.poly(pts.slice(0, st.l + 1).map(function (p, i) { return [x(i), y(p[a])]; })), ['s1', 's2', 's3', 's4'][a])); }); put(el, S(760, 240), g); say('<p>After ' + st.l + ' layers the strongest lane is at <b>' + F(Math.max.apply(null, pts[st.l])) + '</b>, from about 1.</p><p>' + (st.m === 'bal' ? 'A mixing table whose rows and columns all sum to one can share signal out but never create any. DeepSeek forces this with a few rounds of rescaling at every layer, a method from 1967 by Sinkhorn and Knopp.' : 'Each layer adds a few per cent, and sixty layers of a few per cent is a lot. Training would blow up.') + '</p>');
    }
  });

  /* ---------- family chapters: spot the difference ---------- */
  V.lab('swap', {
    title: 'Spot the difference', ask: 'Lay two kits side by side. Red parts were taken out, green parts were put in.',
    controls: [{ k: 'a', label: 'First kit', type: 'select', opts: opts(function (k) { return k.fam !== 'sight'; }), v: 'llama3-8b' }, { k: 'b', label: 'Second kit', type: 'select', opts: opts(function (k) { return k.fam !== 'sight'; }), v: 'qwen4-35b' }],
    init: function (st, api) { var d = api.el.dataset; if (K[d.a]) st.a = d.a; if (K[d.b]) st.b = d.b; },
    draw: function (st, el, say) {
      var a = K[st.a], b = K[st.b], d = C.diff(a, b), box = V.h('div', { class: 'two' }); [a, b].forEach(function (k) { box.appendChild(V.h('div', { class: 'swk' }, [V.sprue(k, { tags: false }), V.h('b', {}, k.name), V.h('span', {}, k.date + ', ' + bn(k.total) + (k.active < k.total * .9 ? ', ' + bn(k.active) + ' at work' : ''))])); }); el.appendChild(box); function nm(id) { return C.parts.filter(function (p) { return p.id === id; })[0].t; } el.appendChild(V.h('div', { class: 'chips' }, d.out.map(function (x) { return V.h('span', { class: 'cx' }, nm(x)); }).concat(d.in.map(function (x) { return V.h('span', { class: 'ci' }, nm(x)); }))));
      var na = C.notes(a, 131072), nb = C.notes(b, 131072); say('<p>' + (d.out.length + d.in.length ? '<b>' + d.out.length + '</b> parts out, <b>' + d.in.length + '</b> parts in.' : 'The same parts list. Only the sizes differ, and whatever training did.') + (na && nb ? ' Notes for a text of 131,072 word pieces: ' + gb(na) + ' against <b>' + gb(nb) + '</b>.' : '') + '</p><p>' + b.note + '</p>');
    }
  });
  V.lab('hybrid', {
    title: 'One in how many?', ask: 'Qwen keeps one full layer in four and gives the rest a running summary. Try other mixes.',
    controls: [{ k: 'r', label: 'One full layer in', min: 1, max: 12, v: 4 }, { k: 'n', label: 'Length of the text', min: 10, max: 20, step: .5, v: 17, f: function (v) { return F(Math.pow(2, v), 0); } }],
    draw: function (st, el, say) { var n = Math.pow(2, st.n), k = K['qwen3.5-35b'], g = [], i, full = C.pairs('full', n), mix = C.hybrid(n, st.r); for (i = 0; i < 40; i++) g.push(R(10 + i * 18.5, 10, 16, 60, (i + 1) % st.r ? 'l-linear' : 'l-full')); g = g.concat(key(10, 94, [['l-full', 'looks at everything'], ['l-linear', 'keeps a summary']])); put(el, S(760, 104), g); var kept = Math.floor(40 / st.r), notes = kept * 1024 * 2 * n; say('<p>Attention work falls to <b>' + F(mix / full * 100, 0) + '%</b> of a kit where every layer looks at everything. Notes: <b>' + gb(notes) + '</b> instead of ' + gb(40 * 2048 * n) + '.</p><p>The full layers are there for exact recall: a phone number, a variable name. With none at all, the summary alone has to carry them.</p>'); }
  });
  V.lab('drawer', {
    title: 'What has to be in fast memory?', ask: 'Gemma 4 E2B keeps half of its weight in a table of word entries. Only the rows for the words in front of it are needed.',
    controls: [{ k: 'b', label: 'Bits per number', type: 'seg', opts: [16, 8, 4], v: 4 }, { k: 'n', label: 'Words being read', min: 1, max: 4096, v: 256 }],
    draw: function (st, el, say) { var k = K['gemma4-e2b'], core = k.total - k.parts.lookup, row = k.parts.lookup / 262144, a = C.weightGB(core, st.b), t = C.weightGB(k.parts.lookup, st.b), u = C.weightGB(row * st.n, st.b), x = V.lin(0, C.weightGB(k.total, st.b), 0, 740), g = [T(10, 18, 'fast memory', 'b'), R(10, 26, x(a), 40, 'f1'), T(20, 51, 'the kit itself, ' + F(a, 1) + ' GB', 'b on-c'), T(10, 96, 'storage', 'b'), R(10, 104, x(t), 40, 'f5'), T(20, 129, 'the table, ' + F(t, 1) + ' GB', 'b on-c')]; for (var i = 0; i < Math.min(24, st.n / 48); i++) g.splice(5, 0, R(12 + (i * 97) % Math.max(20, x(t) - 6), 104, 2, 40, 'hot')); put(el, S(760, 152), g); say('<p>For ' + F(st.n) + ' words the kit fetches <b>' + F(u * 1000, 1) + ' MB</b> from the table and leaves the rest where it is.</p><p>That is why Google calls it “effective 2B” although ' + F(k.total / 1e9, 1) + ' billion parameters are in the box, before eyes and ears.</p>'); }
  });
  V.lab('fold', {
    title: 'Folding the notes', ask: 'DeepSeek’s layers would keep 32,768 numbers per word piece. Instead they keep a short code.',
    controls: [{ k: 'r', label: 'Length of the code', min: 64, max: 2048, step: 64, v: 512 }, { k: 'n', label: 'Length of the text', min: 10, max: 20, step: .5, v: 17, f: function (v) { return F(Math.pow(2, v), 0); } }],
    draw: function (st, el, say) { var n = Math.pow(2, st.n), full = 61 * 2 * 128 * 128 * 2 * n, gq = 61 * 2 * 16 * 128 * 2 * n, me = 61 * (st.r + 64) * 2 * n, x = V.log(1e6, 1e13, 190, 660), g = []; [['128 heads, own notes', full, 'f5'], ['128 heads, 16 sets', gq, 'f1'], ['a folded code', me, 'f4']].forEach(function (q, i) { var y = 12 + i * 38; g.push(T(180, y + 19, q[0], 'e')); g.push(R(190, y, x(q[1]) - 190, 28, q[2])); g.push(T(x(q[1]) + 7, y + 19, gb(q[1]), 'b')); }); put(el, S(760, 126), g); say('<p>The code is <b>' + F(full / me, 0) + ' times</b> smaller than separate notes and ' + F(gq / me, 1) + ' times smaller than 16 shared sets.</p><p>The 64 extra numbers carry the position, which does not survive folding. The price is arithmetic: the code must be unfolded each time it is read. Arithmetic is the cheaper of the two.</p>'); }
  });
  V.lab('stack', {
    title: 'Seeing far with short sight', ask: 'Each layer sees only a few words back. But those words have looked back too.',
    controls: [{ k: 'l', label: 'Layers', min: 1, max: 10, v: 4 }, { k: 'w', label: 'Window', min: 2, max: 8, v: 4 }],
    draw: function (st, el, say) { var g = [], n = 40, i, j, dy = 170 / st.l; for (j = 0; j <= st.l; j++) { var lo = n - 1 - (st.l - j) * (st.w - 1); for (i = 0; i < n; i++) g.push(R(10 + i * 18.5, 8 + (st.l - j) * dy, 15, Math.min(13, dy - 3), i >= lo ? (j === st.l ? (i === n - 1 ? 'f4' : 'off') : 'f1') : 'off')); } put(el, S(760, 194), g); say('<p>The last word, top right, is influenced by <b>' + F(C.reach(st.l, st.w)) + '</b> words. Mistral 7B, with 32 layers and a window of 4,096, could reach <b>' + F(C.reach(32, 4096)) + '</b>.</p><p>Influence is not the same as recall. A name mentioned 100,000 words ago has to be passed from hand to hand through many layers. Later kits therefore add a few layers that see everything.</p>'); }
  });
  V.lab('phone', {
    title: 'Will it fit?', ask: 'The weights and the notes both have to fit in memory, next to everything else the device is doing.',
    controls: [{ k: 'm', label: 'Free memory (GB)', type: 'seg', opts: [2, 4, 8, 16, 24], v: 4 }, { k: 'b', label: 'Bits per number', type: 'seg', opts: [16, 8, 4], v: 4 }, { k: 'n', label: 'Conversation (word pieces)', type: 'seg', opts: [[4096, '4K'], [32768, '32K'], [131072, '128K']], v: 32768 }],
    draw: function (st, el, say) { var ids = ['llama3.2-1b', 'lfm3-1.7b', 'gemma4-e2b', 'smollm3-3b', 'llama3.2-3b', 'phi-3-mini', 'qwen3-8b', 'phi-4', 'gpt-oss-20b', 'gemma4-26b', 'muse-glimmer'], x = V.lin(0, 32, 170, 740), g = [], ok = []; ids.forEach(function (id, i) { var k = K[id], w = C.weightGB(k.total - (k.parts.lookup || 0), st.b), c = C.notes(k, +st.n) / 1e9, y = 8 + i * 23, f = w + c <= st.m; if (f) ok.push(k.name); g.push(T(162, y + 13, k.name, 'e' + (f ? ' b' : ' dim'))); g.push(R(170, y, Math.min(570, x(w) - 170), 17, f ? 'f2' : 'off')); g.push(R(Math.min(740, x(w)), y, Math.max(0, Math.min(740, x(w + c)) - x(w)), 17, f ? 'f4' : 't4')); }); g.push(V.line(x(st.m), 2, x(st.m), 262, 's5')); put(el, S(760, 288), g.concat(key(170, 282, [['f2', 'weights'], ['f4', 'notes'], ['off', 'does not fit']]))); say('<p>' + (ok.length ? '<b>' + ok.length + '</b> of ' + ids.length + ' fit: ' + ok.join(', ') + '.' : 'None of these fit. Try fewer bits.') + '</p><p>Gemma 4 E2B is counted without its table, which can stay in storage. Four-bit figures ignore the small overhead of scale factors.</p>'); }
  });

  /* ---------- 12–14 seeing and moving ---------- */
  V.lab('cut', {
    title: 'How small should the tiles be?', ask: 'Smaller tiles show more detail and make a longer line to read.',
    controls: [{ k: 's', label: 'Picture size (pixels per side)', type: 'seg', opts: [224, 448, 896], v: 224 }, { k: 'p', label: 'Tile size', type: 'seg', opts: [8, 14, 16, 32], v: 16 }],
    draw: function (st, el, say) { var n = Math.floor(st.s / st.p), g = [], i, z = 224 / n, s = S(760, 244), tot = n * n; g.push(V.s('svg', { x: 10, y: 10, width: 224, height: 224, viewBox: '0 0 168 168' }, pic())); if (n <= 64) for (i = 0; i <= n; i++) { g.push(V.line(10 + i * z, 10, 10 + i * z, 234, 'cut', { style: 'stroke-width:' + (n > 40 ? .4 : .9) })); g.push(V.line(10, 10 + i * z, 234, 10 + i * z, 'cut', { style: 'stroke-width:' + (n > 40 ? .4 : .9) })); } [['tiles', F(tot)], ['comparisons per layer', V.si(tot * tot)], ['numbers in one tile', F(st.p * st.p * 3)]].forEach(function (q, i) { g.push(T(280, 60 + i * 60, q[1], 'big')); g.push(T(280, 80 + i * 60, q[0], 'dim')); }); put(el, s, g); say('<p>Halve the tile and the line is four times as long, with sixteen times the comparisons. ' + (tot > 5000 ? 'This is why large pictures are pooled or cut into regions first.' : '') + '</p>'); }
  });
  V.lab('hide', {
    title: 'Learning by hiding', ask: 'Cover most of the picture and ask the kit to fill in the rest. No labels needed.',
    controls: [{ k: 'm', label: 'Share hidden', min: 0, max: 95, step: 5, v: 75, f: function (v) { return v + '%'; } }, { k: 'b', label: 'Hide others', type: 'button', run: function (st) { st.s++; } }], init: function (st) { st.s = 3; },
    draw: function (st, el, say) { var g = [], r = V.rng(st.s), a = [], i, n = 14; for (i = 0; i < n * n; i++) a.push([r(), i]); a.sort(function (p, q) { return p[0] - q[0]; }); var hide = Math.round(n * n * st.m / 100); g.push(V.s('svg', { x: 10, y: 10, width: 224, height: 224, viewBox: '0 0 168 168' }, pic())); a.slice(0, hide).forEach(function (q) { g.push(R(10 + q[1] % n * 16, 10 + Math.floor(q[1] / n) * 16, 16, 16, 'off')); }); g.push(T(280, 70, F(n * n - hide), 'big')); g.push(T(280, 92, 'tiles the encoder reads', 'dim')); g.push(T(280, 140, F(hide), 'big')); g.push(T(280, 162, 'tiles a small decoder must guess', 'dim')); put(el, S(760, 244), g); say('<p>Words are dense: hide 15% of a sentence and guessing is already hard. Pictures repeat themselves, so 75% can go. The encoder then reads a quarter of the tiles, which also makes training about three times faster, by the authors’ own figure.</p>'); }
  });
  V.lab('look', {
    title: 'What does a picture cost in words?', ask: 'A picture, read by a language kit. Gemma 4 lets you set a budget; most kits charge by size.',
    controls: [{ k: 'w', label: 'Width', min: 256, max: 2048, step: 64, v: 1024 }, { k: 'h', label: 'Height', min: 256, max: 2048, step: 64, v: 768 }, { k: 'n', label: 'Pictures in the conversation', min: 1, max: 100, v: 10 }],
    draw: function (st, el, say) { var L = [['Tiles of 16, 2 × 2 joined', C.patches(st.w, st.h, 16, 2), 'f1'], ['Tiles of 14, 2 × 2 joined', C.patches(st.w, st.h, 14, 2), 'f6'], ['Tiles of 40, one word each', C.patches(st.w, st.h, 40, 1), 'f3'], ['A fixed budget of 280', 280, 'f2']], mx = Math.max.apply(null, L.map(function (q) { return q[1]; })), x = V.lin(0, mx, 220, 640), g = []; L.forEach(function (q, i) { var y = 10 + i * 34; g.push(T(210, y + 17, q[0], 'e')); g.push(R(220, y, x(q[1]) - 220, 25, q[2])); g.push(T(x(q[1]) + 7, y + 17, F(q[1]), 'b')); }); put(el, S(760, 148), g); say('<p>At the first rate, ' + st.n + ' pictures cost <b>' + F(L[0][1] * st.n) + '</b> word pieces, as much as about ' + F(L[0][1] * st.n * .75 / 300, 0) + ' pages of text.</p><p>Tiles of 16 joined in fours is Qwen’s layout, 40 is Inkling 2’s, and 280 is Gemma 4’s default. A page is taken as 300 words at three words to four pieces.</p>'); }
  });
  V.lab('paths', {
    title: 'From noise to a path', ask: 'The action expert starts with scribbles and cleans them up a little at each step.',
    controls: [{ k: 't', label: 'Steps taken', min: 0, max: 10, v: 0 }, { k: 'b', label: 'Other scribbles', type: 'button', run: function (st) { st.s++; st.t = 0; } }], init: function (st) { st.s = 2; },
    draw: function (st, el, say) { var g = [R(10, 8, 740, 224, 'sk'), V.path('M10 80H750M10 160H750', 'gr dash'), V.path('M330 206l14 -30l14 30z', 'f3'), T(364, 204, 'cone', 'sm')], r = V.rng(st.s * 31), q = st.t / 10, j, i, mode = 0; for (j = 0; j < 7; j++) { var left = j < 5, p = []; if (left) mode++; for (i = 0; i <= 24; i++) { var x = 20 + i * 30, u = i / 24, s = 1 / (1 + Math.exp(-(u - .3) * 16)), goal = left ? 196 - 76 * s : 196 - (u > .28 ? 0 : 0), stop = left ? x : 20 + Math.min(i, 9 + (1 - Math.pow(1 - Math.min(1, u * 1.6), 2)) * 0) * 30, nz = (r() + r() + r() - 1.5) * 150; p.push([(1 - q) * x + q * stop, Math.max(14, Math.min(226, (1 - q) * (120 + nz) + q * (goal + (j - 3) * 2.2)))]); } g.push(V.path(V.poly(p), left ? 's1' : 's4', { style: 'opacity:.8;stroke-width:1.8' })); } put(el, S(760, 240), g); say('<p>' + (st.t < 10 ? 'Step ' + st.t + ' of 10. Every step nudges all points of a path at once.' : '<b>' + mode + '</b> samples move to the clear lane and <b>' + (7 - mode) + '</b> stop behind the cone. Both are sensible.') + '</p><p>Averaging a “go left” and a “stop” would drive into the cone. Sampling whole paths avoids that. The two outcomes here are drawn by hand to show the idea; no driving model is running in this page.</p>'); }
  });

  /* ---------- 15 beyond ---------- */
  V.lab('fade', {
    title: 'A memory that fades', ask: 'A running summary keeps a share of itself at each word and makes room for the new one.',
    controls: [{ k: 'a', label: 'Share kept at each word', min: .5, max: .99, step: .01, v: .9, f: function (v) { return F(v * 100, 0) + '%'; } }, { k: 'n', label: 'Words ago', min: 0, max: 100, v: 20 }],
    draw: function (st, el, say) { var x = V.lin(0, 100, 60, 740), g = [], i; for (i = 0; i <= 100; i++) g.push(R(x(100 - i) - 3, 170 - 150 * Math.pow(st.a, i), 5.5, 150 * Math.pow(st.a, i), i === st.n ? 'f4' : 'f6')); g.push(V.line(60, 170, 746, 170, 'ax')); g.push(T(740, 188, 'now', 'e sm')); g.push(T(60, 188, '100 words ago', 'sm')); put(el, S(760, 196), g); say('<p>A word seen ' + st.n + ' words ago has <b>' + F(Math.pow(st.a, st.n) * 100, 1) + '%</b> of its first strength.</p><p>Real layers learn what to keep: Gated DeltaNet and Kimi Delta Attention choose the share afresh for each word, and Kimi’s even for each channel, so a name can last while filler fades.</p>'); }
  });
  V.lab('canvas', {
    title: 'Writing all at once', ask: 'A diffusion kit starts with a blank canvas and fills in the words it is surest of, in any order.',
    controls: [{ k: 't', label: 'Pass', min: 0, max: 6, v: 2 }],
    draw: function (st, el, say) { var W = 'The river froze early that winter so the children walked to school across the ice'.split(' '), o = [3, 0, 5, 1, 4, 3, 2, 5, 0, 2, 4, 1, 3, 1, 0, 2], g = [], x = 12, y = 14, n = 0; W.forEach(function (w, i) { var on = o[i] < st.t, wd = w.length * 9.2 + 20; if (on) n++; if (x + wd > 750) { x = 12; y += 42; } g.push(R(x, y, wd, 32, on ? (o[i] === st.t - 1 ? 'f4' : 't2 bd') : 'off')); g.push(T(x + wd / 2, y + 21, on ? w : '·', 'm b' + (on && o[i] === st.t - 1 ? ' on-c' : ''))); x += wd + 6; }); put(el, S(760, 104), g); say('<p><b>' + n + '</b> of ' + W.length + ' words after ' + st.t + ' passes. Word by word, ' + st.t + ' passes would have given ' + st.t + ' words.</p><p>The order is scripted for this page. In DiffusionGemma a pass sees the whole block in both directions, and a finished block is then read once more as ordinary context for the next.</p>'); }
  });
})();
