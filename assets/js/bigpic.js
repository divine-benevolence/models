/* The Big Picture: one layer of a language model, rebuilt part by part as the page scrolls. */
(function () {
  'use strict';
  var R = V.rect, T = V.t, K = V.kits, cur = null, W = 716, H = 760;
  /* what is fitted at each stop */
  var ST = [
    { k: 'gpt2-xl', heads: 'mha', ff: 'mlp', pos: 'learned', strip: 'full', spine: 1 },
    { k: 'gpt2-xl', heads: 'mha', ff: 'mlp', pos: 'learned', strip: 'full', spine: 1 },
    { k: 'gpt2-xl', heads: 'mha', ff: 'mlp', pos: 'learned', strip: 'full', spine: 1 },
    { k: 'llama-7b', heads: 'mha', ff: 'swiglu', pos: 'rope', strip: 'full', spine: 1 },
    { k: 'llama3-8b', heads: 'gqa', ff: 'swiglu', pos: 'rope', strip: 'full', spine: 1 },
    { k: 'mixtral-8x7b', heads: 'gqa', ff: 'moe', n: 8, p: 2, pos: 'rope', strip: 'full', spine: 1 },
    { k: 'deepseek-v3', heads: 'mla', ff: 'moe', n: 256, p: 8, pos: 'rope', strip: 'full', spine: 1 },
    { k: 'gemma3-27b', heads: 'gqa', ff: 'swiglu', pos: 'rope', strip: 'window', every: 6, spine: 1 },
    { k: 'deepseek-v3.2', heads: 'mla', scout: 1, ff: 'moe', n: 256, p: 8, pos: 'rope', strip: 'sparse', spine: 1 },
    { k: 'qwen3.5-35b', heads: 'gqa', loop: 1, ff: 'moe', n: 256, p: 8, pos: 'rope', strip: 'linear', every: 4, spine: 1 },
    { k: 'qwen4-35b', heads: 'gqa', loop: 1, scout: 1, ff: 'moe', n: 256, p: 8, pos: 'rope', strip: 'linear', every: 4, spine: 4 },
    { k: 'qwen4-35b', heads: 'gqa', loop: 1, scout: 1, ff: 'moe', n: 256, p: 8, pos: 'rope', strip: 'linear', every: 4, spine: 4, eyes: 1 },
    { k: 'qwen4-35b', heads: 'gqa', loop: 1, scout: 1, ff: 'moe', n: 256, p: 8, pos: 'rope', strip: 'linear', every: 4, spine: 4, eyes: 1 }
  ];
  function frame(x, y, w, h) { return [R(x, y, w, h, 'no', { rx: 8, style: 'stroke-width:2' })]; }
  var D = {
    spine: function (s) { var g = [], i; if (s.spine === 1) g.push(V.line(400, 640, 400, 92, 'lane')); else { for (i = 0; i < 4; i++) g.push(V.line(378 + i * 15, 640, 378 + i * 15, 92, 'lane th')); [600, 340].forEach(function (y) { g.push(R(368, y, 65, 22, 'f6', { rx: 4 })); g.push(T(400, y + 15.5, 'mix', 'm sm on-c')); }); } g.push(V.path('M384 96L400 66L416 96Z', 'fi')); return g; },
    att: function (s) {
      var g = frame(490, 380, 372, 216), i, x0 = 512, w = 328; g.push(V.line(490, 488, s.spine > 1 ? 430 : 408, 488, 'run gt2'));
      g.push(T(x0, 408, s.loop ? 'Attention, in one layer of four' : 'Attention: who should I listen to?', 'b'));
      for (i = 0; i < 8; i++) { g.push(R(x0 + i * 41, 424, 33, 42, 'pt', { rx: 4 })); }
      if (s.heads === 'mla') { for (i = 0; i < 8; i++) g.push(V.line(x0 + i * 41 + 16, 466, 640 + i * 10, 500, 'ln')); g.push(V.path('M628 500H724L696 526H656Z', 'pt nt')); g.push(R(656, 526, 40, 26, 'hot', { rx: 3 })); g.push(T(706, 545, 'a short code', 'sm')); }
      else { var n = s.heads === 'mha' ? 8 : 2, per = 8 / n; for (i = 0; i < 8; i++) g.push(V.line(x0 + i * 41 + 16, 466, x0 + (Math.floor(i / per) + .5) * w / n - 4, 504, 'ln')); for (i = 0; i < n; i++) g.push(R(x0 + i * w / n, 504, w / n - 8, 40, 'pt nt', { rx: 4 })); g.push(T(x0, 566, n === 8 ? 'eight heads, eight sets of notes' : 'eight heads, two sets of notes', 'sm')); }
      if (s.heads === 'mla') g.push(T(x0, 582, 'notes are folded before they are stored', 'sm'));
      if (s.scout) { g.push(V.dot(838, 580, 17, 'hot')); g.push(V.line(850, 593, 868, 612, 'd-in')); g.push(T(824, 618, 'a scout picks what to reread', 'e sm')); }
      return g;
    },
    loop: function (s) { if (!s.loop) return []; return [V.line(372, 560, 330, 560, 'run gt2'), V.path('M284 516a44 44 0 1 1 -40 26', 'lp', { style: 'stroke:var(--c6);stroke-width:12' }), V.path('M232 552l10 -22l14 18z', 'f6'), T(284, 556, 'one', 'm b'), T(284, 574, 'summary', 'm b'), T(284, 636, 'three layers in four', 'm sm')]; },
    ff: function (s) {
      var g = frame(490, 112, 372, 230), i; g.push(V.line(490, 226, s.spine > 1 ? 430 : 408, 226, 'run gt2')); g.push(T(512, 140, s.ff === 'moe' ? 'Experts: who should handle this word?' : 'Thinking: what follows from that?', 'b'));
      if (s.ff === 'moe') { var c = s.n > 20 ? 23 : 4, r = Math.ceil(s.n / c), cw = 328 / c, ch = Math.min(cw * .95, 150 / r), on = {}; for (i = 0; i < s.p; i++) on[(i * 37 + 5) % s.n] = 1; for (i = 0; i < s.n; i++) g.push(R(512 + i % c * cw, 156 + Math.floor(i / c) * ch, cw * .84, ch * .84, on[i] ? 'hot' : 'pt', { rx: 3 })); g.push(T(512, 330, s.n + ' experts, ' + s.p + ' at work', 'sm')); }
      else { var a = s.ff === 'mlp' ? [['widen', 512, 0], ['narrow', 684, 1]] : [['widen', 512, 0], ['gate', 624, 2], ['narrow', 736, 1]], pw = s.ff === 'mlp' ? 156 : 104; a.forEach(function (q) { g.push(R(q[1], 158, pw, 132, q[2] === 2 ? 'hot' : q[2] ? 'pt p2' : 'pt', { rx: 6 })); g.push(T(q[1] + pw / 2, 230, q[0], 'm b' + (q[2] === 1 ? '' : ' on-c'), { style: q[2] === 1 ? 'fill:#14213D' : 'fill:#fff' })); }); g.push(T(512, 318, 'two thirds of the weight of the kit', 'sm')); }
      return g;
    },
    words: function (s) { var g = [], w = ['The', 'river', 'froze', 'early']; w.forEach(function (t, i) { var x = 160 + i * 96; g.push(R(x, 668, 86, 42, 't1', { rx: 5 })); g.push(T(x + 43, 694, t, 'm b')); if (s.pos === 'learned') { g.push(R(x + 60, 700, 32, 20, 'f3', { rx: 3 })); g.push(T(x + 76, 714, String(i + 1), 'm sm on-c')); } else { var a = i * .9 - 1.57; g.push(V.dot(x + 78, 710, 12, 'pn')); g.push(V.line(x + 78, 710, x + 78 + 9 * Math.cos(a), 710 + 9 * Math.sin(a), 's4')); } }); g.push(R(196, 16, 108, 42, 'hot', { rx: 5 })); g.push(T(250, 42, 'that', 'm b', { style: 'fill:#fff' })); return g; },
    strip: function (s) { var g = [], n = K[s.k].layers, h = 470, c = { full: 'l-full', window: 'l-window', sparse: 'l-sparse', linear: 'l-linear' }; for (var i = 0; i < n; i++) { var full = s.every && (i + 1) % s.every === 0, cl = s.every ? (full ? (s.scout ? 'l-sparse' : 'l-full') : c[s.strip]) : c[s.strip]; g.push(R(10, 128 + h - (i + 1) * h / n, 50, h / n - 2, cl)); } g.push(T(10, 112, n + ' layers', 'b')); g.push(T(10, 622, 'like this one', 'sm')); var L = s.every ? [[s.scout ? 'l-sparse' : 'l-full', s.scout ? 'looks at a chosen few' : 'looks at everything'], [c[s.strip], s.strip === 'window' ? 'sees the last few' : 'keeps a summary']] : [[c[s.strip], s.strip === 'sparse' ? 'looks at a chosen few' : 'looks at everything']]; L.forEach(function (q, i) { g.push(R(72, 134 + i * 24, 13, 13, q[0])); g.push(T(92, 146 + i * 24, q[1], 'sm')); }); return g; },
    meter: function (s) { var v = C.notes(K[s.k], 131072) / 1e9, g = [T(72, 236, V.fmt(v, v < 10 ? 1 : 0) + ' GB', 'big'), T(72, 258, 'of notes for a text of', 'sm'), T(72, 275, '131,072 word pieces', 'sm')]; g.push(R(72, 292, 145, 12, 'off', { rx: 3 })); g.push(R(72, 292, Math.max(3, Math.min(145, v / 70 * 145)), 12, 'hot', { rx: 3 })); return g; },
    eyes: function (s) { if (!s.eyes) return []; var g = [R(10, 668, 84, 60, 't2', { rx: 5 }), V.path('M16 718L40 686L58 708L70 696L88 718Z', 'f2'), V.dot(76, 684, 6, 'f3')]; for (var i = 1; i < 4; i++) { g.push(V.line(10 + i * 21, 668, 10 + i * 21, 728, 'cut')); if (i < 3) g.push(V.line(10, 668 + i * 20, 94, 668 + i * 20, 'cut')); } g.push(V.arrow(99, 690, 156, 690)); g.push(T(127, 680, 'eyes', 'm sm')); return g; },
    name: function (s) { return [T(490, 42, K[s.k].name, 'big'), T(490, 66, K[s.k].date.slice(0, 4) + ', ' + V.nice.bn(K[s.k].total) + (K[s.k].active < K[s.k].total * .9 ? ', ' + V.nice.bn(K[s.k].active) + ' at work' : '') , 'sm dim')]; }
  };
  var DEP = { spine: ['spine'], att: ['heads', 'scout', 'loop', 'spine'], loop: ['loop'], ff: ['ff', 'n', 'spine'], words: ['pos'], strip: ['k', 'strip'], meter: ['k'], eyes: ['eyes'], name: ['k'] };
  function draw(svg) { Object.keys(D).forEach(function (p) { svg.appendChild(V.s('g', { id: 'bp-' + p })); }); }
  function enter(i, svg) {
    var s = ST[i]; svg.style.setProperty('--pl', C.fam[K[s.k].fam][1]);
    Object.keys(D).forEach(function (p) { var same = cur && DEP[p].every(function (d) { return cur[d] === s[d]; }), g = svg.querySelector('#bp-' + p); if (same) return; g.textContent = ''; g.appendChild(V.s('g', { transform: 'translate(' + ({ spine: -150, att: -150, ff: -150, name: -150, loop: -124 }[p] || 0) + ' 0)' }, [V.s('g', { class: cur && p !== 'name' && p !== 'meter' ? 'new' : '' }, D[p](s))])); }); cur = s;
  }
  addEventListener('DOMContentLoaded', function () {
    var el = document.querySelector('.tour'); if (!el) return; var all = [0, 0, W, H], att = [196, 340, 520, 320], ff = [196, 80, 520, 320];
    V.tour(el, { w: W, h: H, draw: draw, enter: enter, stops: [{ box: all }, { box: att }, { box: ff }, { box: all }, { box: att }, { box: ff }, { box: att }, { box: [0, 80, 440, 560] }, { box: att }, { box: [0, 80, 440, 580] }, { box: [170, 60, 540, 600] }, { box: [0, 400, 560, 360] }, { box: all }] });
  });
})();
