import {readFileSync,writeFileSync,mkdirSync,copyFileSync,readdirSync} from 'node:fs';
import {build} from 'esbuild';
const files=['app.js','support.js','style.css','manifest.json','privacy.html','questions/questions.js','questions/furigana.js','questions/figures.js','questions/anime-core.js','questions/cockpit.js','questions/scene3d.js','questions/anime.js','signs/signs.js','signs/tips.js','questions/honmen-dev.js','questions/honmen-hazard.js','questions/honmen-hazard-anime.js','questions/honmen-anime-kit.js','questions/karimen-parts.js','questions/honmen-anime.js','questions/honmen-mock.js','questions/honmen-hikkake.js'];
mkdirSync('www/questions',{recursive:true});mkdirSync('www/signs/img',{recursive:true});mkdirSync('www/signs/color',{recursive:true});
for(const f of readdirSync('../signs/img'))copyFileSync('../signs/img/'+f,'www/signs/img/'+f);
for(const f of readdirSync('../signs/color'))copyFileSync('../signs/color/'+f,'www/signs/color/'+f);
mkdirSync('www/home',{recursive:true});for(const f of readdirSync('../home'))copyFileSync('../home/'+f,'www/home/'+f);  // ホームの風景
mkdirSync('www/guide',{recursive:true});for(const f of readdirSync('../guide'))copyFileSync('../guide/'+f,'www/guide/'+f);
mkdirSync('www/audio/anime',{recursive:true});for(const f of readdirSync('../audio/anime'))if(f.endsWith('.m4a'))copyFileSync('../audio/anime/'+f,'www/audio/anime/'+f);  // 1.2.5 🔊 の声
mkdirSync('www/images/hazard',{recursive:true});for(const f of readdirSync('../images/hazard'))copyFileSync('../images/hazard/'+f,'www/images/hazard/'+f);  // 12/25 本免の危険予測の絵
for(const file of files)copyFileSync('../'+file,'www/'+file);
if(process.env.MICHITO_DEV==='1'&&/^\d+$/.test(process.env.BUILD_NUMBER||''))writeFileSync('www/app.js',readFileSync('www/app.js','utf8')+'\nwindow.michitoBuild="'+process.env.BUILD_NUMBER+'";\n');  // 12/28 開発版だけ：確認メールの題に組み立ての番号を入れる
// 12/11 index.html が読むファイルが写す一覧から漏れたら止める（本免の問題が iPhone で0問になった反省）
for(const m of readFileSync('../index.html','utf8').matchAll(/<script src="([^"]+)"/g))if(m[1]!=='app.js'&&!files.includes(m[1])&&!m[1].startsWith('http'))throw new Error('写す一覧に無い：'+m[1]);
let html=readFileSync('../index.html','utf8').replace('<script src="app.js"></script>','<script type="module" src="native-bootstrap.js"></script>');
writeFileSync('www/index.html',html);
await build({entryPoints:['native-bootstrap.js'],outfile:'www/native-bootstrap.js',bundle:true,format:'esm',platform:'browser',target:'safari15',sourcemap:false,define:{__MICHITO_DEV__:process.env.MICHITO_DEV==='1'?'true':'false'}}); // M-54：開発用アプリ（ミチト開発）では利用状況を送らない
console.log('Bundled offline learning assets. Run Capacitor sync and verify with Xcode.');
