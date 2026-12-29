// ミチト：App Store のレビューに、あなたが承認した文面で返信する（12/6 の決定。文面は store/review-replies/*.json）
// MODE=check：相手のレビューが1件だけに決まるか・返信がまだ無いかを読むだけ。MODE=post：同じ確認をしてから1件だけ投稿し、読み直して一致を確かめる。
// この repo は公開なので、レビューを書いた人の名前はログに出さない。必要な環境変数: ASC_KEY_ID / ASC_ISSUER_ID / ASC_KEY_P8 / MODE / REPLY_FILE
import crypto from 'node:crypto';
import fs from 'node:fs';
const MODE = process.env.MODE === 'post' ? 'post' : 'check';
const R = JSON.parse(fs.readFileSync(process.env.REPLY_FILE, 'utf8'));
const b64 = b => Buffer.from(b).toString('base64url');
function token() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: 'ES256', kid: process.env.ASC_KEY_ID, typ: 'JWT' }));
  const body = b64(JSON.stringify({ iss: process.env.ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }));
  return head + '.' + body + '.' + b64(crypto.sign('sha256', Buffer.from(head + '.' + body), { key: process.env.ASC_KEY_P8, dsaEncoding: 'ieee-p1363' }));
}
async function api(method, path, data) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: data ? JSON.stringify({ data }) : undefined });
  const t = await r.text(); let json = null; try { json = t ? JSON.parse(t) : null; } catch { }
  if (!r.ok) console.log('  ×', method, path.split('?')[0], r.status, ((json && json.errors) || []).map(e => (e.code || '') + ' ' + (e.detail || e.title || '')).join(' / ').slice(0, 400));
  return { ok: r.ok, status: r.status, json };
}
const stop = m => { console.log('止める：' + m); process.exit(1); };
const apps = await api('GET', '/v1/apps?filter[bundleId]=com.yoshioide2301.michito');
const app = apps.json && apps.json.data.find(a => a.attributes.bundleId === 'com.yoshioide2301.michito');
if (!app) stop('ミチト（本番）が見つからない');
const list = await api('GET', `/v1/apps/${app.id}/customerReviews?sort=-createdDate&limit=50&filter[territory]=JPN&include=response`);
if (!list.ok) stop('レビューを読めない ' + list.status);
console.log('レビュー', list.json.data.length, '件');
const hit = list.json.data.filter(v => { const a = v.attributes; return a.title === R.title && a.rating === R.rating && (a.body || '').includes(R.bodyIncludes) && a.createdDate >= R.createdAfter; });
if (hit.length !== 1) stop('相手のレビューが1件に決まらない（' + hit.length + '件）');
const a = hit[0].attributes; console.log('相手：星' + a.rating, a.title, a.createdDate);
const readResp = async () => api('GET', `/v1/customerReviews/${hit[0].id}/response`);
const linked = hit[0].relationships && hit[0].relationships.response && hit[0].relationships.response.data;
if (linked) stop('すでに返信がある（上書きしない）');
console.log('返信：まだ無い／文の長さ', R.reply.length);
if (MODE === 'check') { console.log('確認だけ。投稿していない'); process.exit(0); }
const p = await api('POST', '/v1/customerReviewResponses', { type: 'customerReviewResponses', attributes: { responseBody: R.reply }, relationships: { review: { data: { type: 'customerReviews', id: hit[0].id } } } });
if (!p.ok) stop('投稿できない ' + p.status);
const after = await readResp(); const x = after.json && after.json.data && after.json.data.attributes;
console.log('投稿後の状態', x ? x.state : '読めない', '文の一致', !!x && x.responseBody === R.reply);
if (!x || x.responseBody !== R.reply) stop('読み直しで一致しない');
