// 「使い方」の絵（guide/step1.png〜）を、本物の画面から撮る（11/30 から：紹介画面と同じく、ふだんの Chrome で撮る）。
// Edge の画面なしの撮影（build-guide.cjs）では、図の動きが白く写るため、こちらに切り替えた。
// 3・4枚目は「おすすめ　アニメ動画で学ぶ」から入る。初めての人の1問目は代表の1問 D-C005（App Store の紹介と同じ問題）。
// 使い方: node tools/build-guide-pw.mjs [honmen]（honmen を付けると本免の7枚 guide/honmen1.png〜 を撮る。1/1）（playwright-core が要る。NODE_PATH で場所を渡してよい）
import http from 'node:http'; import fs from 'node:fs'; import path from 'node:path'; import { createRequire } from 'node:module';
const require = createRequire(import.meta.url);
const { chromium } = require('playwright-core');
const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Z]:)/, '$1')), '..');
const OUT = path.join(ROOT, 'guide');
const APPV = (fs.readFileSync(path.join(ROOT, 'app.js'), 'utf8').match(/var APP_VERSION = "([^"]+)"/) || [])[1] || '';
const types = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml', '.png': 'image/png', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webmanifest': 'application/manifest+json' };
// 12/11 から最初の5問は決まった5問（1問目 D-C035 は「誤り」が正解）。絵は「正しい」が正解の D-C005 で撮るため、ほかの問題を解いたことにする
const DONE = JSON.stringify(Object.fromEntries([...new Set(fs.readFileSync(path.join(ROOT, 'questions/questions.js'), 'utf8').match(/D-[A-Z]\d{3}/g))].filter(x => x !== 'D-C005').map(x => [x, { ok: true, t: 0 }])));
const PORT = +process.env.GUIDE_PORT || 8772;
const srv = http.createServer((q, r) => { let f = path.join(ROOT, decodeURIComponent(q.url.split('?')[0])); if (f.endsWith(path.sep)) f += 'index.html';
  fs.readFile(f, (e, d) => { if (e) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'Content-Type': types[path.extname(f)] || 'application/octet-stream' }); r.end(d); }); }).listen(PORT);
// 各手順：順に押すボタン、赤い丸を付ける場所（extra はもう1つ枠だけ付ける）、wait は撮る前の待ち（図の動きの途中を撮る）
const STEPS = [
  { clicks: [], target: '[data-action="open-start"]' },
  { clicks: ['open-start'], target: '[data-action="start-anime"]', extra: '[data-action="start-chapter"]' },
  { clicks: ['open-start', 'start-anime'], target: '[data-action="pick-choice"]' },
  { clicks: ['open-start', 'start-anime', 'pick-choice', 'show-explanation'], target: '.explain-section', wait: 3500 },
  { sample: true, clicks: ['open-progress'], target: '.kp-focus-btn' },
  { clicks: [], target: '[data-action="mock-open"]' }
];
// 本免の7枚（1/1）。押す場所は CSS の選び方で書く
const HN = process.argv[2] === 'honmen';
const HN_ANIME = '[data-action="start-hn"][data-kind="anime"]';
const HN_STEPS = [
  { clicks: [], target: '[data-action="open-start"]' },
  { clicks: ['open-start'], target: HN_ANIME, extra: '[data-action="start-hn"][data-kind="ch1"]' },
  { clicks: ['open-start', HN_ANIME], target: '[data-action="pick-choice"]' },
  { clicks: ['open-start', HN_ANIME, 'pick-choice', 'show-explanation'], target: '.explain-section', wait: 3500 },
  { sample: true, clicks: ['open-progress'], target: '.kp-focus-btn' },
  { clicks: [], target: '[data-action="hz-practice"]' },
  { clicks: [], target: '[data-action="hm-setup"]' }
];
const b = await chromium.launch({ channel: 'chrome' });
await Promise.all((HN ? HN_STEPS : STEPS).map(async (st, k) => {
  const i = k + 1;
  const ctx = await b.newContext({ viewport: { width: 520, height: 980 }, deviceScaleFactor: 1.5 }); ctx.setDefaultTimeout(8000);
  await ctx.addInitScript(([v, sample, hn, done]) => { if (sessionStorage.getItem('g')) return; sessionStorage.setItem('g', '1'); localStorage.clear(); localStorage.setItem('michito_guide_seen', 'true'); localStorage.setItem('michito_last_version', JSON.stringify(v)); if (sample) localStorage.setItem('michito_dev_sample_progress', 'true'); if (done) localStorage.setItem('michito_progress', done); if (hn) localStorage.setItem('michito_stage', '"honmen"'); }, [APPV, !!st.sample, HN, !HN && st.clicks.includes('start-anime') ? DONE : '']);
  await ctx.addInitScript(rnd => { if (rnd) Math.random = () => rnd; const h = Date.prototype.getHours; Date.prototype.getHours = function () { h.call(this); return 10; }; }, HN ? +process.env.GUIDE_RND || 0.6 : 0); // 3・4枚目を同じ問題に（「正しい」が正解の問題になる数にする）、あいさつを昼に
  const p = await ctx.newPage();
  await p.goto(`http://localhost:${PORT}/index.html`); await p.waitForTimeout(900);
  for (const a of st.clicks) { await p.click((a[0] === '[' ? a : `[data-action="${a}"]`) + ' >> nth=0'); await p.waitForTimeout(600); }
  await p.waitForTimeout(st.wait || 700);
  // 公開版には出ない「【開発版だけ】見せ方の予定」の行を写さない（ふりがなで文字が分かれているので、「【」から行の終わりまでを外す）
  if (HN) await p.evaluate(() => document.querySelectorAll('.explain-section *').forEach(e => { const n = [...e.childNodes], k = n.findIndex((x, y) => x.nodeType === 3 && x.data.includes('【') && n.slice(y, y + 6).map(z => z.textContent).join('').includes('開')); if (k < 0) return;
    n[k].data = n[k].data.slice(0, n[k].data.indexOf('【')); for (let y = k + 1; y < n.length && n[y].nodeName !== 'BR'; y++) n[y].remove(); }));
  if (HN && /開発版だけ|見せ方の予定/.test(await p.evaluate(() => { const c = document.body.cloneNode(true); c.querySelectorAll('rt,script').forEach(x => x.remove()); return c.textContent; }))) throw new Error('開発版だけの行が残っている：' + i);
  const ok = await p.evaluate(([sel, extra, num]) => {
    const frame = (el, n) => { if (getComputedStyle(el).position === 'static') el.style.position = 'relative'; el.style.overflow = 'visible';
      const d = document.createElement('div'); d.style.cssText = 'position:absolute;z-index:9999;pointer-events:none;border:6px solid #E5243B;border-radius:28px;box-shadow:0 0 0 3px #fff;left:-10px;top:-10px;right:-10px;bottom:-10px'; el.appendChild(d);
      if (n) { const c = document.createElement('div'); c.textContent = n; c.style.cssText = 'position:absolute;z-index:10000;width:40px;height:40px;border-radius:50%;background:#E5243B;color:#fff;font:800 24px/40px sans-serif;text-align:center;box-shadow:0 0 0 3px #fff;left:-24px;top:' + (el.matches('.btn-pill') ? 'calc(50% - 20px)' : '-28px'); el.appendChild(c); } };
    const el = document.querySelector(sel); if (!el) return false;
    const r = el.getBoundingClientRect(); if (r.bottom > innerHeight - 40) window.scrollTo(0, r.top + scrollY - innerHeight / 2 + Math.min(r.height, innerHeight * 0.6) / 2);
    frame(el, num); if (extra) { const e2 = document.querySelector(extra); if (e2) frame(e2, ''); } return true;
  }, [st.target, st.extra || null, String(i)]);
  await p.waitForTimeout(300);
  await p.screenshot({ path: path.join(OUT, (HN ? 'honmen' : 'step') + i + '.png') });
  const qid = await p.evaluate(() => (document.body.innerText.match(/問題ID：\S+/) || [''])[0]);
  console.log(ok ? '作成' : '枠なし', 'step' + i, qid);
  await ctx.close();
}));
await b.close(); srv.close();
