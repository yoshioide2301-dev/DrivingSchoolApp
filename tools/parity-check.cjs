// 抜けの点検（12/30）：仮免にあって本免に無い物・iPhone にあって Android に無い物を、実際の画面を開いて探す。
// 台帳 tests/parity/ledger.json に理由の無い違いが1つでもあれば不合格。使い方：node tools/parity-check.cjs [調べるフォルダ]
const http = require('http'), fs = require('fs'), path = require('path');
let webkit; try { ({ webkit } = require('playwright')); } catch (e) { ({ webkit } = require('@playwright/test')); }
const root = path.resolve(process.argv[2] || path.join(__dirname, '..')), L = JSON.parse(fs.readFileSync(path.join(__dirname, '../tests/parity/ledger.json'), 'utf8'));
const bad = [], T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png' };
// 1. 部品と、端末で分ける所の数
const deps = d => { try { return Object.keys(JSON.parse(fs.readFileSync(path.join(root, d, 'package.json'), 'utf8')).dependencies || {}); } catch (e) { return null; } };
const I = deps('native-ios'), A = deps('native-android');
if (I && A) {
  I.filter(x => !A.includes(x) && !L.iosOnlyParts[x]).forEach(x => bad.push('部品が iPhone だけにある：' + x));
  A.filter(x => !I.includes(x) && !L.androidOnlyParts[x]).forEach(x => bad.push('部品が Android だけにある：' + x));
} else console.log('（部品の一覧が無いので、部品の比較は飛ばした）');
const src = fs.readFileSync(path.join(root, 'app.js'), 'utf8'), n = (src.match(/\bIS_ANDROID\b/g) || []).length;
if (n !== L.osBranches.count) bad.push('端末で分ける所の数が違う：台帳 ' + L.osBranches.count + ' ／ いま ' + n);
const srv = http.createServer((q, r) => { let f = decodeURIComponent(q.url.split('?')[0]); if (f === '/') f = '/index.html'; fs.readFile(path.join(root, f), (e, d) => { if (e) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': T[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(0, '127.0.0.1', async () => {
  const b = await webkit.launch(), url = 'http://127.0.0.1:' + srv.address().port + '/';
  const run = async (st, os) => {
    const out = {}, c = await b.newContext({ viewport: { width: 440, height: 880 }, isMobile: true, hasTouch: true, serviceWorkers: 'block' }), p = await c.newPage(); p.setDefaultTimeout(15000); p.on('dialog', d => d.accept());
    await p.addInitScript(([st, os]) => {
      if (os) window.michitoPlatform = os; window.asked = 0; window.logs = []; Math.random = () => 0.3;
      window.michitoNotify = { request: async () => true, cancel: async () => {}, schedule: async () => {} }; window.michitoReview = () => { window.asked++; }; window.michitoLog = x => window.logs.push(x);
      if (sessionStorage.x) return; sessionStorage.x = 1; const w = (k, v) => localStorage.setItem(k, JSON.stringify(v));
      w('michito_guide_seen', true); w('michito_last_version', '9.9.9'); w('michito_stage', st);
    }, [st, os]);
    const hon = st === 'honmen', tap = a => p.locator(`[data-action="${a}"]:visible`).first().tap();
    const home = async () => { await p.goto(url); await p.locator('.home-hero, [data-action="go-home"]').first().waitFor(); if (!await p.locator('.home-hero').count()) await tap('go-home'); await p.locator('.home-hero').waitFor(); };
    const tab = async t => p.locator('nav button:visible', { hasText: new RegExp('^' + t + '$') }).last().tap();
    const step = async (n, f) => {
      try {
        await f(); await p.waitForTimeout(200);
        out[n] = await p.evaluate(() => { const v = e => e.getClientRects().length, s = new Set(); document.querySelectorAll('[data-action],[data-testid]').forEach(e => { if (v(e)) [e.dataset.action, e.dataset.testid].forEach(x => x && s.add(x)); }); return { a: [...s], t: document.querySelector('#app').innerText.split('\n').map(x => x.trim()).filter(Boolean) }; });
      } catch (e) { bad.push(`${hon ? '本免' : '仮免'}${os ? '・Android' : ''}の「${n}」を開けない：` + e.message.split('\n')[0]); }
    };
    await step('ホーム', home);
    for (const t of ['問題', '履歴', 'メモ']) await step(t, async () => { await home(); await tab(t); });
    for (const [t, a] of [['現在地', 'open-progress'], ['間違い問題', 'open-mistakes'], ['設定', 'open-settings'], ['使い方', 'open-guide'], ['今日の5問の範囲', 'open-start']]) await step(t, async () => { await home(); await tap(a); });
    await step('試験の日', async () => { await home(); await p.locator('[data-testid^="exam-card"]').tap(); });
    await step('模試の入口', async () => { await home(); await tap(hon ? 'hm-setup' : 'mock-open'); });
    await step('模試の途中', async () => { await tap(hon ? 'hm-start' : 'mock-start'); await tap(hon ? 'hm-answer' : 'mock-answer'); });
    await step('模試の結果', () => tap(hon ? 'hm-finish' : 'mock-finish'));
    out.log = await p.evaluate(() => [...new Set(window.logs)].map(x => x.replace(/^hm_/, 'mock_')).filter(x => x !== 'screen').sort());
    await step('模試の後のホーム', home); await step('模試の後の履歴', async () => { await home(); await tab('履歴'); });
    await c.close(); return out;
  };
  const hasHon = src.includes('honmenCardsHtml') && fs.existsSync(path.join(root, 'questions/honmen-mock.js'));
  const [k, ka, h, ha] = await Promise.all([run('karimen'), run('karimen', 'android'), hasHon && run('honmen'), hasHon && run('honmen', 'android')]);
  await b.close(); srv.close();
  // 2. 仮免と本免
  if (hasHon) for (const s in k) {
    if (s === 'log' || !h[s]) continue;
    const ka2 = k[s].a.map(x => L.sameAs[x] || x);
    ka2.filter(x => !h[s].a.includes(x) && !L.karimenOnly[x]).forEach(x => bad.push(`「${s}」：仮免にあって本免に無い（${x}）`));
    h[s].a.filter(x => !ka2.includes(x) && !L.honmenOnly[x]).forEach(x => bad.push(`「${s}」：本免だけにある（${x}）`));
  }
  if (hasHon) k.log.filter(x => !h.log.includes(x) && !L.logOnly[x]).forEach(x => bad.push('集計・評価のお願いの記録が本免に無い：' + x));
  for (const [nm, o] of [['仮免', k], ['本免', h]]) if (o) for (const s in L.mustHave) if (o[s]) L.mustHave[s].forEach(w => { if (!o[s].t.some(x => x.includes(w))) bad.push(`${nm}の「${s}」に「${w}」が無い`); });
  // 3. iPhone と Android（言葉の決まった言い換えだけを許す）
  const nz = x => L.osWords.reduce((y, [i, a]) => y.split(i).join(a), x), os = (nm, x, y) => { for (const s in x) { if (s === 'log' || !y[s]) continue; const f = (p, q) => p.filter(z => !q.includes(z)); [[f(x[s].a, y[s].a), 'iPhone だけの操作'], [f(y[s].a, x[s].a), 'Android だけの操作'], [f(x[s].t.map(nz), y[s].t.map(nz)), 'iPhone だけの文'], [f(y[s].t.map(nz), x[s].t.map(nz)), 'Android だけの文']].forEach(([d, t]) => d.length && bad.push(`${nm}「${s}」${t}：${d.slice(0, 3).join(' / ').slice(0, 160)}`)); } };
  os('仮免', k, ka); if (hasHon) os('本免', h, ha);
  console.log(`調べた画面：${Object.keys(k).length - 1}画面 × ${hasHon ? '仮免・本免' : '仮免'} × iPhone・Android`);
  Object.entries(L.osKnownGaps).forEach(([a, w]) => console.log('分かっている差：' + a + '…' + w));
  if (bad.length) { console.log('不合格：' + bad.length + '件\n- ' + [...new Set(bad)].join('\n- ')); process.exit(1); }
  console.log('合格：台帳に無い違いは0件');
});
