// 本免の模試2回分の組み分け questions/honmen-mock.js を作る。手で直さない。使い方: node tools/honmen-mock-build.cjs
// 180枠（HONMEN_SLOTS）を章ごとに半分ずつに分ける。1回の章の数は警察庁 丁運発第46号の出題基準（12・11・35・10・7・11・3・1）。
// 同じ節・よく似た文・○×の裏返しは別々の回へ、○と×の数もそろえる。乱数は種を固定（何度作っても同じ）。
const fs = require('fs'), vm = require('vm'), path = require('path'), R = path.join(__dirname, '..');
const load = (f, n) => { const c = {}; vm.runInNewContext(fs.readFileSync(path.join(R, 'questions', f), 'utf8') + ';' + n.map(x => `this.${x}=${x}`).join(';'), c); return c; };
const { questions } = load('questions.js', ['questions']), { HONMEN_DEV, HONMEN_SLOTS } = load('honmen-dev.js', ['HONMEN_DEV', 'HONMEN_SLOTS']), { HONMEN_HAZARD } = load('honmen-hazard.js', ['HONMEN_HAZARD']);
const by = {}; questions.concat(HONMEN_DEV).forEach(q => { by[q.id] = q; });
const WANT = { 1: 12, 4: 11, 5: 35, 6: 10, 7: 7, 8: 11, 10: 3, 11: 1 };
const HZ = [['HZ-001', 'HZ-002', 'HZ-003', 'HZ-006', 'HZ-008'], ['HZ-004', 'HZ-005', 'HZ-007', 'HZ-009', 'HZ-010']];   // 似た場面を同じ回に重ねない（目で決めた）
let sd = 20261227; const rnd = () => (sd = (sd * 1103515245 + 12345) % 2147483648) / 2147483648;
const grams = q => { const t = q.question + (q.explanation || '').split('\n')[0], s = new Set(); for (let i = 0; i < t.length - 1; i++) s.add(t.slice(i, i + 2)); return s; };
const X = HONMEN_SLOTS.map(s => { const q = by[s.id], m = s.slot.match(/^H(\d+)-(\d+)/); if (!q) throw new Error('問題が無い ' + s.id); return { id: s.id, ch: m[1], sec: m[2], c: q.correct, pg: q.pairGroup || '', g: grams(q) }; });
const sim = X.map(a => X.map(b => { if (a === b) return 0; let k = 0; a.g.forEach(x => { if (b.g.has(x)) k++; }); const j = k / (a.g.size + b.g.size - k); return (a.pg && a.pg === b.pg ? 50 : 0) + (j > .15 ? j * j * 100 : 0); }));
const side = X.map(() => 0); Object.keys(WANT).forEach(ch => { const ix = X.map((x, i) => i).filter(i => X[i].ch === ch); if (ix.length !== WANT[ch] * 2) throw new Error(`第${ch}章 ${ix.length}問`); ix.forEach((i, k) => { side[i] = k % 2; }); });
const cost = () => { let v = 0; const n = {}, o = [0, 0]; for (let i = 0; i < X.length; i++) { const x = X[i], d = side[i] ? 1 : -1; o[side[i]] += x.c === 0; const a = x.ch + '-' + x.sec, b = 'c' + x.ch + x.c; n[a] = (n[a] || 0) + d; n[b] = (n[b] || 0) + d; for (let j = i + 1; j < X.length; j++) if (side[i] === side[j]) v += sim[i][j]; } for (const k in n) v += Math.max(0, Math.abs(n[k]) - 1) * 8; return v + Math.abs(o[0] - o[1]) * 8; };
let best = cost(); const first = best;
for (let t = 0; t < 6000; t++) { const i = Math.floor(rnd() * X.length), c = X.map((x, j) => j).filter(j => X[j].ch === X[i].ch && side[j] !== side[i]), j = c[Math.floor(rnd() * c.length)]; side[i] ^= 1; side[j] ^= 1; const v = cost(); if (v <= best) best = v; else { side[i] ^= 1; side[j] ^= 1; } }
const sets = [0, 1].map(k => ({ n: k + 1, text: X.filter((x, i) => side[i] === k).map(x => x.id), hazard: HZ[k] }));
if (new Set(sets.flatMap(s => s.text)).size !== 180 || new Set(sets.flatMap(s => s.hazard)).size !== 10 || !sets.every(s => s.text.length === 90 && s.hazard.every(h => HONMEN_HAZARD.some(z => z.id === h)))) throw new Error('抜け・重複');
fs.writeFileSync(path.join(R, 'questions', 'honmen-mock.js'), '// 本免の模試2回分の組み分け（開発版だけ）。tools/honmen-mock-build.cjs で作る。手で直さない\nvar HONMEN_MOCK = ' + JSON.stringify(sets) + ';\n');
sets.forEach(s => { const q = s.text.map(i => by[i]); console.log(`第${s.n}回 ○${q.filter(x => x.correct === 0).length} ×${q.filter(x => x.correct === 1).length} 仮免から${s.text.filter(i => /^D-/.test(i)).length} 危険予測の答え${s.hazard.map(h => HONMEN_HAZARD.find(z => z.id === h).a.map(a => a.ok ? '○' : '×').join('')).join(' ')}`); });
console.log('重なりの点', Math.round(first), '→', Math.round(best)); const pr = []; X.forEach((a, i) => X.forEach((b, j) => { if (j > i && side[i] === side[j]) pr.push([sim[i][j], a.id, b.id, i, j]); })); pr.sort((a, b) => b[0] - a[0]).slice(0, 8).forEach(p => console.log(p[0].toFixed(1), p[1], by[p[1]].question, '／', p[2], by[p[2]].question));
