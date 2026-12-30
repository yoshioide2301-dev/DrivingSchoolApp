// シミュレーターの点検の台本（11/16）。CI の点検の組み立てのときだけ www に入れる。App Store・TestFlight の版には入らない。
// 端末の機能（通知の許可・通知の予約の件数・評価のお願いの画面）を、実際の iOS の部品で確かめる。
// 進み具合は console.log の「MSELF:」で外の台本（.github/scripts/sim-check.sh）に伝え、写真はそちらが撮る。
(function () {
  // 合図は画面出力と、端末の保管場所（UserDefaults の CapacitorStorage.mself_log）の両方に書く（画面出力は遅れて出ることがあるため）
  var buf = sessionStorage.getItem('mself_buf') || '';
  var log = function (s) {
    console.log('MSELF:' + s); buf += 'MSELF:' + s + '\n'; sessionStorage.setItem('mself_buf', buf);
    try { window.Capacitor.Plugins.Preferences.set({ key: 'mself_log', value: buf }); } catch (e) {}
  };
  var sleep = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var vis = function (sel) { var e = document.querySelector(sel); return e && e.offsetParent !== null ? e : null; };
  var act = function (a) { var list = document.querySelectorAll('[data-action="' + a + '"]'); for (var i = 0; i < list.length; i++) if (list[i].offsetParent !== null) { list[i].click(); return true; } return false; };
  var waitFor = async function (sel, ms) { for (var t = 0; t < (ms || 8000); t += 200) { if (vis(sel)) return vis(sel); await sleep(200); } return null; };
  var result = function (name, ok, detail) { log('RESULT:' + (ok ? 'PASS' : 'FAIL') + ':' + name + ':' + (detail || '')); };
  // 写真の合図の後は長めに待つ（11/16：起動直後は合図が数秒遅れて届き、前の場面の写真にならなかった）
  var shot = async function (name) { log('SHOT:' + name); await sleep(7000); };
  var stage = sessionStorage.getItem('mself_stage') || 'A';
  window.confirm = function () { return true }; window.alert = function () {};

  async function five() {
    act('go-home'); await sleep(400); act('open-start'); await sleep(600);
    var s = document.querySelector('[data-action="start-chapter"]'); if (s) s.click(); await sleep(800);
    var order = ['.choice-btn:not([disabled])', '[data-action="next-question"]', '[data-action="skip-reflection"]', '[data-action="select-mood"]', '[data-action="next-after-reflection"]'];
    for (var i = 0; i < 80 && !document.querySelector('.screen--result'); i++) {
      for (var j = 0; j < order.length; j++) { var e = vis(order[j]); if (e) { e.click(); break; } }
      await sleep(350);
    }
    return !!document.querySelector('.screen--result');
  }

  async function runA() {
    // 1. 版と問題の数
    act('go-home'); await sleep(600); act('open-settings'); await sleep(800); // 1.2.14：初回は問題の画面から始まるので、先にホームへ
    var vt = (document.querySelector('[data-action="dev-tap"]') || {}).textContent || '';
    result('設定の版の表示がある', /^ミチト v\d+\.\d+\.\d+/.test(vt.trim()), vt.trim());
    act('go-home'); await sleep(500); act('open-start'); await sleep(800);
    var has500 = document.body.innerText.indexOf('500問から5問') >= 0;
    result('出題の画面に「500問から5問」', has500, '');
    act('go-home'); await sleep(600);
    await shot('01_ホーム');
    // 12/5 1.2.13：試験の日（暦のボタン）と、挨拶の枠の大きさが変わらないこと。iPhone の文字で確かめる
    if (document.querySelector('.home-hero .exam-chip')) {
      var heroOk = function () { var hero = document.querySelector('.home-hero'), c = hero && hero.querySelector('.exam-chip'); if (!c) return 'カードなし'; var a = hero.getBoundingClientRect().height; var ph = document.createElement('i'); c.replaceWith(ph); var b = hero.getBoundingClientRect().height; ph.replaceWith(c); var cr = c.getBoundingClientRect(), hr = hero.getBoundingClientRect(); return (Math.abs(a - b) < 1 && cr.bottom <= hr.bottom + 0.5) ? '' : ('枠 ' + b + '→' + a + 'px・カード下端 ' + cr.bottom + '/' + hr.bottom); };
      var ymd = function (d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); };
      var pick = async function (off) {
        act('exam-open'); await sleep(700);
        var d = new Date(); d.setDate(d.getDate() + off); var v = ymd(d), n = new Date();
        var diff = (d.getFullYear() * 12 + d.getMonth()) - (n.getFullYear() * 12 + n.getMonth());
        var cur = document.querySelector('[data-testid="exam-cal-month"]'), pm = cur ? cur.textContent.match(/\d+/g).map(Number) : [n.getFullYear(), n.getMonth() + 1];
        var shownDiff = (d.getFullYear() * 12 + d.getMonth()) - (pm[0] * 12 + pm[1] - 1);
        for (var i = 0; i < Math.abs(shownDiff); i++) { act(shownDiff > 0 ? 'exam-month-next' : 'exam-month-prev'); await sleep(300); }
        var b = document.querySelector('[data-action="exam-day"][data-date="' + v + '"]'); if (b) b.click(); await sleep(400);
        var save = document.querySelector('[data-action="exam-save"]'); var en = save && !save.disabled; if (save) save.click(); await sleep(700);
        return en;
      };
      var w0 = heroOk(); result('ホーム：試験のカードが挨拶の枠の中・枠の大きさは同じ（未入力）', !w0, w0);
      var en10 = await pick(10);
      var t10 = (document.querySelector('.home-hero .exam-chip') || {}).textContent || '';
      result('暦で10日後を押して「決める」→ 札が あと 10 日', en10 && t10.indexOf('あと 10 日') >= 0, t10.trim());
      var w1 = heroOk(); result('ホーム：あと○日でも枠の大きさは同じ', !w1, w1);
      await shot('01b_ホーム_あと10日');
      act('exam-open'); await sleep(700); await shot('01c_試験の日の暦'); act('go-home'); await sleep(500);
      await pick(-1);
      var ty = (document.querySelector('.home-hero .exam-chip') || {}).textContent || '';
      result('昨日を選ぶ → 札が「結果を入れる」', ty.indexOf('結果を入れる') >= 0, ty.trim());
      var w2 = heroOk(); result('ホーム：結果を聞く形でも枠の大きさは同じ', !w2, w2);
      await shot('01d_ホーム_どうでしたか');
      act('exam-result'); await sleep(700); act('exam-pass'); await sleep(700);
      result('「合格した」→ お祝いの画面', document.body.innerText.indexOf('合格おめでとうございます') >= 0, '');
      act('exam-pass-close'); await sleep(700);
      // 12/30：本免が入った版では、合格するとホームは本免（札は本免の試験日）。仮免に戻して合格の札を見る
      var sk = document.querySelector('[data-action="stage"][data-stage="karimen"]');
      if (sk) { var th = (document.querySelector('.home-hero .exam-chip') || {}).textContent || ''; result('仮免に合格 → 本免のホームに試験日の札', th.indexOf('試験日') >= 0, th.trim()); await shot('01e2_本免のホーム_試験日'); sk.click(); await sleep(700); }
      var tp = (document.querySelector('.home-hero .exam-chip') || {}).textContent || '';
      result('「閉じる」→ ホームに「合格」', tp.indexOf('合格') >= 0, tp.trim());
      await shot('01e_ホーム_合格');
      localStorage.removeItem('michito_exam'); localStorage.removeItem('michito_stage'); act('open-settings'); await sleep(500); act('go-home'); await sleep(600);
    }
    // 2. 5問を解く → 通知の問いかけが出る
    var done = await five();
    result('5問を解き終える', done, '');
    var ask = await waitFor('[data-testid="reminder-ask"]', 5000);
    result('5問の後の通知の問いかけが出る', !!ask, '');
    if (ask) ask.scrollIntoView({ block: 'center' });
    await shot('02_通知の問いかけ');
    // 3. 「はい」→ iOS の許可の画面（外の台本が写真を撮って「許可」を押す）
    log('WAIT_PERMISSION'); act('reminder-ask-yes');
    var ok = await waitFor('[data-testid="reminder-ask-done"]', 60000);
    var perm = '?';
    try { perm = (await window.Capacitor.Plugins.LocalNotifications.checkPermissions()).display; } catch (e) { perm = 'err ' + e.message; }
    result('許可の後に「毎日20時にお知らせ」が出る', !!ok, 'iOS の許可の状態=' + perm);
    if (ok) ok.scrollIntoView({ block: 'center' });
    await shot('04_通知オン');
    // 4. 予約の件数（今日は学んだので13件）
    await sleep(1500);
    var cap = window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.LocalNotifications;
    var pend = cap ? (await cap.getPending()).notifications.length : -1;
    result('iOS に予約された通知が13件（今日の分は除く）', pend === 13, pend + '件');
    // 5. 評価のお願いの準備：学んだ日を2日にして読み込み直す
    localStorage.setItem('zerodora_history', JSON.stringify([{ date: '2026-10-19', sessionId: 'a', count: 5 }, { date: '2026-10-20', sessionId: 'b', count: 5 }]));
    localStorage.removeItem('michito_review_asked');
    sessionStorage.setItem('mself_stage', 'B'); await sleep(1500); location.reload();
  }

  async function runB() {
    act('go-home'); await sleep(400); act('mock-open'); await sleep(600); act('mock-start'); await sleep(800); act('mock-finish');
    await sleep(4000);
    await shot('05_評価のお願い');
    var asked = localStorage.getItem('michito_review_asked') || '';
    result('模試の後に評価のお願いを呼んだ（この版で1回）', /\d+\.\d+\.\d+/.test(asked), asked);
    sessionStorage.setItem('mself_stage', 'END');
    localStorage.setItem('mself_fs', '1'); log('DONE');
  }

  // 12/27：端末の「さらに大きな文字」を変えて開き直したときのホームを測る（2回目以降の起動だけ。sim-check.sh が大きさを変えて起動する）
  async function runFS() {
    for (var i = 0; i < 4 && !vis('.today-card'); i++) { act('go-home'); await sleep(1500); }
    window.scrollTo(0, 0); await sleep(1000);
    var p = document.createElement('p'); p.style.cssText = 'position:absolute;font:-apple-system-body;margin:0'; p.textContent = '字'; document.body.appendChild(p);
    var c = document.querySelectorAll('.today-card'), tab = document.querySelector('.tabbar');
    var b = c.length ? c[c.length - 1].getBoundingClientRect().bottom : 9999, t = tab ? tab.getBoundingClientRect().top : 0;
    var h = document.querySelector('.today-card'), d = { cards: c.length, bottom: Math.round(b), tab: Math.round(t), iw: innerWidth, ih: innerHeight, cardFont: h ? getComputedStyle(h).fontSize : '', cardH: h ? Math.round(h.getBoundingClientRect().height) : 0, osBody: getComputedStyle(p).fontSize, side: document.documentElement.scrollWidth - innerWidth, fit: document.documentElement.className };
    p.remove(); log('FS:' + JSON.stringify(d)); log('RESULT:' + (c.length && b <= t && d.side <= 0 ? 'PASS' : 'FAIL') + ':端末の文字の大きさ:' + JSON.stringify(d)); log('FSDONE');
  }

  async function main() {
    for (var t = 0; t < 60 && !document.querySelector('[data-action]'); t++) await sleep(500);
    await sleep(1500);
    // 1.2.14：入れたばかりの端末では、使い方を出さずアニメ動画の5問の1問目から始まる
    if (localStorage.getItem('mself_fs')) { await runFS(); return; }
    if (stage === 'A' && !sessionStorage.getItem('mself_first')) { sessionStorage.setItem('mself_first', '1'); result('初めて開いた人はアニメ動画の1問目から', !!vis('.choice-btn') && !vis('.guide-screen'), document.querySelector('.screen') ? document.querySelector('.screen').className : ''); await shot('first-run'); }
    if (!localStorage.getItem('michito_guide_seen')) { localStorage.setItem('michito_guide_seen', 'true'); location.reload(); return; }
    try { if (stage === 'A') await runA(); else if (stage === 'B') await runB(); }
    catch (e) { result('台本の途中で止まった', false, String(e && e.message)); localStorage.setItem('mself_fs', '1'); log('DONE'); }
  }
  window.addEventListener('error', function (e) { result('ページのエラー', false, e.message); });
  main();
})();
