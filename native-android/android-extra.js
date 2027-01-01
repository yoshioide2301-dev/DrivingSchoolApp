// Android だけの橋渡し（A7・A9、12/22）。native-bootstrap.js より先に読み込まれ、app.js が Android と分かるように印を付ける
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
import {Share} from '@capacitor/share';
import {AppUpdate} from '@capawesome/capacitor-app-update';
if(Capacitor.getPlatform()==='android'){
  window.michitoPlatform='android';
  // 12/25 Galaxy の確認：開発版（ミチト開発）は Google Play のページも .dev の方へ（本番の jp.zglab.michito は公開前で「アイテムは見つかりませんでした」になる）
  window.michitoAndroidPkg=__MICHITO_DEV__?'jp.zglab.michito.dev':'jp.zglab.michito';
  // 12/27 Galaxy の確認：Android の中には navigator.share が無く、代わりの「写す」も断られて URL だけが出ていた（その下の「応援する」が押され、Google Play が開いた）。
  // iPhone と同じく、端末の共有先を選ぶ画面を出す
  Object.defineProperty(navigator,'share',{configurable:true,value:d=>Share.share({title:d.title,text:d.text,url:d.url,dialogTitle:'ミチトを仲間に教える'})});
  // 12/31 新しい版のお知らせ（本番も）：Google Play の公式の仕組みに、新しい版の有無だけを聞く。カードの見え方と「あとで」は app.js（iPhone と同じ）
  window.michitoStoreUpdate=()=>AppUpdate.getAppUpdateInfo().then(i=>(i.updateAvailability===2||i.updateAvailability===3)?String(i.availableVersionCode||''):'');
  // 12/27 あなたの依頼：開発版は Play ストアを開かずに更新できるように。新しい版が届いていたら上に帯を出し、押すと Google Play の更新の画面が出る（開発版だけ）
  if(__MICHITO_DEV__){
    const ready=App.getInfo().then(i=>{window.michitoBuild=i.build;}).catch(()=>{});
    // 1/1 帯が出なかった理由を後から見分けるための記録（開発版だけ。時刻・入っている版・Google Play の返事を6件まで。確認のメールの終わりに付く）
    const note=t=>{try{const k='michito_dev_update_log',d=new Date(),z=n=>String(n).padStart(2,'0'),l=JSON.parse(localStorage.getItem(k)||'[]');l.push((d.getMonth()+1)+'/'+d.getDate()+' '+z(d.getHours())+':'+z(d.getMinutes())+' 版'+(window.michitoBuild||'？')+' '+t);localStorage.setItem(k,JSON.stringify(l.slice(-6)));}catch(e){}};
    const bar=n=>{
      let b=document.getElementById('dev-update-bar'); if(b)return;
      b=document.createElement('button');b.id='dev-update-bar';b.type='button';b.textContent='ミチト開発に新しい版'+(n?'（版'+n+'）':'')+'があります。押して更新（更新後に開かなければ、アイコンから）';
      b.style.cssText='position:fixed;left:12px;width:calc(100% - 24px);box-sizing:border-box;top:calc(env(safe-area-inset-top,0px) + 36px);z-index:9999;min-height:56px;padding:12px 16px;border:1px solid rgba(255,255,255,.28);border-radius:16px;background:linear-gradient(180deg,#0A8792,#07626C);color:#fff;font:700 17px/1.4 sans-serif;box-shadow:0 8px 20px rgba(7,98,108,.30)';
      b.addEventListener('click',()=>{b.disabled=true;note('帯を押した');AppUpdate.performImmediateUpdate().then(r=>note('更新の返事 '+(r&&r.code))).catch(e=>{note('更新の誤り '+String(e&&e.message||e).slice(0,80));return AppUpdate.openAppStore({androidPackageName:window.michitoAndroidPkg}).catch(()=>{});}).finally(()=>{b.remove();});});
      document.body.append(b);
    };
    window.michitoUpdateBar=bar;   // 点検で帯の見え方を確かめるため
    const look=()=>AppUpdate.getAppUpdateInfo().then(i=>{window.michitoUpdateInfo=i;const on=(i.updateAvailability===2||i.updateAvailability===3)&&i.immediateUpdateAllowed!==false;note('有無'+i.updateAvailability+' 新しい版'+(i.availableVersionCode||'-')+' すぐ更新'+(i.immediateUpdateAllowed===false?'不可':'可')+' 帯'+(on?'あり':'なし'));if(on)bar(i.availableVersionCode);}).catch(e=>{const m=String(e&&e.message||e);window.michitoUpdateInfo={error:m};note('誤り '+m.slice(0,80));});
    ready.then(look);App.addListener('resume',look);
  }
  // 12/31 アプリを離れたら（ホームへ戻る・別のアプリ・電話）、解説の声を止める。画面側の合図（visibilitychange）だけでは止まらなかった（版44 の自動点検）
  const leave=()=>window.dispatchEvent(new Event('michito:leave'));
  App.addListener('pause',leave);App.addListener('appStateChange',s=>{if(!s.isActive)leave();});
  // A7：端末の戻る操作（ジェスチャー・3ボタン・予測型の戻る）。ホームではアプリを閉じる。それ以外は画面の「戻る」と同じ
  App.addListener('backButton',()=>{
    let handled=false;
    try{handled=typeof window.michitoBack==='function'&&window.michitoBack()===true;}catch(e){handled=true;}
    if(!handled)App.exitApp();
  });
}
