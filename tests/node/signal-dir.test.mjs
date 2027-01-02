// 信号機の向きの点検（1/2 あなたの依頼）。真上の図の信号は、信号に向かう車の運転者から見て左から青・黄・赤。
// 部品に「進む向き」（n・e・s・w）を渡す形だけを通し、角度の手書きと、部品を通さない信号機を止める。
// 向きが車の動きと合っているか（e の車に n を渡した等）は機械では分からないので、コマを目で見る。
import { readFileSync } from 'node:fs';
import vm from 'node:vm';
const root = new URL('../../', import.meta.url), rd = f => readFileSync(new URL(f, root), 'utf8'), bad = [];
const WANT = { n: 0, e: 90, s: 180, w: -90 };
// ① 角度の表が、2つの部品で同じ
const table = (f, re) => { const m = rd(f).match(re); if (!m) { bad.push(f + '：向きの表が見つからない'); return; } const t = vm.runInNewContext('(' + m[1] + ')'); for (const k in WANT) if (t[k] !== WANT[k]) bad.push(`${f}：向き ${k} の角度が ${t[k]}（正しくは ${WANT[k]}）`); };
table('questions/anime-core.js', /L\.dir \? \((\{[^}]*\})\)/);
table('questions/honmen-anime.js', /var SIG_DIR = (\{[^}]*\})/);
// ② 灯の並びが、どの部品でも左から青・黄・赤
const order = (f, re) => { if (!re.test(rd(f))) bad.push(f + '：灯の並び（左から青・黄・赤）が変わっている'); };
order('questions/anime-core.js', /\["g", "r"\] : \["g", "y", "r"\]/);
order('questions/honmen-anime.js', /function lampH\(c\).*\["#1FA67A", "#F2C230", "#E2231A"\]\.map/);
order('questions/karimen-parts.js', /function lamp\(x, y, on\).*\["#19B36B", "#FFC928", "#E5243B"\]\.map/);
// ③ 本免：sigOn には進む向きだけを渡す
let used = 0;
for (const m of rd('questions/honmen-anime.js').matchAll(/(function )?\bsigOn\(([^,]+),([^,]+),([^,]+),/g)) { if (m[1]) continue; used++; if (!/^\s*"[nesw]"$/.test(m[4])) bad.push(`本免の sigOn の向きが "${m[4].trim()}"。"n"・"e"・"s"・"w" で渡す`); }
if (!used) bad.push('本免の sigOn が1つも見つからない（点検の書き方が古い）');
// ④ 仮免のアニメ：lamps に角度（rot）を書かない
const c = { window: {} }; vm.createContext(c); vm.runInContext(rd('questions/anime.js') + '\n;this.X = typeof ANIME_SCENES !== "undefined" ? ANIME_SCENES : window.ANIME_SCENES;', c);
let lamps = 0;
(function walk(o, id) { if (!o || typeof o !== 'object') return; if (Array.isArray(o.lamps)) for (const l of o.lamps) { lamps++; if ('rot' in l) bad.push(`${id}：信号に角度（rot）が書いてある。dir で渡す`); if ('dir' in l && !(l.dir in WANT)) bad.push(`${id}：信号の向き ${l.dir} が無い`); } for (const k in o) if (k !== 'lamps') walk(o[k], id || k); })(c.X, '');
if (!lamps) bad.push('仮免の lamps が1つも見つからない（点検の書き方が古い）');
// ⑤ 部品を通さずに描いた信号機は、1/2 にコマを目で見た問題だけ（前から見た絵か、上へ進む車の信号）。足すときもコマを見てから
// D-M276 だけは直す予定：右へ進む車用の「交差」の信号が横向きのまま（予約 signal-dir-karimen-0106。直したら一覧の注記を消す）
const SEEN = {
  'questions/honmen-anime.js': ['lampH', ['function sigOn', 'HP-04', 'HD1-09']],
  'questions/karimen-parts.js': ['lamp', ['D-M276', 'D-M043', 'D-M051', 'D-M035', 'D-C003', 'D-C159']],
};
for (const [f, [fn, ok]] of Object.entries(SEEN)) {
  let id = '';
  for (const line of rd(f).split('\n')) {
    const s = line.match(/^\s*sc\("([^"]+)"/), n = line.match(/^\s*function (\w+)/);
    if (s) id = s[1]; else if (n) id = 'function ' + n[1];
    const body = line.replace(`function ${fn}(`, '');
    if (new RegExp(`\\b${fn}\\(`).test(body) && !ok.includes(id)) bad.push(`${f} の ${id}：信号機を直接描いている。真上の図なら、向きを渡す部品で描く`);
  }
}
if (bad.length) { console.error('不合格：信号機の向き\n' + bad.join('\n')); process.exit(1); }
console.log(`合格：信号機の向き（本免の部品 ${used} か所・仮免の灯 ${lamps} 個、角度の手書き0）`);
