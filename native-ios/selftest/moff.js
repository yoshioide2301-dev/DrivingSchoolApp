// 通信を切ったまま、入れたばかりの状態から使えるかの点検（12/28）。シミュレーターの点検のときだけ、mself.js の代わりに入れる。
// 通信を切るのは外の台本（sim-check.sh）。ここは本物のアプリの画面を順に押すだけ。
(function () {
  var L = localStorage, log = function (s) { console.log('MSELF:' + s); };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var result = function (n, ok, d) { log('RESULT:' + (ok ? 'PASS' : 'FAIL') + ':通信なし：' + n + ':' + (d || '')); };
  var vis = function (s) { var l = document.querySelectorAll(s); for (var i = 0; i < l.length; i++) if (l[i].offsetParent !== null) return l[i]; return null; };
  var act = function (a) { var e = vis('[data-action="' + a + '"]'); if (e) e.click(); return !!e; };
  var shot = async function (n) { log('SHOT:off-' + n); await sleep(2500); };
  var text = function () { return document.body.innerText; };
  var home = async function () { act('go-home'); await sleep(400); };
  var errs = [], bad = {};
  window.confirm = function () { return true; }; window.alert = function () {};
  window.addEventListener('error', function (e) { if (e.message) errs.push(e.message); });
  var pics = function () { [].forEach.call(document.images, function (i) { if (i.complete && !i.naturalWidth) bad[i.src] = 1; }); };
  // 5問を最後まで。途中で解説のアニメと声も確かめる
  async function five(name, voice) {
    var order = ['.choice-btn:not([disabled])', '[data-action="next-question"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]'], heard = '', anime = 0;
    for (var i = 0; i < 90 && !document.querySelector('.screen--result'); i++) {
      var v = voice && !heard && vis('.anime-voice');
      if (v) { v.click(); await sleep(1500); heard = vis('.anime-voice.is-playing') ? '鳴っている' : '鳴らない'; await shot('解説アニメ_' + name); }
      if (vis('.anime-voice')) anime++;
      pics();
      for (var j = 0; j < order.length; j++) { var e = vis(order[j]); if (e) { e.click(); break; } }
      await sleep(250);
    }
    result(name + 'を最後まで', !!document.querySelector('.screen--result'), 'アニメの解説 ' + anime);
    if (voice) result(name + '：アニメの声', heard === '鳴っている', heard || '声のボタンが出ない');
  }
  async function main() {
    for (var t = 0; t < 40 && !document.querySelector('[data-action]'); t++) await sleep(300);
    await sleep(1200);
    var st = L.getItem('moff') || '1';
    if (st === '1') {
      result('入れた直後の初回の起動で、1問目が出る', !!vis('.choice-btn'), ''); await shot('01_初回');
      await five('初回の5問', true); await shot('02_初回の結果');
      L.setItem('michito_guide_seen', 'true'); L.setItem('moff', '2'); log('NEXT'); return;
    }
    if (st === '2') {
      await home(); result('アプリを開き直してもホームが出る', !!vis('.today-card'), 'カード ' + document.querySelectorAll('.today-card').length); await shot('03_ホーム');
      act('mock-open'); await sleep(400); act('mock-start'); await sleep(500);
      for (var i = 0; i < 3; i++) { act('mock-answer'); await sleep(200); var n = vis('[data-action="mock-jump"].btn-pill'); if (n) n.click(); await sleep(200); }
      act('mock-finish'); await sleep(700); result('仮免模試の採点', text().indexOf('仮免模試 結果') >= 0, ''); await shot('04_模試の採点');
      var p = [['open-history', '履歴'], ['open-training-notes', 'メモ'], ['open-settings', '設定']];
      for (var k = 0; k < p.length; k++) { await home(); var o = act(p[k][0]); await sleep(400); result(p[k][1] + 'が開く', o && text().length > 60, ''); }
      // 本免は、まだ開発の表示を入れたときだけ出る（2.0.0 で外す）
      L.setItem('michito_dev_mode', 'true'); L.setItem('moff', '3'); location.reload(); return;
    }
    await home(); var h = vis('[data-testid="stage-honmen"]');
    if (h) {
      h.click(); await sleep(600); await shot('05_本免のホーム');
      act('hm-setup'); await sleep(400); act('hm-start'); await sleep(600);
      for (var m = 0; m < 3; m++) { act('hm-answer'); await sleep(200); var x = vis('[data-action="hm-jump"].btn-pill'); if (x) x.click(); await sleep(200); }
      act('hm-finish'); await sleep(900); result('本免模試の採点', !!vis('[data-action="hm-filter"],[data-action="hm-open"]'), ''); await shot('06_本免模試の採点');
      await home(); act('hz-practice'); await sleep(900); pics(); result('危険予測の場面が出る', !!document.querySelector('.hz-pick, [data-action^="hz-"]'), ''); await shot('07_危険予測');
      await home(); var k2 = vis('[data-action="start-hn"][data-kind="hikkake"]'); if (k2) k2.click(); await sleep(600); await five('ひっかけの5問', false);
    } else result('本免のホーム', false, '切り替えが出ない');
    result('壊れた絵が無い', !Object.keys(bad).length, Object.keys(bad).slice(0, 3).join(' '));
    result('画面の誤りが無い', !errs.length, errs.slice(0, 3).join('｜')); log('DONE');
  }
  main().catch(function (e) { result('台本の途中で止まった', false, e && e.message); log('DONE'); });
})();
