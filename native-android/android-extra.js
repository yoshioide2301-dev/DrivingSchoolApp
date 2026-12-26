// Android だけの橋渡し（A7・A9、12/22）。native-bootstrap.js より先に読み込まれ、app.js が Android と分かるように印を付ける
import {Capacitor} from '@capacitor/core';
import {App} from '@capacitor/app';
if(Capacitor.getPlatform()==='android'){
  window.michitoPlatform='android';
  // 12/25 Galaxy の確認：開発版（ミチト開発）は Google Play のページも .dev の方へ（本番の jp.zglab.michito は公開前で「アイテムは見つかりませんでした」になる）
  window.michitoAndroidPkg=__MICHITO_DEV__?'jp.zglab.michito.dev':'jp.zglab.michito';
  // A7：端末の戻る操作（ジェスチャー・3ボタン・予測型の戻る）。ホームではアプリを閉じる。それ以外は画面の「戻る」と同じ
  App.addListener('backButton',()=>{
    let handled=false;
    try{handled=typeof window.michitoBack==='function'&&window.michitoBack()===true;}catch(e){handled=true;}
    if(!handled)App.exitApp();
  });
}
