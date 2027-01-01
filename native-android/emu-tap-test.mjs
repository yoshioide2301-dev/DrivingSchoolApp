// Android の自動テスト（A12・12/24）：エミュレーター（Android 12〜16。12/29 に 13〜16 を追加）の本物のアプリを、本物のタップで操作する。
// 画面の要素の位置はアプリの中（WebView）から読み、押すのは Android の入力（uiautomator のタップ）で行う。
// 値を直接入れる操作（fill・click の代わりの evaluate）は使わない（ルールブック：本物のタップで通す）。
// 結果は out/android-tap-result.md と out/*.png。1つでも ×があれば終了コード 1。
import { _android } from 'playwright';
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';

const PKG = process.env.PKG || 'jp.zglab.michito';
// 12/28：OFFLINE=1 で、機内モードのまま初回の起動から5問・開き直し・模試まで通す（ストアに「通信がなくても使える」と書く前の点検）
const OFF = process.env.OFFLINE === '1';
const OUT = OFF ? 'out/offline' : 'out';
fs.mkdirSync(OUT, { recursive: true });
const results = [];
const errors = [];
const sleep = ms => new Promise(r => setTimeout(r, ms));
let device, page, shotNo = 0, API = 0, REL = '';

async function connect() {
  let webview;
  // 1/1 Android 13：OS がアプリを入れ替えた直後、アプリは正常に表示されているのに道具だけがつながらなかった→道具の側を1回つなぎ直す（アプリは触らない）
  try { webview = await device.webView({ pkg: PKG }, { timeout: 45000 }).catch(async () => { fs.appendFileSync(`${OUT}/reconnect.txt`, new Date().toISOString() + ' つなぎ直した\n'); const s = device.serial(); await device.close().catch(() => {}); device = (await _android.devices()).find(d => d.serial() === s); if (!device) throw new Error('端末が見つからない'); return device.webView({ pkg: PKG }, { timeout: 60000 }); }); }
  catch (e) { // つながらない時の証拠を残す（写真・動いている番号・端末の記録）
    const n = 'connect-fail-' + Date.now(); await device.screenshot({ path: `${OUT}/${n}.png` });
    fs.writeFileSync(`${OUT}/${n}.txt`, (await device.shell(`pidof ${PKG}; cat /proc/net/unix | grep webview_devtools; dumpsys window | grep mCurrentFocus; logcat -d -b main,system,events | tail -1500`)).toString()); throw e;
  }
  page = await webview.page();
  page.on('pageerror', e => errors.push('pageerror: ' + e.message));
  /* Failed to bind to the service：点検用の端末（google_apis）に Play ストアが無いため、更新の有無を聞けないという返事 */ page.on('console', m => { if (m.type() === 'error' && !/favicon|404|Share canceled|Failed to bind to the service/.test(m.text())) errors.push('console: ' + m.text()); });
}
async function launch() {
  wvCache = null;
  await device.shell(`monkey -p ${PKG} -c android.intent.category.LAUNCHER 1`);
  await connect();
}
async function shot(name) { shotNo++; await device.screenshot({ path: `${OUT}/${String(shotNo).padStart(2, '0')}-${name}.png` }); }
async function visible(sel) { return page.evaluate(s => [...document.querySelectorAll(s)].some(e => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0 && getComputedStyle(e).visibility !== 'hidden'; }), sel); }
async function waitVisible(sel, ms = 15000) { const t = Date.now(); while (Date.now() - t < ms) { if (await visible(sel)) return true; await sleep(300); } return false; }

// WebView の画面の上の位置（uiautomator の画面の一覧から読む。起動ごとに1回）
let wvCache = null;
async function webviewBounds() {
  if (wvCache) return wvCache;
  for (let i = 0; i < 5; i++) {
    await device.shell('uiautomator dump /sdcard/ui.xml');
    const xml = (await device.shell('cat /sdcard/ui.xml')).toString();
    const m = xml.match(/class="android\.webkit\.WebView"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    if (m) { wvCache = { x: +m[1], y: +m[2], w: +m[3] - +m[1], h: +m[4] - +m[2] }; return wvCache; }
    await sleep(1000);
  }
  throw new Error('WebView の位置が読めない');
}
// 本物のタップ：要素を画面の中に出し、WebView の位置と倍率から画面の座標を出して、Android の入力で押す
async function tap(sel) {
  const r = await page.evaluate(s => {
    const el = [...document.querySelectorAll(s)].find(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; });
    if (!el) return null;
    el.scrollIntoView({ block: 'center', inline: 'center' });
    const b = el.getBoundingClientRect();
    return { x: b.left + b.width / 2, y: b.top + b.height / 2, iw: window.innerWidth };
  }, sel);
  if (!r) throw new Error('押す要素が見つからない：' + sel);
  await sleep(250);
  const r2 = await page.evaluate(s => { const el = [...document.querySelectorAll(s)].find(e => { const b = e.getBoundingClientRect(); return b.width > 0 && b.height > 0; }); const b = el.getBoundingClientRect(); return { x: b.left + b.width / 2, y: b.top + b.height / 2, iw: window.innerWidth }; }, sel);
  const wv = await webviewBounds();
  const k = wv.w / r2.iw;
  // Android 標準の入力の命令で押す（OS の本物のタッチ。補助アプリは要らない）
  await device.shell(`input tap ${Math.round(wv.x + r2.x * k)} ${Math.round(wv.y + r2.y * k)}`);
  await sleep(600);
}
let killSeen = '';
async function osKill() {
  if ((await device.shell('logcat -d -b crash')).toString().includes(PKG)) return '';
  const l = (await device.shell('logcat -d -b events')).toString().split('\n').filter(x => /am_kill/.test(x) && x.includes(`,${PKG},`)).pop() || '';
  if (!l || l === killSeen) return '';
  killSeen = l;
  return /in dying proc com\.google\.android\.gms|,remove task/.test(l) ? l : '';
}
// 12/31 Android 15・16 で、画面が出た直後に端末ごと止まり、40分の上限まで理由が残らなかった。1項目6分で打ち切り、別の道から記録を取って終える
let stuckT = null;
function stuck(name) {
  clearTimeout(stuckT); return new Promise(() => { stuckT = setTimeout(() => {
    const sh = a => { try { return execFileSync('adb', a, { timeout: 20000, maxBuffer: 5e7 }).toString(); } catch (e) { return '取れない：' + (e.message || e).toString().slice(0, 200); } };
    fs.writeFileSync(`${OUT}/stuck.txt`, name + '\n--- top\n' + sh(['shell', 'top -b -n 1 -m 12']) + '\n--- focus\n' + sh(['shell', 'dumpsys window | grep mCurrentFocus']));
    fs.writeFileSync(`${OUT}/stuck-logcat.txt`, sh(['logcat', '-d', '-t', '4000']));
    fs.appendFileSync(`${OUT}/android-tap-result.md`, `\n| × | ${name} | 6分たっても終わらない（stuck.txt） |\n`); console.log('× ' + name + '：6分たっても終わらない'); process.exit(1);
  }, 360000); });
}
async function check(name, fn) {
  if (OFF && !/^(0|1|2|3|4|5|8|9|9c|11) /.test(name)) return;
  // 12/29：OS の都合（Google Play 開発者サービスの再起動・後片づけ）でアプリが止められた時だけ、記録で確かめて1回やり直す。
  // アプリが自分で落ちた時（crash の記録・ほかの理由）はやり直さず、不合格のまま残す
  let ok, note = '';
  const run = async () => { try { return await Promise.race([fn(), stuck(name)]); } catch (e) { return (e.message || String(e)).split('\n')[0].slice(0, 200) || '不明の誤り'; } finally { clearTimeout(stuckT); } };
  ok = await run();
  if (ok !== true && /has been closed/.test(String(ok))) {
    const why = await osKill();
    if (why) { fs.appendFileSync(`${OUT}/os-kill.txt`, name + '\n' + why + '\n'); note = 'OS がアプリを止めたので1回やり直した'; await sleep(8000); await launch(); await sleep(3000); ok = await run(); }
  }
  results.push([ok === true ? '○' : '×', name, ok === true ? note : (note ? note + '：' : '') + String(ok || '')]);
}
// 12/29：OS の帯（上の時計の帯・下の戻るの帯）の場所。Android 15 からはアプリが画面の端まで広がるので、重なりを数で測る
async function bars() {
  const d = (await device.shell('dumpsys window')).toString(), sz = (await device.shell('wm size')).toString().match(/(\d+)x(\d+)\s*$/), H = +sz[2];
  const all = [...d.matchAll(/InsetsSource[^\n]*?type=(?:ITYPE_)?(statusBars|navigationBars|STATUS_BAR|NAVIGATION_BAR)\b[^\n]*?frame=\[(-?\d+),(-?\d+)\]\[(-?\d+),(-?\d+)\]/g)].map(m => ({ t: /status/i.test(m[1]) ? 's' : 'n', y1: +m[3], y2: +m[5] })).filter(b => b.y2 > b.y1);
  const s = all.filter(b => b.t === 's' && b.y1 <= 0).map(b => b.y2), n = all.filter(b => b.t === 'n' && b.y2 >= H - 2).map(b => b.y1);
  return { H, top: s.length ? Math.max(...s) : null, bottom: n.length ? Math.min(...n) : null };
}
async function edges(top, bottom) {
  const b = await bars(), wv = await webviewBounds();
  const M = (q, end) => page.evaluate(async ([q, end]) => { scrollTo({ top: end ? document.documentElement.scrollHeight : 0, behavior: 'instant' }); await new Promise(r => setTimeout(r, 400)); const a = [...document.querySelectorAll(q)].filter(x => !x.closest('details:not([open])')).map(x => x.getBoundingClientRect()).filter(x => x.width > 0 && x.height > 0); /* 閉じた一覧の中のボタンは見えないのに、新しい表示部品では大きさを返すので数えない（12/31） */ return { iw: innerWidth, v: a.length ? (end ? Math.max(...a.map(x => x.bottom)) : Math.min(...a.map(x => x.top))) : null }; }, [q, end]);
  const t = await M(top, false), z = await M(bottom, true), e = { iw: t.iw, top: t.v, bottom: z.v };
  const k = wv.w / e.iw, o = { ...b, wv, 'いちばん上の物': e.top === null ? null : Math.round(wv.y + e.top * k), 'いちばん下の物': e.bottom === null ? null : Math.round(wv.y + e.bottom * k) };
  const ng = []; if (b.top === null || (b.bottom === null && wv.y + wv.h < b.H - 1)) ng.push('OS の帯の場所が読めない'); /* 12 の点検用の端末は下の帯が無い（アプリが下の端まで使っている） */
  if (o['いちばん上の物'] === null || o['いちばん下の物'] === null) ng.push('測る物が見つからない');
  if (b.top !== null && o['いちばん上の物'] < b.top - 1) ng.push('上の帯に重なる'); if (b.bottom !== null && o['いちばん下の物'] > b.bottom + 1) ng.push('下の帯に重なる');
  return { ng, o };
}
const STEP = ['.choice-btn:not([disabled])', '[data-action="next-question"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]'];
async function step() { for (const s of STEP) if (await visible(s)) { await tap(s); return s; } await sleep(500); return null; }
async function noOverflow() { return page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1); }

(async () => {
  [device] = await _android.devices();
  if (!device) throw new Error('エミュレーターが見つからない');
  API = +(await device.shell('getprop ro.build.version.sdk')).toString().trim(); REL = (await device.shell('getprop ro.build.version.release')).toString().trim();
  await device.shell(`pm clear ${PKG}`);
  // 12/29 Android 14：消した直後に開くと、OS の遅れた後片づけ（remove task）が新しく開いたアプリまで止めることがあった。先にホームへ戻し、間を空ける
  await device.shell('input keyevent 3'); await sleep(6000);
  if (OFF) await check('0 機内モードになり、外と通信できない', async () => {
    await device.shell('cmd connectivity airplane-mode enable'); await device.shell('svc wifi disable'); await device.shell('svc data disable'); await sleep(4000);
    const on = (await device.shell('settings get global airplane_mode_on')).toString().trim(), png = (await device.shell('ping -c 1 -W 3 8.8.8.8 2>&1; echo rc=$?')).toString();
    fs.writeFileSync(`${OUT}/network.txt`, on + '\n' + png);
    return on === '1' && !/ 0% packet loss/.test(png) ? true : '通信が切れていない：' + on + ' ' + png.slice(-120);
  });
  await launch();
  // 試し（1/1・この枝だけ、本番に混ぜない）：Android 15・16 の仮想の端末でホームの絵が崩れる原因を、見た目の指定を1つずつ外して比べる。最後に、ミチトの見た目を使わない札だけの画面も出す
  await waitVisible('.choice-btn', 60000);
  await page.evaluate(() => { localStorage.setItem('michito_guide_seen', 'true'); setTimeout(() => location.reload(), 50); }); await sleep(6000);
  if (!await visible('[data-action="open-settings"]')) await tap('[data-action="go-home"]');
  await waitVisible('[data-action="open-settings"]', 60000); await sleep(4000);
  const log = [], ua = await page.evaluate(() => { const c = document.createElement('canvas').getContext('webgl'); const x = c && c.getExtension('WEBGL_debug_renderer_info'); return navigator.userAgent + ' | ' + (x ? c.getParameter(x.UNMASKED_RENDERER_WEBGL) : '-'); }); log.push(ua);
  const V = {
    a_asis: [null, ''],
    b_img: ["img", ''],
    c_layer: [null, '.today-card-scene{will-change:transform}'],
    d_cardlayer: [null, '.today-card{will-change:transform}'],
    e_imglayer: ["img", '.today-card-scene{will-change:transform}'],
    f_png: ["png", ''],
    g_small: ["small", ''],
    h_asis2: [null, ''],
  };
  await page.evaluate(() => {
    window.__mode = null;
    const conv = async (u, k) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.naturalWidth * k; c.height = i.naturalHeight * k; c.getContext('2d').drawImage(i, 0, 0, c.width, c.height); return c.toDataURL('image/png'); };
    window.__png = {}; window.__small = {};
    window.__prep = (async () => { for (const n of ['card', 'map', 'hero', 'goal', 'flag']) { const u = 'home/' + n + '-day.webp'; window.__png[u] = await conv(u, 1); window.__small[u] = await conv(u, .25); } })();
    const fix = () => { const m = window.__mode; if (!m) return; document.querySelectorAll('.today-card-scene svg.scene--paint, .home-hero svg.scene--paint').forEach(s => { const im = s.querySelector('image'), u = im.getAttribute('href'); if (m === 'img') { const g = document.createElement('img'); g.src = u; g.alt = ''; g.style.cssText = 'position:absolute;left:50%;bottom:0;transform:translateX(-50%);width:max(100%,310px);height:auto'; s.replaceWith(g); } else { const t = (m === 'png' ? window.__png : window.__small)[u]; if (t) im.setAttribute('href', t); } }); };
    new MutationObserver(fix).observe(document.body, { childList: true, subtree: true });
  });
  await page.evaluate(() => window.__prep);
  for (const [k, [mode, css]] of Object.entries(V)) {
    await page.evaluate(([m, c]) => { window.__mode = m; let s = document.getElementById('__v'); if (!s) { s = document.createElement('style'); s.id = '__v'; document.head.appendChild(s); } s.textContent = c; }, [mode, css]); await sleep(500);
    for (let i = 1; i <= 2; i++) { await tap('[data-action="open-settings"]'); await waitVisible('[data-action="go-home"]', 8000); await sleep(1000); await tap('[data-action="go-home"]'); await waitVisible('[data-action="open-settings"]', 8000); await sleep(3500); await shot('v-' + k + i); }
  }
  // ミチトの見た目を使わない画面：札だけ→札に画像を1枚ずつ貼る
  for (const pic of [0, 1, 1]) { for (const w of ['A', 'あ']) { await page.evaluate(([w, pic]) => { window.__mode = null; document.head.innerHTML = '<meta name="viewport" content="width=device-width,initial-scale=1">'; document.body.removeAttribute('class'); document.body.style.cssText = 'margin:0;background:#fff'; const P = ['card', 'map', 'flag', 'goal']; document.body.innerHTML = Array.from({ length: 10 }, (_, i) => `<div style="height:140px;margin:8px;font:bold 40px sans-serif;border:2px solid #333;box-sizing:border-box;position:relative;overflow:hidden">${w}${i + 1}${pic ? `<img src="home/${P[i % 4]}-day.webp" style="position:absolute;right:0;bottom:0;width:62%">` : ''}</div>`).join(''); }, [w, pic]); await sleep(4000); await shot('w-plain' + pic + (w === 'A' ? 'A' : 'B')); } }
  fs.writeFileSync(`${OUT}/paint.txt`, log.join('\n')); console.log(log.join('\n')); process.exit(0);

  let sawAnime = false;
  await check('1 初めて開くと、使い方を先に出さず1問目が出る', async () => {
    const ok = await waitVisible('.choice-btn', 60000); const t0 = Date.now(), tm = [];
    for (let i = 0; i < 12; i++) { await shot('first-question'); const n = fs.statSync(`${OUT}/${String(shotNo).padStart(2, '0')}-first-question.png`).size; tm.push(Date.now() - t0 + 'ms ' + n); if (n > 90000 || i === 11) break; shotNo--; await sleep(300); }
    fs.writeFileSync(`${OUT}/first-paint.txt`, tm.join('\n'));
    return ok && !(await visible('.guide-screen')) ? true : '1問目の選択肢が出ない、または使い方が先に出た';
  });
  await check('2 最初の5問を本物のタップで最後まで解ける（解説のアニメ動画も出る）', async () => {
    for (let i = 0; i < 80 && !(await visible('.screen--result')); i++) {
      if (!sawAnime && await visible('.explain-anime svg')) { sawAnime = true; await shot('anime'); }
      await step();
    }
    await shot('result');
    if (!(await visible('.screen--result'))) return '5問の結果の画面まで進めない';
    return sawAnime ? true : '結果までは進めたが、解説のアニメ動画が一度も出なかった';
  });
  await check('3 結果の画面で横にはみ出さない', noOverflow);
  await check('4 「ミチトの使い方を見る」→使い方→終わるとホーム', async () => {
    if (!(await visible('[data-testid="first-guide-offer"]'))) return '使い方の案内が出ない';
    await tap('[data-testid="first-guide-offer"]');
    if (!(await waitVisible('.guide-screen'))) return '使い方の画面が出ない';
    await shot('guide');
    await tap('[data-action="guide-done"]');
    return (await waitVisible('[data-action="open-settings"]')) ? true : 'ホームに戻らない';
  });
  await check('5 ホームで横にはみ出さない', async () => { await shot('home'); return noOverflow(); });
  await check('6 設定を開いて端末の「戻る」でホームへ戻る（アプリは閉じない）', async () => {
    await tap('[data-action="open-settings"]');
    if (!(await waitVisible('[data-action="dev-tap"]'))) return '設定が開かない';
    await shot('settings');
    await device.shell('input keyevent 4'); await sleep(1500);
    return (await waitVisible('[data-action="open-settings"]', 5000)) ? true : '戻る操作でホームに戻らない';
  });
  // 12/25 あなたの OK：Android の「アップデートの履歴」には iPhone だけの話（App Store・iPhone・Apple）を出さない
  await check('6b アップデートの履歴に App Store・iPhone の言葉が無く、いちばん上がこの版（v の番号が入れたアプリと同じ）', async () => {
    await tap('[data-action="open-settings"]');
    await page.evaluate(() => document.querySelector('[data-action="open-updates"]').scrollIntoView({ block: 'center' })); await sleep(400);
    await tap('[data-action="open-updates"]');
    if (!(await waitVisible('.update-entry'))) return '履歴が開かない';
    await shot('updates');
    const r = await page.evaluate(() => ({ t: [...document.querySelectorAll('.update-entry')].map(e => e.textContent).join('\n'), first: document.querySelector('.update-entry h2').textContent }));
    await device.shell('input keyevent 4'); await sleep(1200); if (!(await visible('[data-action="open-settings"]'))) { await device.shell('input keyevent 4'); await sleep(1200); }
    const bad = (r.t.match(/App Store|iPhone|Apple/g) || []);
    if (bad.length) return 'iPhone の言葉が残る：' + bad.join('・');
    // 12/31 版を決め打ちにしない：入れたアプリの版数を端末に聞いて比べる（1.2.20 で古い決め打ちのため不合格になった）
    const ver = (String(await device.shell('dumpsys package ' + PKG)).match(/versionName=([\d.]+)/) || [])[1];
    if (!ver) return '入れたアプリの版数が読めない';
    return r.first.startsWith('v' + ver) && !/^[\d.]/.test(r.first.slice(ver.length + 1)) ? true : '入れたアプリは ' + ver + '、いちばん上が ' + r.first;
  });
  await check('7 設定の版数を5回押すと開発用の画面が出る', async () => {
    await tap('[data-action="open-settings"]');
    // 版数は3秒以内に5回押す作り。座標を1回だけ読み、Android の入力で続けて5回押す
    await page.evaluate(() => document.querySelector('[data-action="dev-tap"]').scrollIntoView({ block: 'center' })); await sleep(400);
    const b = await page.evaluate(() => { const r = document.querySelector('[data-action="dev-tap"]').getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2, iw: window.innerWidth }; });
    const wv = await webviewBounds(), k = wv.w / b.iw, X = Math.round(wv.x + b.x * k), Y = Math.round(wv.y + b.y * k);
    await device.shell(`for i in 1 2 3 4 5; do input tap ${X} ${Y}; done`);
    const ok = await waitVisible('.dev-panel'); await shot('dev-panel');
    return ok ? true : '開発用の画面が出ない';
  });
  await check('8 閉じて開き直すと、2回目からはホーム（1問目から始まらない）', async () => {
    await device.shell(`am force-stop ${PKG}`); await sleep(1500);
    await launch();
    const ok = await waitVisible('[data-action="open-settings"]', 60000); await shot('relaunch');
    return ok && !(await visible('.choice-btn')) ? true : '開き直したときにホームが出ない';
  });
  await check('9 ホームから普段の5問を本物のタップで解ける', async () => {
    await tap('[data-action="open-start"]');
    if (!(await waitVisible('[data-action="start-chapter"]'))) return '始める画面が出ない';
    await tap('[data-action="start-chapter"]');
    for (let i = 0; i < 80 && !(await visible('.screen--result')); i++) await step();
    await shot('result-2');
    return (await visible('.screen--result')) ? true : '結果の画面まで進めない';
  });
  if (OFF) await check('9c 仮免模試：始めて答え、採点の結果まで出る', async () => {
    if (await visible('[data-action="go-home"]')) await tap('[data-action="go-home"]');
    await tap('[data-action="mock-open"]'); await waitVisible('[data-action="mock-start"]'); await tap('[data-action="mock-start"]');
    if (!(await waitVisible('[data-action="mock-answer"]'))) return '模試の問題が出ない';
    await tap('[data-action="mock-answer"]'); await shot('mock');
    page.once('dialog', d => d.accept()); await tap('[data-action="mock-finish"]'); await sleep(1500); await shot('mock-result');
    return await page.evaluate(() => document.body.innerText.includes('仮免模試 結果')) ? true : '結果の画面が出ない';
  });
  // 12/26：端末の「文字サイズ」を変えても、最初の画面で仮免模試のカードが下のタブに隠れない（Galaxy S10+ と同じ画面の大きさで測る）
  // 「前回の模試結果」は、模試を1回採点して出した状態で確かめる
  // 12/29 Android 13 から：お知らせは OS の許可の画面を通る。本物のボタンで許可し、予約が端末に入るまで
  await check('15 お知らせ：オンにすると許可の画面が出て（13から）、許可すると予約が入る', async () => {
    if (await visible('[data-action="go-home"]')) await tap('[data-action="go-home"]');
    await tap('[data-action="open-settings"]');
    // 1/1 Android 15 で1回、設定が開かないまま次へ進んだ→開かなければ、その時の画面と記録を残して不合格にする（押し直して隠さない）
    if (!await waitVisible('[data-action="toggle-reminder"]')) {
      await shot('notify-settings-not-open');
      fs.writeFileSync(`${OUT}/notify-open.txt`, await page.evaluate(() => JSON.stringify({ focus: document.hasFocus(), vis: document.visibilityState, y: window.scrollY, text: document.body.innerText.slice(0, 300) })) + '\n---\n' + (await device.shell('dumpsys window | grep mCurrentFocus')).toString());
      return '設定を押しても、設定の画面が開かない（写真 notify-settings-not-open、記録 notify-open.txt）';
    }
    await tap('[data-action="toggle-reminder"]'); await sleep(2500); await shot('notify-permission');
    await device.shell('uiautomator dump /sdcard/perm.xml'); const xml = (await device.shell('cat /sdcard/perm.xml')).toString();
    const m = xml.match(/resource-id="[^"]*permission_allow_button"[^>]*bounds="\[(\d+),(\d+)\]\[(\d+),(\d+)\]"/);
    if (API >= 33 && !m) return '許可の画面が出ない'; if (API < 33 && m) return '12 なのに許可の画面が出た';
    if (m) { await device.shell(`input tap ${(+m[1] + +m[3]) >> 1} ${(+m[2] + +m[4]) >> 1}`); await sleep(2500); }
    const on = await page.evaluate(() => { const b = document.querySelector('[data-action="toggle-reminder"]'); if (b) b.scrollIntoView({ block: 'center' }); return b && b.getAttribute('aria-pressed'); });
    await sleep(500); await shot('notify-on');
    const pend = await page.evaluate(() => window.michitoNotifyPending ? window.michitoNotifyPending() : null), al = (await device.shell('dumpsys alarm')).toString().split('\n').filter(l => l.includes(PKG)).length;
    fs.writeFileSync(`${OUT}/notify.txt`, JSON.stringify({ API, on, pend, al }, null, 1));
    if (on !== 'true') return '許可したのにオンにならない（' + on + '）';
    return Array.isArray(pend) && pend.length >= 13 && al > 0 ? true : '予約が入っていない：アプリの返事 ' + (Array.isArray(pend) ? pend.length : JSON.stringify(pend)) + '件・端末の予約の行 ' + al;
  });
  await check('16 ホームと設定で、時計の帯・戻るの帯に、文字やボタンが重ならない（15から画面の端まで広がる）', async () => {
    if (await visible('[data-action="go-home"]')) await tap('[data-action="go-home"]');
    await waitVisible('.home-header'); await sleep(500); wvCache = null;
    const a = await edges('.home-header', '.tabbar button, .tabbar a'); await shot('edges-home');
    await tap('[data-action="open-settings"]'); await waitVisible('[data-action="toggle-reminder"]'); await sleep(500);
    const b = await edges('.screen--settings button, .screen--settings h1', '.screen--settings button'); await shot('edges-settings');
    fs.writeFileSync(`${OUT}/edges.txt`, JSON.stringify({ API, ホーム: a, 設定: b }, null, 1));
    return a.ng.length || b.ng.length ? 'ホーム：' + (a.ng.join('・') || 'なし') + '／設定：' + (b.ng.join('・') || 'なし') + ' ' + JSON.stringify([a.o, b.o]) : true;
  });
  // 13〜16 の点検用の端末は初めからスワイプ式。12 の端末には下の帯そのものが無いので、この点検は 13 から
  if (API >= 33) await check('17 画面の左端からのスワイプの「戻る」で、設定からホームへ戻る（アプリは閉じない）', async () => {
    const mode = (await device.shell('settings get secure navigation_mode')).toString().trim(); if (mode !== '2') return '端末がスワイプ式でない：' + mode;
    if (!(await visible('[data-action="toggle-reminder"]'))) { await tap('[data-action="open-settings"]'); await waitVisible('[data-action="toggle-reminder"]'); }
    const sz = (await device.shell('wm size')).toString().match(/(\d+)x(\d+)\s*$/), W = +sz[1], H = +sz[2];
    await shot('gesture-settings'); await device.shell(`input swipe 1 ${H >> 1} ${Math.round(W * .6)} ${H >> 1} 250`); await sleep(2000); await shot('gesture-back');
    const focus = (await device.shell('dumpsys window | grep -E "mCurrentFocus|mFocusedApp"')).toString();
    if (!focus.includes(PKG)) return 'アプリが閉じた、または別の画面が前に出た：' + focus.trim().slice(0, 150);
    return (await visible('[data-action="open-settings"]')) && !(await visible('[data-action="toggle-reminder"]')) ? true : '設定のまま（戻らない）';
  });
  await check('9b 端末の文字の大きさ5通りで、ホームの3枚のカードが下のタブに隠れない', async () => {
    if (await visible('[data-action="go-home"]')) await tap('[data-action="go-home"]');
    await tap('[data-action="mock-open"]'); await waitVisible('[data-action="mock-start"]');
    await tap('[data-action="mock-start"]'); await waitVisible('[data-action="mock-finish"]');
    page.once('dialog', d => d.accept()); // 「採点しますか？」に OK（端末の「戻る」の点検ではないので、ここだけ道具で答える）
    await tap('[data-action="mock-finish"]'); await sleep(1500);
    // エミュレーターの画面（320×640）は2倍までしか広げられないので、606×1280・密度236 で Galaxy S10+ と同じ 411×868 にする
    await device.shell('wm size 606x1280'); await device.shell('wm density 236');
    const bad = [], log = [];
    try {
      for (const f of ['0.85', '1.0', '1.1', '1.3', '2.0']) {
        await device.shell(`settings put system font_scale ${f}`);
        await device.shell(`am force-stop ${PKG}`); await sleep(1500);
        await launch(); await waitVisible('.today-card', 60000); await sleep(1500);
        const r = await page.evaluate(() => { const c = [...document.querySelectorAll('.today-card')], b = c[c.length - 1].getBoundingClientRect().bottom, t = document.querySelector('.tabbar').getBoundingClientRect().top; return { over: Math.round(b - t), iw: innerWidth, ih: innerHeight, fit: document.documentElement.className, res: !!document.querySelector('[data-action="mock-result"]'), px: getComputedStyle(document.querySelector('.today-card .btn-pill')).fontSize, side: document.documentElement.scrollWidth > innerWidth + 1 }; });
        await shot('home-font-' + f);
        log.push(f + '：' + JSON.stringify(r));
        if (Math.abs(r.iw - 411) > 3) { bad.push(f + '（画面の幅が ' + r.iw + ' で、Galaxy の 411 と違うので測れていない）'); continue; }
        if (r.over > 0 || r.side || !r.res) bad.push(f + '（はみ出し ' + r.over + 'px・横 ' + r.side + '・前回の結果 ' + r.res + '）');
      }
    } finally {
      fs.writeFileSync(`${OUT}/home-font-scale.txt`, log.join('\n'));
      await device.shell('settings put system font_scale 1.0'); await device.shell('wm size reset'); await device.shell('wm density reset');
      await device.shell(`am force-stop ${PKG}`); await sleep(1500); await launch(); await waitVisible('[data-action="open-settings"]', 60000);
    }
    return bad.length ? bad.join(' / ') : true;
  });
  // 12/27 Galaxy の確認（版18）で2つとも「出ませんでした」。それまで、この2つを本物のタップで押す点検が無かった
  await check('12 仲間に教える：押すと共有先を選ぶ画面が出て、文とリンクが渡る（URL だけの帯は出ない）', async () => {
    if (await visible('[data-action="go-home"]')) await tap('[data-action="go-home"]');
    await waitVisible('[data-action="share-app"]');
    await device.shell('logcat -c');
    await tap('[data-action="share-app"]'); await sleep(3000); await shot('share-sheet');
    const lg = (await device.shell('logcat -d')).toString().split('\n').filter(l => /START u0/.test(l)).slice(-10).join('\n');
    const toast = await page.evaluate(() => (document.getElementById('toast') || {}).textContent || '');
    await device.shell('uiautomator dump /sdcard/share.xml'); const xml = (await device.shell('cat /sdcard/share.xml')).toString();
    fs.writeFileSync(`${OUT}/share-app.txt`, lg + '\n---\n' + toast + '\n---\n' + xml);
    await device.shell('input keyevent 4'); await sleep(1500);
    if (toast) return '帯が出た：' + toast;
    if (!/CHOOSER/.test(lg)) return '共有先を選ぶ画面を開く命令が無い：' + (lg.slice(-200) || '記録なし');
    if (!/500問は?すべて無料/.test(xml) || !/get\.html\?from=share/.test(xml)) return '共有の画面に、紹介の文かリンクが見えない';
    return await visible('[data-action="share-app"]') ? true : '戻ったあとホームに戻らない';
  });
  await check('14 新しい版の帯：調べても落ちず、帯が画面の中に読める大きさで出る（更新そのものは Play から入れた端末でだけ試せる）', async () => {
    // 帯は開発版だけの機能。本番用の組み立てでは、帯が無いことを確かめる（12/29）
    if (!/\.dev$/.test(PKG)) return await page.evaluate(() => !window.michitoUpdateBar && !document.getElementById('dev-update-bar')) ? true : '本番用なのに開発版の帯がある';
    await page.waitForFunction(() => window.michitoUpdateInfo && window.michitoBuild, null, { timeout: 15000 });
    const info = await page.evaluate(() => JSON.stringify([window.michitoUpdateInfo, window.michitoBuild]));
    fs.writeFileSync(`${OUT}/update-info.txt`, info);
    const log = await page.evaluate(() => localStorage.getItem('michito_dev_update_log') || ''); fs.writeFileSync(`${OUT}/update-log.txt`, log);
    if (!/版\d+ (有無|誤り)/.test(log)) return '帯の記録が残っていない：' + log.slice(0, 120);
    const r = await page.evaluate(() => { const o = document.getElementById('dev-update-bar'); if (o) o.remove(); window.michitoUpdateBar('99'); const b = document.getElementById('dev-update-bar'), q = b.getBoundingClientRect(); return { t: b.textContent, l: q.left, r: q.right, y: q.top, h: q.height, w: innerWidth }; });
    await page.waitForTimeout(1200); await shot('update-bar'); await page.evaluate(() => document.getElementById('dev-update-bar').remove());
    return r.l >= 0 && r.r <= r.w && r.y >= 0 && r.h >= 48 && /版99/.test(r.t) ? true : JSON.stringify(r);
  });
  await check('13 応援する：押すと Google Play のページ（この版のアプリ）を開く命令が出る', async () => {
    await device.shell('logcat -c');
    await tap('[data-testid="review-link-home"]'); await sleep(4000); await shot('cheer');
    const lg = (await device.shell('logcat -d')).toString().split('\n').filter(l => /START u0|play\.google|ActivityNotFound|No Activity/.test(l)).slice(-20).join('\n');
    const focus = (await device.shell('dumpsys window | grep -E "mCurrentFocus|mFocusedApp"')).toString();
    fs.writeFileSync(`${OUT}/cheer.txt`, lg + '\n---\n' + focus);
    await device.shell(`am force-stop ${PKG}`); await sleep(1500); await launch(); await waitVisible('[data-action="open-settings"]', 60000);
    return /START u0[^\n]*play\.google\.com/.test(lg) ? true : '開く命令の記録が無い：' + (lg.slice(-200) || '記録なし');
  });
  // 端末の設定で「3ボタン式」に変えたとき：アプリが動き続けるか（番号が変わらないか）を記録し、開き直した後の重なりも測る
  if (API >= 33) await check('18 端末を3ボタン式に変えても、アプリは落ちず、ホームが帯に重ならない', async () => {
    const pid = async () => (await device.shell(`pidof ${PKG}`)).toString().trim(), a = await pid();
    await device.shell('logcat -c'); await device.shell('cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.threebutton'); await sleep(5000); await shot('three-button'); await sleep(15000); await shot('three-button-20s'); await device.shell('input keyevent 3'); await sleep(2000); await device.shell(`am start -n ${PKG}/.MainActivity`); await sleep(3000); await shot('three-button-back');
    const b = await pid(), crash = (await device.shell('logcat -d -b crash')).toString(), lg = (await device.shell('logcat -d -b main,system,events')).toString().split('\n').filter(l => /wm_(relaunch|destroy|create|on_)|am_(proc_died|kill|crash)|elaunch|Renderer|render process/i.test(l)).slice(-60).join('\n');
    fs.writeFileSync(`${OUT}/three-button.txt`, `番号 ${a} → ${b}\n${lg}\n--- crash\n${crash}`);
    await device.shell(`am force-stop ${PKG}`); await sleep(1500); await launch(); await waitVisible('.home-header', 60000); await sleep(1500);
    const e = await edges('.home-header', '.tabbar button, .tabbar a'); await shot('three-button-home');
    await device.shell('cmd overlay enable-exclusive --category com.android.internal.systemui.navbar.gestural'); await sleep(4000);
    await device.shell(`am force-stop ${PKG}`); await sleep(1500); await launch(); await waitVisible('[data-action="open-settings"]', 60000);
    if (a !== b) return `切り替えでアプリの番号が変わった（落ちた・止められた）：${a} → ${b}`;
    if (crash.includes(PKG)) return '落ちた記録がある';
    if (lg.split('\n').some(l => /wm_on_destroy_called/.test(l) && l.includes(PKG))) return '切り替えで画面が作り直された（学習の途中が消える）';
    return e.ng.length ? e.ng.join('・') + ' ' + JSON.stringify(e.o) : true;
  });
  await check('10 ホームで端末の「戻る」を押すとアプリが閉じる（落ちない）', async () => {
    if (await visible('[data-action="go-home"]')) await tap('[data-action="go-home"]');
    await waitVisible('[data-action="open-settings"]');
    const F = async () => (await device.shell('dumpsys window | grep -E "mCurrentFocus|mFocusedApp"')).toString();
    const before = await F(), t0 = Date.now(); await device.shell('input keyevent 4');
    let focus = '', ms = 0; do { await sleep(500); focus = await F(); ms = Date.now() - t0; } while (focus.includes(PKG) && ms < 15000);
    let second = ''; if (focus.includes(PKG)) { await shot('back-stay'); await device.shell('input keyevent 4'); await sleep(3000); second = '／2回目に押した後：' + ((await F()).includes(PKG) ? '残る' : '閉じた'); }
    fs.writeFileSync(`${OUT}/back.txt`, `閉じるまで ${ms}ms${second}\n押す前\n${before}\n後\n${focus}\n` + (await device.shell('logcat -d')).toString().split('\n').filter(l => /backButton|exitApp|KEYCODE_BACK|Skipped|App (paused|stopped|resumed)/.test(l)).slice(-25).join('\n'));
    const crash = await device.shell('logcat -d -b crash');
    if (new RegExp("Process: " + PKG.replace(/\./g, "\\.") + "[,\\s]").test(crash.toString())) return 'アプリが落ちた（logcat の crash に記録あり）';
    return !focus.toString().includes(PKG) ? true : 'アプリが閉じずに前に残っている（15秒待った）' + second;
  });
  await check('11 画面の中のエラーが 0 件', async () => errors.length === 0 ? true : errors.slice(0, 5).join(' / '));

  const ng = results.filter(r => r[0] === '×').length;
  const md = ['# Android 自動テスト（エミュレーター Android ${REL}・本物のタップ）', '', `結果：${results.length - ng}／${results.length} 合格`, '', '| 判定 | 項目 | 理由 |', '|---|---|---|', ...results.map(r => `| ${r.join(' | ')} |`), ''].join('\n');
  fs.writeFileSync(`${OUT}/android-tap-result.md`, md);
  console.log(md);
  await device.close();
  process.exit(ng ? 1 : 0);
})().catch(async e => {
  fs.writeFileSync(`${OUT}/android-tap-result.md`, '# Android 自動テスト\n\n途中で止まりました：' + (e.stack || e) + '\n\n' + results.map(r => r.join('｜')).join('\n'));
  console.error(e);
  try { await device?.close(); } catch {}
  process.exit(1);
});
