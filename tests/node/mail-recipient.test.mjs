// 12/10（1.2.14）：利用者が押す送り先が support@zglab.jp になっているかを確かめる（あなたの決定 12/9）。
// 開発版の「この版の確認」（dev-review-mail）だけは開発用の Gmail のまま。それ以外に個人の Gmail が残っていたら失敗。
// 使い方: node tests/node/mail-recipient.test.mjs （失敗すると終了コード 1）
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
const SUPPORT = 'support@zglab.jp', OLD = 'zg.dev2301@gmail.com';
let fails = 0; const ng = (m) => { console.log('NG ' + m); fails++; }; const ok = (m) => console.log('OK ' + m);
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
// 1. 意見・不具合を送る（support.js）
const sup = read('support.js');
/var MAIL='support@zglab\.jp'/.test(sup) ? ok('support.js の送り先') : ng('support.js の送り先が support@ でない');
// 2. 結果画面の「使い心地を伝える」（app.js）
const app = read('app.js');
const lines = app.split('\n');
const fb = lines.filter((l) => l.includes('【ミチト】使い心地') && l.includes('mailto:'));
fb.length === 1 && fb[0].includes('mailto:' + SUPPORT) ? ok('使い心地の送り先') : ng('使い心地の送り先が support@ でない（' + fb.length + '件）');
// 3. 個人の Gmail は開発版の確認の1か所だけ
const oldLines = lines.filter((l) => l.includes(OLD));
oldLines.length === 1 && oldLines[0].includes('dev-review-mail') ? ok('app.js の Gmail は開発版の確認だけ') : ng('app.js に個人の Gmail が ' + oldLines.length + ' か所');
// 4. データの取り扱いのページ（表示2か所。押せるリンクは無い）
const pv = read('privacy.html');
!pv.includes(OLD) ? ok('privacy.html に個人の Gmail なし') : ng('privacy.html に個人の Gmail が残っている');
(pv.split(SUPPORT).length - 1) >= 2 ? ok('privacy.html の表示2か所（送り先の説明・削除の問い合わせ）') : ng('privacy.html の support@ の表示が2か所ない');
// 5. そのほかの html・js に個人の Gmail が無いこと
for (const f of fs.readdirSync(ROOT).filter((f) => /\.(html|js)$/.test(f) && f !== 'app.js')) {
  if (read(f).includes(OLD)) ng(f + ' に個人の Gmail');
}
console.log(fails ? `失敗 ${fails} 件` : 'すべて合格'); process.exit(fails ? 1 : 0);
