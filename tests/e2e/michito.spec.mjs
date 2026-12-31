// ミチトの自動テスト（GPT 依頼106 の下書きを Claude が実際の画面に合わせて直したもの。11/11）
// 期待値は app.js・questions.js から読み取る（数字を決め打ちにしない）。手順書：管理 repo ledgers/AUTO-TEST-PLAYBOOK.md
import { test, expect } from '@playwright/test';
import fs from 'node:fs';
import vm from 'node:vm';
const js = fs.readFileSync('app.js', 'utf8');
const version = js.match(/var APP_VERSION = "([^"]+)"/)[1];
const ctx = {}; vm.runInNewContext(fs.readFileSync('questions/questions.js', 'utf8') + ';this.all=questions', ctx);
const data = Array.from(ctx.all);
const eligible = data.filter(q => q.reviewStatus === 'reviewed' && q.type === 'truefalse');
const maxDate = data.reduce((m, q) => (q.lastVerifiedDate || '') > m ? q.lastVerifiedDate : m, '');
const latest = data.filter(q => q.lastVerifiedDate === maxDate).map(q => q.id).sort();
const excluded = data.filter(q => !['reviewed', 'mock'].includes(q.reviewStatus)).map(q => q.id).sort();

test.beforeEach(async ({ page }, info) => {
  const errors = []; page._errors = errors;
  page.on('pageerror', e => errors.push(e.message));
  page.on('console', m => { if (m.type() === 'error' && !/favicon|404/.test(m.text())) errors.push(m.text()); });
  const permit = !info.title.includes('許可しない');
  const firstRun = info.title.includes('初めて開いた人');
  await page.addInitScript(([permit, firstRun]) => {
    if (!firstRun) localStorage.setItem('michito_guide_seen', 'true'); window.alert = () => {}; window.confirm = () => true;
    window.calls = { request: 0, schedules: [], cancel: 0, review: 0 };
    window.michitoNotify = { request: async () => { window.calls.request++; return permit; }, schedule: async a => { window.calls.schedules.push(a); }, cancel: async () => { window.calls.cancel++; } };
    window.michitoReview = () => { window.calls.review++; };
  }, [permit, firstRun]);
  await page.goto('/');
});
test.afterEach(async ({ page }) => { expect(page._errors).toEqual([]); });

const act = (p, a) => p.locator('[data-action="' + a + '"]:visible').first().click();
async function home(p) { if (await p.locator('[data-action="go-home"]:visible').count()) await act(p, 'go-home'); }
async function settings(p) { await home(p); await act(p, 'open-settings'); }
async function dev(p) { await settings(p); for (let i = 0; i < 5; i++) await act(p, 'dev-tap'); await expect(p.locator('.dev-panel')).toBeVisible(); }
async function devIds(p) { return (await p.locator('.dev-card .question-identity > strong:first-child').allTextContents()).map(s => s.trim()).sort(); }
async function five(p, first = true) {
  if (first) { await home(p); await act(p, 'open-start'); await p.locator('[data-action="start-chapter"]:visible').first().click(); }
  else await act(p, 'start-same-chapter');
  for (let i = 0; i < 60 && !(await p.locator('.screen--result').count()); i++) {
    for (const sel of ['.choice-btn:not([disabled])', '[data-action="next-question"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]']) {
      const el = p.locator(sel + ':visible').first(); if (await el.count()) { await el.click(); break; }
    }
  }
  await expect(p.locator('.screen--result')).toBeVisible();
}
async function mockDone(p) { await home(p); await act(p, 'mock-open'); await act(p, 'mock-start'); await act(p, 'mock-finish'); await expect(p.getByText('仮免模試 結果')).toBeVisible(); await expect(p.getByText('答えていない50問は、間違い問題には入れていません。')).toBeVisible(); }
async function seed(p, o) { await p.evaluate(v => { for (const [k, x] of Object.entries(v)) localStorage.setItem(k, JSON.stringify(x)); }, o); await p.reload(); }
const ask = p => p.locator('[data-testid="reminder-ask"]');

test('1 版の表示とアップデートの履歴が app.js の版と同じ', async ({ page }) => {
  await settings(page);
  await expect(page.locator('[data-action="dev-tap"]')).toHaveText('ミチト v' + version);
  await act(page, 'open-updates');
  // 12/25：ストアの掲載だけの変更（1.2.19 の画面写真など）はアプリの中に出さない。出す項目の無い版は版ごと出さない
  // 12/26：先頭に出るべき版は app.js の履歴から求める（iPhone に出す本体の変更がある、いちばん上の版）
  const ctx = {}; vm.runInNewContext('this.u = ' + fs.readFileSync('app.js', 'utf8').replace(/\r\n/g, '\n').match(/var UPDATES = (\[[\s\S]*?\n  \]);/)[1], ctx);
  const top = Array.from(ctx.u).find(u => u.items.some(it => it[1].some(x => typeof x === 'string' || (!x.store && (!x.os || x.os === 'ios')))));
  await expect(page.locator('.update-entry').first()).toContainText('v' + top.v);
  await expect(page.locator('.update-entry', { hasText: '画面写真を見直しました' })).toHaveCount(0);
  await expect(page.locator('.update-entry', { hasText: '言語が「英語」' })).toHaveCount(0);
});
test('2 出題は500問ちょうどで、画面にも500問と出る', async ({ page }) => {
  expect(eligible).toHaveLength(500);
  await act(page, 'open-start');
  await expect(page.getByText('500問から5問').first()).toBeVisible();
});
// 11/22 から「最近直した」の一覧は「この版の確認」に置き換わったので、「外した問題」だけを確かめる（11/26）
test('3 開発用メニューの「外した問題」が問題データと一致', async ({ page }) => {
  await dev(page);
  await page.locator('[data-preset="excluded"]').click(); expect(await devIds(page)).toEqual(excluded);
});
test('4 外した問題は普段の5問にも模試にも出ない', async ({ page }) => {
  const ok = new Set(eligible.map(q => q.id));
  await act(page, 'open-start'); await page.locator('[data-action="start-chapter"]:visible').first().click();
  const s = await page.evaluate(() => localStorage.getItem('michito_session'));
  const ids = (s || '').match(/D-[A-Z]\d{3}/g) || [];
  expect(ids.length).toBeGreaterThan(0); expect(ids.every(id => ok.has(id))).toBe(true);
  await home(page); await act(page, 'mock-open'); await act(page, 'mock-start');
  const m = await page.evaluate(() => localStorage.getItem('michito_mock_session'));
  const mids = (m || '').match(/D-[A-Z]\d{3}/g) || [];
  expect(mids.length).toBeGreaterThanOrEqual(50); expect(mids.every(id => ok.has(id))).toBe(true);
});
test('5 更新しても前の版の記録・進み具合・メモが消えない', async ({ page }) => {
  const old = { zerodora_history: [{ sessionId: 'old', date: '2026-10-20', count: 5, correctCount: 3, accuracy: 60, durationSec: 60, completed: true, kyoshu: 1 }],
    michito_progress: { [eligible[0].id]: { ok: true, t: 100 } }, zerodora_training_notes: [{ date: '2026-10-20', comment: '古いメモ' }] };
  await seed(page, old);
  for (const [k, v] of Object.entries(old)) expect(await page.evaluate(k => JSON.parse(localStorage.getItem(k)), k)).toEqual(v);
  await five(page);
  const h = await page.evaluate(() => JSON.parse(localStorage.getItem('zerodora_history')));
  expect(h.length).toBe(2); expect(h[0].sessionId).toBe('old');
});
test('6 普段の5問は記録に残る', async ({ page }) => {
  await five(page);
  const p = await page.evaluate(() => JSON.parse(localStorage.getItem('michito_progress')));
  expect(Object.keys(p).length).toBe(5);
});
test('7 設定の学習の通知：最初はオフ・オンで14日分・学んだ日は13日分・オフで取り消し', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-11T10:00:00') }); await page.reload();
  await settings(page);
  await expect(page.locator('[data-action="toggle-reminder"]')).toContainText('オフ（いまの設定）');
  await page.locator('[data-action="reminder-time"][data-time="20:00"]').click();
  await act(page, 'toggle-reminder');
  await expect.poll(() => page.evaluate(() => window.calls.schedules.at(-1)?.length)).toBe(14);
  await five(page);
  await expect.poll(() => page.evaluate(() => window.calls.schedules.at(-1)?.length)).toBe(13);
  await settings(page); await act(page, 'toggle-reminder');
  expect(await page.evaluate(() => window.calls.cancel)).toBeGreaterThan(0);
});
test('8 評価のお願い：学んだ日が1日なら出さない・2日以上で1回・同じ版では2回目を出さない', async ({ page }) => {
  // 模試を終えると今日の記録が足されるので、「1日だけ」は今日の日付で作る
  const today = await page.evaluate(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); });
  await seed(page, { zerodora_history: [{ date: today, sessionId: 'a', count: 5 }] });
  await mockDone(page); await page.waitForTimeout(1700);
  expect(await page.evaluate(() => window.calls.review)).toBe(0);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('michito_review_log')).result)).toBe('days_lt_2'); // 1.2.3 呼ばなかった理由を残す
  await seed(page, { zerodora_history: [{ date: '2026-10-19', sessionId: 'a', count: 5 }, { date: '2026-10-20', sessionId: 'b', count: 5 }] });
  await mockDone(page); await expect.poll(() => page.evaluate(() => window.calls.review), { timeout: 4000 }).toBe(1);
  expect(await page.evaluate(() => localStorage.getItem('michito_review_asked'))).toContain(version);
  expect(await page.evaluate(() => JSON.parse(localStorage.getItem('michito_review_log')))).toMatchObject({ v: version, result: 'requested' });
  await page.reload(); await mockDone(page); await page.waitForTimeout(1700);
  expect(await page.evaluate(() => window.calls.review)).toBe(0); // 読み込み直しで数え直すので、2回目に呼ばれなければ0のまま
});
test('8b 設定の「App Store で評価する」：評価を書く画面へのリンクがある（1.2.3）', async ({ page }) => {
  await page.goto('/index.html'); await settings(page);
  const link = page.locator('[data-testid="review-link"]');
  await expect(link).toBeVisible();
  expect(await link.getAttribute('href')).toBe('https://apps.apple.com/jp/app/id6821862608?action=write-review');
});
test('9 5問の後の問いかけ：はい→許可→毎日20時でオン', async ({ page }) => {
  await five(page); await expect(ask(page)).toBeVisible();
  await act(page, 'reminder-ask-yes');
  await expect(page.locator('[data-testid="reminder-ask-done"]')).toBeVisible();
  const r = await page.evaluate(() => JSON.parse(localStorage.getItem('michito_reminder')));
  expect(r.on).toBe(true); expect(r.time).toBe('20:00');
});
test('10 5問の後の問いかけ：あとで→次は聞かない→3日後にもう一度聞く', async ({ page }) => {
  await five(page); await act(page, 'reminder-ask-later'); await expect(ask(page)).toHaveCount(0);
  await five(page, false); await expect(ask(page)).toHaveCount(0);
  await page.evaluate(() => { const a = JSON.parse(localStorage.getItem('michito_reminder_ask')); a.next = Date.now() - 1000; localStorage.setItem('michito_reminder_ask', JSON.stringify(a)); });
  await five(page, false); await expect(ask(page)).toBeVisible();
});
test('11 5問の後の問いかけ：今後は聞かない', async ({ page }) => {
  await five(page); await act(page, 'reminder-ask-never');
  await five(page, false); await expect(ask(page)).toHaveCount(0);
});
test('12 5問の後の問いかけ：許可しないときは iPhone の設定への案内', async ({ page }) => {
  await five(page); await act(page, 'reminder-ask-yes');
  await expect(page.locator('[data-testid="reminder-ask-denied"]')).toBeVisible();
  const r = await page.evaluate(() => JSON.parse(localStorage.getItem('michito_reminder') || 'null'));
  expect(!!(r && r.on)).toBe(false);
});

// ===== 1.2.3（11/17）：続けて学んだ日数・お知らせの挨拶と「続き」・特大の文字・途中からの再開 =====
const ymd = d => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
const daysAgo = n => { const d = new Date('2026-11-11T10:00:00'); d.setDate(d.getDate() - n); return ymd(d); };
async function answerSome(p, n) {
  await home(p); await act(p, 'open-start'); await p.locator('[data-action="start-chapter"]:visible').first().click();
  for (let k = 0; k < n; k++) {
    await p.locator('.choice-btn:not([disabled]):visible').first().click();
    if (k < n - 1) await p.locator('[data-action="next-question"]:visible').first().click();
  }
}
const hide = p => p.evaluate(() => { Object.defineProperty(document, 'hidden', { value: true, configurable: true }); document.dispatchEvent(new Event('visibilitychange')); });
test('11 続けて学んだ日数：昨日まで3日・今日も学ぶと4日・途切れたら出さない（責めない）', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-11T10:00:00') });
  await seed(page, { zerodora_history: [1, 2, 3].map(n => ({ date: daysAgo(n), sessionId: 's' + n, count: 5 })) });
  await expect(page.locator('[data-testid="home-streak"] .home-streak-text')).toHaveText('昨日まで 3日 続けて学びました');
  await five(page); await home(page);
  await expect(page.locator('[data-testid="home-streak"] .home-streak-text')).toHaveText('今日で 4日 続けて学んでいます');
  await page.evaluate(() => localStorage.clear()); await seed(page, { michito_guide_seen: true, zerodora_history: [{ date: daysAgo(3), sessionId: 'x', count: 5 }] });
  await expect(page.locator('[data-testid="home-streak"]')).toHaveCount(0);
});
test('12 お知らせの文：題は「今日の5問」・時刻に合わせた挨拶（20時はこんばんは・7時はおはよう）', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-11T10:00:00') }); await page.reload();
  await settings(page); await page.locator('[data-action="reminder-time"][data-time="20:00"]').click(); await act(page, 'toggle-reminder');
  await expect.poll(() => page.evaluate(() => window.calls.schedules.at(-1)?.[0]?.title)).toBe('今日の5問');
  expect(await page.evaluate(() => window.calls.schedules.at(-1)[0].body)).toBe('こんばんは。今日の5問、少しだけやってみませんか？');
  const t7 = page.locator('[data-action="reminder-time"][data-time="07:00"]');
  if (await t7.count()) { await t7.click(); await page.locator('[data-action="reminder-time"][data-time="20:00"]').click(); await expect.poll(() => page.evaluate(() => window.calls.schedules.at(-1)[0].body)).toMatch(/^おはようございます。/); }
});
test('13 5問の途中で閉じた日：お知らせは「続き」の文（数は14のまま）・解き終えたら元に戻る', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-11T10:00:00') }); await page.reload();
  await settings(page); await page.locator('[data-action="reminder-time"][data-time="20:00"]').click(); await act(page, 'toggle-reminder');
  await answerSome(page, 2); await hide(page);
  await expect.poll(() => page.evaluate(() => window.calls.schedules.at(-1)[0].title)).toBe('今日の5問の続き');
  expect(await page.evaluate(() => window.calls.schedules.at(-1).length)).toBe(14);
  expect(await page.evaluate(() => window.calls.schedules.at(-1)[0].body)).toBe('こんばんは。3問目から続きができます。');
});
test('14 途中からの再開：5問の2問目まで答えて閉じる→開き直すと続きから', async ({ page }) => {
  await answerSome(page, 2); await page.reload();
  await expect(page.locator('[data-action="next-question"]:visible')).toHaveCount(1); // 2問目の答えと解説が残っていて、3問目へ進める
});
test('15 文字「特大」・幅360：主な画面で横にはみ出さない', async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 740 });
  await seed(page, { michito_settings: { fontSize: 'xlarge', theme: 'sora', furigana: 'on' }, zerodora_history: [1, 2].map(n => ({ date: daysAgo(n), sessionId: 's' + n, count: 5 })) });
  const over = () => page.evaluate(() => document.documentElement.scrollWidth - document.documentElement.clientWidth);
  expect(await over(), 'ホーム').toBeLessThanOrEqual(0);
  await answerSome(page, 1); expect(await over(), '問題と解説').toBeLessThanOrEqual(0);
  await home(page); await act(page, 'mock-open'); expect(await over(), '模試の入口').toBeLessThanOrEqual(0);
  await act(page, 'mock-start'); expect(await over(), '模試').toBeLessThanOrEqual(0);
  await settings(page); expect(await over(), '設定').toBeLessThanOrEqual(0);
});

// 11/26 あなたの指摘：開発版の「本番の流れで解く」は5問ずつでなく全部続けて出し、何問中何問目かを出す
test('開発版：本番の流れで解くは全部続けて出し、何問目かを出す', async ({ page }) => {
  await dev(page);
  test.skip(await page.locator('[data-action="dev-real-flow"]').count() === 0, 'この版の確認に問題の項目がない（ボタンを出さないのが正しい）');
  await act(page, 'dev-real-flow');
  const total = await page.evaluate(() => document.querySelectorAll('[data-rv-ok]').length || 0);
  await expect(page.locator('.dev-real-progress:visible')).toContainText('1問目');
  const all = await page.locator('.question-position:visible').first().textContent();
  expect(Number((all.match(/全(\d+)問/) || [])[1])).toBeGreaterThan(5);
  await page.locator('.choice-btn:not([disabled]):visible').first().click();
  for (let i = 0; i < 5 && !(await page.locator('.dev-real-progress:visible', { hasText: '2問目' }).count()); i++) {
    for (const sel of ['[data-action="next-question"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]']) {
      const el = page.locator(sel + ':visible').first(); if (await el.count()) { await el.click(); break; }
    }
  }
  await expect(page.locator('.dev-real-progress:visible')).toContainText('2問目');
});

// 11/26 関所（ルールブック 21）：アニメ動画のある問題はすべて、画面に動画が出る。外した問題には出ない
test('アニメ動画：データにある問題は全部画面に出て、外した問題には出ない', async ({ page }) => {
  const ids = await page.evaluate(() => Object.keys(window.ANIME_SCENES || {}));
  expect(ids.length).toBeGreaterThan(0);
  test.setTimeout(240000);
  await dev(page);
  // 12/29：GitHub の Linux の WebKit は、短い画面（1〜3問の一覧）から設定へ移った最初の1回だけ、途中までしか送れない（測って確認）。いちど送って上へ戻すと、下まで送れるようになる
  const again = async () => {
    await settings(page);
    await expect.poll(async () => { await page.evaluate(() => window.scrollTo(0, 0)); await page.waitForTimeout(200); await page.evaluate(() => window.scrollTo(0, 99999)); await page.waitForTimeout(400); return page.evaluate(() => document.documentElement.scrollHeight - innerHeight - Math.round(scrollY)); }, { message: '設定の画面をいちばん下まで送れる', timeout: 10000 }).toBeLessThan(3);
    await page.evaluate(() => window.scrollTo(0, 0));
  };
  const shown = [];
  for (let i = 0; i < ids.length; i += 10) {
    const part = ids.slice(i, i + 10);
    if (i) await again();
    await page.fill('#dev-ids', part.join(' ')); await act(page, 'dev-show');
    await page.waitForTimeout(700);
    shown.push(...await page.evaluate(() => [...new Set([...document.querySelectorAll('[data-anime]')].filter(f => f.querySelector('.anime-host *')).map(f => f.getAttribute('data-anime')))]));
  }
  expect(shown.sort()).toEqual(ids.slice().sort());
  const removed = 'D-M055 D-M056 D-M057 D-M058 D-M060 D-M285 D-M316 D-M317 D-N002 D-N003 D-N010 D-N015 D-N024 D-N026 D-N029'.split(' ').filter(x => !ids.includes(x));
  await again(); await page.fill('#dev-ids', removed.join(' ')); await act(page, 'dev-show'); await page.waitForTimeout(800);
  expect(await page.locator('.dev-card').count()).toBe(removed.length);
  expect(await page.locator('[data-anime]').count()).toBe(0);
});
test('アニメの声は、次の問題へ進むと止まる・アプリを離れても止まる（初めて開いた人の1問目で、12/31）', async ({ page }) => {
  await page.evaluate(() => { window.__au = []; window.Audio = class extends EventTarget { constructor(u) { super(); this.src = u; this.paused = true; window.__au.push(this); } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } }; });
  const seen = async sel => { const el = page.locator(sel + ':visible').first(); if (await el.count()) { await el.click(); return true; } return false; };
  const toAnime = async () => { for (let i = 0; i < 12 && !(await page.locator('[data-action="anime-voice"]:visible').count()); i++) { for (const s of ['.choice-btn:not([disabled])', '[data-action="show-explanation"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]', '[data-action="next-question"]']) if (await seen(s)) break; } };
  const playing = () => page.evaluate(() => window.__au.filter(a => !a.paused).length);
  await toAnime(); await page.locator('[data-action="anime-voice"]:visible').first().click(); expect(await playing()).toBe(1);
  for (let i = 0; i < 8 && !(await page.locator('.choice-btn:not([disabled]):visible').count()); i++) { for (const s of ['[data-action="next-question"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]']) if (await seen(s)) break; }
  await expect(page.locator('.choice-btn:not([disabled]):visible').first()).toBeVisible(); expect(await playing()).toBe(0);
  await toAnime(); await page.locator('[data-action="anime-voice"]:visible').first().click(); expect(await playing()).toBe(1);
  await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true }); document.dispatchEvent(new Event('visibilitychange')); }); expect(await playing()).toBe(0);
});
test('「声つきで見る」：帯に隠れず押せて、押すとすぐ「声を止める」に変わり、続けて2度押しても止まらない（初めて開いた人の1問目で、12/31）', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => { window.__au = []; window.Audio = class extends EventTarget { constructor(u) { super(); this.src = u || ''; this.paused = true; this.duration = 10; this.currentTime = 0; window.__au.push(this); } play() { this.paused = false; return Promise.resolve(); } pause() { this.paused = true; } }; });
  const playing = () => page.evaluate(() => window.__au.filter(a => !a.paused).length);
  for (const [w, h, fontSize, theme] of [[390, 844, 'standard', 'sora'], [360, 640, 'xlarge', 'yoru'], [320, 568, 'xlarge', 'yawaraka']]) for (const right of [true, false]) {
    const tag = [w, fontSize, theme, right ? '正解' : '不正解'].join(' ');
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/style.css');   // アプリの外で記録を消す（アプリの中で消すと、閉じるときに途中の記録が書き戻る）
    await page.evaluate(s => { localStorage.clear(); localStorage.setItem('michito_settings', JSON.stringify(s)); }, { fontSize, theme, furigana: 'on' }); await page.goto('/');
    const plain = () => page.evaluate(() => { const e = document.querySelector('.question-text'); if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('rt,rp').forEach(r => r.remove()); return c.textContent.trim(); });
    await expect(page.locator('.choice-btn:visible').first()).toBeVisible();
    const text = await plain(), q = data.find(x => x.question === text); expect(q, tag + text).toBeTruthy();
    await page.locator('.choice-btn:visible').nth(right ? q.correct : 1 - q.correct).click();
    for (let i = 0; i < 5 && !(await page.locator('.av-v:visible').count()); i++) for (const a of ['skip-reflection', 'select-mood', 'next-after-reflection', 'show-explanation']) { const el = page.locator(`[data-action="${a}"]:visible`).first(); if (await el.count()) { await el.click(); break; } }
    const btn = page.locator('.av-v:visible').first(); await expect(btn, tag).toContainText('声つきで見る');
    expect(await page.evaluate(() => window.__au.length), tag + '：先に読み込む').toBeGreaterThan(0); expect(await playing(), tag + '：勝手に鳴らさない').toBe(0);
    await btn.evaluate(e => e.scrollIntoView({ block: 'center' }));
    const box = () => page.evaluate(() => [...document.querySelectorAll('.av-v,.av-r')].filter(e => e.offsetParent).slice(0, 2).map(e => { const r = e.getBoundingClientRect(), t = document.elementFromPoint(r.left + r.width / 2, r.top + r.height / 2), s = e.querySelector('span').getBoundingClientRect(); return { on: !!t && e.contains(t), h: r.height, cut: Math.max(r.left - s.left, s.right - r.right, r.right - innerWidth, -r.left) }; }));
    for (const b of await box()) { expect(b.on, tag + '：帯に隠れない').toBe(true); expect(b.h, tag).toBeGreaterThanOrEqual(44); expect(b.cut, tag + '：文字が切れない').toBeLessThanOrEqual(0); }
    await btn.click(); await expect(btn, tag).toContainText('声を止める'); expect(await playing(), tag).toBe(1);
    await page.waitForTimeout(700); await btn.click(); expect(await playing(), tag).toBe(0); await btn.evaluate(e => { e.click(); e.click(); }); await expect(btn, tag).toContainText('声を止める'); expect(await playing(), tag + '：続けて2度押しても止まらない').toBe(1);
    for (const b of await box()) expect(b.cut, tag + '：文字が切れない').toBeLessThanOrEqual(0);
    await page.waitForTimeout(700); await btn.click(); await expect(btn, tag).toContainText('声つきで見る'); expect(await playing(), tag + '：もう一度押すと止まる').toBe(0);
    await btn.click(); expect(await playing(), tag).toBe(1); await page.locator('.av-r:visible').first().click(); expect(await playing(), tag + '：「もう一度見る」で前の声を止める').toBe(0); await expect(btn, tag).toContainText('声つきで見る');
  }
});
test('先に読み込んだ声を手放す：10問解いても、残る音は1つまで（残すとメモリが増え、やがて鳴らなくなる。12/31）', async ({ page }) => {
  test.setTimeout(120000);
  await page.addInitScript(() => { window.__au = []; const A = window.Audio; window.Audio = function (u) { const a = new A(u); window.__au.push(a); return a; }; });
  await page.reload();
  const live = () => page.evaluate(() => window.__au.filter(a => a.getAttribute('src')).length);
  for (let n = 0; n < 6 && (n < 2 || await page.evaluate(() => window.__au.length) < 3); n++) { await five(page); await expect.poll(live).toBeLessThanOrEqual(1); }
  expect(await page.evaluate(() => window.__au.length)).toBeGreaterThanOrEqual(3);
});
test('16 通知の時刻は3つまで選べる：2つ選ぶと1日2件ずつ、4つ目は選べず案内が出る（12/2 1.2.11）', async ({ page }) => {
  await page.clock.install({ time: new Date('2026-11-11T10:00:00') }); await page.reload();
  await settings(page); await page.locator('[data-action="reminder-time"][data-time="20:00"]').click(); await act(page, 'toggle-reminder');
  await page.locator('[data-action="reminder-time"][data-time="11:00"]').click();
  await expect.poll(() => page.evaluate(() => window.calls.schedules.at(-1).length)).toBe(28);
  expect(await page.evaluate(() => new Date(window.calls.schedules.at(-1)[0].at).getHours())).toBe(11);
  await page.locator('[data-action="reminder-time"][data-time="07:00"]').click();
  await expect.poll(() => page.evaluate(() => window.calls.schedules.at(-1).length)).toBe(41);
  await page.locator('[data-action="reminder-time"][data-time="06:00"]').click();
  await expect(page.locator('[data-action="reminder-time"][aria-pressed="true"]')).toHaveCount(3);
  await expect(page.getByText('時刻は3つまで選べます')).toBeVisible();
});

// 1.2.13（12/4 あなたの決定）：仮免の学科の日・あと○日・結果
const shift = n => { const d = new Date(); d.setDate(d.getDate() + n); return ymd(d); };
// 12/5 開発版 53 の指摘：前は日付を page.fill で直接入れていて、本物の操作（押して選ぶ）を通っていなかった。
// いまは暦のボタンを指で押す（tap）。月をまたぐときは「次の月」「前の月」も押す。
async function pickExamDay(p, v) {
  await p.evaluate(() => { window.__clicks = []; if (!window.__clickLog) { window.__clickLog = 1; document.addEventListener('click', e => { const t = e.target.closest('[data-action]'); window.__clicks.push(t ? t.getAttribute('data-action') + (t.dataset.date ? ':' + t.dataset.date : '') : String(e.target.className)); }, true); } });
  await p.locator('[data-action="exam-open"]:visible').first().tap();
  await expect(p.locator('[data-testid="exam-cal"]')).toBeVisible();
  // 1回押したら1回だけ反応すること（次の画面の暦の日が勝手に選ばれない）
  await p.waitForTimeout(400);
  expect(await p.evaluate(() => window.__clicks)).toEqual(['exam-open']);
  // まだ日を入れていないときだけ「決める」は押せない（日を変えるときは前の日が選ばれた状態で開く）
  if (!(await p.evaluate(() => { try { return !!JSON.parse(localStorage.getItem('michito_exam')).karimen.date; } catch (e) { return false; } }))) await expect(p.locator('[data-action="exam-save"]')).toBeDisabled();
  else await expect(p.locator('[data-testid="exam-pick-show"]')).toContainText('選んだ日');
  const want = (+v.slice(0, 4)) + '年' + (+v.slice(5, 7)) + '月';
  for (let i = 0; i < 14; i++) {
    const shown = (await p.locator('[data-testid="exam-cal-month"]').textContent()).trim();
    if (shown === want) break;
    const [sy, sm] = shown.match(/\d+/g).map(Number);
    await p.locator('[data-action="' + ((sy * 12 + sm) < (+v.slice(0, 4) * 12 + +v.slice(5, 7)) ? 'exam-month-next' : 'exam-month-prev') + '"]').tap();
  }
  await p.locator('[data-action="exam-day"][data-date="' + v + '"]').tap();
  await expect(p.locator('[data-testid="exam-pick-show"]')).toContainText('選んだ日');
  await p.locator('[data-action="exam-save"]').tap();
}
// 挨拶の枠（home-hero）の大きさが、試験のカードを入れても変わらず、カードが枠の中に収まること（12/5 あなたの指摘）
// 12/5 あなたの指摘（開発版 54）：「合格した」が白地に白文字で読めなかった → 画面のボタンの文字と地の色の差（コントラスト比）を測る
async function buttonsReadable(p) {
  const bad = await p.evaluate(() => {
    const rgb = c => (c.match(/[\d.]+/g) || []).map(Number);
    const lum = ([r, g, b]) => { const f = v => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
    // 地の色：グラデーションなら全部の色、ふつうの色ならその色（半透明は親へ）。写真の地は測れないので外す
    const bg = e => { for (; e; e = e.parentElement) { const cs = getComputedStyle(e), gi = cs.backgroundImage;
      if (gi && gi.includes('gradient')) return (gi.match(/rgba?\([^)]*\)/g) || []).map(rgb).filter(c => c[3] === undefined || c[3] > 0.5);
      if (gi && gi.includes('url(')) return null;
      const c = rgb(cs.backgroundColor); if (c.length >= 3 && (c[3] === undefined || c[3] > 0.5)) return [c]; } return [[255, 255, 255]]; };
    const out = [];
    document.querySelectorAll('button, .btn-pill, a').forEach(b => {
      const r = b.getBoundingClientRect(), t = (b.textContent || '').trim(); if (!r.width || !t) return;
      const bs = bg(b); if (!bs || !bs.length) return;
      const L1 = lum(rgb(getComputedStyle(b).color)), k = Math.min(...bs.map(c => { const L2 = lum(c); return (Math.max(L1, L2) + 0.05) / (Math.min(L1, L2) + 0.05); }));
      if (k < 3) out.push(t.slice(0, 12) + ':' + k.toFixed(1));
    });
    return out;
  });
  expect(bad).toEqual([]);
}
async function heroUnchanged(p) {
  const h = await p.evaluate(() => {
    const hero = document.querySelector('.home-hero'), c = hero.querySelector('.exam-chip');
    const a = hero.getBoundingClientRect().height; const keep = c.outerHTML; const ph = document.createElement('i'); c.replaceWith(ph);
    const b = hero.getBoundingClientRect().height; ph.replaceWith(c);
    const cr = c.getBoundingClientRect(), hr = hero.getBoundingClientRect();
    return { a, b, inside: cr.bottom <= hr.bottom + 0.5 && cr.top >= hr.top };
  });
  expect(h.inside).toBe(true);
  const ov = await p.evaluate(() => { const c = document.querySelector('.home-hero .exam-chip').getBoundingClientRect(); const r = document.createRange(); r.selectNodeContents(document.querySelector('.home-greeting')); return [...r.getClientRects()].some(x => x.width > 0 && x.right > c.left - 7 && x.left < c.right && x.bottom > c.top && x.top < c.bottom); });
  expect(ov).toBe(false);
  await buttonsReadable(p);
  const under = await p.evaluate(() => { const c = document.querySelector('.home-hero .exam-chip').getBoundingClientRect(), t = document.querySelector('.today-card'); return t ? c.bottom <= t.getBoundingClientRect().top : true; });
  expect(under).toBe(true);
  expect(Math.abs(h.a - h.b)).toBeLessThan(1);
}
test('17 試験の日：暦を押して入れるとホームに「あと○日」、今日なら応援、消せる（1.2.13）', async ({ page }) => {
  const card = page.locator('.home-hero [data-testid="exam-card-karimen"]');
  await expect(card).toContainText('試験日');
  await heroUnchanged(page);
  await page.screenshot({ path: 'test-results/exam-home-empty.png' });
  await pickExamDay(page, shift(10));
  await expect(card).toContainText('あと 10 日');
  await heroUnchanged(page);
  await page.screenshot({ path: 'test-results/exam-home-10days.png' });
  await pickExamDay(page, shift(40));
  await expect(card).toContainText('あと 40 日');
  await pickExamDay(page, shift(0));
  await expect(card).toContainText('今日が試験');
  await heroUnchanged(page);
  await page.locator('[data-action="exam-open"]:visible').first().tap();
  await page.screenshot({ path: 'test-results/exam-calendar.png' });
  await page.locator('[data-action="exam-clear"]').tap();
  await expect(card).toContainText('試験日');
});
test('18 試験の結果：合格はお祝い（評価の窓は出さない・12/5 の決定）、まだは解き直しへ（1.2.13）', async ({ page }) => {
  const card = page.locator('.home-hero [data-testid="exam-card-karimen"]');
  await pickExamDay(page, shift(-1));
  await expect(card).toContainText('結果を入れる');
  await heroUnchanged(page);
  await page.screenshot({ path: 'test-results/exam-home-result.png' });
  await card.tap();
  await expect(page.locator('h1')).toContainText('どうでしたか？');
  await buttonsReadable(page);
  await page.screenshot({ path: 'test-results/exam-result-view.png' });
  await page.locator('[data-action="exam-notyet"]').tap();
  await expect(page.locator('[data-action="open-mistakes"]:visible')).toHaveCount(1);
  await page.locator('[data-action="open-mistakes"]:visible').tap();
  await expect(page.locator('h1')).not.toContainText('おつかれさまでした');
  expect(await page.evaluate(() => window.calls.review)).toBe(0);
  await home(page);
  await pickExamDay(page, shift(-1));
  await card.tap();
  await page.locator('[data-action="exam-pass"]').tap();
  await expect(page.locator('h1')).toContainText('合格おめでとうございます');
  expect(await page.evaluate(() => window.calls.review)).toBe(0);
  await page.locator('[data-action="exam-pass-close"]').tap();
  await page.waitForTimeout(1800);
  expect(await page.evaluate(() => window.calls.review)).toBe(0);
  await expect(card).toContainText('合格');
  await heroUnchanged(page);
  await page.screenshot({ path: 'test-results/exam-home-pass.png' });
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('michito_exam')));
  expect(saved.karimen.result).toBe('pass');
});
// 12/5 あなたの指摘：続けて学んだ日（ホームの挨拶の下）が出ている人でも、挨拶の枠の大きさが変わらないこと
test('19 試験の日：続けて学んだ日が出ていても挨拶の枠の大きさは同じ（1.2.13）', async ({ page }) => {
  await page.evaluate(([a, b]) => { localStorage.setItem('zerodora_history', JSON.stringify([{ date: a, sessionId: 'x', count: 5 }, { date: b, sessionId: 'y', count: 5 }])); }, [shift(-1), shift(-2)]);
  await page.reload();
  await expect(page.locator('.home-hero .home-streak')).toBeVisible();
  const card = page.locator('.home-hero [data-testid="exam-card-karimen"]');
  await heroUnchanged(page);
  await page.screenshot({ path: 'test-results/exam-home-streak-empty.png' });
  await pickExamDay(page, shift(12));
  await expect(card).toContainText('あと 12 日');
  await heroUnchanged(page);
  await pickExamDay(page, shift(-1));
  await expect(card).toContainText('結果を入れる');
  await heroUnchanged(page);
  await page.screenshot({ path: 'test-results/exam-home-streak-result.png' });
});

test('28 ホームの絵と高さ：全部の枠に新しい風景が出て、最初の画面に「間違い問題」が見えず、送ると押せる（12/30）', async ({ page }) => {
  for (const [w, h] of [[393, 852], [440, 880], [375, 667], [412, 915]]) for (const theme of ['sora', 'yoru']) {
    await page.setViewportSize({ width: w, height: h });
    await page.goto('/');
    await page.evaluate(t => localStorage.setItem('michito_settings', JSON.stringify({ theme: t, fontSize: 'standard', furigana: 'on' })), theme);
    await page.reload(); await page.waitForSelector('.home-hero'); await page.waitForTimeout(600);
    const m = await page.evaluate(() => {
      const tab = document.querySelector('.tabbar').getBoundingClientRect().top, cards = [...document.querySelectorAll('.today-card')];
      return { tab, menu: document.querySelector('.menu-item').getBoundingClientRect().top, last: cards.at(-1).getBoundingClientRect().bottom, n: cards.length,
        paint: document.querySelectorAll('.today-card svg.scene--paint').length, hero: document.querySelectorAll('.home-hero svg.scene--paint').length,
        kinds: new Set(cards.map(c => c.querySelector('svg.scene').dataset.scene)).size, wide: document.documentElement.scrollWidth - innerWidth };
    });
    // 12/30：風景は画像（home/）を貼る。その場で描くと Android 13〜16 の端末が止まった。画像が本当に読めることも確かめる
    const pics = await page.evaluate(() => Promise.all([...document.querySelectorAll('svg.scene--paint')].map(async s => {
      const h = s.querySelector('image')?.getAttribute('href'), i = new Image(); i.src = h || 'x';
      try { await i.decode(); } catch (e) { return h + ' が読めない'; }
      return i.naturalWidth + 'x' + i.naturalHeight + (s.querySelector('path,filter') ? ' その場で描いている' : '');
    })));
    expect(new Set(pics)).toEqual(new Set(['1200x660']));
    expect(m.paint).toBe(m.n); expect(m.hero).toBe(1); expect(m.kinds).toBe(m.n); expect(m.wide).toBeLessThanOrEqual(0);
    expect(m.menu).toBeGreaterThanOrEqual(m.tab); expect(m.last).toBeLessThanOrEqual(m.tab);
  }
  await page.locator('[data-action="open-mistakes"]').first().click();
  await expect(page.locator('.home-hero')).toHaveCount(0);
});
test('20 初めて開いた人：使い方を先に出さずアニメ動画の1問目→途中で閉じても続き→5問の後に「ミチトの使い方を見る」→2回目からはホーム（1.2.14）', async ({ page }) => {
  const step = async () => {
    for (const sel of ['.choice-btn:not([disabled])', '[data-action="next-question"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]']) {
      const el = page.locator(sel + ':visible').first(); if (await el.count()) { await el.tap(); return sel; }
    }
    return null;
  };
  await expect(page.locator('.guide-screen')).toHaveCount(0);
  await expect(page.locator('.choice-btn:visible').first()).toBeVisible();
  await expect(page.locator('[data-testid="first-hint"]')).toBeVisible();
  // 12/11 あなたの決定：最初の5問は車や人が動くアニメ動画の5問に固定（この順）
  const firstIds = await page.evaluate(() => { for (const k of Object.keys(localStorage)) { try { const v = JSON.parse(localStorage.getItem(k)); if (v && v.session && v.session.questions) return v.session.questions.slice(0, 5).map(q => q.id); } catch (e) {} } return null; });
  expect(firstIds).toEqual(['D-C035', 'D-C009', 'D-C151', 'D-C153', 'D-C154']);
  // 1問目に答えて次へ進んでから閉じる→開き直すと続きの設問から
  await step();
  for (let i = 0; i < 6 && !(await page.locator('.choice-btn:not([disabled]):visible').count()); i++) await step();
  const before = await page.locator('.question-text').first().textContent();
  await page.reload();
  await expect(page.locator('.guide-screen')).toHaveCount(0);
  await expect(page.locator('.choice-btn:visible').first()).toBeVisible();
  expect(await page.locator('.question-text').first().textContent()).toBe(before);
  for (let i = 0; i < 60 && !(await page.locator('.screen--result').count()); i++) await step();
  await expect(page.locator('.screen--result')).toBeVisible();
  const offer = page.locator('[data-testid="first-guide-offer"]');
  await expect(offer).toBeVisible();
  await offer.tap();
  await expect(page.locator('.guide-screen')).toBeVisible();
  await page.locator('[data-action="guide-done"]:visible').first().tap();
  await page.reload();
  await expect(page.locator('.guide-screen')).toHaveCount(0);
  await expect(page.locator('.choice-btn:visible')).toHaveCount(0);
  await five(page);
  await expect(page.locator('[data-testid="first-guide-offer"]')).toHaveCount(0);
});

test('21 評価のボタン：5問の終わり（正答率で選ばない・2日目から・7日あける・押したら出さない）と合格の画面（1.2.16）', async ({ page }) => {
  const btn = page.locator('[data-testid="review-link-result"]');
  const shift = n => { const d = new Date(); d.setDate(d.getDate() + n); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
  await five(page); await expect(btn).toHaveCount(0);                       // 初日は出さない
  const key = await page.evaluate(() => Object.keys(localStorage).find(k => /history/.test(k)));
  const hist = await page.evaluate(k => JSON.parse(localStorage.getItem(k)), key);
  await seed(page, { [key]: [{ ...hist[0], date: shift(-1) }, ...hist] });
  await five(page); await expect(btn).toBeVisible();
  const y = await page.evaluate(() => { const r = s => { const b = document.querySelector(s).getBoundingClientRect(); return [b.top, b.bottom, b.width, b.height]; }; return [r('[data-testid="review-link-result"]'), r('[data-action="start-same-chapter"]')]; });
  expect(y[1][0] - y[0][1]).toBeGreaterThanOrEqual(8); expect(Math.abs(y[0][2] - y[1][2])).toBeLessThan(1); expect(Math.abs(y[0][3] - y[1][3])).toBeLessThan(2);
  expect(await btn.evaluate(b => getComputedStyle(b).textDecorationLine)).toBe('none');
  await expect(btn).toHaveAttribute('href', /id6821862608\?action=write-review$/);
  await buttonsReadable(page);
  await btn.scrollIntoViewIfNeeded(); await page.screenshot({ path: 'test-results/review-result.png', fullPage: true });
  await seed(page, { michito_review_button: { shown: shift(-3) } }); await five(page); await expect(btn).toHaveCount(0);
  await seed(page, { michito_review_button: { shown: shift(-7) } }); await five(page); await expect(btn).toBeVisible();
  const [pop] = await Promise.all([page.context().waitForEvent('page'), btn.tap()]); await pop.close();
  await five(page, false); await expect(btn).toHaveCount(0);
  await home(page); await seed(page, { michito_exam: { karimen: { date: shift(-1) } } });
  await page.locator('.home-hero [data-testid="exam-card-karimen"]').tap(); await page.locator('[data-action="exam-pass"]').tap();
  await expect(page.locator('[data-testid="review-link-pass"]')).toBeVisible();
  const z = await page.evaluate(() => [document.querySelector('[data-testid="review-link-pass"]').getBoundingClientRect().bottom, document.querySelector('[data-action="exam-pass-close"]').getBoundingClientRect().top]);
  expect(z[1]).toBeGreaterThan(z[0]);
  await buttonsReadable(page); await page.screenshot({ path: 'test-results/review-pass.png' });
  await page.locator('[data-action="exam-pass-close"]').tap(); await expect(page.locator('.home-hero')).toBeVisible();
});

// 12/31 あなたの指摘：「よる」で、標識一覧の選んでいないボタンが白地に白い文字で読めなかった（決めていない色の名前を使い、白に落ちていた）
test('配色：決めていない色の名前を使っていない・標識一覧と覚え方のボタンの字がどの配色でも読める', async ({ page }) => {
  const css = fs.readFileSync('style.css', 'utf8') + fs.readFileSync('app.js', 'utf8');
  for (const n of ['--card', '--line', '--accent-soft']) expect(new RegExp('var\\(' + n + '\\s*[,)]').test(css), n + ' は決めていない色の名前').toBe(false);
  const ratio = sel => page.locator(sel).evaluateAll(els => Math.min(...els.map(e => { const p = c => c.match(/[\d.]+/g).map(Number), L = c => { const f = x => { x /= 255; return x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4; }; return .2126 * f(c[0]) + .7152 * f(c[1]) + .0722 * f(c[2]); }; let n = e, b; do { b = p(getComputedStyle(n).backgroundColor); n = n.parentElement; } while (b[3] === 0 && n); const x = L(p(getComputedStyle(e).color)), y = L(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); })));
  await page.goto('/');
  for (const theme of ['sora', 'yawaraka', 'yoru']) {
    await page.evaluate(t => { localStorage.setItem('michito_guide_seen', 'true'); localStorage.setItem('michito_settings', JSON.stringify({ theme: t, fontSize: 'standard', furigana: 'on' })); }, theme);
    await page.reload();
    await page.locator('[data-action="open-signs"]').first().click();
    expect(await ratio('.sign-tab:not(.is-active)'), theme + ' 選んでいないボタン').toBeGreaterThan(4.5);
    await page.locator('[data-action="open-tips"]').first().click();
    await page.locator('[data-action="tips-start"]').click();
    expect(await ratio('.tips-one'), theme + ' 覚え方の一言').toBeGreaterThan(4.5);
    for (let i = 0; i < 6 && !(await page.locator('.tips-ox-btn').count()); i++) await page.locator('[data-action^="tips-"]').first().click();
    expect(await ratio('.tips-ox-btn'), theme + ' ○×ボタン').toBeGreaterThan(4.5);
  }
});

test('更新のお知らせ：Android でも iPhone と同じカードがホームに出て、「あとで」で同じ版は出なくなる', async ({ page }) => {
  await page.addInitScript(() => { window.michitoPlatform = 'android'; window.michitoStoreUpdate = () => Promise.resolve('99'); localStorage.setItem('michito_guide_seen', 'true'); });
  await page.goto('/index.html');
  const card = page.locator('.update-notice', { hasText: '新しい版があります' });
  await expect(card).toBeVisible();
  await expect(card.locator('a.btn-pill')).toHaveText('Google Play を開く');
  await expect(card.locator('a.btn-pill')).toHaveAttribute('href', /play\.google\.com\/store\/apps\/details/);
  await card.locator('[data-action="dismiss-update"]').click();
  await expect(card).toHaveCount(0);
  await page.reload(); await page.waitForTimeout(500);
  await expect(card).toHaveCount(0);
});
