// 12/13 あなたの指摘で追加：組み立ての版数（MARKETING_VERSION）と、アプリの中の版数（APP_VERSION）・アップデートの履歴の先頭（UPDATES[0].v）が
// そろっていなければ、組み立てる前に止める（1.2.15（63）なのに履歴が 1.2.14 のままだった件）。開発版の確認の項目（DEV_REVIEW.v）が違うときは注意を出す。
import fs from 'node:fs';
const want = process.env.MARKETING_VERSION;
const s = fs.readFileSync('app.js', 'utf8');
const app = (s.match(/var APP_VERSION = "([\d.]+)"/) || [])[1];
const upd = (s.match(/var UPDATES = \[\s*\{ v: "([\d.]+)"/) || [])[1];
const dev = (s.match(/var DEV_REVIEW = \{ v: "([\d.]+)"/) || [])[1];
console.log('組み立ての版数', want, '｜APP_VERSION', app, '｜履歴の先頭', upd, '｜確認の項目', dev);
let ng = [];
if (app !== want) ng.push('APP_VERSION が ' + app);
if (upd !== want) ng.push('アップデートの履歴の先頭が ' + upd);
if (ng.length) { console.log('× 版数がそろっていない：' + ng.join('、') + '（組み立ては ' + want + '）。止めます。'); process.exit(1); }
if (dev && dev !== want) console.log('::warning::開発版の確認の項目（DEV_REVIEW.v）が ' + dev + '（組み立ては ' + want + '）。確認メールの題に出る版数です。');
console.log('版数の点検 OK');
