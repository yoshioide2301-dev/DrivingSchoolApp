// 本免の解説アニメ（questions/honmen-anime.js の sc()）の声を作り、再生の対応表を同じファイルの M に書く。VOICEVOX を起動してから：node tools/honmen-anime-voice.cjs <ID…>
const fs=require('fs'),vm=require('vm'),os=require('os'),path=require('path'),{execFileSync}=require('child_process');const F=path.join(__dirname,'../questions/',process.env.ANIME_FILE||'honmen-anime.js');
const c={ANIME_SCENES:{},FIGURES:{}};vm.createContext(c);let s=fs.readFileSync(F,'utf8');vm.runInContext(s,c);const ids=process.argv.slice(2),d=fs.mkdtempSync(path.join(os.tmpdir(),'hv-'));
const fl=ids.map(i=>{const x=JSON.parse(JSON.stringify(c.ANIME_SCENES[i]));delete x.a.parts;delete x.a.tmap;const f=path.join(d,i+'.json');fs.writeFileSync(f,JSON.stringify(x));return f});
process.stdout.write(execFileSync('node',[path.join(__dirname,'anime-telop-voice.cjs'),...fl]).toString());
const m=s.match(/  var M = (\{.*\});/),M=JSON.parse(m[1]);ids.forEach((i,k)=>{M[i]=JSON.parse(fs.readFileSync(fl[k],'utf8')).a.tmap});s=s.replace(m[0],()=>'  var M = '+JSON.stringify(M)+';');fs.writeFileSync(F,s);
