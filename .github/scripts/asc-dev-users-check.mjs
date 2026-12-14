// 12/14：お2人の「見られるアプリ」を確かめ、「すべてのアプリ」になっていたら、
// あなたの OK の範囲（ゼロナビ・ミチト・ミチト開発の3つ）に戻す。役割は変えない。
import crypto from 'node:crypto';
const NAMES = ['IoIoImind', '井手綾子'];
const KEEP = ['com.zerogravityfilms.zeronavi', 'com.yoshioide2301.michito', 'com.yoshioide2301.michito.dev'];
const b64 = b => Buffer.from(b).toString('base64url');
function token() {
  const now = Math.floor(Date.now() / 1000);
  const head = b64(JSON.stringify({ alg: 'ES256', kid: process.env.ASC_KEY_ID, typ: 'JWT' }));
  const body = b64(JSON.stringify({ iss: process.env.ASC_ISSUER_ID, iat: now, exp: now + 600, aud: 'appstoreconnect-v1' }));
  const sig = crypto.sign('sha256', Buffer.from(head + '.' + body), { key: process.env.ASC_KEY_P8, dsaEncoding: 'ieee-p1363' });
  return head + '.' + body + '.' + b64(sig);
}
async function api(method, path, data) {
  const r = await fetch('https://api.appstoreconnect.apple.com' + path, { method, headers: { Authorization: 'Bearer ' + token(), 'Content-Type': 'application/json' }, body: data ? JSON.stringify(data) : undefined });
  const text = r.status === 204 ? '' : await r.text(); let json = null; try { json = text ? JSON.parse(text) : null; } catch {}
  return { ok: r.ok, status: r.status, json, text };
}
const apps = (await api('GET', '/v1/apps?limit=200&fields[apps]=bundleId')).json.data;
const keepIds = apps.filter(a => KEEP.includes(a.attributes.bundleId)).map(a => ({ type: 'apps', id: a.id }));
const users = (await api('GET', '/v1/users?limit=200&fields[users]=firstName,lastName,roles,allAppsVisible')).json.data;
async function show(u, when) {
  const x = (await api('GET', '/v1/users/' + u.id)).json.data.attributes;
  const v = (await api('GET', '/v1/users/' + u.id + '/visibleApps?limit=200&fields[apps]=bundleId')).json.data.map(a => a.attributes.bundleId);
  console.log(when + '：' + (x.lastName || '') + (x.firstName || '') + '｜役割 ' + x.roles.join('・') + '｜すべてのアプリ ' + x.allAppsVisible + '｜' + v.join('・'));
  return x;
}
for (const u of users) {
  const n = (u.attributes.lastName || '') + (u.attributes.firstName || '');
  if (!NAMES.some(k => n.includes(k) || (u.attributes.firstName || '').includes(k))) continue;
  const x = await show(u, '前');
  if (!x.allAppsVisible) continue;
  const r = await api('PATCH', '/v1/users/' + u.id, { data: { type: 'users', id: u.id, attributes: { allAppsVisible: false }, relationships: { visibleApps: { data: keepIds } } } });
  console.log('3つのアプリに戻す→' + (r.ok ? 'できた' : r.status + ' ' + r.text.slice(0, 300)));
  await show(u, '後');
}
