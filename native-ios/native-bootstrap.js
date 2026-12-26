import {Capacitor} from '@capacitor/core';
import {Preferences} from '@capacitor/preferences';
import {FirebaseAnalytics} from '@capacitor-firebase/analytics';
import {FirebaseCrashlytics} from '@capacitor-firebase/crashlytics';
import {FirebasePerformance} from '@capacitor-firebase/performance';
import {LocalNotifications} from '@capacitor/local-notifications';
import {InAppReview} from '@capacitor-community/in-app-review';
window.Capacitor=Capacitor;
// 12/2 1.2.11：開発版かどうかの印はファイルの上で決める。11/21 に「利用状況の集計」の囲みの中だけで決めていたため、通知の囲みから見えず、通知の予約が毎回エラーで止まっていた
const dev=__MICHITO_DEV__;
const owned=k=>k.startsWith('michito_')||k.startsWith('zerodora_');
const originalSet=Storage.prototype.setItem,originalRemove=Storage.prototype.removeItem;
let pending=Promise.resolve();
function persist(operation){pending=pending.then(operation).catch(()=>{window.dispatchEvent(new CustomEvent('michito-native-storage-error'));});}
if(Capacitor.isNativePlatform()){
  try{
    const {keys}=await Preferences.keys();
    for(const key of keys.filter(owned)){const {value}=await Preferences.get({key});if(value!==null)originalSet.call(localStorage,key,value);}
    for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(owned(key)&&!keys.includes(key))await Preferences.set({key,value:localStorage.getItem(key)});}
    Storage.prototype.setItem=function(key,value){originalSet.call(this,key,value);if(this===localStorage&&owned(String(key)))persist(()=>Preferences.set({key:String(key),value:String(value)}));};
    Storage.prototype.removeItem=function(key){originalRemove.call(this,key);if(this===localStorage&&owned(String(key)))persist(()=>Preferences.remove({key:String(key)}));};
  }catch(e){
    const warning=document.createElement('p');warning.setAttribute('role','alert');warning.textContent='学習の保存先を利用できません。アプリを再起動して確認してください。';document.body.prepend(warning);
  }
}
window.addEventListener('michito-native-storage-error',()=>{if(document.getElementById('native-storage-alert'))return;const p=document.createElement('p');p.id='native-storage-alert';p.setAttribute('role','alert');p.textContent='学習の保存ができません。アプリを閉じる前に保存先をご確認ください。';document.body.prepend(p);});
// 利用状況の集計（1.3）。設定で「送らない」にした人からは何も送らない。広告の識別子は使わない
if(Capacitor.isNativePlatform()){
  const setAll=on=>Promise.all([
    FirebaseAnalytics.setEnabled({enabled:on}),
    FirebaseCrashlytics.setEnabled({enabled:on}),
    FirebasePerformance.setEnabled({enabled:on})
  ]).catch(()=>{});
  // M-54（11/16）：開発用アプリ「ミチト開発」は本番の数字に混ざらないよう、何も送らない
  // 11/17 開発版はどの画面でも見分けられるよう、上の端に黄色の帯「開発版」を出す（本番には出ない）
  if(dev){const b=()=>{if(document.getElementById('michito-dev-badge'))return;const e=document.createElement('div');e.id='michito-dev-badge';e.textContent='開発版';e.setAttribute('aria-hidden','true');e.style.cssText='position:fixed;top:env(safe-area-inset-top,0px);left:50%;transform:translateX(-50%);z-index:2147483647;background:#FFE97A;color:#0B2F6E;font:700 11px/1 -apple-system,sans-serif;padding:3px 10px;border-radius:0 0 8px 8px;pointer-events:none;';document.body.appendChild(e);};document.body?b():document.addEventListener('DOMContentLoaded',b);}
  let off=dev;try{off=dev||JSON.parse(localStorage.getItem('michito_analytics_off')||'false')===true;}catch(e){}
  setAll(!off);
  window.michitoSetAnalytics=on=>setAll(on&&!dev);
  window.michitoLog=(name,params)=>{
    if(dev)return;
    let o=false;try{o=JSON.parse(localStorage.getItem('michito_analytics_off')||'false')===true;}catch(e){}
    if(o)return;
    if(name==='screen'){FirebaseAnalytics.setCurrentScreen({screenName:String(params.name||'')}).catch(()=>{});return;}
    FirebaseAnalytics.logEvent({name,params}).catch(()=>{});
  };
}
// 1.2.2 学習の通知（端末の中だけで予約。どこにも送らない）と App Store の評価のお願い（Apple 標準）
if(Capacitor.isNativePlatform()){
  // 消すのは学習の通知（2200〜2289）だけ。試しの通知（2299）はアプリを離れても消さない
  const ids=()=>LocalNotifications.getPending().then(r=>(r.notifications||[]).filter(n=>n.id>=2200&&n.id<2290).map(n=>({id:n.id}))).catch(()=>[]);
  const cancel=async()=>{const n=await ids();if(n.length)await LocalNotifications.cancel({notifications:n}).catch(()=>{});};
  let chain=Promise.resolve();
  window.michitoNotify={
    request:()=>LocalNotifications.requestPermissions().then(p=>p.display==='granted').catch(()=>false),
    cancel:()=>{chain=chain.then(cancel);return chain;},
    schedule:list=>{chain=chain.then(async()=>{await cancel();if(!list.length)return;
      // 1.2.3：時刻だけ（古い形）でも、{at,title,body}（挨拶・続きの文）でも受け取る
      await LocalNotifications.schedule({notifications:list.map((x,i)=>{const o=typeof x==='object'&&x?x:{at:x};return {id:2200+i,title:(dev?'【開発版】':'')+(o.title||'今日の5問'),body:o.body||'今日の5問、少しだけやってみませんか？',schedule:{at:new Date(o.at),allowWhileIdle:true},isExactNotification:false};})}).catch(()=>{});}).catch(e=>{window.michitoNotifyLastError=String(e&&e.message||e);});return chain;}
  };
  // 開発用の隠しメニュー：予約中の通知と、1分後の試しの通知（12/2）
  window.michitoNotifyPending=()=>LocalNotifications.getPending().then(r=>(r.notifications||[]).map(n=>({id:n.id,title:n.title,at:n.schedule&&n.schedule.at}))).catch(e=>({error:String(e&&e.message||e)}));
  window.michitoNotifyTest=()=>LocalNotifications.requestPermissions().then(p=>{if(p.display!=='granted')return 'denied';
    return LocalNotifications.schedule({notifications:[{id:2299,title:(dev?'【開発版】':'')+'試しの通知',body:'この通知が届けば、学習の通知は動いています。',schedule:{at:new Date(Date.now()+60000),allowWhileIdle:true},isExactNotification:false}]}).then(()=>'ok');}).catch(e=>'error:'+String(e&&e.message||e));
  window.michitoReview=()=>InAppReview.requestReview().catch(()=>{});
}
const app=document.createElement('script');app.src='app.js';document.body.append(app);
