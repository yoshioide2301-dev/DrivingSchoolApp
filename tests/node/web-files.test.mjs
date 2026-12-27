// index.html が読むファイルが、アプリに写す一覧（native-ios/prepare-web.mjs の files）に全部あるか。Android も同じ一覧を使う
import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../../',import.meta.url),rd=f=>readFileSync(new URL(f,root),'utf8');
const list=[...rd('native-ios/prepare-web.mjs').match(/const files=\[([^\]]*)\]/)[1].matchAll(/'([^']+)'/g)].map(m=>m[1]);
const need=[...rd('index.html').matchAll(/<(?:script[^>]* src|link[^>]*rel="(?:stylesheet|manifest)"[^>]* href)="([^"]+)"/g)].map(m=>m[1].split('?')[0]).filter(f=>!/^https?:/.test(f));
const miss=need.filter(f=>!list.includes(f)),gone=list.filter(f=>!existsSync(new URL(f,root)));
if(need.length<5||miss.length||gone.length){console.error('不合格：一覧に無い',miss,'一覧にあるが実物が無い',gone,'読むファイル',need.length);process.exit(1);}
console.log('合格：index.html が読む'+need.length+'個は全部アプリに写す一覧にある');
