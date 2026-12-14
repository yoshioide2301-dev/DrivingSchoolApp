// 12/14 あなたの OK の流れ：本番「ミチト」の内部グループ「本人」の人（あなた・奥様・息子さん）を、
// 開発用「ミチト開発」の内部グループ「開発テスト」にも入れる。入っている人は飛ばす。人を外すことはしない。
// 失敗してもビルドの結果には影響させない（理由を出して正常終了）。
// 必要な環境変数: ASC_KEY_ID / ASC_ISSUER_ID / ASC_KEY_P8
import crypto from 'node:crypto';
const SRC_APP = 'com.yoshioide2301.michito', SRC_GROUP = '本人';
const DST_APP = 'com.yoshioide2301.michito.dev', DST_GROUP = '開発テスト';
const b64 = b => Buffer.from(b).toString('base64url');
function token() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: 'ES256', kid: process.env.ASC_KEY_ID, typ: 'JWT' }));
  const body = b64(JSON.stringify({ iss: process.env.ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }));
  const sig = crypto.sign('sha256', Buffer.from(head + '.' + body), { key: process.env.ASC_KEY_P8, dsaEncoding: 'ieee-p1363' });
  return head + '.' + body + '.' + b64(sig);
}
async function api(method, path, data) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, {
    method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: data ? JSON.stringify(data) : undefined
  });
  const text = r.status === 204 ? '' : await r.text();
  let json = null; try { json = text ? JSON.parse(text) : null; } catch {}
  return { ok: r.ok, status: r.status, json, text };
}
const done = msg => { console.log(msg); process.exit(0); };
async function group(bundle, name) {
  const app = await api('GET', '/v1/apps?filter[bundleId]=' + encodeURIComponent(bundle));
  // filter[bundleId] は前方一致で「.dev」も返ることがある→完全に一致するものだけ
  const a = app.ok && app.json.data.find(x => x.attributes.bundleId === bundle);
  if (!a) return null;
  const g = await api('GET', '/v1/apps/' + a.id + '/betaGroups?limit=100');
  if (g.ok && !g.json.data.find(x => x.attributes.name === name)) console.log(bundle + ' のグループ：' + g.json.data.map(x => x.attributes.name).join('・'));
  const hit = g.ok ? g.json.data.find(x => x.attributes.name === name) : null;
  if (hit) hit.appId = a.id;
  return hit;
}
async function testers(g) {
  const r = await api('GET', '/v1/betaGroups/' + g.id + '/betaTesters?limit=200');
  return r.ok ? r.json.data : [];
}
const name = t => (t.attributes.lastName || '') + (t.attributes.firstName || '') || '（名前なし）';

const src = await group(SRC_APP, SRC_GROUP), dst = await group(DST_APP, DST_GROUP);
if (!src || !dst) done('グループが見つからない（本人：' + !!src + '・開発テスト：' + !!dst + '）。何もしない');
const want = await testers(src), have = await testers(dst);
const haveIds = new Set(have.map(t => t.id));
const add = want.filter(t => !haveIds.has(t.id));
console.log('「本人」' + want.length + '人・「開発テスト」' + have.length + '人・足す ' + add.length + '人');
// 12/14 あなたの OK（A）：409「割り当てられない」の対策。お2人のアカウントが見られるアプリに「ミチト開発」を足す。
// 役割・ほかのアプリの権限は変えない（足すだけ）。「すべてのアプリ」を見られる人は飛ばす。
for (const t of add) {
  const email = t.attributes.email;
  if (!email) { console.log(name(t) + '：メールが無いので飛ばす'); continue; }
  const u = await api('GET', '/v1/users?filter[username]=' + encodeURIComponent(email) + '&fields[users]=username,roles,allAppsVisible');
  const user = u.ok && u.json.data[0];
  if (!user) { console.log(name(t) + '：アカウント（ユーザ）が見つからない ' + u.status); continue; }
  if (user.attributes.allAppsVisible) { console.log(name(t) + '：すべてのアプリを見られる設定なので飛ばす'); continue; }
  const v = await api('GET', '/v1/users/' + user.id + '/visibleApps?limit=200&fields[apps]=bundleId');
  const apps = v.ok ? v.json.data.map(x => x.attributes.bundleId) : [];
  console.log(name(t) + '：役割 ' + user.attributes.roles.join('・') + '／見られるアプリ ' + apps.join('・'));
  if (apps.includes(DST_APP)) continue;
  const r = await api('POST', '/v1/users/' + user.id + '/relationships/visibleApps', { data: [{ type: 'apps', id: dst.appId }] });
  console.log(name(t) + '：「ミチト開発」を見られるように' + (r.ok ? 'した' : 'できなかった ' + r.status + ' ' + r.text.slice(0, 300)));
}
if (add.length) {
  const r = await api('POST', '/v1/betaGroups/' + dst.id + '/relationships/betaTesters', { data: add.map(t => ({ type: 'betaTesters', id: t.id })) });
  console.log(r.ok ? '足した：' + add.map(name).join('・') : '足せなかった：' + r.status + ' ' + r.text.slice(0, 200));
  if (!r.ok) {
    // 別の入れ方：メールでテスターを「開発テスト」に作る（同じ人が既にいれば Apple がまとめる）
    for (const t of add) {
      const c = await api('POST', '/v1/betaTesters', { data: { type: 'betaTesters',
        attributes: { email: t.attributes.email, firstName: t.attributes.firstName || '', lastName: t.attributes.lastName || '' },
        relationships: { betaGroups: { data: [{ type: 'betaGroups', id: dst.id }] } } } });
      console.log(name(t) + '：メールで入れる→' + (c.ok ? 'できた' : c.status + ' ' + c.text.slice(0, 300)));
    }
  }
}
const after = await testers(dst);
console.log('いまの「開発テスト」：' + after.length + '人（' + after.map(name).join('・') + '）');
