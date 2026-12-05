// ルールブック 24（12/5）：ホームの「スクロール前の最初の画面」を、前の合格版と同じ条件で撮る。
// 使い方：node tools/home-shots.mjs <出力フォルダ> <名前=URL> [<名前=URL> ...]
// 例：node tools/home-shots.mjs shots base=http://127.0.0.1:8766 new=http://127.0.0.1:8765
// iPhone の大きさ3種 × 状態（試験の日なし／あと○日／どうでしたか／合格）×（続けて学んだ日なし／あり）。
// 最初の画面の下端で切れている文字・ボタンを数え、results.json に書く。
import { webkit, devices } from 'playwright';
import fs from 'node:fs';
const [out, ...targets] = process.argv.slice(2);
fs.mkdirSync(out, { recursive: true });
const DEVICES = { SE: devices['iPhone SE'], std: devices['iPhone 13'], max: devices['iPhone 14 Pro Max'] };
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const shift = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
const EXAM = { none: null, days: { date: shift(10), result: null }, result: { date: shift(-1), result: null }, pass: { date: shift(-1), result: 'pass' } };
const results = [];
const browser = await webkit.launch();
for (const t of targets) {
  const [name, url] = t.split('=');
  for (const [dn, dev] of Object.entries(DEVICES)) for (const [en, exam] of Object.entries(EXAM)) for (const streak of [false, true]) {
    if (name === 'base' && en !== 'none') continue; // 前の版には試験の日が無い
    const ctx = await browser.newContext({ ...dev });
    const page = await ctx.newPage();
    await page.addInitScript(([exam, streak, h]) => {
      localStorage.setItem('michito_guide_seen', 'true');
      if (exam) localStorage.setItem('michito_exam', JSON.stringify({ karimen: exam }));
      if (streak) localStorage.setItem('zerodora_history', JSON.stringify(h));
      localStorage.setItem('michito_last_version', '9.9.9'); // 版の更新のお知らせ（1回だけ出るもの）は出さない
    }, [exam, streak, [{ date: shift(-1), sessionId: 'a', count: 5 }, { date: shift(-2), sessionId: 'b', count: 5 }]]);
    const nine = new Date(); nine.setHours(9, 0, 0, 0);
    await page.clock.setFixedTime(nine); // 朝の挨拶にそろえる（時刻で文が変わるため）
    await page.goto(url);
    await page.waitForSelector('.home-hero'); await page.waitForTimeout(800);
    const m = await page.evaluate(() => {
      const vh = innerHeight, tab = document.querySelector('.tabbar'), foldY = tab ? tab.getBoundingClientRect().top : vh;
      const cut = [];
      document.querySelectorAll('h1,h2,p,button,a,.btn-pill').forEach(e => {
        const r = e.getBoundingClientRect(); if (!r.height || getComputedStyle(e).visibility === 'hidden') return;
        if (r.top < foldY && r.bottom > foldY + 1 && (e.textContent || '').trim()) cut.push((e.textContent || '').trim().slice(0, 20));
      });
      const hero = document.querySelector('.home-hero').getBoundingClientRect();
      const first = document.querySelector('.today-card'); const fr = first ? first.getBoundingClientRect() : null;
      return { vh, foldY: Math.round(foldY), heroH: Math.round(hero.height), todayTop: fr ? Math.round(fr.top) : null, cut, banner: !!document.querySelector('.update-banner, [data-testid="update-banner"]') };
    });
    const file = `${name}_${dn}_${en}${streak ? '_streak' : ''}.png`;
    await page.screenshot({ path: `${out}/${file}` });
    results.push({ name, device: dn, exam: en, streak, file, ...m });
    await ctx.close();
  }
}
await browser.close();
fs.writeFileSync(`${out}/results.json`, JSON.stringify(results, null, 1));
for (const r of results) console.log([r.name, r.device, r.exam, r.streak ? '連続あり' : '連続なし', '枠' + r.heroH, '今日の5問の上端' + r.todayTop, '下端' + r.foldY, '切れ:' + (r.cut.join('／') || 'なし')].join('｜'));
