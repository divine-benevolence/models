/* Pure functions: the arithmetic behind every lab, and the parts list. Tested by tools/test_core.js. */
(function (root) {
  'use strict';
  var C = {};
  /* Parameters of a plain decoder. ff = feed-forward width; gated = three matrices instead of two. */
  C.params = function (o) {
    var hd = o.hd || o.h / o.heads, att = o.h * o.heads * hd * 2 + o.h * o.kv * hd * 2, ffn = (o.gated === false ? 2 : 3) * o.h * o.ff, voc = o.v * o.h * (o.tied ? 1 : 2), norm = o.h * 2;
    return { att: att * o.l, ffn: ffn * o.l, voc: voc, norm: norm * o.l + o.h, total: (att + ffn + norm) * o.l + voc + o.h };
  };
  /* Bytes of notes (keys and values) a kit keeps for a text of n tokens, two bytes per value. */
  C.notes = function (k, n, b) { return (k.grow[0] * k.grow[1] * n + k.slide[0] * k.slide[1] * Math.min(n, k.slide[2])) * (b || 2); };
  C.hasNotes = function (k) { return k.grow[0] + k.slide[0] > 0; };
  /* Word pairs compared by one layer over a text of n tokens. */
  C.pairs = function (kind, n, w) { if (kind === 'full') return n * (n + 1) / 2; if (kind === 'linear') return n; w = Math.min(w, n); return w * (w + 1) / 2 + (n - w) * w; };
  /* Average pairs per token when 1 layer in r is full and the others keep a running state. */
  C.hybrid = function (n, r) { return (C.pairs('full', n) + (r - 1) * n) / r; };
  /* How many experts are working, and the share of the expert weights in use. */
  C.moe = function (n, k, each, rest) { return { total: n * each + rest, active: k * each + rest, idle: 1 - (k * each + rest) / (n * each + rest) }; };
  C.patches = function (w, h, p, pool) { return Math.floor(w / p / (pool || 1)) * Math.floor(h / p / (pool || 1)); };
  C.weightGB = function (params, bits) { return params * bits / 8 / 1e9; };
  /* Rotary position: the similarity of two identical words depends only on how far apart they are. */
  C.rope = function (d, i, dim, base) { return Math.cos(d / Math.pow(base || 10000, 2 * i / dim)); };
  /* Sinkhorn: scale a positive matrix until every row and column adds up to one. */
  C.sinkhorn = function (m, it) { m = m.map(function (r) { return r.slice(); }); for (var t = 0; t < it; t++) { m = m.map(function (r) { var s = r.reduce(add, 0); return r.map(function (x) { return x / s; }); }); for (var j = 0; j < m.length; j++) { var s = 0; m.forEach(function (r) { s += r[j]; }); m.forEach(function (r) { r[j] /= s; }); } } return m; };
  function add(a, b) { return a + b; }
  C.mul = function (m, v) { return m.map(function (r) { return r.reduce(function (s, x, i) { return s + x * v[i]; }, 0); }); };
  /* Share of a running memory that a word still holds after n more words, with decay a. */
  C.fade = function (a, n) { return Math.pow(a, n) * (1 - a); };
  C.reach = function (layers, w) { return layers * (w - 1) + 1; };

  /* ---- the parts list ---- */
  function m(x) { return function (k) { return k.marks.indexOf(x) >= 0; }; }
  function lay(x) { return function (k) { return !!k.lay[x]; }; }
  function at(x) { return function (k) { return k.attn === x; }; }
  function pos(x) { return function (k) { return k.pos.indexOf(x) >= 0; }; }
  C.parts = [
    { slot: 'Positions', id: 'learned', t: 'Learned positions', has: pos('learned'), u: '/frame_parts#positions', d: 'Places or distances are looked up in a table that training fills in.' },
    { slot: 'Positions', id: 'rope', t: 'Rotary positions', has: pos('rope'), u: '/frame_parts#positions', d: 'Each vector is turned by an angle that depends on its place, so two words feel only the distance between them.' },
    { slot: 'Positions', id: 'nope', t: 'Layers with none', has: pos('nope'), u: '/frame_parts#positions', d: 'Some or all layers get no position signal. Reading order survives through other layers.' },
    { slot: 'Notes', id: 'mha', t: 'Own notes per head', has: at('mha'), u: '/attention_parts#sharing-notes', d: 'Each query head has its own keys and values. The largest notes of all.' },
    { slot: 'Notes', id: 'gqa', t: 'Shared notes', has: at('gqa'), u: '/attention_parts#sharing-notes', d: 'Grouped-query attention: a few query heads read the same keys and values.' },
    { slot: 'Notes', id: 'mqa', t: 'One set of notes', has: at('mqa'), u: '/attention_parts#sharing-notes', d: 'Multi-query attention: all heads read one set.' },
    { slot: 'Notes', id: 'mla', t: 'Folded notes', has: at('mla'), u: '/attention_parts#folding-notes', d: 'Multi-head latent attention: keep one short summary, and unfold it into keys and values when needed.' },
    { slot: 'Reach', id: 'full', t: 'Everything so far', has: lay('full'), u: '/attention_parts#who-looks-at-whom', d: 'Layers in which a word may look at every earlier word.' },
    { slot: 'Reach', id: 'window', t: 'The last few', has: lay('window'), u: '/attention_parts#who-looks-at-whom', d: 'Sliding-window layers: only the most recent words are visible.' },
    { slot: 'Reach', id: 'sparse', t: 'A chosen few', has: lay('sparse'), u: '/attention_parts#who-looks-at-whom', d: 'A small indexer scores the earlier words and attention reads only the best.' },
    { slot: 'Reach', id: 'linear', t: 'A running summary', has: lay('linear'), u: '/beyond_the_transformer', d: 'Linear attention and state-space layers: a memory of fixed size is updated at each word.' },
    { slot: 'Reach', id: 'conv', t: 'Neighbours only', has: lay('conv'), u: '/06_small_kits', d: 'Short convolutions blend a word with the few just before it.' },
    { slot: 'Thinking part', id: 'mlp', t: 'Two plates', has: function (k) { return k.ff === 'mlp'; }, u: '/00_whats_in_the_box#three-heavy-parts', d: 'The original feed-forward layer: widen, bend, narrow.' },
    { slot: 'Thinking part', id: 'swiglu', t: 'Three plates, one a gate', has: function (k) { return k.ff === 'swiglu'; }, u: '/00_whats_in_the_box#three-heavy-parts', d: 'SwiGLU: one widened copy decides how much of the other passes.' },
    { slot: 'Thinking part', id: 'moe', t: 'Experts', has: function (k) { return k.ff === 'moe'; }, u: '/expert_parts', d: 'Many feed-forward layers side by side. A router sends each word to a few.' },
    { slot: 'Thinking part', id: 'shared', t: 'An expert always on', has: m('shared'), u: '/expert_parts#one-that-always-works', d: 'A shared expert handles what every word needs.' },
    { slot: 'Frame', id: 'plain', t: 'One lane', has: function (k) { return k.spine === 'plain'; }, u: '/frame_parts#the-spine', d: 'The ordinary residual path: each layer adds its change to one running vector.' },
    { slot: 'Frame', id: 'wide', t: 'Several lanes', has: function (k) { return k.spine === 'hyper'; }, u: '/frame_parts#the-spine', d: 'Hyper-connections: parallel residual lanes that are mixed before and after each layer.' },
    { slot: 'Frame', id: 'gated', t: 'Lane with taps', has: function (k) { return k.spine === 'gated' || k.spine === 'attnres'; }, u: '/frame_parts#the-spine', d: 'Layers scale what they add, or choose which earlier layers to read.' },
    { slot: 'Frame', id: 'qknorm', t: 'Level before comparing', has: m('qknorm'), u: '/frame_parts#keeping-numbers-level', d: 'Queries and keys are brought to one size before they are compared.' },
    { slot: 'Frame', id: 'sandwich', t: 'Level on both sides', has: m('sandwich'), u: '/frame_parts#keeping-numbers-level', d: 'A normalisation before and after each part.' },
    { slot: 'Frame', id: 'gate', t: 'Gate on attention', has: m('gate'), u: '/frame_parts#keeping-numbers-level', d: 'A learned valve on what attention lets out.' },
    { slot: 'Extras', id: 'tied', t: 'One word table', has: m('tied'), u: '/00_whats_in_the_box#three-heavy-parts', d: 'The table that turns words into vectors also turns vectors back into words.' },
    { slot: 'Extras', id: 'lookup', t: 'Phrase book', has: m('lookup'), u: '/04_Gemma#half-the-weight-in-a-drawer', d: 'Big tables of per-layer vectors, looked up and never multiplied through.' },
    { slot: 'Extras', id: 'senses', t: 'Eyes or ears', has: m('senses'), u: '/vision_language', d: 'An encoder that turns pictures or sound into word-sized vectors.' }
  ];
  C.partsOf = function (k) { return C.parts.filter(function (p) { return p.has(k); }).map(function (p) { return p.id; }); };
  C.diff = function (a, b) { var A = C.partsOf(a), B = C.partsOf(b); return { out: A.filter(function (x) { return B.indexOf(x) < 0; }), in: B.filter(function (x) { return A.indexOf(x) < 0; }) }; };
  C.fam = { llama: ['Llama and Muse', '#B98E4E'], qwen: ['Qwen', '#7C6BB8'], gemma: ['Gemma', '#4F94C4'], deepseek: ['DeepSeek', '#3E62A8'], mistral: ['Mistral', '#D9772F'], small: ['Small kits', '#6E9A4B'], other: ['The rest', '#5E7780'], sight: ['Sight and movement', '#A9628F'] };
  root.C = C; if (typeof module !== 'undefined') module.exports = C;
})(typeof window !== 'undefined' ? window : globalThis);
