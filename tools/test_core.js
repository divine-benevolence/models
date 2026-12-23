/* Checks the arithmetic, the shelf data, and the numbers quoted in the chapters. node tools/test_core.js */
const C = require('../assets/js/core.js'), S = require('../_data/shelf.json'), K = require('../_data/kits.json'), fs = require('fs');
let n = 0, bad = 0; const ok = (c, m) => { n++; if (!c) { bad++; console.log('FAIL', m); } }, near = (a, b, t, m) => ok(Math.abs(a - b) <= t * Math.abs(b), `${m}: ${a} vs ${b}`);
const k = Object.fromEntries(S.map(x => [x.id, x]));
// the formula agrees with the scales
near(C.params({ h: 4096, l: 32, heads: 32, kv: 8, ff: 14336, v: 128256 }).total, K['llama3-8b'].total, 1e-6, 'llama 3 8B');
near(C.params({ h: 8192, l: 80, heads: 64, kv: 8, ff: 28672, v: 32000 }).total, K['llama2-70b'].total, 1e-6, 'llama 2 70B');
near(C.params({ h: 2048, l: 16, heads: 32, kv: 8, ff: 8192, v: 128256, tied: true }).total, K['llama3.2-1b'].total, 1e-6, 'llama 3.2 1B');
// the shelf copies the scales, and dates are in order of nothing but valid
for (const x of S) { const w = K[x.id]; ok(w && w.total === x.total && w.active === x.active, x.id + ' matches kits.json'); ok(/^20\d\d-\d\d$/.test(x.date), x.id + ' date'); const s = Object.values(x.lay).reduce((a, b) => a + b, 0); ok(!s || s === x.layers, x.id + ' layers add up'); ok(x.grow[0] + x.slide[0] <= (x.layers || 0), x.id + ' notes'); if (w.said) near(w.total / 1e9, w.said, .05, x.id + ' maker total'); ok(C.fam[x.fam], x.id + ' family'); near(Object.values(x.parts).reduce((a, b) => a + b, 0), x.total, 1e-9, x.id + ' parts'); }
ok(new Set(C.parts.map(p => p.id)).size === C.parts.length, 'part ids'); for (const p of C.parts) ok(S.some(p.has), 'part used: ' + p.id);
near(C.pairs('full', 4), 10, 0, 'pairs'); near(C.pairs('window', 10, 3), 27, 0, 'window'); ok(C.reach(32, 4096) === 131041, 'reach');
const sk = C.sinkhorn([[1, 2], [3, 4]], 30); near(sk[0][0] + sk[1][0], 1, 1e-9, 'column'); near(sk[0][0] + sk[0][1], 1, 1e-6, 'row');
ok(C.patches(224, 224, 16) === 196 && C.patches(768, 768, 16, 3) === 256, 'patches');
// every claim of the form <!--n:expression=value--> in a page is evaluated here
const GB = 1e9, notes = (id, t) => C.notes(k[id], t) / GB, per = id => C.notes(k[id], 1), pct = (id, p) => (k[id].parts[p] || 0) / k[id].total * 100, B = id => k[id].total / 1e9, A = id => k[id].active / 1e9;
let claims = 0;
for (const f of fs.readdirSync(__dirname + '/..').filter(f => f.endsWith('.md'))) for (const m of fs.readFileSync(__dirname + '/../' + f, 'utf8').matchAll(/\[\[|<!--n:(.+?)=([\d.]+)-->/g)) if (m[1]) { claims++; const v = eval(m[1]), d = (m[2].split('.')[1] || '').length; ok(Math.abs(v - +m[2]) <= .5 * 10 ** -d * 1.02, `${f}: ${m[1]} is ${v}, page says ${m[2]}`); }
console.log(bad ? bad + ' failed' : n + ' checks passed, ' + claims + ' of them numbers quoted in chapters'); process.exit(bad ? 1 : 0);
