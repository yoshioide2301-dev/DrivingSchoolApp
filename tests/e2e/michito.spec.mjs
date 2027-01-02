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
  expect(Number((all.match(/全(\d+)問/) || [])[1])).toBeGreaterThan(1);   // 12/24 本免のアニメの版は2問だけ（続けて2問目まで出れば足りる）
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
  const ids = await page.evaluate(() => Object.keys(window.ANIME_SCENES || {}).filter(id => !/^HZ-/.test(id)));   // 危険予測（HZ-）は問題の画面でなく答え合わせで動く → 23 で確かめる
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
  // 12/30 本免の試験の日を入れた：仮免に合格するとホームは本免になり、札は本免の試験日。仮免に戻すと合格の札が残っている
  await expect(page.locator('.home-hero [data-testid="exam-card-honmen"]')).toContainText('試験日');
  await heroUnchanged(page);
  await page.locator('[data-testid="stage-karimen"]').tap();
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
    expect(m.menu).toBeGreaterThanOrEqual(m.tab - 1); expect(m.last).toBeLessThanOrEqual(m.tab);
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

// 12/11 本免（開発版だけ）：確認の一覧から章を選ぶ → 本番と同じ画面で解く → 解説に教則の根拠と引用が出る。開発版でないときは一覧に出ない
const hctx = {}; vm.runInNewContext(fs.readFileSync('questions/honmen-dev.js', 'utf8') + ';this.all=HONMEN_DEV;this.slots=HONMEN_SLOTS', hctx);
const honmen = Array.from(hctx.all);
test('21 本免の開発版：1問ずつ確認（本番の流れで解くと本免の1問目、解説に引用と OK・指摘の欄）', async ({ page }) => {
  // 12/13 あなたの依頼：章ごとの「解く」をやめ、196問を1問ずつの確認の項目にした
  expect(new Set(honmen.map(q => q.id)).size).toBe(honmen.length);
  expect(honmen.every(q => (q.correct === 0 || q.correct === 1) && q.ref && q.quote)).toBe(true);
  // 12/17 模試2回分の180枠：抜け・重複なし。仮免の分は ID が本番の問題にある
  const slots = Array.from(hctx.slots), kc = {}; vm.runInNewContext(fs.readFileSync('questions/questions.js', 'utf8') + ';this.q=questions', kc);
  const kari = new Set(Array.from(kc.q).filter(q => q.reviewStatus === 'reviewed').map(q => q.id)), hid = new Set(honmen.map(q => q.id));
  expect(new Set(slots.map(x => x.slot)).size).toBe(180); expect(new Set(slots.map(x => x.id)).size).toBe(180);
  expect(slots.filter(x => !(x.id.startsWith('D-') ? kari : hid).has(x.id))).toEqual([]);
  // 12/26：確認の一覧は危険予測がある間そちらに替わる（1.9.6〜）。文章問題の流れはここで確かめ続けるので、このテストだけ危険予測を空にして開き直す。危険予測は 23 で確かめる
  await page.route('**/questions/honmen-hazard.js*', r => r.fulfill({ contentType: 'text/javascript', body: 'var HONMEN_HAZARD = [];' }));
  await page.reload();
  await settings(page);
  await expect(page.locator('[data-action="dev-honmen"]')).toHaveCount(0);
  await dev(page);
  await expect(page.locator('[data-action="dev-honmen"]')).toHaveCount(0);
  // 12/23 本免のアニメを確かめる版：確認の一覧はアニメの入った本免の問題だけ
  const ac = {}; vm.runInNewContext(['anime', 'honmen-anime'].map(f => fs.readFileSync('questions/' + f + '.js', 'utf8')).join(';') + ';this.s=ANIME_SCENES', ac);
  // 12/24 1.9.3：OK 済みのアニメ（app.js の animeOkDone）は一覧から外す。アプリと同じ一覧を読む
  const okDone = JSON.parse((fs.readFileSync('app.js', 'utf8').match(/var animeOkDone = (\[[^\]]*\])/) || [0, '[]'])[1]);
  const animeH = honmen.filter(q => ac.s[q.id] && okDone.indexOf(q.id) < 0);
  expect(animeH.length).toBeGreaterThan(0);
  await expect(page.locator('[data-rv-ok^="hq-"]')).toHaveCount(animeH.length);
  // 12/13 あなたの指摘：本免の「見る」で『見つからない番号』になり解けなかった
  await page.locator(`[data-rv-key="hq-${animeH[0].id}"]`).first().click();
  await expect(page.locator('.screen-lead').first()).not.toContainText('見つからない');
  await expect(page.locator('.screen-lead').first()).toContainText('1問');
  // 12/28 GitHub（Linux）の WebKit だけ、長い画面の途中を押して次へ進むとスクロールの上限が前の画面のまま残る（1.9.10 でも同じ。Windows の WebKit と、あなたの iPhone では起きていない）→読み込み直してから続ける
  await page.reload();
  // 開発モードは入ったまま（5回押すと切れる）。設定を開き直すだけ
  await settings(page); await expect(page.locator('.dev-panel')).toBeVisible();
  await page.locator('[data-action="dev-real-flow"]').first().click();
  const q0 = animeH[0];
  // 12/24 本免の問題はふりがなが付くので、読み（rt）を除いた文で比べる
  await expect.poll(() => page.evaluate(() => { const e = document.querySelector('.question-text'); if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('rt,rp').forEach(r => r.remove()); return c.textContent; })).toContain(q0.question.slice(0, 12));
  await page.locator('.choice-btn:not([disabled]):visible').first().click();
  for (let i = 0; i < 4 && !(await page.locator('.legal-basis:visible').count()); i++) {
    for (const sel of ['[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]', '[data-action="show-explanation"]']) {
      const el = page.locator(sel + ':visible').first(); if (await el.count()) { await el.click(); break; }
    }
  }
  const plain = sel => page.evaluate(sel => { const e = [...document.querySelectorAll(sel)].find(x => x.offsetParent); if (!e) return ''; const c = e.cloneNode(true); c.querySelectorAll('rt,rp').forEach(r => r.remove()); return c.textContent; }, sel);   // 12/24 ふりがなを除いた文
  await expect.poll(() => plain('.legal-basis')).toContain(q0.ref);
  await expect.poll(() => plain('.legal-quote')).toContain(q0.quote.slice(0, 15));
  await expect(page.locator(`[data-rv-ok="hq-${q0.id}"]`)).toHaveCount(1);
  await expect(page.locator(`[data-rv-note="hq-${q0.id}"]`)).toHaveCount(1);
  // 解説にアニメ動画が出て、絵が描かれている
  await expect(page.locator('.explain-anime:visible svg').first()).toBeVisible({ timeout: 8000 });
  // 12/24 1.9.5 あなたの指摘：🔊 を押したら、声が出ている間はボタンの色と文が変わる（本物のタップで。声の再生が止められても一度はオンになるかを見る）
  await page.evaluate(() => { window.__voiceOn = false; new MutationObserver(() => { if (document.querySelector('.anime-voice.is-on')) window.__voiceOn = true; }).observe(document.body, { subtree: true, attributes: true, attributeFilter: ['class'] }); });
  await page.locator('.explain-anime:visible .anime-voice').first().tap().catch(() => page.locator('.explain-anime:visible .anime-voice').first().click());
  await expect.poll(() => page.evaluate(() => window.__voiceOn)).toBe(true);
});

test('22 評価のボタン：5問の終わり（正答率で選ばない・2日目から・7日あける・押したら出さない）と合格の画面（1.2.16）', async ({ page }) => {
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

// 12/26 本免の危険予測：確認の一覧から「解く」→ 3問に答える → 答え合わせ（全部正解で2点、1つでもまちがうと0点）。10場面とも絵と真上の図が出る
test('23 本免の危険予測：答え合わせまで本物のタップで進み、点数・絵・真上の図が出る', async ({ page }) => {
  const c = {}; vm.runInNewContext(fs.readFileSync('questions/honmen-hazard.js', 'utf8') + ';this.h=HONMEN_HAZARD', c);
  const all = Array.from(c.h); expect(all.length).toBeGreaterThanOrEqual(10);
  for (const h of all) { expect(h.q.length).toBe(3); expect(h.a.length).toBe(3); expect(fs.existsSync(h.qImg)).toBe(true); expect(fs.existsSync(h.aIm.match(/src="([^"]+)"/)[1])).toBe(true); expect(h.topSvg).toContain('<svg'); }
  await dev(page);
  const ids = await page.locator('[data-action="dev-hazard"]').evaluateAll(x => x.map(e => e.dataset.hz)); expect(ids.length).toBeGreaterThanOrEqual(9);
  for (const id of ids) {
    const h = all.find(x => x.id === id);
    await page.locator(`[data-hz="${id}"]`).first().tap();
    await expect(page.locator('[data-action="hz-check"]')).toBeDisabled();
    for (const miss of [false, true]) {
      for (let k = 0; k < 3; k++) await page.locator(`[data-action="hz-pick"][data-k="${k}"][data-v="${(miss && k === 0 ? !h.a[k].ok : h.a[k].ok) ? 1 : 0}"]`).tap();
      await page.locator('[data-action="hz-check"]').tap();
      await expect(page.locator('.hz-score')).toContainText(miss ? '0点' : '3問とも正解：2点');
      await expect.poll(() => page.locator('.hz-im img').first().evaluate(i => i.complete && i.naturalWidth > 0)).toBe(true);
      await expect(page.locator('.hz-top svg')).toBeVisible();
      if (!miss) {   // 12/27 解説アニメ：動く・声のファイルがあり、「声つきで見る」で鳴り始める・画面を離れると止まる
        const host = page.locator(`[data-anime="${id}"] .anime-host`); await expect(host.locator('svg')).toBeVisible();
        const f0 = await host.innerHTML(); await expect.poll(async () => (await host.innerHTML()) !== f0).toBe(true);
        expect(fs.existsSync(`audio/anime/${id}.m4a`)).toBe(true);
        await page.evaluate(() => { window.__au = []; const P = HTMLMediaElement.prototype, p0 = P.play, p1 = P.pause; P.play = function () { this.__p = 0; window.__au.push(this); return p0.call(this); }; P.pause = function () { this.__p = (this.__p || 0) + 1; return p1.call(this); }; });
        await page.locator('.anime-voice').tap(); expect(await page.evaluate(() => window.__au.at(-1).src)).toContain(`audio/anime/${id}.m4a`);
        await page.locator('[data-action="hz-retry"]').tap(); expect(await page.evaluate(() => window.__au.at(-1).__p)).toBeGreaterThan(0); continue;
      }
      if (!miss) await page.locator('[data-action="hz-retry"]').tap();
    }
    await page.locator('[data-action="dev-review-back"]').first().tap();
  }
});

// 12/27 本免の模試：90問＋危険予測5場面を本物のタップで解く。採点（危険予測は3つとも正しくて2点）・途中保存・時間切れ・復習・仮免の記録に触れないこと
test('24 本免の模試：途中保存・採点・時間切れ・復習が正しく、仮免の記録は変わらない', async ({ page }) => {
  test.setTimeout(180000);
  const c = {}; for (const f of ['questions', 'honmen-dev', 'honmen-hazard', 'honmen-mock']) vm.runInNewContext(fs.readFileSync(`questions/${f}.js`, 'utf8') + ';try{this.Q=questions}catch(e){};try{this.D=HONMEN_DEV;this.S=HONMEN_SLOTS}catch(e){};try{this.H=HONMEN_HAZARD}catch(e){};try{this.M=HONMEN_MOCK}catch(e){}', c);
  const by = {}; [...c.Q, ...c.D].forEach(q => { by[q.id] = q; }); const hz = {}; [...c.H].forEach(h => { hz[h.id] = h; });
  // 組み分け：2回とも90問＋5場面、章の数は警察庁の出題基準どおり、重なりなし
  expect(new Set([...c.M].flatMap(m => [...m.text])).size).toBe(180); expect(new Set([...c.M].flatMap(m => [...m.hazard])).size).toBe(10);
  for (const m of c.M) { const n = {}; [...m.text].forEach(id => { const k = [...c.S].find(s => s.id === id).slot.match(/^H(\d+)/)[1]; n[k] = (n[k] || 0) + 1; }); expect(n).toEqual({ 1: 12, 4: 11, 5: 35, 6: 10, 7: 7, 8: 11, 10: 3, 11: 1 }); expect(m.hazard.length).toBe(5); }
  const kari = () => page.evaluate(() => JSON.stringify(Object.keys(localStorage).filter(k => /mistake|progress|history|michito_mock/.test(k)).sort().map(k => [k, localStorage.getItem(k)])));
  const ses = () => page.evaluate(() => JSON.parse(localStorage.getItem('michito_honmen_mock_session')));
  const tap = (a, x = '') => page.locator(`[data-action="${a}"]${x}`).first().tap();
  const reopen = async () => { await page.reload(); await expect(page.locator('#hm-timer')).toBeVisible(); };
  // 12/28 1.9.12：確認の一覧から模試を外したので、利用者と同じく本免のホームの「模試に挑戦」から開く
  const openHm = async () => { await home(page); await page.locator('[data-stage="honmen"]').first().tap(); await tap('hm-setup'); };
  await dev(page); const before = await kari();
  await openHm(); await expect(page.getByRole('heading', { name: '本免模試', exact: true })).toBeVisible(); await tap('hm-start', '[data-n="1"]');
  const e = await ses(); expect([...e.ids.slice(0, 90)].sort()).toEqual([...c.M[0].text].sort()); expect(e.deadline - e.startedAt).toBe(3000000);
  // 文章8問と危険予測1場面（3つのうち1つだけ）をまちがえる → 82＋8＝90点（合格の目安ちょうど）
  for (let i = 0; i < 95; i++) {
    await expect(page.locator('.question-number')).toContainText(`第${i + 1}問 / 95`);
    if (i < 90) await tap('hm-answer', `[data-index="${i < 8 ? 1 - by[e.ids[i]].correct : by[e.ids[i]].correct}"]`);
    else for (let k = 0; k < 3; k++) { const ok = hz[e.ids[i]].a[k].ok; await tap('hm-pick', `[data-k="${k}"][data-v="${(i === 90 && k === 0 ? !ok : ok) ? 1 : 0}"]`); }
    if (i === 40) { await reopen(); expect((await ses()).answers.filter(a => a === 0 || a === 1).length).toBe(41); await expect(page.locator('.question-number')).toContainText('第41問'); }   // 閉じて開き直しても続きから
    if (i === 41) { await tap('go-home'); await openHm(); await tap('hm-resume'); await expect(page.locator('.question-number')).toContainText('第42問'); }   // ホームへ戻っても続きから
    if (i === 92) { await expect.poll(() => page.locator('.hz-im img').evaluate(x => x.complete && x.naturalWidth > 0)).toBe(true); await reopen(); await expect(page.locator('.hz-pick.is-on')).toHaveCount(3); }
    if (i < 94) await tap('hm-jump', '.btn-pill');
  }
  const done = await ses(); await tap('hm-finish');
  await expect(page.locator('.hm-score')).toContainText('90点'); await expect(page.locator('h2', { hasText: '合格の目安に到達' })).toBeVisible();
  await expect(page.locator('.hm-table').first()).toContainText('90問中 82問正解'); await expect(page.locator('.hm-table').first()).toContainText('5問中 4問正解');
  expect(await page.locator('.hm-row').count()).toBe(9);   // まちがえた9問だけ
  await page.locator('.hm-row-head').first().tap(); await expect(page.locator('.hm-review-body .explain-text')).not.toBeEmpty(); await expect(page.locator('.hm-review-body')).not.toContainText('開発版だけ');
  await page.locator('.hm-row-head').last().tap(); await expect(page.locator('.hm-review-body .hz-you')).toHaveCount(3); await expect(page.locator('.hm-review-body .hz-top svg')).toBeVisible();
  await expect.poll(() => page.locator('.hm-review-body .hz-im').evaluate(x => x.clientHeight)).toBeGreaterThan(150);
  await tap('hm-filter'); expect(await page.locator('.hm-row').count()).toBe(95);
  expect(await page.evaluate(() => localStorage.getItem('michito_honmen_mock_session'))).toBeNull(); 
  // 1.9.16：仮免模試と同じく、まちがえた文章問題が「間違い問題」に、答えた90問が問題ごとの記録に、模試が学んだ日の履歴に1件残る。仮免模試の記録と画面には混ざらない
  const wrong = e.ids.slice(0, 8), rec = () => page.evaluate(() => { const o = {}; for (const k of Object.keys(localStorage)) { try { o[k] = JSON.parse(localStorage.getItem(k)); } catch (x) {} } return o; });
  const pick = (o, re) => Object.entries(o).filter(([k]) => re.test(k)).map(([, v]) => v);
  const o1 = await rec(); expect(pick(o1, /mistake/).some(v => Array.isArray(v) && wrong.every(id => v.includes(id)) && v.length === 8), '間違い問題は8問だけ').toBe(true);
  expect(pick(o1, /progress/).some(v => v && e.ids.slice(0, 90).every(id => JSON.stringify(v).includes('"' + id + '"'))), '答えた90問の記録').toBe(true); expect(JSON.stringify(pick(o1, /mistake|progress/))).not.toContain('HZ-');
  const hs = o => pick(o, /history/).flat().filter(x => x && x.mode === 'hmock'); expect(hs(o1).length).toBe(1); expect(hs(o1)[0]).toMatchObject({ hn: 'mock', count: 95, correctCount: 86, completed: true });
  expect(pick(o1, /michito_mock/)).toEqual(JSON.parse(before).filter(([k]) => /michito_mock/.test(k)).map(([, v]) => JSON.parse(v)));
  await home(page); await expect(page.locator('[data-action="open-mistakes"] .menu-badge')).toHaveText('8');
  const hist = page.locator('.tabbar').getByText('履歴', { exact: true }); await hist.tap(); await expect(page.locator('.history-item')).toHaveCount(1); await expect(page.locator('.history-item')).toContainText('本免模試'); await expect(page.locator('.history-item')).toContainText('86/95');
  await home(page); await page.getByTestId('stage-karimen').tap(); await hist.tap(); await expect(page.locator('.history-item')).toHaveCount(0); await home(page); await page.getByTestId('stage-honmen').tap();
  // 文章を9問まちがえる → 89点（あと1点）。時間切れでも、その時点の答えで採点する
  const now = Date.now(), late = { ...done, answers: done.answers.map((a, i) => i === 8 ? 1 - a : a), startedAt: now - 3000001, deadline: now - 1, resumeOnLoad: true };
  await page.evaluate(v => localStorage.setItem('michito_honmen_mock_session', JSON.stringify(v)), late); await page.reload();
  await expect(page.locator('.hm-score')).toContainText('89点'); await expect(page.getByText('合格の目安まであと1点')).toBeVisible(); await expect(page.getByText('制限時間になったため')).toBeVisible();
  // こわれた保存・問題の文が変わった保存は、開かずに捨てる
  for (const bad of [{ ...done, answers: [] }, { ...done, stamps: done.stamps.map((s, i) => i ? s : 'x') }, { ...done, deadline: done.deadline + 60000 }]) {
    await page.evaluate(v => localStorage.setItem('michito_honmen_mock_session', JSON.stringify({ ...v, resumeOnLoad: true })), bad); await page.reload(); await expect(page.locator('.home-hero')).toBeVisible();
  }
  // 「よる」の配色でも、危険予測の文とボタンが地の色と十分に違う（12/27 薄い地に薄い字になっていた）
  const lum = c => { const v = c.match(/[\d.]+/g).slice(0, 3).map(x => x / 255).map(x => x <= .03928 ? x / 12.92 : ((x + .055) / 1.055) ** 2.4); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const contrast = async sel => { const [f, b] = await page.locator(sel).first().evaluate(el => { let p = el; while (/rgba\(.*, 0\)|transparent/.test(getComputedStyle(p).backgroundColor)) p = p.parentElement; return [getComputedStyle(el).color, getComputedStyle(p).backgroundColor]; }); const x = lum(f), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  await page.evaluate(v => { const s = JSON.parse(localStorage.getItem('michito_settings') || '{}'); localStorage.setItem('michito_settings', JSON.stringify({ ...s, theme: 'yoru' })); localStorage.setItem('michito_honmen_mock_session', JSON.stringify(v)); }, { ...done, startedAt: Date.now(), deadline: 0 }); await page.reload();
  const kept = await kari();
  await openHm(); await tap('hm-start', '[data-n="2"]'); await page.locator('.mock-grid').evaluate(x => { x.closest('details').open = true; }); await tap('hm-jump', '[data-index="92"]');
  for (const sel of ['.hm .hz-st', '.hm .hz-q', '.hm .hz-pick']) expect(await contrast(sel), sel).toBeGreaterThan(4.5);
  await tap('hm-finish'); await tap('hm-open', '[data-index="92"]'); for (const sel of ['.hm-score strong', '.hm-row-head .is-ng', '.hm-review-body .av-r', '.hm-review-body .av-v', '.hm-review-body .hz-t']) expect(await contrast(sel), sel).toBeGreaterThan(4.5);
  // 前回の結果をもう一度開ける・何も答えずに終わると0点
  await openHm(); await tap('hm-result', '[data-n="1"]'); await expect(page.locator('.hm-score')).toContainText('89点'); await tap('hm-setup');
  await tap('hm-start', '[data-n="2"]'); await tap('hm-finish'); await expect(page.locator('.hm-score')).toHaveText('0点 / 100点'); expect(await kari()).toBe(kept);   // 1問も答えずに終えた模試は、記録に残さない
});

// 12/28 あなたの指摘：確認は模試の形でなく、仮免と同じく1問ずつ。解説の下に OK と指摘の欄があり、途中でやめても続きから
test('25 本免の確認：第2回の95問を1問ずつ解き、OK と指摘が残り、続きから始まり、メールの文に入る', async ({ page }) => {
  test.setTimeout(120000);
  const c = {}; vm.runInNewContext(fs.readFileSync('questions/honmen-mock.js', 'utf8') + ';this.M=HONMEN_MOCK', c); const m = [...c.M].find(x => x.n === 2);
  const saved = () => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find(k => k.startsWith('michito_dev_review_honmen'))) || '{}'));
  const id = async () => (await page.locator('.question-identity:visible').first().textContent()).match(/MCT:(\S+)/)[1];
  const toExplain = async () => { await page.locator('.choice-btn:not([disabled]):visible').first().tap(); for (let i = 0; i < 6 && !(await page.locator('[data-rv-ok]:visible').count()); i++) for (const x of ['skip-reflection', 'select-mood', 'next-after-reflection', 'show-explanation']) { const el = page.locator(`[data-action="${x}"]:visible`).first(); if (await el.count()) { await el.tap(); break; } } await expect(page.locator('[data-rv-ok]:visible')).toHaveCount(1); await expect(page.locator('[data-rv-note]:visible')).toHaveCount(1); };
  const next = () => page.locator('[data-action="next-question"]:visible').first().tap();
  await dev(page);
  await expect(page.locator('.dev-review [data-action="hm-setup"]')).toHaveCount(0);   // 模試の形は確認に使わない
  const keys0 = await page.locator('.dev-review-list [data-rv-ok]').evaluateAll(x => x.map(e => e.dataset.rvOk)), n17 = 'HD5-32 HD8-11 HD5-27 HD8-09 HD5-01 HD1-10 D-C016 HD67-15 HP-03 HP-26'.split(' '), keysAll = keys0.slice(14), keys = keysAll.filter(k => !k.startsWith('ka-'));
  // 1/1 1.9.17：指摘のあった7問・1/1 に OK の文の3問と、新しくなった所4つが一番上。古い項目には残らない
  expect(keys0.slice(0, 14)).toEqual(n17.map(x => 'hq-' + x + '@17').concat(['guide@17', 'blank@17', 'share@17', 'hist@17'])); expect(keysAll.filter(k => n17.some(x => k.includes(x)))).toEqual([]);
  expect(keysAll.slice(48, 59)).toEqual('D-N017 D-N020 D-M007 D-M214 D-M211 D-M079 D-C196 D-M314 D-C003 D-C108 D-C159'.split(' ').map(x => 'ka-' + x + '@16')); await expect(page.locator('[data-action="dev-real-flow"][data-set="ka"]')).toContainText('11問');   // 12/31 仮免の図からアニメへの12問
  // 12/29 1.9.13：直した12問は一番上の「今回の直し」へ移り、下の組からは外れる（印は @13 で付け直し）
  const fix = keys.filter(k => /^hq-.+@1[56]$/.test(k)).map(k => k.slice(3, -3)); expect(fix.length).toBe(48); expect(keys.slice(0, 48)).toEqual(fix.map(x => 'hq-' + x + '@16'));   // 1.9.15 の確認で OK の16問は外し、第2回の指摘14問・前の指摘と声・新しいアニメ（重なりを除き40問）。12/30 第1回の指摘と、曲がる動きを直した14問を足して54問、1.9.17 で6問が一番上へ移り48問
  const done = ['HP-24', 'HD67-22', 'HP-03', 'HP-14', 'HD4-02', 'HD4-05', 'HD4-06', 'HD4-11', 'HD5-13', 'HD5-14', 'HD5-26', 'HD67-16', 'HD67-25', 'HD8-04', 'HD8-12', 'HD8-18', 'HP-19', 'HD67-28', 'HP-26', 'HD67-15', 'HD67-19']; expect(keys.filter(k => done.some(d => k.includes(d)))).toEqual([]);
  // 12/29 1.9.14：あなたの OK で53問を一覧から外す。1.9.16 でアニメを付けた17問は戻し、36問（仮免と同じ31・変わっていない本免5）。指摘を書いた問題は外さない
  const skip = fs.readFileSync('app.js', 'utf8').match(/var rvSkip = "([^"]+)"/)[1].split(' '); expect(new Set(skip).size).toBe(36); expect(skip.filter(x => fix.includes(x))).toEqual([]);
  expect(skip.filter(x => x.startsWith('D-')).length).toBe(31); expect(keys.filter(k => skip.includes(k.slice(3)))).toEqual([]);
  await page.evaluate(x => { const k = 'michito_dev_review_honmen-1by1a'; localStorage.setItem(k, JSON.stringify({ ['hq-' + x]: { note: '前に書いた指摘' } })); }, skip[0]); await page.reload(); await settings(page);
  await expect(page.locator(`.dev-review-list [data-rv-ok="hq-${skip[0]}"]`)).toHaveCount(1); await expect(page.locator(`.dev-review-list [data-rv-ok="hq-${skip[1]}"]`)).toHaveCount(0);
  await page.evaluate(() => localStorage.removeItem('michito_dev_review_honmen-1by1a')); await page.reload(); await settings(page);
  m.text = [...m.text].filter(x => !fix.includes(x) && !n17.includes(x) && !skip.includes(x) && !done.includes(x)); const nT = m.text.length;
  expect(keys.slice(48, 48 + nT + 5)).toEqual(m.text.map(x => 'hq-' + x).concat([...m.hazard].map(x => 'hz-' + x)));
  expect(keys.filter(k => /^h[qz]-/.test(k)).length).toBe(127);
  await page.locator('[data-action="dev-real-flow"][data-set="2t"]').tap();
  await expect(page.locator('.dev-real-progress:visible')).toContainText(`全${nT}問のうち 1問目`);
  expect(await id()).toBe(m.text[0]); await toExplain(); await page.locator('[data-rv-ok]:visible').tap(); await next();
  expect(await id()).toBe(m.text[1]); await toExplain(); await page.locator('[data-rv-note]:visible').fill('試しの指摘'); await next();
  expect(await id()).toBe(m.text[2]); await toExplain();   // 3問目は何も付けずにやめる
  await page.reload(); await settings(page);
  await expect(page.locator('[data-set="2t"]')).toContainText(`続きから解く（あと${nT - 2}問）`);
  const g = await saved(); expect(g['hq-' + m.text[0]].ok).toBe(true); expect(g['hq-' + m.text[1]].note).toBe('試しの指摘');
  await page.locator('[data-set="2t"]').tap(); expect(await id()).toBe(m.text[2]); await expect(page.locator('.dev-real-progress:visible')).toContainText('3問目');
  // 今回の直し：12問が続けて解け、直す前の文と印の欄が出る
  await page.reload(); await settings(page); await page.locator('[data-set="fix"]').tap(); expect(await id()).toBe(fix[0]); await toExplain(); await page.locator('[data-rv-ok]:visible').tap(); expect((await saved())['hq-' + fix[0] + '@16'].ok).toBe(true);
  // 危険予測：答え合わせの下にも OK と指摘、次の場面へ
  await page.reload(); await settings(page); await page.locator(`[data-action="dev-hazard"][data-hz="${m.hazard[0]}"]`).tap();
  for (let k = 0; k < 3; k++) await page.locator(`[data-action="hz-pick"][data-k="${k}"][data-v="1"]`).tap();
  await page.locator('[data-action="hz-check"]').tap(); await page.locator('[data-rv-ok]:visible').tap(); await page.locator('[data-rv-note]:visible').fill('場面の指摘');
  await page.locator('[data-action="dev-hazard"]:visible').tap(); await expect(page.locator('[data-action="hz-check"]')).toBeVisible();
  expect((await saved())['hz-' + m.hazard[0]]).toEqual({ ok: true, note: '場面の指摘' });
  // メールと同じ文（コピー）に、OK の番号と指摘が入る
  await page.reload(); await settings(page);
  await page.evaluate(() => { window.__tx = ''; Object.defineProperty(navigator, 'clipboard', { configurable: true, value: { writeText: t => { window.__tx = t; return Promise.resolve(); } } }); });
  await page.locator('[data-action="dev-review-copy"]').tap(); const tx = await page.evaluate(() => window.__tx);
  expect(tx).toContain('試しの指摘'); expect(tx).toContain(m.text[1]); expect(tx).toContain('場面の指摘'); expect(tx).toMatch(new RegExp('OK（2）：.*' + m.text[0]));
});

// 12/29：本免のホーム（12/28 あなたの決定の4つ）を本物のタップで最後まで。本免のときに仮免の数を見せない
test('26 本免のホーム：5つの入口・5問・続き・ひっかけの札・危険予測・履歴が、本免の分だけで動く', async ({ page }) => {
  test.setTimeout(120000);
  const c = {}; for (const f of ['questions', 'honmen-dev']) vm.runInNewContext(fs.readFileSync(`questions/${f}.js`, 'utf8') + ';try{this.Q=questions}catch(e){};try{this.D=HONMEN_DEV}catch(e){}', c);
  const by = {}; [...c.Q, ...c.D].forEach(q => { by[q.id] = q; });
  const act = (a, x = '') => page.locator(`[data-action="${a}"]${x}`), tab = n => page.locator('.tabbar').getByText(n, { exact: true }).tap();
  const solve = async firstWrong => {
    let tags = 0;
    for (let i = 0; i < 5; i++) {
      const q = by[(await page.locator('.question-identity strong').innerText()).replace('MCT:', '')], want = q.choices[firstWrong && i === 0 ? 1 - q.correct : q.correct];
      await expect(page.getByTestId('hikkake-tag')).toHaveCount(0);   // 答える前に、ひっかけの種類を見せない
      const choice = page.locator('[data-action="choose"],[data-action="pick"],[data-action="pick-choice"],[data-action="select-choice"]').filter({ hasText: want }); await choice.first().tap();
      await expect(act('next-question').first()).toBeVisible(); if (await act('show-explanation').count()) await act('show-explanation').first().tap(); await expect(page.locator('.screen--explain')).toBeVisible(); tags += await page.getByTestId('hikkake-tag').count(); await act('next-question').first().tap();
    }
    return tags;
  };
  await expect(page.getByTestId('stage-karimen')).toHaveClass(/\bon\b/);
  await page.getByTestId('stage-honmen').tap();
  await expect(page.locator('.today-card h2')).toHaveText(['今日の5問', 'あなたの現在地', '本免模試', '危険予測', 'ひっかけ問題']);
  await act('open-progress').tap(); await expect(page.locator('.kp-col')).toHaveCount(7); await expect(page.getByTestId('hn-progress').locator('.kp-row')).toHaveCount(7);   // 12/30：本免の現在地は本免の7つの範囲だけ
  await expect(page.locator('.screen--history')).not.toContainText('教習番号'); await act('go-home').first().tap();
  await page.reload(); await expect(page.getByTestId('stage-honmen')).toHaveClass(/\bon\b/);   // 開き直しても本免のまま
  await tab('問題'); await expect(page.locator('.chapter-list .menu-item')).toHaveCount(9);
  await page.locator('[data-kind="ch7"]').tap(); await solve(true);
  await expect(page.locator('.result-heading')).toContainText('今日の5問'); await expect(page.locator('.result-chapter')).toContainText('高速道路');
  await act('start-same-chapter').first().tap(); await page.reload(); await expect(page.locator('.quiz-progress')).toBeVisible();   // 閉じても続きから
  await act('go-home').first().tap(); await expect(act('resume-session', '.card-link')).toHaveCount(1);
  await page.getByTestId('stage-karimen').tap(); await expect(act('resume-session')).toHaveCount(0);   // 仮免には本免の続きを出さない
  await tab('履歴'); await expect(page.getByTestId('hn-progress')).toHaveCount(0); await expect(page.locator('.kp-row')).toHaveCount(10);
  await expect(page.locator('.history-item')).toHaveCount(0); await expect(page.locator('.stats-grid')).toContainText('0 / 5');   // 仮免の履歴に本免の5問を混ぜない
  await act('go-home').first().tap(); await page.getByTestId('stage-honmen').tap();
  await tab('履歴'); const hist = page.locator('.screen--history');
  await expect(page.getByTestId('hn-progress').locator('.kp-row')).toHaveCount(7);
  await expect(page.getByTestId('hn-progress').locator('[data-kind="ch7"]')).toContainText('80%'); await expect(page.getByTestId('hn-progress').locator('[data-kind="ch7"]')).toContainText('解いた 5 /');
  await expect(page.getByTestId('hm-history')).toContainText('90点 / 100点'); await expect(hist).not.toContainText('50問'); await expect(hist).not.toContainText('教習番号');
  await expect(page.locator('.history-item')).toHaveCount(1); await expect(page.locator('.history-item')).toContainText('高速道路');
  await act('go-home').first().tap(); await act('open-progress').tap(); await expect(page.locator('.kp-focus-name')).toHaveText('共通の心得'); await expect(page.locator('.kp-focus-btn')).toHaveAttribute('data-action', 'start-hn'); await act('go-home').first().tap();   // 高速は80%で「できている」ので、まだ解いていない範囲を案内
  await expect(act('open-mistakes').locator('.menu-badge')).toHaveText('1');
  await page.locator('[data-kind="hikkake"]').tap(); expect(await solve(false)).toBe(5); await expect(page.locator('.result-heading')).toContainText('ひっかけ問題');
  await act('go-home').last().tap(); await act('hz-practice').first().tap(); const seen = new Set();
  for (let k = 0; k < 10; k++) { seen.add(await page.locator('.hz-st').first().innerText()); for (let i = 0; i < 3; i++) await act('hz-pick', `[data-k="${i}"]`).first().tap(); await act('hz-check').tap(); await page.locator('.hz [data-action="hz-practice"]').tap(); }
  expect(seen.size).toBe(10);   // 10場面を重ならずに1つずつ
});

test('27 本免の試験の日と模試の推移：仮免とは別に入り、採点すると推移が出て、評価のお願いが呼ばれる（12/30）', async ({ page }) => {
  await page.addInitScript(() => { window.asked = 0; window.michitoReview = () => { window.asked++; }; if (sessionStorage.x) return; sessionStorage.x = 1; const w = (k, v) => localStorage.setItem(k, JSON.stringify(v));
    w('michito_guide_seen', true); w('michito_last_version', '9.9.9'); w('michito_stage', 'honmen'); w('michito_exam', { karimen: { date: '2026-12-20', result: 'pass' } });
    w('zerodora_history', [{ sessionId: 'a', date: '2026-12-01', mode: 'hmock', hn: 'mock', n: 1, score: 62, count: 95, correctCount: 60, accuracy: 63, completed: true }]); });
  page.on('dialog', d => d.accept()); await page.goto('/');
  const chip = page.locator('.home-hero [data-testid="exam-card-honmen"]'); await expect(chip).toContainText('試験日'); await chip.tap();
  await expect(page.locator('h1')).toHaveText('本免の学科の日');
  await page.locator('[data-action="exam-month-next"]').tap(); await page.locator('[data-action="exam-day"]:not([disabled])').last().tap(); await page.locator('[data-action="exam-save"]').tap();
  await expect(chip).toContainText('あと');
  await page.locator('[data-testid="stage-karimen"]').tap(); await expect(page.locator('.home-hero [data-testid="exam-card-karimen"]')).toContainText('合格');
  await page.locator('[data-testid="stage-honmen"]').tap(); await page.locator('[data-action="hm-setup"]').first().tap(); await page.locator('[data-action="hm-start"]').first().tap();
  await page.locator('[data-action="hm-answer"]').first().tap(); await page.locator('[data-action="hm-finish"]').tap(); await expect(page.locator('h1')).toContainText('結果');
  await expect.poll(() => page.evaluate(() => window.asked)).toBe(1);
  await page.goto('/'); await page.locator('[data-action="open-history"]:visible').last().tap();
  await expect(page.locator('.mock-history-chart')).toHaveCount(1); await expect(page.locator('.mock-history-chart .chart-point')).toHaveCount(2);
  await expect(page.locator('#app')).toContainText('合格の目安：90点 / 100点');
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
test('32 本免模試：答えていない問題は間違い問題に入らず、結果の画面でそう伝える（12/31）', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('michito_guide_seen', 'true'); localStorage.setItem('michito_stage', '"honmen"'); });
  await page.goto('/'); await home(page); page.on('dialog', d => d.accept().catch(() => {}));
  await act(page, 'hm-setup'); await page.locator('[data-action="hm-start"]').first().click(); await act(page, 'hm-finish');
  await expect(page.getByText('答えていない95問は、間違い問題には入れていません。')).toBeVisible();
  expect(await page.evaluate(() => Object.keys(localStorage).filter(k => /mistake/.test(k)).map(k => JSON.parse(localStorage.getItem(k))).flat().length)).toBe(0);
});
test('33 使い方：本免では本免の7枚、仮免では仮免の6枚が出て、絵が全部読み込める（1/1）', async ({ page }) => {
  await page.addInitScript(() => { localStorage.setItem('michito_guide_seen', 'true'); if (!localStorage.getItem('michito_stage')) localStorage.setItem('michito_stage', '"honmen"'); });
  for (const [st, n, last] of [['honmen', 7, '95問・50分。90点を目指そう。'], ['karimen', 6, '50問・30分。45問を目指そう。']]) {
    await page.goto('/'); await page.evaluate(s => localStorage.setItem('michito_stage', JSON.stringify(s)), st); await page.reload(); await home(page);
    await act(page, 'open-guide');
    for (let i = 1; i <= n; i++) {
      await expect(page.locator('.guide-count')).toHaveText('使い方 ' + i + ' / ' + n);
      await expect.poll(() => page.locator('.guide-img').evaluate(e => e.complete && e.naturalWidth)).toBe(780);
      if (i < n) await act(page, 'guide-next');
    }
    await expect(page.locator('.guide-text')).toHaveText(last);
    await act(page, 'guide-done'); await expect(page.locator('.guide-screen')).toHaveCount(0);
  }
});
