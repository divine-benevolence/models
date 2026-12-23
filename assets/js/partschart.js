/* The Parts Chart: every kit is a vertical runner; every part it has hangs on it. */
(function () {
  'use strict';
  var R = V.rect, T = V.t, h = V.h, K = V.kits, SH = window.SHELF;
  function url(u) { var p = u.split('#'); return window.KIT.base + p[0] + '.html' + (p[1] ? '#' + p[1] : ''); }
  addEventListener('DOMContentLoaded', function () {
    var row = document.getElementById('shelfrow'); if (row) ['gpt2-xl', 'llama-7b', 'mixtral-8x7b', 'deepseek-v3', 'gemma3-27b', 'qwen4-35b'].forEach(function (id) { var k = K[id]; row.appendChild(h('a', { href: row.dataset.href + '#' + id }, [V.sprue(k, { tags: false }), k.name, h('small', {}, k.date.slice(0, 4) + ', ' + V.nice.bn(k.total) + ' parameters')])); });
    var box = document.getElementById('pc'); if (!box) return;
    var st = { fam: '', sort: 'date', part: '', id: K[location.hash.slice(1)] ? location.hash.slice(1) : 'qwen4-35b' }, bar = h('div', { class: 'pc-c' }), wall = h('div', { class: 'pc-w', tabindex: 0, 'aria-label': 'Kits by parts' }), note = h('p', { class: 'partnote', 'aria-live': 'polite' }), sheet = h('div', { class: 'sheet', 'aria-live': 'polite' });
    var fs = h('select', { id: 'pc-f', on: { change: function () { st.fam = fs.value; wallDraw(); } } }, [h('option', { value: '' }, 'Every family')].concat(Object.keys(C.fam).map(function (f) { return h('option', { value: f }, C.fam[f][0]); })));
    var seg = h('div', { class: 'seg', role: 'radiogroup', 'aria-label': 'Order' }, [['date', 'By date'], ['size', 'By size'], ['fam', 'By family']].map(function (o) { return h('button', { type: 'button', role: 'radio', 'data-v': o[0], on: { click: function () { st.sort = o[0]; wallDraw(); } } }, o[1]); }));
    [h('label', { class: 'ct', for: 'pc-f' }, [h('span', { class: 'cl' }, 'Light up'), fs]), h('div', { class: 'ct ct-seg' }, [h('span', { class: 'cl' }, 'Order'), seg])].forEach(function (x) { bar.appendChild(x); });
    [bar, wall, note, sheet].forEach(function (x) { box.appendChild(x); });
    var X0 = 168, CW = 13.1, Y0 = 118, RH = 17;
    function wallDraw() {
      [].forEach.call(seg.children, function (b) { b.setAttribute('aria-checked', b.dataset.v === st.sort); });
      var L = SH.slice().sort(function (a, b) { return st.sort === 'size' ? a.total - b.total : st.sort === 'fam' ? (Object.keys(C.fam).indexOf(a.fam) - Object.keys(C.fam).indexOf(b.fam)) || (a.date < b.date ? -1 : 1) : a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }), y = Y0, rows = [], last = ''; C.parts.forEach(function (p) { if (p.slot !== last) { y += last ? 11 : 0; last = p.slot; } rows.push([p, y]); y += RH; });
      var W = X0 + L.length * CW + 44, s = V.svg(W, y + 30, null, { width: W, height: y + 30 }), first = {};
      rows.forEach(function (r) { var p = r[0], g = V.s('g', { class: 'rl' + (st.part === p.id ? ' sel' : ''), tabindex: 0, role: 'button', on: { click: function () { st.part = st.part === p.id ? '' : p.id; wallDraw(); }, keydown: function (e) { if (e.key === 'Enter') { st.part = p.id; wallDraw(); } } } }, [R(0, r[1] - 1, X0 - 6, RH, 'hz'), T(X0 - 14, r[1] + 11, p.t, 'e')]); s.appendChild(g); s.appendChild(V.line(X0 - 6, r[1] + 7.5, W - 40, r[1] + 7.5, 'gr')); });
      var part = C.parts.filter(function (p) { return p.id === st.part; })[0];
      L.forEach(function (k, i) {
        var x = X0 + i * CW, cx = x + CW / 2, dim = st.fam && k.fam !== st.fam || part && !part.has(k), g = [R(x, 0, CW, y + 26, 'hz'), V.line(cx, Y0 - 8, cx, y - 2, 'run')]; g.push(V.s('g', { transform: 'translate(' + (cx + 4) + ' ' + (Y0 - 14) + ') rotate(-58)' }, [T(0, 0, k.name, 'sm')]));
        rows.forEach(function (r) { if (r[0].has(k)) g.push(R(cx - 5.3, r[1] + 1, 10.6, 13, st.part === r[0].id ? 'hot' : 'pt', { rx: 2.6 })); });
        g.push(T(cx, y + 14, st.sort === 'date' && (!i || L[i - 1].date.slice(0, 4) !== k.date.slice(0, 4)) && i !== 1 ? k.date.slice(0, 4) : '', 'm b sm'));
        s.appendChild(V.s('g', { class: 'kt' + (dim ? ' dimmed' : '') + (st.id === k.id ? ' sel' : ''), style: '--pl:' + C.fam[k.fam][1], tabindex: 0, role: 'button', 'aria-label': k.name, 'data-id': k.id, on: { click: function () { pick(k.id); }, focus: function () { }, keydown: function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); pick(k.id); } } } }, g));
      });
      var sl = wall.scrollLeft; wall.textContent = ''; wall.appendChild(s); wall.scrollLeft = sl; note.textContent = '';
      if (part) { var have = SH.filter(part.has).sort(function (a, b) { return a.date < b.date ? -1 : 1; }); [h('b', {}, part.t + '. '), part.d + ' ', have.length + ' of ' + SH.length + ' kits have it; the earliest here is ' + have[0].name + ', ' + have[0].date.slice(0, 4) + '. ', h('a', { href: url(part.u) }, 'Read about it')].forEach(function (n) { note.append(n); }); } else note.textContent = 'Choose a part on the left to see which kits have it, or a kit to open its data sheet.';
    }
    function pick(id) { st.id = id; history.replaceState(null, '', '#' + id); wall.querySelectorAll('.kt').forEach(function (g) { g.classList.toggle('sel', g.dataset.id === id); }); sheetDraw(); }
    function sheetDraw() {
      var k = K[st.id], n = V.nice, bn = n.bn, t = [['Made by', k.by], ['Released', new Date(k.date + '-15').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })], ['Licence', k.lic], ['In the box', bn(k.total) + ' parameters']]; if (k.active < k.total * .95) t.push(['At work per word piece', bn(k.active)]); if (k.ctx) t.push([k.fam === 'sight' ? 'Tiles, with one summary slot' : 'Reads up to', V.fmt(k.ctx) + (k.fam === 'sight' ? '' : ' word pieces')]); t.push(['Layers', k.layers]); if (k.width) t.push(['Width', V.fmt(k.width)]); if (k.heads) t.push(['Query heads, sets of notes', k.heads + ', ' + (k.attn === 'mla' ? 'folded' : k.kv)]); if (k.experts) t.push(['Experts, picked', k.experts + ', ' + k.pick]); if (C.hasNotes(k)) t.push(['Notes for 131,072 word pieces', n.gb(C.notes(k, 131072))]); t.push(['Weight at 4 bits', n.gb(k.total / 2)]);
      sheet.textContent = ''; var ps = C.partsOf(k).map(function (id) { var p = C.parts.filter(function (q) { return q.id === id; })[0]; return h('a', { href: url(p.u), title: p.d }, p.t); }); var sv = V.svg(420, 26, V.splitBar(k, 420, 26), { class: 'bar', 'aria-label': 'Weight by part' }); sv.style.minWidth = 0;
      var leg = Object.keys(V.PC).filter(function (p) { return (k.parts[p] || 0) / k.total > .004; }).map(function (p) { return V.PC[p][1] + ' ' + V.fmt(k.parts[p] / k.total * 100, 1) + '%'; }).join(', ');
      sheet.appendChild(h('div', {}, [h('h3', {}, k.name), h('p', {}, k.note), V.sprue(k), h('div', { class: 'chips' }, ps)])); sheet.appendChild(h('div', {}, [h('table', {}, t.map(function (r) { return h('tr', {}, [h('td', {}, r[0]), h('td', {}, String(r[1]))]); })), sv, h('p', {}, 'Where the weight is: ' + leg + '.')]));
    }
    wallDraw(); sheetDraw(); var sel = wall.querySelector('.kt.sel'); if (sel && innerWidth < 1100) wall.scrollLeft = 9999; if (location.hash) sheet.scrollIntoView({ block: 'center' });
    addEventListener('hashchange', function () { var id = location.hash.slice(1); if (K[id]) { st.id = id; wallDraw(); sheetDraw(); } });
  });
})();
