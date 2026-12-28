// 自動テストを playwright test を通さずに直接動かす（手元の PC で「playwright test」が終わらなくなったときの代わり。12/27）
// 使い方: node tools/e2e-direct.cjs <chrome|webkit> [題の正規表現] [同時の数=2]   （正の点検は GitHub Actions の michito-autotest）
const path = require('path'), fs = require('fs'), vm = require('vm'), http = require('http'), { spawn } = require('child_process');
const ROOT = path.join(__dirname, '..'); process.chdir(ROOT);
const { expect } = require('@playwright/test'), pw = require('playwright');
const [, , eng = 'chrome', re = '.', par = '2'] = process.argv, tests = []; let BE = [], AE = [];
const test = (n, a, b) => tests.push([n, b || a]); test.beforeEach = f => BE.push(f); test.afterEach = f => AE.push(f); test.setTimeout = () => {}; test.skip = (c = true) => { if (c) throw Object.assign(new Error('skip'), { skip: 1 }); }; test.use = () => {};
const src = fs.readFileSync('tests/e2e/michito.spec.mjs', 'utf8').replace(/^import .*$/gm, '');
new Function('test', 'expect', 'fs', 'vm', 'require', src)(test, expect, fs, vm, require);
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg', '.json': 'application/json', '.m4a': 'audio/mp4' };
const srv = http.createServer((q, r) => { const f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0]).replace(/\/$/, '/index.html')); if (!f.startsWith(ROOT) || !fs.existsSync(f) || !fs.statSync(f).isFile()) { r.writeHead(404); return r.end(); } r.writeHead(200, { 'content-type': MIME[path.extname(f)] || 'application/octet-stream' }); fs.createReadStream(f).pipe(r); });
srv.listen(0, '127.0.0.1', async () => {
  const b = eng === 'webkit' ? await pw.webkit.launch() : await pw.chromium.launch({ channel: 'chrome' }), base = 'http://127.0.0.1:' + srv.address().port, list = tests.filter(t => new RegExp(re).test(t[0])); let ng = 0, t0 = Date.now();
  const OUT = path.join(require('os').tmpdir(), 'michito-e2e'); fs.mkdirSync(OUT, { recursive: true });
  await Promise.all(Array.from({ length: +par }, async () => { for (let t; (t = list.shift());) { const s = Date.now(), c = await b.newContext({ ...pw.devices['iPhone 13'], baseURL: base, serviceWorkers: 'block' }), page = await c.newPage(); page.setDefaultTimeout(15000);
    try { for (const f of BE) await f({ page, context: c }, { title: t[0] }); await t[1]({ page, context: c, browser: b }, { title: t[0] }); for (const f of AE) await f({ page, context: c }, { title: t[0] }); console.log('合格', eng, t[0].slice(0, 40), Date.now() - s); }
    catch (e) { if (e.skip) { console.log('対象外', eng, t[0].slice(0, 40)); await c.close(); continue; } ng++; console.log('不合格', eng, t[0].slice(0, 60), '\n', e.message.replace(/\u001b\[\d+m/g, '').slice(0, 900), '\n', (e.stack.match(/<anonymous>:\d+:\d+/) || [''])[0]); await page.screenshot({ path: OUT + '/ng-' + eng + '-' + t[0].slice(0, 3).trim() + '.png' }).catch(() => {}); } await c.close(); } }));
  await b.close(); srv.close(); console.log(eng, ng ? ng + '件 不合格' : '全部合格', Math.round((Date.now() - t0) / 1000) + '秒'); process.exit(ng ? 1 : 0);
});
