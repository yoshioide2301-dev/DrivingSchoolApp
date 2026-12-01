// 12/2（1.2.11）：学習の通知の予約が、本番・開発版の両方で例外なく LocalNotifications.schedule まで届くかを確かめる。
// 11/21〜12/2、開発版かどうかの印（dev）が通知の囲みから見えず、予約が毎回エラーで止まっていた。その再発を防ぐ。
// 使い方: node tests/node/notify-bootstrap.test.mjs （失敗すると終了コード 1）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const src0 = fs.readFileSync(path.join(ROOT, 'native-ios', 'native-bootstrap.js'), 'utf8');
let fails = 0;
for (const dev of [false, true]) {
  const calls = { schedule: [], cancel: 0 };
  const store = {};
  class Storage { getItem(k) { return k in store ? store[k] : null; } setItem(k, v) { store[k] = String(v); } removeItem(k) { delete store[k]; } key(i) { return Object.keys(store)[i]; } get length() { return Object.keys(store).length; } }
  const el = () => ({ setAttribute() {}, style: {}, append() {}, prepend() {}, appendChild() {} });
  globalThis.Storage = Storage; globalThis.localStorage = new Storage();
  globalThis.window = globalThis; globalThis.addEventListener = () => {}; globalThis.dispatchEvent = () => {};
  globalThis.CustomEvent = class { constructor(t) { this.type = t; } };
  globalThis.document = { createElement: el, getElementById: () => null, body: el(), addEventListener() {}, readyState: 'complete' };
  globalThis.__stubs = {
    Capacitor: { isNativePlatform: () => true },
    Preferences: { keys: async () => ({ keys: [] }), get: async () => ({ value: null }), set: async () => {}, remove: async () => {} },
    FirebaseAnalytics: { setEnabled: async () => {}, logEvent: async () => {}, setCurrentScreen: async () => {} },
    FirebaseCrashlytics: { setEnabled: async () => {} }, FirebasePerformance: { setEnabled: async () => {} },
    LocalNotifications: { getPending: async () => ({ notifications: [{ id: 2200 }, { id: 2299 }] }), cancel: async (o) => { calls.cancel++; calls.cancelled = o.notifications.map(n => n.id); },
      schedule: async (o) => { calls.schedule.push(o.notifications); }, requestPermissions: async () => ({ display: 'granted' }) },
    InAppReview: { requestReview: async () => {} }
  };
  let src = src0.replace(/^import\s*\{([^}]+)\}\s*from\s*'[^']+';\s*$/gm, (m, names) => names.split(',').map(n => `const ${n.trim()}=globalThis.__stubs.${n.trim()};`).join(''))
    .replace(/__MICHITO_DEV__/g, String(dev));
  const file = path.join(ROOT, 'tests', 'node', `.tmp-bootstrap-${dev}.mjs`);
  fs.writeFileSync(file, src);
  const label = dev ? '開発版' : '本番';
  try {
    await import(pathToFileURL(file).href + '?' + Date.now());
    if (typeof window.michitoNotify?.schedule !== 'function') throw new Error('michitoNotify.schedule がない');
    await window.michitoNotify.schedule([{ at: Date.now() + 3600e3, title: '今日の5問', body: 'テスト' }]);
    const got = calls.schedule[0];
    if (!got || got.length !== 1) throw new Error('LocalNotifications.schedule が呼ばれていない' + (window.michitoNotifyLastError ? '（' + window.michitoNotifyLastError + '）' : ''));
    if (dev !== got[0].title.startsWith('【開発版】')) throw new Error('題の【開発版】が版と合わない：' + got[0].title);
    if ((calls.cancelled || []).includes(2299)) throw new Error('試しの通知（2299）まで消している');
    if (typeof window.michitoNotifyTest !== 'function') throw new Error('試しの通知がない');
    if (await window.michitoNotifyTest() !== 'ok') throw new Error('試しの通知を予約できない');
    console.log('合格：' + label + '（予約の題：' + got[0].title + '）');
  } catch (e) { fails++; console.log('不合格：' + label + '：' + e.message); }
  finally { fs.rmSync(file, { force: true }); }
}
process.exit(fails ? 1 : 0);
