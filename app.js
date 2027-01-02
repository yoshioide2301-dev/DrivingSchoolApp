// app.js
//
// ミチト MVP v0.1 - Step 6 + UI/ブランド移行 v1
// 「今日の10問」の基本UI・学習導線 ＋ reviewedの○×教材の出題。
// Step 6-A: 間違えた問題の復習UX改善（正解するたびに一覧から消える）
// Step 6-B: 問題後の振り返り（旧フィードバック機能を「寄り添いアンケート」へ変更）
// V4.0 DESIGN-REFERENCE: ミチトデザイン１.png / ミチトデザイン２.png の画面構成・フローを再現
//   HOME → 今日の10問 → ○×回答 → 正答は次問（解説任意）／誤答は解説 → 結果（感想任意）
// V4.1: 歯車から開く設定画面（文字サイズ 標準・大・特大／テーマ そら・やわらか・よる）。
//   選ぶとすぐに反映し、localStorage の michito_settings にだけ保存する
//
// 方針:
// - Vanilla JS のみ（フレームワーク・ビルド環境なし）
// - questions/questions.js のうち reviewStatus === "reviewed" の問題のみを
//   「今日の10問」の出題対象とする（"mock"・"draft" は出題対象に含めない）
// - Google Sheets 等の外部送信は未実装。振り返り・教習メモは localStorage のみに保存
// - バックエンド、認証、広告、課金、AI機能は未実装
// - イラスト（アプリアイコン・風景・キャラクター）は外部素材を使わず、インラインSVGで描画する
//
// 問題データの構造（QUESTION_DATA_SCHEMA.md 準拠）:
//   { id, reviewStatus, category, question, choices: [...], correct: <index>, explanation,
//     source, sourceVersion, sourceSection, lastVerifiedDate, stage, topic, difficulty, tags }
//   ※ app.js が実際に参照するのは id / reviewStatus / question / choices / correct / explanation

(function () {
  "use strict";

  var APP_VERSION = "1.9.17"; // 12/17 あなたの提案：本免の開発版は 1.9.x（仮免の 1.2.x と見分けるため）。公開の版は 2.0.0
  // 1.2 M-19：アップデートの履歴（ウェザップの型：今回の注目ポイント／【新機能】【改善】【不具合修正】【その他】）。新しい版を出すたびに先頭へ足す
  // 12/25 あなたの OK（GPT 依頼351・Gemini の案）：項目ごとに対象の印を付け、アプリの中では今の端末に当てはまる本体の変更だけを出す。
  //   文字列＝共通の本体の変更／{ t: 文, os: "ios" か "android" }＝その端末だけ／{ t: 文, store: true }＝ストアの掲載だけ（アプリの中には出さない）。
  //   出す項目が1つも無い版は、版ごと出さない。App Store を Google Play に機械的に置き換えない。
  // 1.9.x は本免の開発版だけ。2.0.0 にするときに外す
  var UPDATES = [
    { v: "1.9.17", date: "2027年1月", point: "本免の開発版です。本免の「使い方」を絵で見られるようにし、解説のアニメの動きを自然にしました。", items: [
      ["追加", ["本免の「ミチトの使い方」を、7枚の絵で見られるようにしました。", { t: "「ミチト開発」で、本免の問題・危険予測・本免模試を使えるようにしました。", os: "android" }]],
      ["改善", ["解説のアニメ6問の動きを、より自然にしました。", "1問の問題文と解説を、分かりやすくしました。", "模試の結果に、答えていない問題の数を出すようにしました。答えていない問題は「間違い問題」に入りません。", "「ミチトを仲間に教える」で送る文に、本免のことを加えました。"]],
      ["その他", ["開発版の確認用です。これまでに付けた OK と指摘は、そのまま残ります。"]]
    ] },
    { v: "1.9.16", date: "2026年12月", point: "本免の開発版です。解説のアニメを増やし、本免模試で間違えた問題を解き直せるようにしました。", items: [
      ["追加", ["本免模試で間違えた問題が、「間違い問題」に入ります。模試を解いた日も、学んだ日に数えます。"]],
      ["改善", ["解説のアニメを35問増やしました。", "解説のアニメの絵を見やすくし、声の間を短くしました。", "「声つきで見る」のボタンを見つけやすくし、押すとすぐ声が出るようにしました。もう一度押すと止まります。", "本免のホームに「あなたの現在地」と本免の試験日を加え、学習履歴に本免模試の点数の推移を出しました。", "ホームの風景を、朝から夕暮れまでの光で描き直しました。"]],
      ["その他", ["開発版の確認用です。これまでに付けた OK と指摘は、そのまま残ります。"]]
    ] },
    { v: "1.9.15", date: "2026年12月", point: "本免の開発版です。解説の図を、声に合わせて順に見せるアニメにしました。", items: [
      ["改善", ["解説のアニメを20問増やし、2問を作り直しました。"]],
      ["その他", ["開発版の確認用です。これまでに付けた OK と指摘は、そのまま残ります。"]]
    ] },
    { v: "1.9.14", date: "2026年12月", point: "本免の開発版です。問題と解説は 1.9.13 と同じです。", items: [
      ["その他", ["開発版の確認用です。「この版の確認」の一覧を短くしました。これまでに付けた OK と指摘は、そのまま残ります。"]]
    ] },
    { v: "1.9.13", date: "2026年12月", point: "本免の開発版です。解説アニメの声の間を詰め、高速道路の合流のアニメに、加速車線の終わりの場面を足しました。", items: [
      ["その他", ["開発版の確認用です。設定の一番下「この版の確認」の一番上に「今回の直し」を置きました。これまでに付けた OK と指摘は、そのまま残ります。"]]
    ] },
    { v: "1.9.12", date: "2026年12月", point: "本免の開発版です。本免の問題を、1問ずつ解いて確認できるようにしました。", items: [
      ["その他", ["開発版の確認用です。設定の一番下「この版の確認」から、問題を続けて解き、解説の下で OK と指摘を付けられます。"]]
    ] },
    { v: "1.9.11", date: "2026年12月", point: "本免の開発版です。本免模試の文章問題の解説に、アニメ動画と図を入れました。", items: [
      ["その他", ["開発版の確認用です。ホームの上で仮免と本免を切り替えられます。本免のホームに、今日の5問・本免模試・危険予測・ひっかけ問題を並べました。"]]
    ] },
    { v: "1.9.10", date: "2026年12月", point: "本免の開発版です。本番と同じ形の本免模試（95問・50分）を2回分と、危険予測の答え合わせに動く解説アニメを入れました。仮免の 1.2.17〜1.2.20 の改善も入れました。", items: [
      ["その他", ["開発版の確認用です。ホームの一番下の3つのボタン、仮免模試のカードの余白とゴールの旗、ホームの3枚のカードの収まり方、アップデートの履歴の出し方を、仮免の版と同じにしました。"]]
    ] },
    { v: "1.9.9", date: "2026年12月", point: "本免の開発版です。危険予測の残り4場面を入れました（全部で10場面）。", items: [
      ["その他", ["開発版の確認用です。設定の一番下の「この版の確認」から、危険予測の4場面（HZ-001・003・004・005）を解けます。本番の流れにはまだ出しません。"]]
    ] },
    { v: "1.9.8", date: "2026年12月", point: "本免の開発版です。危険予測の2場面の絵を、さらに見やすくしました。", items: [
      ["その他", ["開発版の確認用です。HZ-010 は、対向車が自転車を追い越そうとしてはみ出してくる絵にしました（答えの絵と、真上から見た図）。HZ-002 は、真上から見た図の二輪車を、人が乗った形で描きました。"]]
    ] },
    { v: "1.9.7", date: "2026年12月", point: "本免の開発版です。危険予測の2場面の「真上から見ると」の図を見やすくしました。", items: [
      ["その他", ["開発版の確認用です。HZ-002 は、二輪車の通り道を上から下へまっすぐにし、直進してくる車を描きました。HZ-010 は、対向車のはみ出しを大きくし、止まっているバイクをよけている様子を描きました（答えの絵も同じにしました）。"]]
    ] },
    { v: "1.9.6", date: "2026年12月", point: "本免の開発版です。危険予測（絵1枚に3つの問い）の6場面を、開発版の確認の一覧から解けるようにしました。", items: [
      ["その他", ["開発版の確認用です。設定の一番下の「この版の確認」から、危険予測の6場面（HZ-002・006・007・008・009・010）を解けます。本番の流れにはまだ出しません。"]]
    ] },
    { v: "1.9.5", date: "2026年12月", point: "本免の開発版です。解説のアニメ動画の🔊 ボタンと、2問の見せ方を直しました。", items: [
      ["その他", ["開発版の確認用です。🔊 を押すと、声が出ている間はボタンが青くなり「声を再生中」と出ます。HP-09（追い越し）は、ルームミラーに映る追い越した車が、やや左に見えて遠ざかるように直しました。HP-25（工事で左側がふさがった所）は、最初の声が出るまでの間を短くしました。"]]
    ] },
    { v: "1.9.4", date: "2026年12月", point: "本免の開発版です。解説のアニメ動画の声を、最後まで続くようにしました。", items: [
      ["その他", ["開発版の確認用です。HP-09（追い越し）、HP-12（本線へ合流）、HP-25（工事で左側がふさがった所）のアニメ動画で、🔊 を押すと、画面のテロップが出るたびに声でも読みます。声の長い場面は少しゆっくり再生します。顔を向けて直接見る場面は、黄色い丸から向きを示す矢印にしました。「幅」の読みも直しました。"]]
    ] },
    { v: "1.9.3", date: "2026年12月", point: "本免の開発版です。解説のアニメ動画を2問ふやし、1問を直しました。", items: [
      ["その他", ["開発版の確認用です。工事で左側がふさがった所を通る問題（HP-25）と、本線へ合流する問題（HP-12）に、アニメ動画を入れました。追い越しの問題（HP-09）は、左へ戻る前に左のミラーで追い越した車を確かめる場面が見えるように直しました。"]]
    ] },
    { v: "1.9.2", date: "2026年12月", point: "本免の開発版です。本免の問題に、解説のアニメ動画を入れ始めました。", items: [
      ["その他", ["開発版の確認用です。止まっている車のそばを通る問題（HP-17）と、追い越しの問題（HP-09）の解説に、アニメ動画が出ます。"]]
    ] },
    { v: "1.9.1", date: "2026年12月", point: "本免の開発版です。本免の文章問題180問（模試2回分）を入れました。", items: [
      ["その他", ["開発版の確認用です。新しい125問と、確認が済んでいる試しの26問を、設定の確認の一覧から解けます。残りの枠は、確認済みの仮免の問題を使います。"]]
    ] },
    { v: "1.3.0", date: "2027年1月", point: "解説のアニメを増やし、声つきで見るボタンを新しくしました。", items: [
      ["改善", [{ t: "図だけだった12問の解説を、声に合わせて動くアニメにしました。", os: "android" }, { t: "「声つきで見る」のボタンを見つけやすくし、押すとすぐ声が出るようにしました。もう一度押すと止まります。", os: "android" }, { t: "模試の結果に、答えていない問題の数を出すようにしました。答えていない問題は「間違い問題」に入りません。", os: "android" }, { t: "ホームの絵を新しくしました。", os: "android" }, { t: "画面の色を「よる」にしたときの文字を読みやすくしました。", os: "android" }]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.19", date: "2026年12月", point: "App Store の紹介ページを見直しました。", items: [
      ["改善", [{ t: "App Store の紹介ページの画面写真を見直しました。アプリの使い方は 1.2.18 と同じです。", store: true }]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.18", date: "2026年12月", point: "ホームの一番下から、ミチトを友だちに教えられるようになりました。", items: [
      ["新機能", ["ホームの一番下に「ミチトを仲間に教える」を置きました。LINE などで、ミチトを入手するページを送れます。", { t: "ホームの一番下に「ミチトを応援する」を置きました。ストアで評価やレビューができます。", os: "ios" /* Android は Galaxy で開くのを確かめてから os を外して共通に */ }]],
      ["改善", ["ホームのカードの余白を少し詰め、「前回の模試結果」が最初の画面で見えるようにしました。"]],
      ["不具合修正", ["仮免模試のカードの背景で、ゴールの旗が見えないことがあったのを直しました。"]]
    ] },
    { v: "1.2.17", date: "2026年12月", point: "解説のアニメ動画の声と、漢字のふりがなを見直しました。", items: [
      ["改善", ["解説のアニメ動画の声と、問題・解説の漢字のふりがなを、いまの文に合わせて見直しました。"]]
    ] },
    { v: "1.2.16", date: "2026年12月", point: "「App Store で評価する」を、見つけやすい場所にも置きました。", items: [
      ["改善", [{ t: "これまで設定の下の方にあった「App Store で評価する」を、5問が終わった画面と、仮免の学科の合格をお祝いする画面にも置きました。「ここが分かりにくい」「これが役に立った」の一言が、次の改良のいちばんの手がかりになります", os: "ios" }]]
    ] },
    { v: "1.2.15", date: "2026年12月", point: "横断歩道の問題に、車のかげから人が渡ってくる場面のアニメ動画を加えました。", items: [
      ["改善", ["止まっている車の横にある横断歩道の問題で、「徐行だけ」のときと「一時停止」したときの違いを、二つのアニメ動画で見比べられるようにしました。"]]
    ] },
    { v: "1.2.14", date: "2026年12月", point: "初めて開いたとき、すぐにアニメ動画つきの問題から始められるようになりました。", items: [
      ["改善", ["初めて開いたときは、使い方の説明より先に、アニメ動画つきの5問から始まります。答えのあとに、車や人が動くアニメ動画で正しい動きを確かめられます", "5問のあとに「ミチトの使い方を見る」から、使い方をいつでも確かめられます"]],
      ["その他", ["ご意見・ご報告の送り先のメールアドレスを support@zglab.jp に変えました"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.13", date: "2026年12月", point: "仮免の学科の日を入れると、ホームに「あと○日」が出るようになりました。", items: [
      ["新機能", ["ホームから仮免の学科の日を入れられるようになりました。試験の日まで「あと○日」が出るので、毎日の学習の目安になります", "試験の日が過ぎたら「どうでしたか？」と聞きます。まだのときは、間違えた問題の解き直しから次に備えられます"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.12", date: "2026年12月", point: "信号のある交差点のアニメ動画が、より実物に近くなりました。", items: [
      ["改善", ["信号のある交差点の問題5問のアニメ動画で、信号機の灯の並び・横断歩道・停止線を、実際の交差点に近い形にしました", "問題5問の問題文と解説を、より分かりやすい言い回しにしました"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.11", date: "2026年12月", point: "学習の通知を、好きな時刻に3つまで受け取れるようになりました。", items: [
      ["新機能", ["学習の通知の時刻を、5時から23時まで1時間ごとに、3つまで選べるようになりました。朝・昼休み・夜など、毎日の過ごし方に合わせてお知らせを受け取れます"]],
      ["修正", ["選んだ時刻に通知が届かないことがあった不具合を直しました"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.10", date: "2026年12月", point: "アニメ動画で学べる問題が100問に増えました。", items: [
      ["新機能", ["黄色の矢印の信号、赤や黄色の点滅、右折や左折の途中で赤に変わったとき、人の形の信号と自転車など、信号の問題10問の解説に、要点が順に出るアニメ動画を足しました", "駐車余地・警笛区間の標識と、停止禁止部分の道路標示の問題3問の解説にも、要点が順に出るアニメ動画を足しました", "環状交差点で右折するときの寄り方と、停車中の路面電車の左側の通り方の2問の解説に、図の中で車が動くアニメ動画を足しました"]],
      ["改善", ["「使い方」の画面の絵を、今の画面に合わせて新しくしました"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.9", date: "2026年12月", point: "一時停止の交差点の図が、動いて分かるようになりました。", items: [
      ["改善", ["一時停止の標識がある交差点の問題で、左右から来る車と、止まってから発進するまでの流れが、図の中で動いて分かるようにしました", "その図の「止まれ」の標識を、実物と同じ逆三角の形に直しました"]],
      ["その他", [{ t: "App Store の紹介の画像と動画を新しくしました", store: true }]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.8", date: "2026年12月", point: "アニメ動画で学べる問題が85問に増えました。", items: [
      ["新機能", ["免許の種類や受けられる年齢、仮免許の有効期間、最高速度など、決まりや数字を覚える問題25問の解説に、要点が順に出るアニメ動画を足しました", "通行止め・駐車禁止・高さ制限などの標識や道路標示の問題9問と、歩行者用の信号の問題1問の解説にも、標識・道路標示・信号の絵と要点が出るアニメ動画を足しました", "どちらも「声つきで見る」で、解説の最初の文を声で聞けます"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.7", date: "2026年12月", point: "アニメ動画で学べる問題が50問に増えました（500問の1割）。", items: [
      ["新機能", ["車線の通り方・進路変更・道路の中央・工事のときのはみ出し・状況に応じた速度など、運転の動きの問題6問の解説にアニメ動画を足しました", "徐行の意味・仮免許の練習のしかた・免許の種類・歩行者の扱いなど、決まりや数字を覚える問題と、標識の問題の解説に、要点が順に出るアニメ動画を足しました（あわせて14問）", "どちらも「声つきで見る」で、解説の最初の文を声で聞けます"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.6", date: "2026年11月", point: "アニメ動画で学べる問題が30問に増えました。", items: [
      ["新機能", ["踏切の一時停止、路面電車の横を通るとき、一方通行での緊急自動車、歩道を横切るとき、追越しではみ出せる道路など6問の解説にアニメ動画を足し、30問になりました"]],
      ["改善", ["「左折するときは左に寄る」問題のアニメ動画で、寄せた車が歩道にはみ出して見えないよう、動きを直しました"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.5", date: "2026年11月", point: "アニメ動画で学べる問題が24問に増え、最初の5問から見られるようになりました。", items: [
      ["新機能", ["左折・右折のしかた、交差点の優先、緊急自動車、安全地帯、トンネルの追越しなど7問の解説にアニメ動画を足し、24問になりました", "解説のアニメ動画は「🔊 声つきで見る」で、解説を声でも聞けます（音は押したときだけ出ます）"]],
      ["改善", ["「今日の5問」の範囲の一番上に「おすすめ　アニメ動画で学ぶ」を置きました。アニメ動画の問題だけで5問を解けます", "ほかの範囲を選んだときも、その範囲にアニメ動画の問題があれば、まだ解いていないものから先に出します", "正解したときも、正しい動きをアニメ動画で確かめられます"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.4", date: "2026年11月", point: "解説で、正しい運転の動きをアニメ動画で確かめられるようになりました。", items: [
      ["新機能", ["横断歩道・一時停止・進路変更・追越しなど17問の解説に、正しい運転の動きが分かるアニメ動画を付けました（「もう一度見る」で何度でも）"]],
      ["改善", ["これまでの図の線をなめらかにし、文字は道路の外の白い札にまとめて見やすくしました。自分の車には「あなた」と表示します", "横断歩道の手前の追抜きの問題の解説に、根拠の条文（道路交通法 第38条第3項）を足しました", "結果の画面の「使い心地を伝える」を見つけやすくしました"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.3", date: "2026年11月", point: "毎日の積み重ねが、目に見えるようになりました。", items: [
      ["新機能", ["ホームに「続けて学んだ日数」を表示します。忙しくて1日空いても大丈夫です。責めたりせず、また今日から一緒に数えます", { t: "設定に「App Store で評価する」を追加しました。「ここが分かりにくい」「これが役に立った」の一言が、次の改良のいちばんの手がかりになります", os: "ios" }]],
      ["改善", ["電車を降りるときや急な用事で、5問の途中でアプリを閉じた日は、お知らせで「3問目から続きができます」のようにお伝えします。お知らせの数は増えません", "お知らせを見ただけで用件が分かるよう、題を「今日の5問」にし、時刻に合わせて「おはようございます」「こんにちは」「こんばんは」とごあいさつするようにしました"]],
      ["ご存じですか", ["5問や模試の途中でアプリを閉じても、次に開くと、答えた問題や解説も含めて続きから始まります"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.2", date: "2026年11月", point: "毎日少しずつ続けやすく、問題もより今の決まりに合わせました。", items: [
      ["新機能", ["「学習の通知」を追加しました。5問を解き終えたときに、毎日のお知らせを受け取るかをお聞きします（設定で時刻の変更やオフにもできます）"]],
      ["改善", ["マイナ免許証（免許の情報を記録したマイナンバーカード）に合わせて、免許証の問題の解説を直しました", "常識だけで解ける4問を、仮免の人に役立つ4問に入れ替えました（500問のまま）"]],
      ["その他", [{ t: "模試を終えたとき、App Store の評価をお願いすることがあります（Apple の仕組みで、表示の回数は限られます）", os: "ios" }]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2.1", date: "2026年11月", point: "使われ方を知り、まちがいの多い問題から手直しするための準備です。", items: [
      ["新機能", ["設定に「利用状況の集計」を追加しました（送らない設定にもできます）"]],
      ["その他", ["アプリが止まったときの記録を受け取り、不具合を早く直せるようにしました", "問題文・選んだ答え・メモは送りません"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.2", date: "2026年11月", point: "使い方とアプリの改善を、目に見える形でお届けします。", items: [
      ["新機能", ["設定に「アップデートの履歴」を追加しました", { t: "新しい版が出たら、ホームでお知らせします", os: "ios" }]],
      ["改善", ["まちがえやすい問題の図を増やしました（左折可の標示）", { t: "App Store の名前と画面の説明を分かりやすくしました", store: true }]],
      ["不具合修正", ["アンケートの「今日の10問」の表記を「今日の5問」に直しました", { t: "App Store で言語が「英語」と表示される点を直しました", store: true }]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございます！" },
    { v: "1.1", date: "2026年10月23日", point: "500問と標識の学びで、苦手な範囲を少しずつ確かめられます。", items: [
      ["改善", ["仮免の問題を500問に増やしました", "学びたい範囲を選んで5問ずつ解けます", "範囲ごとの理解度を見られます", "標識の一覧と覚え方を確かめられます", "問題と解説にふりがなを付けました"]],
      ["その他", ["模試10回で500問を一巡できます（同じ端末で保存が有効な場合）"]]
    ], thanks: "ご意見やご報告をくださった皆さま、ありがとうございました！" }
  ];
  // 1.2 M-20：新しい版のお知らせ。App Store の公開情報（版の番号だけ）を聞く。学習の記録は送らない
  var STORE_APP_ID = "6821862608";
  var STORE_URL = "https://apps.apple.com/jp/app/id" + STORE_APP_ID;
  var ANALYTICS_OFF_KEY = "michito_analytics_off";
  var UPDATE_SEEN_KEY = "michito_update_seen";
  var LAST_VERSION_KEY = "michito_last_version";
  // 1.2.2：学習の通知（端末の中だけ・最初はオフ・1日1回・学んだ日は出さない）と、App Store の評価のお願い（模試の終わり・点数で選ばない）
  var REMINDER_KEY = "michito_reminder";
  var REVIEW_ASKED_KEY = "michito_review_asked";
  var REVIEW_LOG_KEY = "michito_review_log";
  var REVIEW_BTN_KEY = "michito_review_button"; // 1.2.16：5問の終わりの評価のボタン（出した日・押したか）
  var REVIEW_URL = "https://apps.apple.com/jp/app/id" + STORE_APP_ID + "?action=write-review";
  // Android A10（12/22）：Android のアプリの中では、ストアの名前とリンクを Google Play 用にする
  var IS_ANDROID = typeof window !== "undefined" && window.michitoPlatform === "android";
  var STORE_NAME = IS_ANDROID ? "Google Play" : "App Store";
  // 12/26 Android の通知の案内に「iPhone」が残っていた（A20 の洗い出し）。iPhone の文は変えない
  var NOTIFY_WHERE = IS_ANDROID ? "端末の「設定」で、ミチトの通知を許可" : "iPhone の「設定」→「通知」→「ミチト」で許可";
  var THIS_DEVICE = IS_ANDROID ? "この端末" : "この iPhone";
  if (IS_ANDROID) { STORE_URL = "https://play.google.com/store/apps/details?id=" + (window.michitoAndroidPkg || "jp.zglab.michito"); REVIEW_URL = STORE_URL + "&showAllReviews=true"; }
  var REVIEW_LABEL = STORE_NAME + " で評価する"; // 12/22 あなたの方針：言葉は iPhone とそろえ、変えるときは両方を同時に（「ミチトを応援する…」は両方の次の版の候補）
  // 12/2 1.2.11：1時間ごとに選べる（5時〜23時）。以前の5つ（7・12・18・20・21時）もこの中に入る
  var REMINDER_TIMES = []; for (var rh = 5; rh <= 23; rh++) REMINDER_TIMES.push((rh < 10 ? "0" : "") + rh + ":00");
  // 12/2 1.2.11：時刻は3つまで選べる（iOS は予約できる通知が64件まで。3つ×14日＝42件）。以前の1つだけの形（time）も読む
  var REMINDER_MAX = 3;
  function reminderTimes(r) { var t = r && Array.isArray(r.times) && r.times.length ? r.times.slice() : [String((r && r.time) || "20:00")]; return t.filter(function (x) { return /^\d\d:\d\d$/.test(x); }).sort(); }
  // 5問の後の問いかけ：{ next: 次に聞いてよい時刻（ミリ秒）, never: 今後は聞かない }。「あとで」は3日後にもう一度
  var REMINDER_ASK_KEY = "michito_reminder_ask";
  var REMINDER_ASK_DAYS = 3;
  function versionNewer(a, b) {
    var x = String(a).split("."), y = String(b).split(".");
    for (var i = 0; i < Math.max(x.length, y.length); i++) {
      var d = (parseInt(x[i], 10) || 0) - (parseInt(y[i], 10) || 0);
      if (d) return d > 0;
    }
    return false;
  }
  function checkStoreVersion() {
    // 12/31 Android は Google Play の公式の仕組み（アプリ内アップデート）に、新しい版の有無だけを聞く。見え方は iPhone と同じカード
    if (IS_ANDROID) {
      if (typeof window.michitoStoreUpdate === "function") window.michitoStoreUpdate().then(function (c) {
        if (!c || getLocal(UPDATE_SEEN_KEY, "") === String(c)) return;
        state.storeVersion = String(c);
        if (state.view === "home") render({ keepScroll: true });
      }).catch(function () { /* 聞けないときは何もしない */ });
      return;
    }
    if (typeof fetch !== "function" || (typeof navigator !== "undefined" && navigator.onLine === false)) return;
    fetch("https://itunes.apple.com/lookup?id=" + STORE_APP_ID + "&country=jp", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var v = d && d.results && d.results[0] && d.results[0].version;
        if (!v || !versionNewer(v, APP_VERSION) || getLocal(UPDATE_SEEN_KEY, "") === v) return;
        state.storeVersion = v;
        if (state.view === "home") render({ keepScroll: true });
      })
      .catch(function () { /* 通信できないときは何もしない */ });
  }
  function updateNoticeHtml() {
    var h = "";
    if (state.storeVersion) h += '<section class="panel update-notice" role="status"><p><strong>新しい版' + (IS_ANDROID ? '' : '（' + escapeHtml(state.storeVersion) + '）') + 'があります。</strong>' + STORE_NAME + ' で更新できます。</p><p><a class="btn-pill" href="' + STORE_URL + '" target="_blank" rel="noopener">' + STORE_NAME + ' を開く</a> <button class="text-link" data-action="dismiss-update">あとで</button></p></section>';
    if (state.justUpdated) h += '<section class="panel update-notice" role="status"><p><strong>ミチトが ' + escapeHtml(APP_VERSION) + ' になりました。</strong></p><p><button class="text-link" data-action="open-updates">変わったところを見る</button> <button class="text-link" data-action="dismiss-updated">閉じる</button></p></section>';
    return h;
  }
  function updShown(x) { if (typeof x === "string") return true; if (x.store) return false; return !x.os || x.os === (IS_ANDROID ? "android" : "ios"); }
  function updText(x) { return typeof x === "string" ? x : x.t; }
  // 今の端末に出す版と項目だけ（中身の無い分類・版は外す）
  function visibleUpdates() {
    return UPDATES.map(function (u) {
      var items = u.items.map(function (it) { return [it[0], it[1].filter(updShown)]; }).filter(function (it) { return it[1].length; });
      return { v: u.v, date: u.date, point: u.point, items: items, thanks: u.thanks };
    }).filter(function (u) { return u.items.length; });
  }
  function viewUpdates() {
    var html = '<div class="screen screen--settings">' + topBackHtml("open-settings");
    html += '<h1 class="screen-title screen-title--left">アップデートの履歴</h1>';
    html += '<p class="screen-lead screen-lead--left">ミチトは、いただいたご意見をもとに改善を続けています。</p>';
    visibleUpdates().forEach(function (u) {
      html += '<section class="panel update-entry"><h2>v' + escapeHtml(u.v) + '<span class="settings-note">　' + escapeHtml(u.date) + '</span></h2>';
      html += '<p><strong>今回の注目ポイント</strong><br>' + escapeHtml(u.point) + '</p>';
      u.items.forEach(function (it) {
        html += '<p><strong>【' + escapeHtml(it[0]) + '】</strong></p><ul>' + it[1].map(function (t) { return '<li>' + escapeHtml(updText(t)) + '</li>'; }).join("") + '</ul>';
      });
      if (u.thanks) html += '<p>' + escapeHtml(u.thanks) + '</p>';
      html += '</section>';
    });
    return html + '</div>';
  }
  var SESSION_SIZE = 5; // v1.1：教習番号（範囲）を選んで5問ずつ
  var MAX_SAVED_SESSION = 10; // v1.0 の10問の途中保存も再開できるようにする
  var NOTE_MAX_LENGTH = 500;

  var STORAGE_KEYS = {
    HISTORY: "zerodora_history",
    FEEDBACK: "zerodora_feedback",
    TRAINING_NOTES: "zerodora_training_notes",
    // V4.1: 表示設定（文字サイズ・テーマ）。学習履歴・メモのキー／形式とは独立させる
    SETTINGS: "michito_settings",
    SESSION: "michito_session",
    SURVEY: "michito_session_survey",
    // 間違えた問題（問題IDの配列）。今日の10問・仮免模試で間違えるたびに追加し、解き直しで正解したら外す
    MISTAKES: "michito_mistakes",
    // v1.1：問題ごとの最後の正誤 { 問題ID: { ok: true/false, t: 日時 } }。範囲ごとの理解度に使う
    PROGRESS: "michito_progress",
    // 1.2.13：試験の日と結果 { karimen: { date, result, at, reviewAsked } }。2.0.0 で honmen を足す（部品は共用）
    EXAM: "michito_exam"
  };

  var appEl = document.getElementById("app");

  // アプリ全体の実行時状態（永続化しない）
  var state = {
    view: "home",
    session: null, // 今日の10問セッション実行中のデータ
    lastSession: null // 直近に完了したセッションの結果（間違えた問題の表示用）
  };

  // ---------- ユーティリティ ----------

  function getLocal(key, fallback) {
    try {
      var raw = localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (e) {
      return fallback;
    }
  }

  function setLocal(key, value) {
    try {
      localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (e) {
      // localStorageが使用できない環境でもアプリ自体は動作を継続する
      console.warn("localStorageへの保存に失敗しました", e);
      return false;
    }
  }

  function todayDateString() {
    var d = new Date();
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    return d.getFullYear() + "-" + m + "-" + day;
  }

  function generateSessionId() {
    return "session_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
  }

  function escapeHtml(str) {
    if (typeof str !== "string") return "";
    return str
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function nl2br(escaped) {
    return escaped.replace(/\n/g, "<br>");
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i];
      a[i] = a[j];
      a[j] = tmp;
    }
    return a;
  }

  // 「今日の10問」の出題対象は reviewStatus === "reviewed" の問題のみとする。
  // - "mock"（UI確認用の仮問題）は出題対象に含めない
  // - "draft"（一次資料との照合が未完了の実問題）も出題対象に含めない
  // 出題可能な reviewed 問題が SESSION_SIZE 未満の場合は、必要に応じて
  // reviewed 問題内で繰り返して SESSION_SIZE 件のセット（重複可）を作る。
  // reviewed 問題が SESSION_SIZE 件以上そろっている場合は、その中から
  // ランダムに SESSION_SIZE 件を選ぶ（複雑な出題アルゴリズムは導入しない）。
  var REVIEWED_STATUS = "reviewed";

  function getReviewedQuestions() {
    if (!Array.isArray(questions)) return [];
    return questions.filter(function (q) {
      return q.reviewStatus === REVIEWED_STATUS && q.type === "truefalse" &&
        Array.isArray(q.choices) && q.choices.length === 2 &&
        q.choices[0] === "○" && q.choices[1] === "×" &&
        (q.correct === 0 || q.correct === 1);
    });
  }

  // v1.1：教習番号（学科教本 第1段階の1〜10）ごとの範囲。kyoshu が 0 のときは全範囲
  function getChapters() {
    var map = {};
    getReviewedQuestions().forEach(function (q) {
      if (!q.kyoshu) return;
      if (!map[q.kyoshu]) map[q.kyoshu] = { kyoshu: q.kyoshu, name: q.kyoshuName || "", count: 0 };
      map[q.kyoshu].count++;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.kyoshu - b.kyoshu; });
  }

  function chapterLabel(kyoshu) {
    if (!kyoshu) return "全部の範囲";
    var c = getChapters().find(function (x) { return x.kyoshu === kyoshu; });
    return "教習番号" + kyoshu + (c && c.name ? "　" + c.name : "");
  }

  // 12/11 あなたの決定：初めての人の最初の5問は、アニメ動画で「分かりやすい、続けよう」と思える、車や人が動く問題に固定（文字だけの場面は入れない）。
  // 緊急自動車に道を譲る→左方優先→黄の点滅→左折中に赤→右折中に赤（やさしい順）
  var ANIME_FIRST = ["D-C035", "D-C009", "D-C151", "D-C153", "D-C154"];
  function animeFirstRank(q) { var i = ANIME_FIRST.indexOf(q.id); return i < 0 ? 99 : i; }
  // avoidIds：直前に解いた問題。範囲の中でまだ解いていない問題を先に出す
  function buildSessionQuestions(kyoshu, avoidIds) {
    var reviewedQuestions = getReviewedQuestions().filter(function (q) { return !kyoshu || q.kyoshu === kyoshu; });
    if (reviewedQuestions.length === 0) {
      return [];
    }
    var avoid = Array.isArray(avoidIds) ? avoidIds : [];
    var fresh = reviewedQuestions.filter(function (q) { return avoid.indexOf(q.id) < 0; });
    var seen = reviewedQuestions.filter(function (q) { return avoid.indexOf(q.id) >= 0; });
    // 1.2.5（11/23 あなたの決定）：まだ一度も解いていないアニメ動画の問題を先に出す。
    // 初めての人の最初の5問は ANIME_FIRST の順。アニメ動画の問題を解き終えたら、これまでどおりランダム
    var done = getProgress();
    var animeNew = fresh.filter(function (q) { return animeScene(q.id) && !done[q.id]; });
    animeNew = shuffle(animeNew).sort(function (a, b) { return animeFirstRank(a) - animeFirstRank(b); });
    var rest = fresh.filter(function (q) { return animeNew.indexOf(q) < 0; });
    var pool = animeNew.concat(shuffle(rest)).concat(shuffle(seen));
    while (pool.length < SESSION_SIZE) {
      pool = pool.concat(shuffle(reviewedQuestions));
    }
    return pool.slice(0, SESSION_SIZE).map(function (q, idx) {
      return Object.assign({}, q, withShuffledChoices(q), { _instanceKey: q.id + "_" + idx });
    });
  }

  // 表示用に選択肢の並び順だけをシャッフルする（questions.js の元データは変更しない）。
  // - choices / correct は「表示順」に置き換えたコピーを返す
  // - _choiceOrder[表示位置] = 元データでの選択肢インデックス
  function withShuffledChoices(q) {
    if (q.type === "truefalse") return { choices: q.choices.slice(), correct: q.correct, _choiceOrder: [0, 1] };
    if (!Array.isArray(q.choices)) return {};
    var order = shuffle(
      q.choices.map(function (_, i) {
        return i;
      })
    );
    return {
      choices: order.map(function (i) {
        return q.choices[i];
      }),
      correct: order.indexOf(q.correct),
      _choiceOrder: order
    };
  }

  // 表示位置 → 元データでの選択肢インデックス（保存データの意味を従来どおりに保つため）
  function toOriginalChoiceIndex(q, displayIndex) {
    if (!q._choiceOrder) return displayIndex;
    var original = q._choiceOrder[displayIndex];
    return typeof original === "number" ? original : displayIndex;
  }

  // 12/29：学習の記録は、いま選んでいる段階（仮免・本免）の分だけを見せる。本免の5問には hn の印が付く
  function stageHistory() {
    var h = getLocal(STORAGE_KEYS.HISTORY, []), hon = isHonmen();
    return (Array.isArray(h) ? h : []).filter(function (x) { return x && typeof x === "object" && !!x.hn === hon; });
  }
  function computeHomeStats() {
    var history = stageHistory();
    var today = todayDateString();
    var todayCount = 0;
    var totalCount = 0;
    var totalCorrect = 0;

    history.forEach(function (h) {
      totalCount += h.count || 0;
      totalCorrect += h.correctCount || 0;
      if (h.date === today && h.mode !== "mock" && h.mode !== "hmock") {
        todayCount += h.count || 0;
      }
    });

    var accuracyText = totalCount > 0 ? Math.round((totalCorrect / totalCount) * 100) + "%" : "–%";

    return {
      todayCount: Math.min(todayCount, SESSION_SIZE),
      totalCount: totalCount,
      accuracyText: accuracyText
    };
  }

  // ---------- 表示設定（V4.1） ----------

  var FONT_SIZE_OPTIONS = [
    { value: "standard", label: "標準", sampleCls: "option-sample--standard" },
    { value: "large", label: "大", sampleCls: "option-sample--large" },
    { value: "xlarge", label: "特大", sampleCls: "option-sample--xlarge" }
  ];

  var THEME_OPTIONS = [
    { value: "sora", label: "そら", desc: "明るい空色。いつもの見た目です。" },
    { value: "yawaraka", label: "やわらか", desc: "あたたかい生成り色。目にやさしい配色です。" },
    { value: "yoru", label: "よる", desc: "暗めの落ち着いた配色。夜の学習に。" }
  ];

  // v1.1：ふりがな（本番の試験・教本と同じく、漢字に読みを振る。10/15 本人：必須）
  var FURIGANA_OPTIONS = [
    { value: "on", label: "あり" },
    { value: "off", label: "なし" }
  ];

  var DEFAULT_SETTINGS = { fontSize: "standard", theme: "sora", furigana: "on" };

  function isValidOption(options, value) {
    for (var i = 0; i < options.length; i++) {
      if (options[i].value === value) return true;
    }
    return false;
  }

  // 保存値が壊れている・古い・不正な場合は、項目ごとに初期値へ戻す
  function loadSettings() {
    var raw = getLocal(STORAGE_KEYS.SETTINGS, null);
    var settings = { fontSize: DEFAULT_SETTINGS.fontSize, theme: DEFAULT_SETTINGS.theme, furigana: DEFAULT_SETTINGS.furigana };
    if (raw && typeof raw === "object" && !Array.isArray(raw)) {
      if (isValidOption(FONT_SIZE_OPTIONS, raw.fontSize)) settings.fontSize = raw.fontSize;
      if (isValidOption(THEME_OPTIONS, raw.theme)) settings.theme = raw.theme;
      if (isValidOption(FURIGANA_OPTIONS, raw.furigana)) settings.furigana = raw.furigana;
    }
    return settings;
  }

  function applySettings(settings) {
    var root = document.documentElement;
    root.setAttribute("data-font-size", settings.fontSize);
    root.setAttribute("data-theme", settings.theme);
  }

  var settings = loadSettings();
  applySettings(settings);

  function updateSetting(name, value) {
    if (name !== "fontSize" && name !== "theme" && name !== "furigana") return;
    var options = name === "fontSize" ? FONT_SIZE_OPTIONS : name === "furigana" ? FURIGANA_OPTIONS : THEME_OPTIONS;
    if (!isValidOption(options, value)) return;
    settings[name] = value;
    applySettings(settings);
    setLocal(STORAGE_KEYS.SETTINGS, { fontSize: settings.fontSize, theme: settings.theme, furigana: settings.furigana });
    render({ keepScroll: true });
    // 再描画でフォーカスが外れるため、選んだ項目へ戻す（キーボード操作・読み上げ向け）
    var selected = appEl.querySelector('[data-setting="' + name + '"][data-value="' + value + '"]');
    if (selected) selected.focus();
  }

  // ---------- イラスト・アイコン（インラインSVG） ----------

  var svgSeq = 0;

  // アプリアイコン：「道」をかたどった M（ティール → ディープブルーのグラデーション）
  function appIconSvg(cls) {
    var id = "ai" + ++svgSeq;
    return (
      '<svg class="' +
      (cls || "app-icon") +
      '" viewBox="0 0 64 64" aria-hidden="true">' +
      '<defs><linearGradient id="' +
      id +
      '" x1="0" y1="0" x2="0.9" y2="1">' +
      '<stop offset="0" stop-color="#14C2C0"/><stop offset="0.45" stop-color="#0A8FA8"/><stop offset="1" stop-color="#0B2F6E"/>' +
      "</linearGradient></defs>" +
      '<rect width="64" height="64" rx="15" fill="url(#' +
      id +
      ')"/>' +
      '<path d="M9 55 C13 36 17 17 22.5 15 C27 13.5 29.5 27 32 35 C34.5 27 37 13.5 41.5 15 C47 17 51 36 55 55" fill="none" stroke="#fff" stroke-width="7.5" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M32 41 V58" stroke="#fff" stroke-width="2.6" stroke-dasharray="4 3.2"/>' +
      "</svg>"
    );
  }

  // 12/30 あなたの OK：ホームの風景は「絵画のように」。同じ道を、朝・昼・夕・もや・たそがれの光で描き分け、印（ピン・旗・標識）も同じ光になじませる。
  // 仮免・本免・Android で同じ部品。印だけを明るく・濃くしない（浮いて見える）。夜は色そのものを夜の色で描く（iPhone では、絵の中の一部だけに明るさの指定をしても効かない）
  // 色の並び：空の上・中・下、光の色・横・縦、遠い山・近い山、奥の野・手前の野・草、路面の奥・手前、もやの色・濃さ
  // ホームの風景：元の絵と作り方は tools/build-home-scenes.cjs。その場で描くと Android の端末が止まることがあるので、画像（home/）を貼る（12/30）
  var SCENE_SKY = {"day":{"card":"#BFDDEC","map":"#B5DAEC","hero":"#B5DAEC","goal":"#C4D9E2","flag":"#C4D9E2","hazard":"#CFDDE2","trick":"#B9C6E2"},"night":{"card":"#1C3350","map":"#1A3553","hero":"#1A3553","goal":"#1F3049","flag":"#1F3049","hazard":"#263B50","trick":"#232C52"}};
  function paintSvg(variant) {
    var t = document.documentElement.getAttribute("data-theme") === "yoru" ? "night" : "day";
    return '<svg class="scene scene--paint" data-scene="' + variant + '" viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true">' +
      '<rect y="-460" width="400" height="402" fill="' + SCENE_SKY[t][variant] + '"/><image href="home/' + variant + "-" + t + '.webp" y="-60" width="400" height="220"/></svg>';
  }

  // 学習の画面の下に敷く、淡い風景（"ground"）。ホームの風景は上の paintSvg
  function sceneSvg(variant) {
    if (variant !== "ground") return paintSvg(variant);
    var id = "sc" + ++svgSeq;
    return (
      '<svg class="scene scene--' +
      variant +
      '" viewBox="0 0 400 160" preserveAspectRatio="' + "xMidYMax slice" + '" aria-hidden="true">' +
      "<defs>" +
      '<linearGradient id="' +
      id +
      's" x1="0" y1="0" x2="0" y2="1">' +
      '<stop offset="0" stop-color="#D3ECF9" stop-opacity="0"/><stop offset="0.45" stop-color="#D3ECF9"/><stop offset="1" stop-color="#EEF7FC"/>' +
      "</linearGradient>" +
      '<linearGradient id="' +
      id +
      'r" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#A8B3BE"/><stop offset="1" stop-color="#5D6B79"/></linearGradient>' +
      "</defs>" +
      '<rect width="400" height="160" fill="url(#' +
      id +
      's)"/>' +
      '<g fill="#fff" opacity="0.92">' +
      '<ellipse cx="292" cy="30" rx="30" ry="8"/><ellipse cx="310" cy="24" rx="17" ry="9"/>' +
      '<ellipse cx="120" cy="22" rx="24" ry="6"/><ellipse cx="134" cy="18" rx="12" ry="7"/>' +
      "</g>" +
      '<path d="M0 96 L34 80 L70 90 L112 70 L150 86 L196 72 L238 88 L276 76 L320 90 L360 80 L400 92 V160 H0Z" fill="#C4DCEB"/>' +
      '<path d="M0 104 L46 90 L92 100 L140 88 L188 100 L240 92 L292 102 L400 96 V160 H0Z" fill="#A9CBDF"/>' +
      '<path d="M0 112 C70 98 130 106 190 110 C250 114 320 100 400 108 V160 H0Z" fill="#9CCB8F"/>' +
      '<path d="M0 122 C80 110 150 122 230 118 C300 114 350 110 400 118 V160 H0Z" fill="#6BB070"/>' +
      '<g fill="#4F9A5E">' +
      '<circle cx="30" cy="118" r="8"/><circle cx="42" cy="114" r="10"/><circle cx="56" cy="119" r="7"/>' +
      '<circle cx="372" cy="112" r="9"/><circle cx="386" cy="116" r="8"/><circle cx="360" cy="117" r="6"/>' +
      "</g>" +
      '<path d="M120 160 C210 142 290 126 338 111 L350 111 C318 128 282 146 250 160 Z" fill="url(#' +
      id +
      'r)"/>' +
      '<path d="M120 160 C210 142 290 126 338 111" fill="none" stroke="#fff" stroke-width="2.2" opacity="0.9"/>' +
      '<path d="M250 160 C282 146 318 128 350 111" fill="none" stroke="#fff" stroke-width="2.2" opacity="0.9"/>' +
      '<path d="M186 160 C250 142 305 126 344 111" fill="none" stroke="#fff" stroke-width="2" stroke-dasharray="9 8"/>' +
      '<path d="M0 138 C90 128 160 140 240 150 L260 160 H0Z" fill="#7DBD7C" opacity="0.85"/>' +
      "</svg>"
    );
  }

  // 寄り添うキャラクター（キャップ・パーカー・リュックの青年）
  function characterSvg(cls) {
    return (
      '<svg class="' +
      (cls || "character") +
      '" viewBox="0 0 80 96" aria-hidden="true">' +
      // リュック
      '<path d="M14 58 C12 70 13 84 16 92 L30 92 L28 58 Z" fill="#1F5F7A"/>' +
      // 体（パーカー）
      '<path d="M18 96 C18 74 26 62 40 62 C54 62 62 74 62 96 Z" fill="#2E97B3"/>' +
      '<path d="M32 62 C34 70 46 70 48 62" fill="#23809A"/>' +
      '<path d="M36 70 L36 84 M44 70 L44 84" stroke="#EAF6FA" stroke-width="1.6" stroke-linecap="round"/>' +
      // リュックの肩ひも
      '<path d="M26 66 C24 74 24 84 26 94" stroke="#1F5F7A" stroke-width="3.2" fill="none" stroke-linecap="round"/>' +
      // 首・顔
      '<rect x="35" y="54" width="10" height="9" rx="3" fill="#F2C7A5"/>' +
      '<circle cx="40" cy="40" r="17" fill="#F8D8BE"/>' +
      '<circle cx="23.5" cy="42" r="3.2" fill="#F2C7A5"/><circle cx="56.5" cy="42" r="3.2" fill="#F2C7A5"/>' +
      // 髪
      '<path d="M23 38 C23 28 30 24 40 24 C50 24 57 28 57 38 C52 33 46 31 40 32 C34 31 28 33 23 38 Z" fill="#1E2C44"/>' +
      // キャップ
      '<path d="M22 32 C22 18 31 12 40 12 C49 12 58 18 58 32 Z" fill="#1B87A6"/>' +
      '<path d="M40 30 C50 29 60 30 67 34 C62 36 52 35 44 34 Z" fill="#14708B"/>' +
      '<circle cx="40" cy="13" r="2" fill="#14708B"/>' +
      // 目・口・頬
      '<ellipse cx="33.5" cy="42" rx="2" ry="2.6" fill="#1E2C44"/><ellipse cx="46.5" cy="42" rx="2" ry="2.6" fill="#1E2C44"/>' +
      '<circle cx="34.2" cy="41.2" r="0.7" fill="#fff"/><circle cx="47.2" cy="41.2" r="0.7" fill="#fff"/>' +
      '<path d="M35 48.5 C37.5 51.5 42.5 51.5 45 48.5" stroke="#B5563F" stroke-width="1.8" fill="none" stroke-linecap="round"/>' +
      '<ellipse cx="29.5" cy="47" rx="2.6" ry="1.5" fill="#F4A9A0" opacity="0.6"/><ellipse cx="50.5" cy="47" rx="2.6" ry="1.5" fill="#F4A9A0" opacity="0.6"/>' +
      "</svg>"
    );
  }

  var ICONS = {
    sign:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="10" r="7" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M7.5 10h9" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/><path d="M12 17v5" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>',
    gear:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M19.4 13a7.6 7.6 0 0 0 0-2l2-1.6-2-3.4-2.4 1a7.4 7.4 0 0 0-1.7-1L15 3.5h-4L10.6 6a7.4 7.4 0 0 0-1.7 1l-2.4-1-2 3.4 2 1.6a7.6 7.6 0 0 0 0 2l-2 1.6 2 3.4 2.4-1a7.4 7.4 0 0 0 1.7 1l.4 2.5h4l.4-2.5a7.4 7.4 0 0 0 1.7-1l2.4 1 2-3.4-2-1.6ZM13 15.5a3.5 3.5 0 1 1 0-7 3.5 3.5 0 0 1 0 7Z" transform="translate(-1 0)"/></svg>',
    target:
      '<svg viewBox="0 0 32 32" aria-hidden="true"><circle cx="15" cy="17" r="12" fill="none" stroke="#0A8F9A" style="stroke:var(--teal)" stroke-width="2.6"/><circle cx="15" cy="17" r="7.2" fill="none" stroke="#0A8F9A" style="stroke:var(--teal)" stroke-width="2.6"/><circle cx="15" cy="17" r="2.6" fill="#0A8F9A" style="fill:var(--teal)"/><path d="M15 17 L27 5" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"/><path d="M23 4 L28 4 L28 9" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    alert:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="10.6" y="5" width="2.8" height="9.5" rx="1.4" fill="#fff"/><circle cx="12" cy="18.3" r="1.7" fill="#fff"/></svg>',
    chart:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="12" width="3" height="7" rx="1" fill="#fff"/><rect x="10.5" y="8" width="3" height="11" rx="1" fill="#fff"/><rect x="16" y="5" width="3" height="14" rx="1" fill="#fff"/></svg>',
    timer:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="13.5" r="7" fill="none" stroke="#fff" stroke-width="2.2"/><path d="M12 13.5V9.5M10 3.5h4M12 3.5v3" stroke="#fff" stroke-width="2.2" stroke-linecap="round"/></svg>',
    memo:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="4" width="12" height="16" rx="2" fill="none" stroke="#fff" stroke-width="2"/><path d="M9 9h6M9 12.5h6M9 16h3.5" stroke="#fff" stroke-width="1.8" stroke-linecap="round"/></svg>',
    tabHome:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11 L12 4 L20 11 V20 H14.5 V14.5 H9.5 V20 H4 Z" fill="currentColor"/></svg>',
    tabQuestion:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.5" cy="6.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="5.5" cy="12" r="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="5.5" cy="17.5" r="1.8" fill="none" stroke="currentColor" stroke-width="1.6"/><path d="M10 6.5h10M10 12h10M10 17.5h7" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',
    tabHistory:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 20h16" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/><rect x="5.5" y="12" width="3" height="6" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="10.5" y="8.5" width="3" height="9.5" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.6"/><rect x="15.5" y="5" width="3" height="13" rx="0.8" fill="none" stroke="currentColor" stroke-width="1.6"/></svg>',
    tabMemo:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="5" y="3.5" width="14" height="17" rx="2" fill="none" stroke="currentColor" stroke-width="1.7"/><path d="M8.5 8h7M8.5 11.5h7M8.5 15h4.5" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg>',
    bulb:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3a6 6 0 0 0-3.6 10.8c.6.5 1 1.2 1 2V17h5.2v-1.2c0-.8.4-1.5 1-2A6 6 0 0 0 12 3Z" fill="#F5B82E"/><rect x="9.4" y="18" width="5.2" height="2.6" rx="1" fill="#6B7B8A"/></svg>',
    check:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 12.5 L10.2 16.5 L18 8" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>',
    back:
      '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M15 5 L8 12 L15 19" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/></svg>'
  };

  // 円形の進捗リング（今日の10問開始画面・結果画面）
  function ringHtml(value, total, cls) {
    var r = 52;
    var c = 2 * Math.PI * r;
    var ratio = total > 0 ? Math.max(0, Math.min(1, value / total)) : 0;
    return (
      '<div class="ring ' +
      (cls || "") +
      '">' +
      '<svg viewBox="0 0 120 120" aria-hidden="true">' +
      '<circle class="ring-track" cx="60" cy="60" r="' +
      r +
      '" fill="none" stroke="#E3EBF1" stroke-width="9"/>' +
      (ratio > 0
        ? '<circle class="ring-fill" cx="60" cy="60" r="' +
          r +
          '" fill="none" stroke="#0A8F9A" stroke-width="9" stroke-linecap="round" stroke-dasharray="' +
          (c * ratio).toFixed(1) +
          " " +
          c.toFixed(1) +
          '" transform="rotate(-90 60 60)"/>'
        : "") +
      "</svg>" +
      '<div class="ring-label"><span class="ring-value">' +
      value +
      '</span><span class="ring-total">/' +
      total +
      "</span></div>" +
      "</div>"
    );
  }

  // ミチトのひとこと（キャラクター＋吹き出し）
  function michitoTalkHtml(title, message, extraCls) {
    return (
      '<div class="michito-talk ' +
      (extraCls || "") +
      '">' +
      characterSvg("character character--talk") +
      '<div class="talk-bubble">' +
      (title ? '<div class="talk-title">' + escapeHtml(title) + "</div>" : "") +
      '<div class="talk-text">' +
      nl2br(escapeHtml(message)) +
      "</div>" +
      "</div>" +
      "</div>"
    );
  }

  // 12/25 本免の危険予測（開発版だけ。あなたの OK）：合格した確認ページと同じ並び。文は questions/honmen-hazard.js（一字も変えない）
  function hazardScene(id) { return (typeof HONMEN_HAZARD === "undefined" ? [] : HONMEN_HAZARD).filter(function (h) { return h.id === id; })[0] || null; }
  // 答え合わせの中身（1場面の練習と本免模試の復習で共用）。最後の hz-p は呼ぶ側で閉じる
  function hazardAnswerHtml(h, ans) {
    var right = h.a.map(function (a, k) { return ans[k] === a.ok; }), html = '';
    if (animeScene(h.id)) html += '<div class="hz-anime"><div class="hz-t">解説アニメ</div>' + figureHtml(h) + '</div>';   // 12/27 静止画で解いてから、解答で動かす
    if (h.ex) html += '<div class="hz-ex">' + escapeHtml(h.ex) + '</div>';
    html += '<div class="hz-im"><div class="hz-im-in">' + h.aIm + '</div></div><div class="hz-p">';
    h.a.forEach(function (a, k) {
      html += '<div class="hz-q">' + (a.n ? '<span class="hz-n">' + escapeHtml(a.n) + '</span>' : '') + '<span class="hz-a' + (a.ok ? '' : ' x') + '">' + (a.ok ? '○' : '✕') + '</span>' + escapeHtml(a.t) +
        '<div class="hz-you' + (right[k] ? ' is-ok' : '') + '">(' + (k + 1) + ') あなた：' + (ans[k] === null ? '未回答' : ans[k] ? '○' : '✕') + '　' + (right[k] ? '正解' : '不正解') + '</div>' + (a.r ? '<div class="hz-r">' + escapeHtml(a.r) + '</div>' : '') + '</div>';
    });
    html += '<div class="hz-t">' + escapeHtml(h.topTitle) + '</div><div class="hz-top">' + h.topSvg + '</div>';
    return html;
  }
  function viewHazard() {
    var hz = state.hz, h = hazardScene(hz && hz.id); if (!h) return '<div class="screen">' + topBackHtml("open-settings") + '<p>場面が見つかりません</p></div>';
    var html = '<div class="screen screen--hazard">' + topBackHtml(hz.practice ? "go-home" : "open-settings") + '<div class="hz">';
    if (!hz.done) {
      html += '<div class="hz-h"><span>危険予測</span><span>1場面・3問・2点</span></div>';
      html += '<div class="hz-im"><div class="hz-im-in"><img src="' + h.qImg + '" alt="" style="width:400px"></div></div><div class="hz-p">';
      html += '<p class="hz-st">' + escapeHtml(h.st) + '</p>';
      h.q.forEach(function (q, k) {
        html += '<div class="hz-q"><b>(' + (k + 1) + ')</b> ' + escapeHtml(q) + '<div class="hz-c">';
        [["○", true], ["✕", false]].forEach(function (c) { var on = hz.ans[k] === c[1]; html += '<button class="hz-pick' + (on ? ' is-on' : '') + '" data-action="hz-pick" data-k="' + k + '" data-v="' + (c[1] ? 1 : 0) + '" aria-pressed="' + on + '">' + c[0] + '</button>'; });
        html += '</div></div>';
      });
      var all = hz.ans.every(function (a) { return a !== null; });
      html += '<button class="hz-bt" data-action="hz-check"' + (all ? '' : ' disabled') + '>' + (all ? '答え合わせ' : '3つ答えて 答え合わせ') + '</button>' + (hz.practice ? '<p class="settings-note">' + HN_NOTE + '</p>' : '') + '</div>';
    } else {
      var right = h.a.map(function (a, k) { return hz.ans[k] === a.ok; }), allOk = right.every(Boolean);
      html += '<div class="hz-h"><span>答え合わせ</span><span>3問とも正解で2点</span></div>';
      html += '<div class="hz-score' + (allOk ? ' is-ok' : '') + '">' + (allOk ? '3問とも正解：2点' : '正解 ' + right.filter(Boolean).length + '／3問：0点') + '<small>本番の決まり：3つ全部正しくて2点（1つでもまちがうと0点）</small></div>';
      html += hazardAnswerHtml(h, hz.ans);
      html += '<button class="btn-pill btn-pill--wide" data-action="hz-retry">もう一度解く</button>' + (hz.practice ? '<button class="btn-pill btn-pill--wide" data-action="hz-practice">次の場面へ</button>' : (devReviewHazardHtml() || '<button class="btn-pill btn-pill--wide" data-action="dev-review-back">確認の一覧へ戻る</button>')) + '</div>';
    }
    return html + '</div></div>';
  }
  function hazardFit() { [].forEach.call(appEl.querySelectorAll(".hz-im"), function (b) { var k = b.clientWidth / 400, i = b.firstChild; if (i && k) i.style.transform = "scale(" + k + ")"; b.style.height = (300 * k) + "px"; }); }
  function topBackHtml(action) {
    return (
      '<button class="top-back" data-action="' +
      action +
      '" aria-label="戻る">' +
      ICONS.back +
      "</button>"
    );
  }

  // ---------- 画面遷移 ----------

  // Android A7（12/22）：端末の戻る操作。画面にある「戻る」（上の ← か「ホームへ戻る」）と同じ動きにする。
  // ホームでは false を返し、アプリを閉じる（呼ぶのは Android の橋渡しだけ）。模試は途中から続けられるので、その旨を出す
  window.michitoBack = function () {
    var openDetails = appEl.querySelector("details[open]");
    if (openDetails && state.view !== "home") { openDetails.open = false; return true; }
    if (state.view === "home") return false;
    var btn = appEl.querySelector(".top-back[data-action]") || appEl.querySelector(".session-home-bar [data-action=go-home]");
    var inMock = state.view === "mock", inHm = state.view === "hmock";
    if (btn) btn.click(); else goHome();
    if (inHm) showToast("本免模試は、最初の画面の「続きへ」から再開できます（時間は進みます）");
    if (inMock) showToast("模試は、ホームの「模試の続きへ」から再開できます（時間は進みます）");
    return true;
  };
  function goHome() {
    state.view = "home";
    saveMock();
    saveHm();
    saveProgress();
    state.session = null;
    render();
  }

  function openStart() {
    state.view = "start";
    render();
  }

  function startSession(kyoshu, avoidIds) {
    state.devRealFlow = false;
    kyoshu = kyoshu || 0;
    state.view="home"; saveMock();
    saveProgress();
    var sessionQuestions = buildSessionQuestions(kyoshu, avoidIds);
    if (sessionQuestions.length === 0) {
      // reviewStatus: "reviewed" の問題が1件もない場合のガード
      alert("現在、出題可能な問題がありません（reviewStatus: \"reviewed\" の問題が0件です）。");
      return;
    }
    state.resumeNotice = null;
    state.session = {
      sessionId: generateSessionId(),
      kyoshu: kyoshu,
      questions: sessionQuestions,
      currentIndex: 0,
      answers: [],
      startTime: Date.now(),
      date: todayDateString(),
      answeredCurrent: false,
      selectedIndex: null,
      pendingIndex: null, // 「回答する」を押す前に選んでいる選択肢
      phase: "question", // question → verdict → explain → reflect
      reflectionChoice: null
    };
    state.view = "question";
    saveProgress();
    render();
  }

  // 選択肢を選ぶ（まだ判定しない）
  function pickChoice(choiceIndex) {
    var s = state.session;
    if (!s || s.answeredCurrent) return;
    s.pendingIndex = choiceIndex;
    if (s.questions[s.currentIndex].type === "truefalse") { submitAnswer(); return; }
    saveProgress();
    render({ keepScroll: true });
  }

  // 「回答する」で確定して判定する
  function submitAnswer() {
    var s = state.session;
    if (!s || s.answeredCurrent || s.pendingIndex === null) return;
    s.selectedIndex = s.pendingIndex;
    s.answeredCurrent = true;
    s.phase = s.selectedIndex === s.questions[s.currentIndex].correct ? "verdict" : "explain";
    recordCurrentAnswer();
    saveProgress();
    render();
  }

  function setPhase(phase) {
    var s = state.session;
    if (!s || !s.answeredCurrent) return;
    s.phase = phase;
    saveProgress();
    render();
  }

  function recordCurrentAnswer() {
    var s = state.session;
    if (!s || !s.answeredCurrent || s.answers.length > s.currentIndex) return;
    var q = s.questions[s.currentIndex];
    s.answers.push({ timestamp: new Date().toISOString(), sessionId: s.sessionId,
      questionId: q.id, selectedAnswer: toOriginalChoiceIndex(q, s.selectedIndex),
      correct: s.selectedIndex === q.correct, feedbackRating: null,
      feedbackReason: [], comment: "", appVersion: APP_VERSION });
    if (s.selectedIndex !== q.correct) addMistakeIds([q.id]);
    recordProgress([{ id: q.id, ok: s.selectedIndex === q.correct }]);
    track("question_result", { qid: q.id, ok: s.selectedIndex === q.correct ? 1 : 0 });
  }

  // ---------- v1.1：範囲（教習番号）ごとの理解度 ----------
  // 問題ごとに「最後に解いたときの正誤」だけを残す。前回の模試の結果が残っていれば、初回に取り込む
  function getProgress() {
    if (getLocal(DEV_SAMPLE_KEY, false)) return devSampleProgress();
    var p = getLocal(STORAGE_KEYS.PROGRESS, null);
    if (p && typeof p === "object" && !Array.isArray(p)) return p;
    p = {};
    var r = getLocal(MOCK_RESULT_KEY, null);
    if (r && Array.isArray(r.questions) && Array.isArray(r.answers)) {
      r.questions.forEach(function (q, i) {
        if (q && q.id && r.answers[i] !== null && r.answers[i] !== undefined) p[q.id] = { ok: r.answers[i] === q.correct, t: 0 };
      });
    }
    return p;
  }
  // 開発用の試しの記録。保存している本当の記録は変えず、表示だけ差し替える
  function devSampleProgress() {
    var plan = { 1: [20, 18], 2: [10, 5], 3: [30, 27], 4: [12, 7], 5: [2, 1], 7: [8, 8], 8: [15, 9] }, by = {}, p = {};
    getReviewedQuestions().forEach(function (q) { (by[q.kyoshu] = by[q.kyoshu] || []).push(q.id); });
    Object.keys(plan).forEach(function (k) { (by[k] || []).slice(0, plan[k][0]).forEach(function (id, i) { p[id] = { ok: i < plan[k][1], t: 0 }; }); });
    if (isHonmen()) [[20, 18], [10, 5], [30, 27], [12, 7], [8, 7], [10, 8], [5, 4]].forEach(function (n, i) { hnKindPool('ch' + HN_CHAPTERS[i][0]).slice(0, n[0]).forEach(function (q, j) { p[q.id] = { ok: j < n[1], t: 0 }; }); }); // 1/1：本免の使い方の絵と見本に使う
    return p;
  }
  function recordProgress(items) {
    if (getLocal(DEV_SAMPLE_KEY, false)) return;
    var p = getProgress();
    var now = Date.now();
    items.forEach(function (x) { p[x.id] = { ok: !!x.ok, t: now }; });
    if (!setLocal(STORAGE_KEYS.PROGRESS, p)) state.storageWarning = true;
    if (state.reminderPlannedFor !== todayDateString()) planReminders();
  }
  function studiedToday() {
    var p = getProgress(), t = new Date(); t.setHours(0, 0, 0, 0);
    for (var k in p) { if (p[k] && p[k].t >= t.getTime()) return true; }
    return false;
  }
  // 今日を含む14日分を予約し直す。学んだ日（今日）は出さない。2週間開かなければ自然に止まる
  function planReminders() {
    if (!window.michitoNotify) return;
    var r = getLocal(REMINDER_KEY, null);
    if (!r || !r.on) { state.reminderPlannedFor = null; window.michitoNotify.cancel(); return; }
    // 1.2.3（11/17）：5問の途中で閉じたままなら、その日も出し、文を「続き」にする。数は増やさない
    var cont = interruptedAt(), times = reminderTimes(r), list = [], skipToday = studiedToday() && !cont;
    for (var i = 0; i < 14; i++) {
      times.forEach(function (tm) {
        var hm = tm.split(":"), d = new Date(); d.setDate(d.getDate() + i); d.setHours(parseInt(hm[0], 10) || 20, parseInt(hm[1], 10) || 0, 0, 0);
        if (i === 0 && (skipToday || d.getTime() <= Date.now() + 60000)) return;
        list.push(reminderText(d, cont));
      });
    }
    state.reminderPlannedFor = skipToday ? todayDateString() : null;
    window.michitoNotify.schedule(list);
  }
  // 途中で閉じた5問があれば、次に解く問題の番号（1から）。無ければ 0
  // 1.2.3 M-56：続けて学んだ日数。途切れても責めない（数えるのは学んだ日だけ。空いた日のことは言わない）
  function streakDays() {
    var days = {};
    (getLocal(STORAGE_KEYS.HISTORY, []) || []).forEach(function (x) { if (x && x.date) days[x.date] = 1; });
    if (studiedToday()) days[todayDateString()] = 1;
    var d = new Date(), key = function (t) { return t.getFullYear() + "-" + String(t.getMonth() + 1).padStart(2, "0") + "-" + String(t.getDate()).padStart(2, "0"); };
    var today = !!days[key(d)];
    if (!today) d.setDate(d.getDate() - 1);
    var n = 0;
    while (days[key(d)]) { n++; d.setDate(d.getDate() - 1); }
    return { n: n, today: today };
  }
  function streakHtml() {
    var k = streakDays(), t;
    if (k.today && k.n >= 2) t = "今日で <strong>" + k.n + "日</strong> 続けて学んでいます";
    else if (k.today) t = "今日も学びました。明日もまた少しだけ";
    else if (k.n >= 2) t = "昨日まで <strong>" + k.n + "日</strong> 続けて学びました";
    else return "";
    return '<p class="home-streak" data-testid="home-streak"><span class="home-streak-text">' + t + '</span><span class="home-streak-star" aria-hidden="true">✦</span></p>';
  }
  function interruptedAt() {
    var st = getLocal(STORAGE_KEYS.SESSION, null), s = savedSession();
    if (!st || st.resumeOnLoad !== true || !s) return 0;
    return s.answers.length < s.questions.length ? s.answers.length + 1 : 0;
  }
  function reminderText(d, cont) {
    var h = d.getHours(), greet = h >= 4 && h < 11 ? "おはようございます。" : h >= 11 && h < 18 ? "こんにちは。" : "こんばんは。";
    return cont ? { at: d.getTime(), title: "今日の5問の続き", body: greet + cont + "問目から続きができます。" }
      : { at: d.getTime(), title: "今日の5問", body: greet + "今日の5問、少しだけやってみませんか？" };
  }
  // アプリを離れるときに予約を今の状態に合わせる（途中で閉じた・解き終えた）
  document.addEventListener("visibilitychange", function () { if (document.hidden) { try { planReminders(); } catch (e) {} } });
  function shouldAskReminder() {
    if (!window.michitoNotify) return false;
    var r = getLocal(REMINDER_KEY, null);
    if (r && r.on) return false;
    var a = getLocal(REMINDER_ASK_KEY, null) || {};
    if (a.never) return false;
    return !(a.next && Date.now() < a.next);
  }
  function postponeReminderAsk() {
    var a = getLocal(REMINDER_ASK_KEY, null) || {};
    a.next = Date.now() + REMINDER_ASK_DAYS * 86400000; setLocal(REMINDER_ASK_KEY, a);
  }
  function reminderAskHtml(data) {
    if (data.reminderAskDone === "on") return '<div class="retry-card retry-card--clear" data-testid="reminder-ask-done"><p class="retry-card-sub">毎日 ' + reminderTimeLabel() + ' にお知らせします。時刻の変更やお知らせを止めるのは、設定からいつでもできます。</p></div>';
    if (data.reminderAskDone === "denied") return '<div class="retry-card" data-testid="reminder-ask-denied"><p class="retry-card-sub">通知が許可されていません。' + NOTIFY_WHERE + 'すると、お知らせが届きます。</p></div>';
    if (!data.askReminder) return '';
    return '<div class="retry-card" data-testid="reminder-ask"><span class="retry-card-title">毎日のお知らせ</span>' +
      '<p class="retry-card-sub">毎日 ' + reminderTimeLabel() + ' に、「今日の5問」のお知らせを送りましょうか？ その日にもう解いていれば、お知らせは出しません。</p>' +
      '<button class="btn-pill btn-pill--wide" data-action="reminder-ask-yes">はい、お知らせを受け取る</button>' +
      '<button class="btn-pill btn-pill--wide btn-pill--ghost" data-action="reminder-ask-later">あとで</button>' +
      '<p class="retry-card-sub">「あとで」を選ぶと、3日後にもう一度お聞きします。時刻の変更やお知らせを止めるのは、設定からいつでもできます。</p>' +
      '<button class="text-link" data-action="reminder-ask-never">今後は聞かない</button></div>';
  }
  function reminderTimeLabel() {
    var r = getLocal(REMINDER_KEY, null);
    return reminderTimes(r).map(function (x) { return x.replace(/^0/, "").replace(/:00$/, "時"); }).join("・");
  }
  // 2日以上学んだ人が模試を終えたとき、版ごとに1回だけ。出すかどうかは Apple が決める（年3回まで）
  // 1.2.3（11/17）：呼んだか・呼ばなかった理由を端末に残し、集計にも送る（出すかは Apple が決めるので、呼んだ回数を数える）
  function maybeAskReview() {
    var h = getLocal(STORAGE_KEYS.HISTORY, []), days = {};
    if (Array.isArray(h)) h.forEach(function (x) { if (x && x.date) days[x.date] = 1; });
    var n = Object.keys(days).length, why = "";
    if (!window.michitoReview) why = "no_native";
    else if (getLocal(REVIEW_ASKED_KEY, "") === APP_VERSION) why = "asked_this_version";
    else if (n < 2) why = "days_lt_2";
    setLocal(REVIEW_LOG_KEY, { v: APP_VERSION, at: new Date().toISOString(), result: why || "requested", days: n });
    track(why ? "review_skip" : "review_request", { reason: why, days: n });
    if (why) return;
    setLocal(REVIEW_ASKED_KEY, APP_VERSION);
    setTimeout(function () { try { window.michitoReview(); } catch (e) {} }, 1500);
  }
  // 1.2.16（12/16 あなたの依頼）：5問の終わりに「App Store で評価する」を置く。正答率では選ばない（良い評価だけを集める選別は禁止：審査ガイドライン3）。
  // 学んだ日が2日以上の人に、出した日は何度でも・次は7日後から（HIG：間は1〜2週間以上、初日は避ける）。一度押した人には出さない。
  function reviewButtonDue() {
    var h = getLocal(STORAGE_KEYS.HISTORY, []), days = {}, g = getLocal(REVIEW_BTN_KEY, null), today = examYmd(new Date());
    if (Array.isArray(h)) h.forEach(function (x) { if (x && x.date) days[x.date] = 1; });
    if (Object.keys(days).length < 2) return false;
    g = g && typeof g === "object" ? g : {};
    if (g.tapped) return false;
    if (g.shown === today) return true;
    var gap = g.shown ? Math.round((new Date(today + "T00:00:00") - new Date(g.shown + "T00:00:00")) / 86400000) : 999;
    if (gap >= 0 && gap < 7) return false;
    g.shown = today; setLocal(REVIEW_BTN_KEY, g); track("review_button_show", {});
    return true;
  }
  // 1.2.13（12/4 あなたの決定）：試験の日・あと○日・結果。試験の種類を渡す形で本免と共用。記録は端末の中だけ
  var EXAM_TYPES = { karimen: { name: "仮免の学科" }, honmen: { name: "本免の学科" } };
  function examAll() { var a = getLocal(STORAGE_KEYS.EXAM, {}); return (a && typeof a === "object" && !Array.isArray(a)) ? a : {}; }
  function examGet(t) { var e = examAll()[t]; return (e && typeof e === "object") ? e : {}; }
  function examSet(t, v) { var a = examAll(); a[t] = v; if (!setLocal(STORAGE_KEYS.EXAM, a)) state.storageWarning = true; }
  function examValidDate(v) { return /^\d{4}-\d{2}-\d{2}$/.test(String(v || "")); }
  function examDaysLeft(v) {
    if (!examValidDate(v)) return null;
    var p = v.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]), n = new Date();
    n = new Date(n.getFullYear(), n.getMonth(), n.getDate());
    return Math.round((d - n) / 86400000);
  }
  // 12/5 ルールブック 24：Claude・GPT・Gemini の3者が Web デザイナーとして評価し、案D（挨拶の枠の右上の空の部分に小さな札）で合格。
  // 札は挨拶の前に右へ寄せて置く（float）。挨拶の文は札を避けて流れるので重ならず、枠の大きさと下の部分の位置は 1.2.12 と同じ。
  var EXAM_ICON = '<svg class="exam-chip-icon" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.5" y="2.5" width="13" height="12" rx="2.5" fill="none" stroke="currentColor" stroke-width="1.5"/><path d="M1.5 6.5h13M5 1v3M11 1v3" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg>';
  function examCardHtml(t) {
    // 12/5 写真の点検：横長の札は SE で挨拶の「す。」に重なった → 2段の小さな四角（上に小さく・下に大きく）にして幅を半分に
    var e = examGet(t), nm = EXAM_TYPES[t].name, left = examDaysLeft(e.date), act = "exam-open", sm, big, label, cls = "exam-chip";
    if (e.result === "pass") { sm = t === "honmen" ? "本免" : "仮免"; big = "合格 🎉"; label = nm + "　合格。試験の日の画面を開く"; cls += " exam-chip--pass"; }
    else if (left === null) { sm = EXAM_ICON; big = "試験日"; label = nm + "の日を入れる"; }
    else if (left > 0) { sm = "あと "; big = '<strong class="exam-chip-days">' + left + "</strong> 日"; label = nm + "まで あと" + left + "日。日を変える"; }
    else if (left === 0) { sm = "今日が"; big = "試験"; label = "今日は" + nm + "の日。日を変える"; }
    else { sm = "結果を"; big = "入れる"; label = nm + "は、どうでしたか？"; act = "exam-result"; cls += " exam-chip--ask"; }
    return '<button class="' + cls + '" data-testid="exam-card-' + t + '" data-action="' + act + '" data-exam="' + t + '" aria-label="' + label + '"><span class="exam-chip-s">' + sm + '</span><span class="exam-chip-b">' + big + "</span></button>";
  }
  function viewExamResult() {
    var t = state.examType || "karimen", nm = EXAM_TYPES[t].name;
    return '<section class="panel exam-result"><h1>' + nm + 'は、どうでしたか？</h1><p>結果を教えてください。記録はこの端末の中だけに残ります。</p>' +
      '<div class="exam-result-btns"><button class="btn-pill btn-pill--block" data-action="exam-pass" data-exam="' + t + '">合格した</button>' +
      '<button class="btn-pill btn-pill--block btn-pill--ghost" data-action="exam-notyet" data-exam="' + t + '">まだ</button></div>' +
      '<button class="text-link" data-action="exam-open" data-exam="' + t + '">試験の日を変える</button>' +
      '<button class="text-link" data-action="go-home">ホームへ戻る</button></section>';
  }
  // 12/5：iPhone の日付の部品（input type=date）では「決める」が効かなかった（開発版 53）→ アプリの中の暦のボタンで選ぶ形にした
  var WEEK_JA = ["日", "月", "火", "水", "木", "金", "土"];
  function examYmd(d) { return d.getFullYear() + "-" + String(d.getMonth() + 1).padStart(2, "0") + "-" + String(d.getDate()).padStart(2, "0"); }
  function examLabel(v) { var p = v.split("-"), d = new Date(+p[0], +p[1] - 1, +p[2]); return (+p[0]) + "年" + (+p[1]) + "月" + (+p[2]) + "日（" + WEEK_JA[d.getDay()] + "）"; }
  function examMonthRange() { var n = new Date(); return { min: new Date(n.getFullYear(), n.getMonth() - 1, 1), max: new Date(n.getFullYear(), n.getMonth() + 12, 1) }; }
  function examCalendarHtml() {
    var m = (state.examMonth || examYmd(new Date()).slice(0, 7)).split("-"), y = +m[0], mo = +m[1] - 1;
    var first = new Date(y, mo, 1), days = new Date(y, mo + 1, 0).getDate(), r = examMonthRange(), today = examYmd(new Date());
    var h = '<div class="exam-cal" data-testid="exam-cal"><div class="exam-cal-head">' +
      '<button class="exam-cal-nav" data-action="exam-month-prev" aria-label="前の月"' + (first <= r.min ? " disabled" : "") + '>‹</button>' +
      '<span class="exam-cal-month" data-testid="exam-cal-month">' + y + '年' + (mo + 1) + '月</span>' +
      '<button class="exam-cal-nav" data-action="exam-month-next" aria-label="次の月"' + (first >= r.max ? " disabled" : "") + '>›</button></div><div class="exam-cal-grid">';
    WEEK_JA.forEach(function (w, i) { h += '<span class="exam-cal-wd' + (i === 0 ? " is-sun" : i === 6 ? " is-sat" : "") + '">' + w + '</span>'; });
    for (var i = 0; i < first.getDay(); i++) h += '<span></span>';
    for (var d = 1; d <= days; d++) {
      var v = examYmd(new Date(y, mo, d)), cls = "exam-cal-day" + (v === state.examPick ? " is-picked" : "") + (v === today ? " is-today" : "");
      h += '<button class="' + cls + '" data-action="exam-day" data-date="' + v + '" aria-label="' + examLabel(v) + '"' + (v === state.examPick ? ' aria-pressed="true"' : '') + '>' + d + '</button>';
    }
    return h + '</div></div>';
  }
  function viewExamDate() {
    var t = state.examType || "karimen", e = examGet(t), nm = EXAM_TYPES[t].name, pick = examValidDate(state.examPick) ? state.examPick : "";
    return '<section class="panel exam-date"><h1>' + nm + 'の日</h1><p>試験の日を選ぶと、ホームに「あと○日」が出ます。試験の日が過ぎたら、結果を聞きます。記録はこの端末の中だけに残ります。</p>' +
      examCalendarHtml() +
      '<p class="exam-pick-show" data-testid="exam-pick-show">' + (pick ? '選んだ日：<strong>' + examLabel(pick) + '</strong>' : '暦の中の日を押して選んでください') + '</p>' +
      '<button class="btn-pill btn-pill--block" data-action="exam-save" data-exam="' + t + '"' + (pick ? "" : " disabled") + '>決める</button>' +
      (e.date ? '<button class="text-link" data-action="exam-clear" data-exam="' + t + '">試験の日を消す</button>' : "") +
      '<button class="text-link" data-action="go-home">ホームへ戻る</button></section>';
  }
  function viewExamPass() {
    var nm = EXAM_TYPES[state.examType || "karimen"].name;
    return '<section class="panel exam-pass"><p class="exam-pass-mark" aria-hidden="true">🎉</p><h1>' + nm + '、合格おめでとうございます！</h1><p>毎日の積み重ねが実を結びましたね。ミチトを使ってくださって、ありがとうございます。</p>' +
      '<a class="btn-pill btn-pill--block review-link" data-testid="review-link-pass" href="' + REVIEW_URL + '" target="_blank" rel="noopener">' + REVIEW_LABEL + '</a>' +
      '<button class="text-link" data-action="exam-pass-close">閉じる</button></section>';
  }
  function viewExamNotYet() {
    var t = state.examType || "karimen", nm = EXAM_TYPES[t].name;
    return '<section class="panel"><h1>おつかれさまでした</h1><p>' + nm + 'は、何度でも受け直せます。間違えた問題を解き直して、次に備えましょう。</p>' +
      '<button class="btn-pill btn-pill--block" data-action="open-mistakes">間違えた問題を解き直す</button>' +
      '<button class="text-link" data-action="exam-open" data-exam="' + t + '">次の試験の日を入れる</button>' +
      '<button class="text-link" data-action="go-home">ホームへ戻る</button></section>';
  }
  // 12/5 あなたの決定（案A）：合格のときだけ評価の窓を出すのはやめた（良い評価だけを集める選別に見られるおそれ・閉じるボタンの処理の中で呼ぶことになるため）。
  // 評価のお願いは 1.2.2 からの「模試の終わり・点数で選ばない」の1か所だけ。
  function examAction(action, target) {
    var t = (target && target.getAttribute("data-exam")) || state.examType || "karimen";
    if (!EXAM_TYPES[t]) t = "karimen";
    state.examType = t;
    var e = examGet(t);
    if (action === "exam-open") {
      state.examPick = examValidDate(e.date) ? e.date : "";
      state.examMonth = (state.examPick || examYmd(new Date())).slice(0, 7);
      state.view = "examDate"; render(); return true;
    }
    if (action === "exam-result") { state.view = "examResult"; render(); return true; }
    if (action === "exam-day") { var dv = target.getAttribute("data-date"); if (examValidDate(dv)) { state.examPick = dv; render(); } return true; }
    if (action === "exam-month-prev" || action === "exam-month-next") {
      var mp = (state.examMonth || examYmd(new Date()).slice(0, 7)).split("-"), nd = new Date(+mp[0], +mp[1] - 1 + (action === "exam-month-next" ? 1 : -1), 1), rg = examMonthRange();
      if (nd >= rg.min && nd <= rg.max) { state.examMonth = examYmd(nd).slice(0, 7); render(); }
      return true;
    }
    if (action === "exam-save") {
      var v = state.examPick;
      if (!examValidDate(v)) return true;
      examSet(t, { date: v, result: null, reviewAsked: e.reviewAsked || false });
      track("exam_date_set", { exam: t, days: examDaysLeft(v) });
      state.view = "home"; render(); return true;
    }
    if (action === "exam-clear") { examSet(t, { reviewAsked: e.reviewAsked || false }); state.view = "home"; render(); return true; }
    if (action === "exam-pass") { e.result = "pass"; e.at = new Date().toISOString(); examSet(t, e); track("exam_result", { exam: t, result: "pass" }); state.view = "examPass"; render(); return true; }
    if (action === "exam-notyet") { examSet(t, { reviewAsked: e.reviewAsked || false }); track("exam_result", { exam: t, result: "notyet" }); state.view = "examNotYet"; render(); return true; }
    if (action === "exam-pass-close") { state.view = "home"; render(); return true; }
    return false;
  }
  // 範囲ごとに：問題数・解いた数・最後に正解した数
  function chapterProgress() {
    var p = getProgress();
    var map = {};
    getChapters().forEach(function (c) { map[c.kyoshu] = { kyoshu: c.kyoshu, name: c.name, count: c.count, solved: 0, correct: 0 }; });
    getReviewedQuestions().forEach(function (q) {
      var c = map[q.kyoshu], r = p[q.id];
      if (!c || !r) return;
      c.solved++;
      if (r.ok) c.correct++;
    });
    return Object.keys(map).map(function (k) { return map[k]; }).sort(function (a, b) { return a.kyoshu - b.kyoshu; });
  }
  var WEAK_MIN_SOLVED = 3; // 3問以上解いた範囲だけを「苦手」の判定に使う
  function progressRate(c) { return c.solved ? Math.round(c.correct / c.solved * 100) : null; }
  function progressLevel(c) {
    var rate = progressRate(c);
    if (rate === null) return { cls: "none", text: "まだ解いていません" };
    if (c.solved < WEAK_MIN_SOLVED) return { cls: "few", text: "もう少し解くと分かります" };
    if (rate >= 80) return { cls: "good", text: "よくできています" };
    if (rate >= 60) return { cls: "mid", text: "あと一歩" };
    return { cls: "weak", text: "復習しよう" };
  }
  // 正解率の低い順（同じなら解いた数の多い順）。3問以上解いた範囲だけ
  function weakestChapter(list) {
    var c = list.filter(function (x) { return x.solved >= WEAK_MIN_SOLVED && progressRate(x) < 80; })
      .sort(function (a, b) { return progressRate(a) - progressRate(b) || b.solved - a.solved; });
    return c[0] || null;
  }
  function progressBarHtml(c) {
    var rate = progressRate(c);
    return '<span class="kp-bar kp-bar--' + progressLevel(c).cls + '" aria-hidden="true"><span class="kp-fill" style="width:' + (rate || 0) + '%"></span></span>';
  }
  // 次にやることを1つだけ、大きく示す（ホームと学習履歴で共通）。何も解いていなければ空
  function progressFocusHtml(list) {
    var hon = !!(list[0] && list[0].kind), weak = weakestChapter(list);
    var nameOf = function (c) { return hon ? c.name : "教習番号" + c.kyoshu + "　" + c.name; };
    var goBtn = function (c) { return '<button class="btn-pill btn-pill--block kp-focus-btn" ' + (hon ? 'data-action="start-hn" data-kind="' + c.kind + '"' : 'data-action="start-chapter" data-kyoshu="' + c.kyoshu + '"') + '>この範囲を5問 <span aria-hidden="true">→</span></button>'; };
    var untried = list.filter(function (c) { return !c.solved; })[0];
    if (!list.some(function (c) { return c.solved; })) return "";
    var label, name, sub, btn;
    if (weak) {
      label = "いま復習したい範囲";
      name = nameOf(weak);
      sub = "正解 " + progressRate(weak) + "%（解いた" + weak.solved + "問）";
      btn = goBtn(weak);
    } else if (untried) {
      label = "まだ解いていない範囲";
      name = nameOf(untried);
      sub = "ほかの範囲は、今のところよくできています。";
      btn = goBtn(untried);
    } else {
      label = "どの範囲もよくできています";
      name = hon ? "本番と同じ95問で力試し" : "本番と同じ50問で力試し";
      sub = hon ? "本免模試：95問・50分。" : "仮免模試：50問・30分。";
      btn = '<button class="btn-pill btn-pill--block kp-focus-btn" data-action="' + (hon ? "hm-setup" : "mock-open") + '">模試に挑戦 <span aria-hidden="true">→</span></button>';
    }
    return '<div class="kp-focus' + (weak ? ' kp-focus--weak' : '') + '">' + characterSvg("character kp-focus-chara") +
      '<div class="kp-focus-body"><p class="kp-focus-label">' + label + '</p><p class="kp-focus-name">' + escapeHtml(name) + '</p><p class="kp-focus-sub">' + sub + '</p></div>' + btn + '</div>';
  }
  var GUIDE_KEY = "michito_guide_seen";
  // 1.2.14：初めて開いた人は使い方を先に並べず、アニメ動画の5問の第1問から（12/10 の決定）。5問の後の結果に「ミチトの使い方を見る」
  var FIRST_GUIDE_OFFER_KEY = "michito_first_guide_offer";
  var GUIDE_STEPS = [
    { img: "guide/step1.png", title: "「はじめる」をタッチ", text: "今日の5問をはじめます。" },
    { img: "guide/step2.png", title: "学びたい範囲をタッチ", text: "アニメ動画の問題だけでも、習った教習番号からでも、5問を解けます。" },
    { img: "guide/step3.png", title: "○か×をタッチ", text: "正しいと思えば○、誤りなら×。" },
    { img: "guide/step4.png", title: "解説と根拠を読む", text: "なぜそうなるかが、条文で分かります。" },
    { img: "guide/step5.png", title: "苦手な範囲をタッチ", text: "「あなたの現在地」で苦手が分かります。" },
    { img: "guide/step6.png", title: "仕上げは模試", text: "50問・30分。45問を目指そう。" }
  ];
  // 1/1 あなたの OK：本免のときは、本免の画面で撮った7枚を出す（仮免の「50問・30分」や教習番号を見せない）
  var GUIDE_STEPS_HN = [
    { img: "guide/honmen1.png", title: "「はじめる」をタッチ", text: "今日の5問をはじめます。" },
    { img: "guide/honmen2.png", title: "学びたい範囲をタッチ", text: "アニメ動画の問題だけでも、7つの範囲からでも、5問を解けます。" },
    { img: "guide/honmen3.png", title: "○か×をタッチ", text: "正しいと思えば○、誤りなら×。" },
    { img: "guide/honmen4.png", title: "解説と根拠を読む", text: "なぜそうなるかが、条文や教則で分かります。" },
    { img: "guide/honmen5.png", title: "苦手な範囲をタッチ", text: "「あなたの現在地」で苦手が分かります。" },
    { img: "guide/honmen6.png", title: "危険予測に挑戦", text: "運転席から見た場面で、先の危険を読みます。1場面3問。" },
    { img: "guide/honmen7.png", title: "仕上げは本免模試", text: "95問・50分。90点を目指そう。" }
  ];
  function guideSteps() { return isHonmen() ? GUIDE_STEPS_HN : GUIDE_STEPS; }
  function viewGuide() {
    var steps = guideSteps(), i = Math.max(0, Math.min(steps.length - 1, state.guideIndex || 0)), st = steps[i], last = i === steps.length - 1;
    var dots = steps.map(function (x, k) { return '<span class="guide-dot' + (k === i ? ' is-active' : '') + '"></span>'; }).join("");
    return '<div class="screen guide-screen"><div class="guide-top"><span class="guide-count">使い方 ' + (i + 1) + ' / ' + steps.length + '</span>' +
      '<button class="text-link guide-skip" data-action="guide-done">' + (last ? '閉じる' : 'とばす') + '</button></div>' +
      '<img class="guide-img" src="' + st.img + '" alt="' + escapeHtml(st.title) + 'の画面。押す場所を赤い丸で示しています">' +
      '<h1 class="guide-title"><span class="guide-no">' + (i + 1) + '</span>' + escapeHtml(st.title) + '</h1><p class="guide-text">' + escapeHtml(st.text) + '</p>' +
      '<div class="guide-dots" aria-hidden="true">' + dots + '</div>' +
      '<div class="guide-nav">' + (i > 0 ? '<button class="btn-pill btn-pill--ghost" data-action="guide-prev">← 前へ</button>' : '<span></span>') +
      '<button class="btn-pill" data-action="' + (last ? 'guide-done' : 'guide-next') + '">' + (last ? 'はじめよう' : '次へ →') + '</button></div></div>';
  }
  function openGuide() { state.guideIndex = 0; state.view = "guide"; render(); window.scrollTo(0, 0); }

  // 時間帯のあいさつ（5〜10時：おはようございます、18時〜4時：こんばんは）
  function greetingText() {
    var h = new Date().getHours();
    if (h >= 5 && h < 11) return "おはようございます。";
    if (h >= 18 || h < 5) return "こんばんは。";
    return "こんにちは。";
  }
  // 開発用：試しの記録で表示する（本当の記録は変えない）
  var DEV_SAMPLE_KEY = "michito_dev_sample_progress";
  var DEV_LAYOUT_KEY = "michito_dev_layout_links";
  function devLayoutLinks() { return isDevMode() && getLocal(DEV_LAYOUT_KEY, false) === true; }
  function colsHtml(list, action) {
    var label = list.map(function (c) { var r = progressRate(c); return (c.kind ? c.name : "教習番号" + c.kyoshu) + " " + (r === null ? "未回答" : r + "パーセント"); }).join("、");
    var html = action ? '<button class="kp-cols" data-action="' + action + '" aria-label="範囲ごとの正解の割合。' + escapeHtml(label) + '。くわしく見る">' : '<div class="kp-cols" role="img" aria-label="範囲ごとの正解の割合。' + escapeHtml(label) + '">';
    list.forEach(function (c) {
      html += '<span class="kp-col kp-bar--' + progressLevel(c).cls + '"><span class="kp-col-bar"><span class="kp-fill" style="height:' + (progressRate(c) || 0) + '%"></span></span><span class="kp-col-no">' + c.kyoshu + '</span></span>';
    });
    return html + (action ? '</button>' : '</div>');
  }
  function colsNote(any, hon) {
    return '<p class="kp-cols-note">' + (hon ? (any ? '数字は、下の「範囲ごとの理解度」の番号。棒が高いほど正解が多い範囲です。' : '「今日の5問」や模試を解くと、範囲ごとの正解の割合がここに出て、苦手な範囲が分かります。') : any ? '数字は教習番号。棒が高いほど正解が多い範囲です。' : '「今日の5問」や模試を解くと、教習番号ごとの正解の割合がここに出て、苦手な範囲が分かります。') + '</p>';
  }
  // ホームの入口（「今日の5問」と同じ作りのカード。10/15 本人が形B に決定）
  function homeProgressEntry() {
    var hon = isHonmen(), list = hon ? hnChapterProgress() : chapterProgress(), weak = weakestChapter(list);
    var sub = weak ? "いま復習したい範囲：" + (hon ? "" : "教習番号" + weak.kyoshu + "　") + weak.name : list.some(function (c) { return c.solved; }) ? "範囲ごとの得意・苦手を見る。" : "解いた結果から、得意・苦手が分かります。";
    return '<section class="today-card today-card--more"><div class="today-card-scene">' + sceneSvg("map") + '</div>' +
      '<div class="today-card-body"><h2 class="today-card-title"><span class="kp-entry-icon">' + ICONS.chart + '</span>あなたの現在地</h2>' +
      '<p class="today-card-sub">' + escapeHtml(sub) + '</p>' +
      '<button class="btn-pill" data-action="open-progress">見る <span aria-hidden="true">→</span></button></div></section>';
  }
  // 現在地の画面（ホームの「あなたの現在地」カードから）
  function viewProgress() {
    var hon = isHonmen(), list = hon ? hnChapterProgress() : chapterProgress(), any = list.some(function (c) { return c.solved; });
    return '<div class="screen screen--history"><h1 class="screen-title screen-title--left">あなたの現在地</h1>' +
      '<section class="panel">' + colsHtml(list, "") + colsNote(any, hon) + progressFocusHtml(list) + '</section>' + (hon ? hnProgressPanel() : chapterProgressPanel(true)) + '</div>';
  }
  // 学習履歴の「範囲ごとの理解度」。行を押すと、その範囲の5問を始める
  function chapterProgressPanel(noFocus) {
    var list = chapterProgress();
    var html = '<section class="panel kp-panel"><h2>範囲ごとの理解度</h2>' +
      '<p class="chart-caption">棒の長さは、解いた問題のうち最後に正解した割合です。範囲を押すと、その範囲の5問を始めます。</p>';
    var focus = noFocus ? "" : progressFocusHtml(list);
    if (focus || noFocus) html += focus;
    else if (!list.some(function (c) { return c.solved; })) html += '<p class="kp-weak-note">5問や模試を解くと、ここに範囲ごとの結果が出ます。</p>';
    html += '<div class="kp-list">';
    list.forEach(function (c) {
      var rate = progressRate(c), lv = progressLevel(c);
      html += '<button class="kp-row" data-action="start-chapter" data-kyoshu="' + c.kyoshu + '" aria-label="教習番号' + c.kyoshu + ' ' + escapeHtml(c.name) + '。' +
        (rate === null ? 'まだ解いていません' : '解いた' + c.solved + '問のうち' + c.correct + '問正解、' + rate + 'パーセント。' + lv.text) + '。この範囲の5問を始める">' +
        '<span class="kp-head"><span class="kp-name"><span class="kp-no">' + c.kyoshu + '</span>' + escapeHtml(c.name) + '</span>' +
        '<span class="kp-rate">' + (rate === null ? '−' : rate + '%') + '</span></span>' +
        progressBarHtml(c) +
        '<span class="kp-sub"><span class="kp-level kp-level--' + lv.cls + '">' + lv.text + '</span>' +
        '<span>解いた ' + c.solved + ' / ' + c.count + '問</span></span></button>';
    });
    html += '</div></section>';
    return html;
  }

  // ---------- 間違えた問題（端末に保存して積み上げる） ----------
  function getMistakeIds() {
    var ids = getLocal(STORAGE_KEYS.MISTAKES, []);
    if (!Array.isArray(ids)) return [];
    var valid = {};
    stagePool().forEach(function (q) { valid[q.id] = true; });
    return ids.filter(function (id) { return valid[id]; });
  }
  function addMistakeIds(newIds) {
    var ids = getLocal(STORAGE_KEYS.MISTAKES, []);
    if (!Array.isArray(ids)) ids = [];
    newIds.forEach(function (id) { if (ids.indexOf(id) === -1) ids.push(id); });
    if (!setLocal(STORAGE_KEYS.MISTAKES, ids)) state.storageWarning = true;
  }
  function removeMistakeId(id) {
    var ids = getLocal(STORAGE_KEYS.MISTAKES, []);
    if (!Array.isArray(ids)) return;
    if (!setLocal(STORAGE_KEYS.MISTAKES, ids.filter(function (x) { return x !== id; }))) state.storageWarning = true;
  }
  // 間違い問題の一覧を、保存された問題IDから作る（一覧を開いた時点の内容。正解したものは「クリア」と表示）
  function buildMistakeView() {
    var byId = {};
    stagePool().forEach(function (q) { byId[q.id] = q; });
    var list = getMistakeIds().map(function (id, i) {
      var q = byId[id];
      return { questionId: q.id, id: q.id, type: q.type, question: q.question, choices: q.choices, correct: q.correct,
        explanation: q.explanation, ref: q.ref, source: q.source, sourceSection: q.sourceSection, questionNumber: i + 1 };
    });
    return { mistakes: list.slice(), mistakeAll: list, mistakeTotal: list.length };
  }

  function saveProgress() {
    var s = state.session;
    if (!s) return;
    state.storageWarning = !setLocal(STORAGE_KEYS.SESSION, { schemaVersion: 1, session: s, resumeOnLoad: state.view === "question" });
    if (!s.answers.length) return;
    var history = getLocal(STORAGE_KEYS.HISTORY, []);
    if (!Array.isArray(history)) history = [];
    var correctCount = s.answers.filter(function (a) { return a.correct; }).length;
    var summary = { sessionId: s.sessionId, date: s.date || new Date(s.startTime).getFullYear() + "-" + String(new Date(s.startTime).getMonth() + 1).padStart(2, "0") + "-" + String(new Date(s.startTime).getDate()).padStart(2, "0"),
      count: s.answers.length, correctCount: correctCount,
      accuracy: Math.round(correctCount / s.answers.length * 100),
      durationSec: Math.round((Date.now() - s.startTime) / 1000), completed: false };
    if (s.hn) summary.hn = s.hn;
    var idx = history.findIndex(function (h) { return h.sessionId === s.sessionId; });
    if (idx < 0) history.push(summary); else history[idx] = summary;
    if (!setLocal(STORAGE_KEYS.HISTORY, history)) state.storageWarning = true;
  }

  function clearSavedSession() {
    try { localStorage.removeItem(STORAGE_KEYS.SESSION); } catch (e) { /* storage unavailable */ }
  }

  function previousC011Text(source) {
    return source && source.id==='D-C011' && source.question==='左右の見通しがきかない交差点で、交通整理が行われておらず、自分が優先道路を通行していない場合は、徐行しなければならない。' ? '左右の見通しがきかない交差点でも、交通整理が行われておらず、優先道路も通行していないときは徐行しなければならない。' : null;
  }
  function savedSession() {
    try {
    var saved = getLocal(STORAGE_KEYS.SESSION, null);
    if (!saved || saved.schemaVersion !== 1 || !saved.session) return null;
    var s = saved.session;
    var pool = s.hn ? hnPool() : getReviewedQuestions();
    if (typeof s.sessionId !== "string" || !Number.isFinite(s.startTime) ||
        !Array.isArray(s.questions) || !s.questions.length || s.questions.length > MAX_SAVED_SESSION ||
        !Number.isInteger(s.currentIndex) || s.currentIndex < 0 || s.currentIndex >= s.questions.length ||
        !Array.isArray(s.answers) || typeof s.answeredCurrent !== "boolean" ||
        s.answers.length !== s.currentIndex + (s.answeredCurrent ? 1 : 0) ||
        ["question", "verdict", "explain"].indexOf(s.phase) < 0) return null;
    for (var i = 0; i < s.questions.length; i++) {
      var q = s.questions[i];
      var source = pool.find(function (item) { return item.id === q.id; });
      if (previousC011Text(source) && q.question===previousC011Text(source)) q.question=source.question;
      if (!source || q.type !== "truefalse" || q.type !== source.type || q.question !== source.question || q.explanation !== source.explanation ||
          !Array.isArray(q._choiceOrder) || q._choiceOrder[0] !== 0 || q._choiceOrder[1] !== 1 || q._choiceOrder.length !== source.choices.length ||
          new Set(q._choiceOrder).size !== source.choices.length ||
          !q._choiceOrder.every(function (n, j) { return Number.isInteger(n) && n >= 0 &&
            n < source.choices.length && q.choices[j] === source.choices[n]; }) ||
          q.correct !== q._choiceOrder.indexOf(source.correct)) return null;
      if (i < s.answers.length) {
        var answer = s.answers[i];
        if (!answer || answer.questionId !== q.id || answer.sessionId !== s.sessionId ||
            !Number.isInteger(answer.selectedAnswer) || answer.selectedAnswer < 0 ||
            answer.selectedAnswer >= source.choices.length ||
            answer.correct !== (answer.selectedAnswer === source.correct)) return null;
      }
    }
    var current = s.questions[s.currentIndex];
    if (s.pendingIndex !== null && (!Number.isInteger(s.pendingIndex) || s.pendingIndex < 0 ||
        s.pendingIndex >= current.choices.length)) return null;
    if (s.answeredCurrent && (!Number.isInteger(s.selectedIndex) || s.selectedIndex < 0 ||
        s.selectedIndex >= current.choices.length ||
        toOriginalChoiceIndex(current, s.selectedIndex) !== s.answers[s.currentIndex].selectedAnswer)) return null;
    if (!s.answeredCurrent && (s.phase !== "question" || s.selectedIndex !== null)) return null;
    return s;
    } catch (e) { return null; }
  }

  function resumeSession() {
    var s = savedSession();
    if (!s) { clearSavedSession(); showToast("保存した学習を再開できません。新しく始めてください。"); return; }
    state.session = s;
    state.view = "question";
    saveProgress();
    render();
  }

  function proceedToNext() {
    var s = state.session;
    if (!s || !s.answeredCurrent) return;
    recordCurrentAnswer();
    if (s.currentIndex + 1 >= s.questions.length) {
      finishSession();
      return;
    }

    s.currentIndex += 1;
    s.answeredCurrent = false;
    s.selectedIndex = null;
    s.pendingIndex = null;
    s.phase = "question";
    s.reflectionChoice = null;
    saveProgress();
    render();
  }

  // 利用状況の集計（1.2.1）：iOS アプリで、設定で止めていないときだけ。問題の番号と正誤・回数だけを送り、問題文・選んだ答え・メモは送らない
  function track(name, params) {
    try { if (window.michitoLog) window.michitoLog(name, params || {}); } catch (e) {}
  }
  document.addEventListener("click", function (e) {
    var a = e.target && e.target.closest && e.target.closest(".review-link"); if (!a) return;
    track("review_link_tap", { from: a.getAttribute("data-testid") || "" });
    var g = getLocal(REVIEW_BTN_KEY, null); g = g && typeof g === "object" ? g : {}; g.tapped = examYmd(new Date()); setLocal(REVIEW_BTN_KEY, g);
  });

  function finishSession() {
    var s = state.session;
    var correctCount = s.answers.filter(function (a) {
      return a.correct;
    }).length;
    var durationSec = Math.round((Date.now() - s.startTime) / 1000);

    var mistakes = [];
    s.answers.forEach(function (a, idx) {
      if (!a.correct) {
        var q = s.questions[idx];
        mistakes.push({
          questionId: q.id,
          type: q.type,
          question: q.question,
          choices: q.choices,
          correct: q.correct,
          explanation: q.explanation,
          // choices / correct は表示順のため、選んだ選択肢も表示順のインデックスに揃える
          selectedAnswer: q._choiceOrder ? q._choiceOrder.indexOf(a.selectedAnswer) : a.selectedAnswer,
          questionNumber: idx + 1 // 「第◯問」表示用（画面内でのみ使用）
        });
      }
    });

    var summary = {
      sessionId: s.sessionId, completed: true, kyoshu: s.kyoshu || 0,
      date: s.date || todayDateString(),
      count: s.questions.length,
      correctCount: correctCount,
      accuracy: s.questions.length > 0 ? Math.round((correctCount / s.questions.length) * 100) : 0,
      durationSec: durationSec
    };
    if (s.hn) summary.hn = s.hn;

    var history = getLocal(STORAGE_KEYS.HISTORY, []);
    if (!Array.isArray(history)) history = [];
    var historyIndex = history.findIndex(function (h) { return h.sessionId === s.sessionId; });
    if (historyIndex < 0) history.push(summary); else history[historyIndex] = summary;
    if (setLocal(STORAGE_KEYS.HISTORY, history)) {
      clearSavedSession();
      state.storageWarning = false;
      try { planReminders(); } catch (e) {} // 1.2.3：解き終えたら「続き」の予約を元に戻す（今日の分は出さない）
    } else {
      // 最終回答の保存を残し、再起動後に完了保存を再試行できるようにする。
      state.storageWarning = true;
    }

    state.lastSession = {
      summary: summary,
      mistakes: mistakes, // 現段階では画面遷移内でのみ保持し、localStorageへは保存しない
      // (正式問題投入後、間違い履歴の永続化を追加予定)
      mistakeTotal: mistakes.length, // 復習の進捗表示用（正解して一覧から消えても変化しない当初件数）
      mistakeAll: mistakes.slice(), // 一覧表示用（クリア済みも「クリア」として表示する）
      kyoshu: s.kyoshu || 0, animeOnly: !!s.animeOnly, hn: s.hn || null,
      questionIds: s.questions.map(function (q) { return q.id; }), // 「同じ範囲でもう5問」で重ならないように
      askReminder: shouldAskReminder(),
      offerGuide: !!getLocal(FIRST_GUIDE_OFFER_KEY, false)
    };
    if (state.lastSession.offerGuide) setLocal(FIRST_GUIDE_OFFER_KEY, false);

    track("session_complete", { kyoshu: summary.kyoshu, count: summary.count, correct: correctCount });
    state.session = null;
    state.view = "result";
    render();
  }

  function openMistakeList() {
    if (state.view !== "mistakeSolve" || !state.mistakeView) state.mistakeView = buildMistakeView();
    state.view = "mistakes";
    render();
  }

  function openMistakeSolve(index) {
    var data = state.mistakeView;
    if (!data || !data.mistakeAll[index]) return;
    state.mistakeSolveSnapshot = data.mistakeAll[index];
    state.mistakeAnswered = false;
    state.mistakeSelected = null;
    state.mistakePending = null;
    state.view = "mistakeSolve";
    render();
  }

  function pickMistakeChoice(choiceIndex) {
    if (!state.mistakeSolveSnapshot || state.mistakeAnswered) return;
    state.mistakePending = choiceIndex;
    if (state.mistakeSolveSnapshot.type === "truefalse") { submitMistakeAnswer(); return; }
    render({ keepScroll: true });
  }

  function submitMistakeAnswer() {
    if (state.mistakePending === null) return;
    selectMistakeChoice(state.mistakePending);
  }

  function selectMistakeChoice(choiceIndex) {
    var m = state.mistakeSolveSnapshot;
    if (!m || state.mistakeAnswered) return;
    state.mistakeSelected = choiceIndex;
    state.mistakeAnswered = true;

    var isCorrect = choiceIndex === m.correct;
    recordProgress([{ id: m.questionId, ok: isCorrect }]);
    if (isCorrect) {
      // 正解した問題は「未クリアの間違い問題一覧」から外す
      var list = state.mistakeView.mistakes;
      var idx = list.indexOf(m);
      if (idx !== -1) list.splice(idx, 1);
      removeMistakeId(m.questionId);
      m.cleared = true;
      var remaining = list.length;
      if (remaining === 0) {
        showToast("🎉 間違えた問題を全部クリアしました！");
      } else {
        showToast("1問クリア！ あと" + remaining + "問です");
      }
    } else {
      // 再び間違えた問題は一覧に残し、「もう一度チャレンジ」の印を付ける
      m.retryNeeded = true;
    }
    render();
  }

  function openTrainingNotes() {
    state.view = "trainingNotes";
    render();
  }

  function openHistory() {
    state.view = "history";
    render();
  }

  // ---------- トースト（簡易通知） ----------

  function showToast(message) {
    var existing = document.getElementById("toast");
    if (existing) existing.remove();
    var toast = document.createElement("div");
    toast.id = "toast";
    toast.className = "toast";
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(function () {
      toast.classList.add("is-visible");
    });
    setTimeout(function () {
      toast.classList.remove("is-visible");
      setTimeout(function () {
        toast.remove();
      }, 300);
    }, 1800);
  }

  // ---------- ① HOME ----------

  function viewHome() {
    var remaining = getMistakeIds().length, hon = isHonmen(), stageSw = stageSwitchHtml();

    var html =
      '<header class="home-header' + (stageSw ? " has-stage" : "") + '">' +
      '<div class="brand">' +
      appIconSvg("app-icon") +
      '<div class="brand-text"><div class="brand-name">ミチト</div><div class="brand-tagline">今日も、少しずつ。</div></div>' +
      "</div>" + stageSw +
      '<button class="icon-btn" data-action="open-settings" aria-label="設定">' +
      ICONS.gear +
      "</button>" +
      "</header>";

    // iPad横向き・広いPCでは home-main（風景・今日の10問）と home-side（メニュー）を2列に並べる
    html += '<div class="home-layout"><div class="home-main">';

    html +=
      '<section class="home-hero">' +
      sceneSvg("hero") +
      examCardHtml(hon && EXAM_TYPES.honmen ? "honmen" : "karimen") +
      '<h1 class="home-greeting">' + greetingText() + '<br>今日も少しだけ進もう。</h1>' +
      streakHtml() +
      "</section>";

    html +=
      '<section class="today-card">' +
      '<div class="today-card-scene">' +
      sceneSvg("card") +
      "</div>" +
      '<div class="today-card-body">' +
      '<h2 class="today-card-title"><span class="today-card-icon">' +
      ICONS.target +
      "</span>今日の5問</h2>" +
      '<p class="today-card-sub">' + (hon ? "高速道路・二輪車なども、選んで5問。" : "習った範囲を選んで、5問ずつ。") + '</p>' +
      '<button class="btn-pill" data-action="open-start">はじめる <span aria-hidden="true">→</span></button>' +
      ((savedSession() && !!savedSession().hn === hon) || devLayoutLinks() ? '<button class="text-link card-link" data-action="resume-session">途中の5問の続きから再開</button>' : "") +
      "</div>" +
      "</section>";

    if (hon) html += honmenCardsHtml();
    else { html += homeProgressEntry();
    html += '<section class="today-card today-card--more"><div class="today-card-scene">' + sceneSvg("goal") + '</div>' +
      '<div class="today-card-body"><h2 class="today-card-title"><span class="kp-entry-icon">' + ICONS.timer + '</span>仮免模試</h2>' +
      '<p class="today-card-sub">50問・30分。終わってから採点・復習。</p>' +
      '<button class="btn-pill" data-action="mock-open">模試に挑戦 <span aria-hidden="true">→</span></button>' +
      (state.exam ? '<button class="text-link card-link" data-action="mock-resume">模試の続きへ（時間は進みます）</button>' : '') +
      (getLocal(MOCK_RESULT_KEY,null) || devLayoutLinks() ? '<button class="text-link card-link" data-action="mock-result">前回の模試結果</button>' : '') + '</div></section>'; }
    html += '</div><div class="home-side">';

    html += '<nav class="menu-list">';
    html += menuItemHtml(
      "open-mistakes",
      "menu-icon--pink",
      ICONS.alert,
      "間違い問題",
      "もう一度、一緒にやってみよう。",
      remaining > 0 ? '<span class="menu-badge">' + remaining + "</span>" : ""
    );
    if (hon) html += '<button class="menu-item" data-action="start-hn" data-kind="anime"><span class="menu-icon menu-icon--green">▶</span><span class="menu-body"><span class="menu-title">アニメ動画で学ぶ</span><span class="menu-sub">' + hnKindPool("anime").length + '問から5問・正しい動きを動画で。</span></span></button>';
    html += menuItemHtml("open-signs", "menu-icon--blue", ICONS.sign, "標識一覧", "203種類の標識と、法令が定める意味。", "");
    if (TIPS().pairs.length) {
      var weakPairs = tipsWeakIds().length;
      html += menuItemHtml("open-tips-home", "menu-icon--pink", ICONS.sign, "標識の覚え方", "まちがえやすい組を一言で。すぐ1問。",
        weakPairs > 0 ? '<span class="menu-badge">' + weakPairs + "</span>" : "");
    }
    html += menuItemHtml("open-guide", "menu-icon--green", ICONS.bulb, "使い方", "絵で見る、ミチトの進め方。", "");
    html += menuItemHtml("open-history", "menu-icon--blue", ICONS.chart, "学習履歴", "これまでの歩みを確認する。", "");
    html += menuItemHtml("open-training-notes", "menu-icon--green", ICONS.memo, "トレーニングメモ", "今日の気づきを残しておこう。", "");
    html += "</nav>";

    html +=
      '<button class="home-talk" data-action="open-start">' +
      characterSvg("character character--home") +
      '<span class="home-talk-bubble">ミチトと一緒に、<br>あなたのペースで。<span class="menu-chevron" aria-hidden="true">›</span></span>' +
      "</button>";

    html += "</div></div>";

    return html;
  }

  function menuItemHtml(action, iconCls, icon, title, sub, badge) {
    return (
      '<button class="menu-item" data-action="' +
      action +
      '">' +
      '<span class="menu-icon ' +
      iconCls +
      '">' +
      icon +
      "</span>" +
      '<span class="menu-body"><span class="menu-title">' +
      title +
      "</span>" +
      '<span class="menu-sub">' +
      sub +
      "</span></span>" +
      badge +
      '<span class="menu-chevron" aria-hidden="true">›</span>' +
      "</button>"
    );
  }

  // ---------- v1.1：標識一覧（標識令 別表第一・第二の図と意味） ----------
  var SIGN_CATS = ["規制標識", "指示標識", "警戒標識", "案内標識", "補助標識"];
  function SIGNS_DATA() { return typeof SIGNS !== "undefined" && Array.isArray(SIGNS) ? SIGNS : []; }

  // カラーの図（Commons）があればそれを、無ければ法令の様式図を使う
  function signPic(x) { return x.cimg && x.cimg.length ? x.cimg : x.img; }

  function viewSigns() {
    var cat = state.signCat || "規制標識";
    var list = SIGNS_DATA().map(function (x, i) { return { x: x, i: i }; }).filter(function (o) {
      return o.x.cat === cat && (!state.signOnlyQ || (o.x.kq && o.x.kq.length));
    });
    var html = '<div class="screen screen--signs">' + topBackHtml("go-home") +
      '<h1 class="screen-title">標識一覧</h1>' +
      '<p class="screen-lead">本標識は4種類（案内・警戒・規制・指示）。<br>その下に付く補助標識もあります。</p>' +
      (TIPS().pairs.length ? '<button class="btn-pill btn-pill--wide tips-entry" data-action="open-tips"><span>標識の覚え方<span style="display:inline-block">（まちがえ兄弟）</span></span> <span aria-hidden="true">→</span></button>' : '') +
      '<div class="sign-tabs" role="tablist">';
    SIGN_CATS.forEach(function (c) {
      html += '<button class="sign-tab' + (c === cat ? " is-active" : "") + '" role="tab" aria-selected="' + (c === cat) + '" data-action="sign-cat" data-cat="' + c + '">' + c.replace("標識", "") + '</button>';
    });
    html += '</div><button class="sign-filter' + (state.signOnlyQ ? " is-on" : "") + '" data-action="sign-only-q" aria-pressed="' + !!state.signOnlyQ + '">' +
      (state.signOnlyQ ? "☑" : "☐") + ' ミチトの問題に出てくる標識だけ</button>';
    if (!list.length) html += '<p class="empty-state">この種類には、問題に出てくる標識がありません。</p>';
    html += '<div class="sign-grid">';
    list.forEach(function (o) {
      html += '<button class="sign-card" data-action="open-sign" data-index="' + o.i + '">' +
        '<img src="' + signPic(o.x)[0] + '" alt="" loading="lazy">' +
        '<span class="sign-name">' + escapeHtml(o.x.name) + '<span class="sign-no">（' + escapeHtml(o.x.no) + '）</span></span>' +
        (o.x.kq && o.x.kq.length ? '<span class="sign-badge">問題あり</span>' : '') + '</button>';
    });
    html += '</div><p class="settings-note sign-credit">意味：道路標識、区画線及び道路標示に関する命令 別表第一（e-Gov 法令検索、2026年9月1日施行版）。カラーの図：Wikimedia Commons（パブリックドメイン）。法令の様式図（別表第二）と1枚ずつ照らし合わせています。カラーの図が無いものは法令の様式図です。</p></div>';
    return html;
  }

  function viewSignDetail() {
    var x = SIGNS_DATA()[state.signIndex];
    if (!x) return '<div class="empty-state">標識が見つかりません。</div>' + backHomeButtonHtml();
    var html = '<div class="screen screen--sign-detail">' + topBackHtml("open-signs") +
      '<p class="sign-cat-label">' + escapeHtml(x.cat) + '　（' + escapeHtml(x.no) + '）</p>' +
      '<h1 class="screen-title">' + escapeHtml(x.name) + '</h1>';
    signPic(x).forEach(function (src) { html += '<img class="sign-big" src="' + src + '" alt="' + escapeHtml(x.name) + '">'; });
    if (x.meaning) html += '<section class="panel sign-meaning"><h2>法令が定める意味</h2><p>' + escapeHtml(x.meaning) + '</p><p class="settings-note">標識令 別表第一「表示する意味」より（根拠の条を示す前置きは省略）。</p></section>';
    if (x.kq && x.kq.length) html += '<button class="btn-pill btn-pill--wide" data-action="sign-questions">この標識の問題を解く（' + Math.min(x.kq.length, SESSION_SIZE) + '問） <span aria-hidden="true">→</span></button>';
    html += '<button class="text-link" data-action="open-signs">一覧へ戻る</button></div>';
    return html;
  }

  // ---------- v1.1 試作：覚え方のコツ（形と色の地図 → まちがえ兄弟カード → すぐ1問 → 苦手な組をもう一度） ----------
  var TIPS_KEY = "michito.signTips.v1";
  function TIPS() { return typeof SIGN_TIPS !== "undefined" && SIGN_TIPS ? SIGN_TIPS : { pairs: [], map: [] }; }
  function tipsRecord() { return getLocal(TIPS_KEY, {}) || {}; }
  function tipsWeakIds() {
    var rec = tipsRecord();
    return TIPS().pairs.filter(function (p) { return rec[p.id] && rec[p.id].last === "w"; }).map(function (p) { return p.id; });
  }
  function tipsPair(id) { return TIPS().pairs.filter(function (p) { return p.id === id; })[0]; }
  function startTips(onlyWeak) {
    var weak = tipsWeakIds();
    var ids = onlyWeak ? weak : weak.concat(TIPS().pairs.map(function (p) { return p.id; }).filter(function (id) { return weak.indexOf(id) < 0; }));
    if (!ids.length) return;
    state.tips = { order: ids, pos: 0, phase: "card", qi: 0, chosen: null };
    state.view = "signTips"; render(); window.scrollTo(0, 0);
  }

  function viewSignTipsIntro() {
    var weak = tipsWeakIds().length;
    var html = '<div class="screen screen--tips">' + topBackHtml(state.tipsFrom || "open-signs") +
      '<h1 class="screen-title">標識の覚え方</h1>' +
      '<p class="screen-lead">まず、形と色で種類をつかむ。<br>次に、まちがえやすい組を一言で見分ける。</p>' +
      '<section class="panel tips-map"><h2>① 形と色の地図</h2><p class="settings-note">種類ごとに、形と色がそろっています。</p>';
    TIPS().map.forEach(function (g) {
      html += '<div class="tips-map-row"><span class="tips-map-cat">' + escapeHtml(g.cat.replace("標識", "")) + '</span><span class="tips-map-imgs">';
      g.idx.forEach(function (i) { html += '<img src="' + signPic(SIGNS_DATA()[i])[0] + '" alt="' + escapeHtml(SIGNS_DATA()[i].name) + '" loading="lazy">'; });
      html += '</span></div>';
    });
    html += '</section><section class="panel"><h2>② まちがえ兄弟</h2><p>似ている2つを並べて、違いを一言で。見たらすぐ1問。</p>' +
      '<button class="btn-pill btn-pill--wide" data-action="tips-start">まちがえ兄弟を見る（' + TIPS().pairs.length + '組） <span aria-hidden="true">→</span></button>' +
      (weak ? '<button class="btn-pill btn-pill--wide btn-pill--pink tips-weak-btn" data-action="tips-weak">苦手な組だけ（' + weak + '組）</button>' : '') +
      '</section></div>';
    return html;
  }

  function tipsSideHtml(side, one) {
    var X = SIGNS_DATA()[side.idx];
    return '<div class="tips-side"><img src="' + signPic(X)[0] + '" alt="">' +
      '<span class="tips-one">' + escapeHtml(one || "") + '</span>' +
      '<span class="tips-side-name">' + escapeHtml(side.name) + '<span class="sign-no">（' + escapeHtml(side.no) + '）</span></span></div>';
  }

  function viewSignTips() {
    var t = state.tips;
    if (!t) return viewSignTipsIntro();
    var html = '<div class="screen screen--tips">' + topBackHtml("open-tips");
    if (t.phase === "done") {
      var weak = tipsWeakIds().length;
      html += '<h1 class="screen-title">おつかれさま！</h1><p class="screen-lead">' + t.order.length + '組を見終わりました。</p>' +
        (weak ? '<p class="tips-done">まだ苦手な組：<strong>' + weak + '組</strong></p><button class="btn-pill btn-pill--wide btn-pill--pink" data-action="tips-weak">苦手な組だけもう一度 <span aria-hidden="true">→</span></button>'
              : '<p class="tips-done">全部の組で正解しました！</p>') +
        (state.tipsFrom === "go-home" ? '<button class="text-link" data-action="go-home">ホームへ戻る</button>' : '<button class="text-link" data-action="open-signs">標識一覧へ戻る</button>') + '</div>';
      return html;
    }
    var p = tipsPair(t.order[t.pos]);
    var one = p.one || {};
    html += '<p class="tips-progress">まちがえ兄弟　' + (t.pos + 1) + ' / ' + t.order.length + '</p>' +
      '<div class="tips-pair">' + tipsSideHtml(p.a, one.a) + tipsSideHtml(p.b, one.b) + '</div>';
    if (t.phase === "card") {
      html += '<p class="tips-head">' + escapeHtml(p.head) + '</p>' +
        '<p class="tips-diff">' + escapeHtml(p.diff) + '</p>' +
        '<details class="tips-quotes"><summary>法令の言葉で確かめる</summary>';
      p.quotes.forEach(function (q) { html += '<p>「' + escapeHtml(q.quote) + '」<span class="sign-no">' + escapeHtml(q.source) + '</span></p>'; });
      html += '<p class="settings-note">道路標識、区画線及び道路標示に関する命令（e-Gov、2026年9月1日施行版）</p></details>' +
        (p.quiz.length ? '<button class="btn-pill btn-pill--wide" data-action="tips-quiz">すぐ1問 <span aria-hidden="true">→</span></button>'
                       : '<button class="btn-pill btn-pill--wide" data-action="tips-next">次の組へ <span aria-hidden="true">→</span></button>');
    } else {
      var q = p.quiz[t.qi];
      html += '<p class="tips-q-label">すぐ1問</p><p class="tips-q">' + escapeHtml(q.statement) + '</p>';
      if (t.chosen === null) {
        html += '<div class="tips-ox"><button class="tips-ox-btn" data-action="tips-answer" data-choice="○">○</button><button class="tips-ox-btn" data-action="tips-answer" data-choice="×">×</button></div>';
      } else {
        var ok = t.chosen === q.answer;
        html += '<p class="tips-verdict ' + (ok ? "is-ok" : "is-ng") + '">' + (ok ? "正解！" : "ざんねん。答えは「" + q.answer + "」") + '</p>' +
          '<p class="tips-diff">' + escapeHtml(q.explanation) + '</p>' +
          '<p class="tips-cite">「' + escapeHtml(q.quote) + '」<span class="sign-no">' + escapeHtml(q.source) + '</span></p>' +
          (ok ? '' : '<p class="settings-note">この組は「苦手な組」に入りました。あとでもう一度出てきます。</p>') +
          '<button class="btn-pill btn-pill--wide" data-action="tips-next">' + (t.pos + 1 === t.order.length ? "まとめを見る" : "次の組へ") + ' <span aria-hidden="true">→</span></button>';
      }
    }
    return html + '</div>';
  }

  function tipsNext() {
    var t = state.tips;
    t.pos++; t.phase = t.pos >= t.order.length ? "done" : "card"; t.chosen = null;
    render(); window.scrollTo(0, 0);
  }

  // 指定した問題だけで「今日の5問」と同じ流れを始める（標識から問題へ）
  // 11/22 開発版だけ：本番と同じ画面で、この版の確認の問題を順に解く。
  // 11/26 あなたの指摘：5問ずつはやめ、まだ見ていない問題（OK も指摘もない問題）を全部続けて出す。何問中何問目かを上に出す。
  function devRealFlow(cont, set) {
    if (!cont) state.devRealSet = set || null;
    var gg = devReviewGet(), all = DEV_REVIEW.items.filter(function (x) { return x[2] && x[2].charAt(0) !== '@' && (!state.devRealSet || x[3] === state.devRealSet); }).map(function (x) { return [x[0], x[2]]; });
    var want = all.filter(function (x) { var r = gg[x[0]] || {}; return !r.ok && !r.note; }).map(function (x) { return x[1]; });
    if (!want.length) want = all.filter(function (x) { return !(gg[x[0]] || {}).ok; }).map(function (x) { return x[1]; });
    if (!want.length) want = all.map(function (x) { return x[1]; });
    var pool2 = getReviewedQuestions().concat(typeof HONMEN_DEV === "undefined" ? [] : HONMEN_DEV).filter(function (q) { return want.indexOf(q.id) >= 0; });
    pool2.sort(function (x, y) { return want.indexOf(x.id) - want.indexOf(y.id); });
    if (!pool2.length) return;
    startSession(0); if (!state.session) return;
    state.session.questions = pool2.map(function (q, idx) { return Object.assign({}, q, withShuffledChoices(q), { _instanceKey: q.id + "_" + idx }); });
    state.session.kyoshu = 3; state.devRealFlow = true; state.devRealTotal = all.length; state.devRealBase = all.length - pool2.length; saveProgress(); render();
  }
  function devRealProgressHtml() {
    if (!state.devRealFlow || !isDevMode() || !state.session || !state.devRealTotal) return '';
    var s = state.session, at = state.devRealBase + s.currentIndex + 1, left = state.devRealTotal - at;
    return '<div class="dev-real-progress" style="margin:4px 0 8px;padding:6px 10px;border-radius:8px;background:#e8f1fb;color:#123;font-weight:700;font-size:15px">開発の確認：全' + state.devRealTotal + '問のうち ' + at + '問目（あと' + left + '問）</div>';
  }

  // 1.2.5：アニメ動画の問題だけで5問（まだ解いていない問題を先に、1問目は代表の問題）
  function startAnimeSession() {
    var done = getProgress();
    var pool = getReviewedQuestions().filter(function (q) { return animeScene(q.id); });
    if (!pool.length) return;
    var fresh = shuffle(pool.filter(function (q) { return !done[q.id]; })).sort(function (a, b) { return animeFirstRank(a) - animeFirstRank(b); });
    var seen = shuffle(pool.filter(function (q) { return done[q.id]; }));
    startSession(0); if (!state.session) return;
    state.session.questions = fresh.concat(seen).slice(0, SESSION_SIZE).map(function (q, idx) { return Object.assign({}, q, withShuffledChoices(q), { _instanceKey: q.id + "_" + idx }); });
    state.session.animeOnly = true; track("anime_start", { n: pool.length }); saveProgress(); render();
  }

  // 12/11 開発版だけ：本免の章の問題を、番号順に全部続けて本番と同じ画面で解く
  function honmenDevPool(ch) { return typeof HONMEN_DEV === "undefined" ? [] : HONMEN_DEV.filter(function (q) { return q.chapter === ch; }); }
  function startHonmenDev(ch) {
    var pool = honmenDevPool(ch); if (!pool.length || !isDevMode()) return;
    startSession(0); if (!state.session) return;
    state.session.questions = pool.map(function (q, idx) { return Object.assign({}, q, withShuffledChoices(q), { _instanceKey: q.id + "_" + idx }); });
    state.session.kyoshu = 3; saveProgress(); render();
  }
  function startSessionWithIds(ids) {
    var pool = getReviewedQuestions().filter(function (q) { return ids.indexOf(q.id) >= 0; });
    if (!pool.length) return;
    startSession(0);
    if (!state.session) return;
    state.session.questions = shuffle(pool).slice(0, SESSION_SIZE).map(function (q, idx) {
      return Object.assign({}, q, withShuffledChoices(q), { _instanceKey: q.id + "_" + idx });
    });
    state.session.kyoshu = 3;
    saveProgress();
    render();
  }

  // ---------- ② 今日の10問（開始） ----------

  function viewStart() {
    if (isHonmen()) return viewStartHonmen();
    var prog = {};
    chapterProgress().forEach(function (c) { prog[c.kyoshu] = c; });
    var html = '<div class="screen screen--start screen--chapters">' +
      topBackHtml("go-home") +
      '<h1 class="screen-title">今日の5問</h1>' +
      '<p class="screen-lead">どの範囲を解く？<br>学科教本の教習番号で選べます。</p>' +
      '<nav class="menu-list chapter-list">';
    // 1.2.5（11/23 あなたの決定）：教習番号1の上に、アニメ動画の問題だけの5問。緑で少しだけ目立たせる
    var animeN = getReviewedQuestions().filter(function (q) { return animeScene(q.id); }).length;
    if (animeN) html += '<button class="menu-item menu-item--anime" data-action="start-anime">' +
      '<span class="menu-icon menu-icon--green chapter-no" aria-hidden="true">▶</span>' +
      '<span class="menu-body"><span class="menu-title">おすすめ　アニメ動画で学ぶ</span>' +
      '<span class="menu-sub">' + animeN + '問から5問・正しい動きを動画で</span></span>' +
      '<span class="menu-chevron" aria-hidden="true">›</span></button>';
    getChapters().forEach(function (c) {
      html += '<button class="menu-item" data-action="start-chapter" data-kyoshu="' + c.kyoshu + '">' +
        '<span class="menu-icon menu-icon--blue chapter-no">' + c.kyoshu + '</span>' +
        '<span class="menu-body"><span class="menu-title">教習番号' + c.kyoshu + '　' + escapeHtml(c.name) + '</span>' +
        '<span class="menu-sub">' + c.count + '問から5問' + (prog[c.kyoshu] && prog[c.kyoshu].solved ? '・正解 ' + progressRate(prog[c.kyoshu]) + '%' : '') + '</span>' +
        (prog[c.kyoshu] && prog[c.kyoshu].solved ? progressBarHtml(prog[c.kyoshu]) : '') + '</span>' +
        '<span class="menu-chevron" aria-hidden="true">›</span></button>';
    });
    html += '<button class="menu-item" data-action="start-chapter" data-kyoshu="0">' +
      '<span class="menu-icon menu-icon--green chapter-no">全</span>' +
      '<span class="menu-body"><span class="menu-title">全部の範囲から</span>' +
      '<span class="menu-sub">' + getReviewedQuestions().length + '問から5問</span></span>' +
      '<span class="menu-chevron" aria-hidden="true">›</span></button>';
    html += '</nav></div>';
    return html;
  }

  // ---------- 今日の10問（○×回答 → 次問／任意解説 → 結果） ----------

  var CHOICE_LETTERS = ["A", "B", "C", "D", "E", "F"];

  function viewQuestion() {
    var s = state.session;
    switch (s.phase) {
      case "verdict":
        return viewVerdict();
      case "explain":
        return viewExplain();
      case "reflect":
        return viewReflect();
      default:
        return viewQuestionAsk();
    }
  }

  // ③ 問題画面
  function viewQuestionAsk() {
    var s = state.session;
    var q = s.questions[s.currentIndex];
    var progressPercent = Math.round(((s.currentIndex + 1) / s.questions.length) * 100);

    var html =
      '<div class="screen screen--question screen--split">' +
      questionIdentityHtml(q) +
      '<div class="quiz-progress">' +
      devRealProgressHtml() +
      '<div class="question-position">第' + (s.currentIndex + 1) + '問 <span>／全' + s.questions.length + '問</span></div>' +
      '<div class="quiz-progress-label">' + escapeHtml(s.hn ? hnLabel(s.hn) : s.kyoshu ? "教習番号" + s.kyoshu : "今日の5問") + '<span class="quiz-progress-count">' +
      (s.currentIndex + 1) +
      " / " +
      s.questions.length +
      "</span></div>" +
      '<div class="quiz-progress-bar"><div class="quiz-progress-fill" style="width:' +
      progressPercent +
      '%"></div></div>' +
      "</div>" +
      '<div class="split-layout">' +
      '<div class="split-main">' +
      '<div class="question-number">第' +
      (s.currentIndex + 1) +
      "問</div>" +
      (s.firstRun && s.currentIndex === 0 ? '<p class="first-hint" data-testid="first-hint">ようこそ。まずは1問、やってみましょう。答えると、アニメ動画で解説します。</p>' : "") +
      (q.reviewStatus === "mock" ? '<div class="mock-badge">仮問題（UI確認用）</div>' : "") +
      '<p class="question-text">' +
      furiganaHtml(q, "question") +
      "</p>" +
      "</div>" +
      '<div class="split-side">' +
      choiceListHtml(q.choices, s.pendingIndex, "pick-choice") +
      "</div>" +
      "</div>" +
      "</div>";
    return html;
  }

  // A〜D の選択肢（選ぶだけ。判定は「回答する」で行う）
  function choiceListHtml(choices, pendingIndex, action) {
    var isTruefalse = choices.length === 2 && choices[0] === "○" && choices[1] === "×";
    var html = '<div class="choice-list' + (isTruefalse ? " choice-list--truefalse" : "") + '"' + (isTruefalse ? ' role="group" aria-label="○×で回答"' : ' role="radiogroup"') + ">";
    choices.forEach(function (choice, idx) {
      var isSelected = idx === pendingIndex;
      html +=
        '<button class="choice-btn' +
        (isSelected ? " is-selected" : "") +
        '" type="button"' +
        (isTruefalse ? "" : ' role="radio" aria-checked="' + (isSelected ? "true" : "false") + '"') +
        ' data-action="' +
        action +
        '" data-index="' +
        idx +
        '">' +
        '<span class="choice-letter">' +
        (isTruefalse ? choices[idx] : (CHOICE_LETTERS[idx] || idx + 1)) +
        "</span>" +
        '<span class="choice-text">' +
        escapeHtml(isTruefalse ? (idx === 0 ? "正しい" : "誤り") : choice) +
        "</span>" +
        "</button>";
    });
    html += "</div>";
    return html;
  }

  // ④ 正解画面 ／ ⑤ 不正解画面
  function viewVerdict() {
    var s = state.session;
    var q = s.questions[s.currentIndex];
    var isCorrect = s.selectedIndex === q.correct;

    if (isCorrect) {
      return (
        '<div class="screen screen--verdict screen--correct">' +
        questionIdentityHtml(q) +
        '<div class="verdict-mark verdict-mark--correct">' +
        '<span class="spark spark--1"></span><span class="spark spark--2"></span><span class="spark spark--3"></span><span class="spark spark--4"></span>' +
        '<span class="verdict-circle" aria-hidden="true">' +
        '○' +
        "</span>" +
        "</div>" +
        '<h1 class="verdict-title verdict-title--correct">正解！</h1>' +
        '<p class="verdict-text">いいですね。<br>ちゃんと理解できています 👍</p>' +
        // 1.2.5：アニメ動画のある問題は、正解でもここで正しい動きを見せる（解説を開かない人にも届くように）
        (animeScene(q.id) ? '<p class="verdict-text verdict-anime-lead">正しい動きは、こうです。</p>' + figureHtml(q) : '') +
        '<button class="btn-pill btn-pill--wide" data-action="next-question">' + (s.currentIndex + 1 === s.questions.length ? '結果を見る' : '次の問題へ') + '</button>' +
        '<button class="text-link" data-action="show-explanation">解説を見る</button>' +
        '<div class="ground-scene ground-scene--soft">' +
        sceneSvg("ground") +
        "</div>" +
        "</div>"
      );
    }
    return (
      '<div class="screen screen--verdict screen--incorrect">' +
      questionIdentityHtml(q) +
      '<div class="verdict-mark verdict-mark--incorrect">' +
      '<span class="spark spark--1"></span><span class="spark spark--2"></span><span class="spark spark--3"></span><span class="spark spark--4"></span>' +
      '<span class="verdict-circle">!</span>' +
      "</div>" +
      '<h1 class="verdict-title verdict-title--incorrect">今回は惜しかったです。</h1>' +
      '<p class="verdict-text">大丈夫。<br>ここで覚えておけばOKです。</p>' +
      '<button class="btn-pill btn-pill--wide btn-pill--pink" data-action="show-explanation">解説を見る <span aria-hidden="true">→</span></button>' +
      michitoTalkHtml("ミチトのひとこと", "間違えることは、悪いことじゃありません。\n一緒に確認していきましょう。") +
      "</div>"
    );
  }

  // ⑥ 解説画面
  function viewExplain() {
    var s = state.session;
    var q = s.questions[s.currentIndex];
    var isCorrect = s.selectedIndex === q.correct;
    return (
      '<div class="screen screen--explain screen--split">' +
      questionIdentityHtml(q) +
      devRealProgressHtml() +
      '<div class="question-position">第' + (s.currentIndex + 1) + '問 <span>／全' + s.questions.length + '問</span></div>' +
      answerOutcomeHtml(isCorrect) +
      '<section class="panel"><h2 class="explain-label">設問</h2><p class="question-text">' + furiganaHtml(q, "question") + '</p></section>' +
      '<h1 class="screen-title screen-title--left">解説</h1>' +
      '<div class="split-layout split-layout--explain">' +
      hikkakeTagHtml(q) + explanationBodyHtml(q, isCorrect, s.selectedIndex) +
      "</div>" +
      '<div class="pager">' +
      '<button class="pager-btn" data-action="back-to-verdict">' +
      ICONS.back +
      "前へ</button>" +
      '<button class="pager-btn pager-btn--next" data-action="next-question">次へ' +
      ICONS.back +
      "</button>" +
      "</div>" +
      "</div>"
    );
  }

  // 解説本文（今日の10問・間違い問題の解き直しで共通）
  function answerOutcomeHtml(isCorrect) {
    return '<div class="answer-outcome answer-outcome--' + (isCorrect ? 'correct' : 'incorrect') + '" role="status"><span class="answer-outcome-mark" aria-hidden="true">' + (isCorrect ? '○' : '×') + '</span><strong>' + (isCorrect ? '正解' : '不正解') + '</strong></div>';
  }

  function questionIdentityHtml(q) {
    return '<div class="question-identity" aria-label="問題ID">問題ID：<strong>MCT:' + escapeHtml(q.id || q.questionId || '') + '</strong></div>';
  }

  // 根拠となる法令（解説の下に右寄せで小さく表示）。ref（条・項・号まで確認済みの根拠）を優先し、無ければ source と sourceSection から作る
  // ふりがな付きの文（HTML）。questions/furigana.js の「漢字《よみ》」を <ruby> にする。
  // 設定が「なし」のとき・データが無いとき・もとの文と一致しないとき（作り直し忘れ）は、ふりがな無しで出す
  function furiganaHtml(q, field) {
    var text = String((q && q[field]) || "");
    var id = q && (q.id || q.questionId);
    var d = settings.furigana !== "off" && typeof FURIGANA !== "undefined" && FURIGANA && id && FURIGANA[id];
    var r = d && d[field];
    if (!r || r.replace(/《[^》]*》/g, "") !== text) return escapeHtml(text);
    return escapeHtml(r).replace(/([^《》]+?)《([^》]*)》/g, function (m, base, read) {
      var k = base.match(/[\u4e00-\u9fff々〆ヶ]+$/);
      if (!k) return m;
      return base.slice(0, base.length - k[0].length) + "<ruby>" + k[0] + "<rt>" + read + "</rt></ruby>";
    });
  }

  function legalBasisText(q) {
    if (q.ref) return String(q.ref);
    var src = String(q.source || "").replace(/（[^）]*）$/, "").trim();
    var sec = String(q.sourceSection || "").trim();
    if (!sec) return src;
    return src && sec.indexOf(src) !== 0 ? src + " " + sec : sec;
  }

  function legalBasisHtml(q) {
    var t = legalBasisText(q);
    return t ? '<p class="legal-basis" aria-label="根拠となる法令">根拠：' + (q.ref ? furiganaHtml(q, "ref") : escapeHtml(t)) + "</p>" +
      (q.quote ? '<p class="legal-basis legal-quote">「' + escapeHtml(q.quote) + '」</p>' : "") : "";
  }

  // 間違えやすい問題の図（questions/figures.js）。図は解説と根拠の条文に書いてあることだけを描く
  // 11/22 アニメ動画（ショートと同じ台本の解答の動き）がある問題は、静止の図の代わりに動きで見せる
  function animeScene(id) { return typeof ANIME_SCENES !== "undefined" && typeof AnimeCore !== "undefined" ? ANIME_SCENES[id] : null; }
  function figureHtml(q) {
    if (animeScene(q.id)) return '<figure class="explain-figure explain-anime" data-anime="' + escapeHtml(q.id) + '"><div class="anime-host" aria-label="正しい動きのアニメ動画"></div><span class="anime-actions"><button class="anime-replay av-r" data-action="anime-replay" data-anime-id="' + escapeHtml(q.id) + '" aria-label="もう一度見る"><svg class="av-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M5.200 12a6.800 6.800 0 1 0 2.100-4.900M5 4.300v3.900h3.900" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round" stroke-linejoin="round"/></svg><span>もう一度見る</span></button><button class="anime-voice av-v" data-action="anime-voice" data-anime-id="' + escapeHtml(q.id) + '" aria-label="声つきでもう一度見る"><svg class="av-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.6v4.8h3.3L12 18.2V5.800L7.300 9.600z" fill="currentColor" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"/><path d="M15.300 9.200a4 4 0 0 1 0 5.600M17.900 6.700a7.500 7.500 0 0 1 0 10.600" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg><span>声つきで見る</span></button></span></figure>';
    var f = typeof FIGURES_ENABLED !== "undefined" && FIGURES_ENABLED && typeof FIGURES !== "undefined" ? FIGURES[q.id] : null;
    return f ? '<figure class="explain-figure">' + f.svg + "<figcaption>図：" + escapeHtml(f.title) + "</figcaption></figure>" : "";
  }

  var animeRuns = [];
  var lastAnimeView = "";
  function stopAnimeVoice() { var a = state.animeAudio; state.animeAudio = null; if (a) { try { a.pause(); a.dispatchEvent(new Event("ended")); } catch (e) {} dropVoice(a); } }
  // 12/31 使い終わった音を手放す。残すと1問ごとにメモリが増え、100問ほど続けると声が鳴らなくなる（WebKit で実測）。読み込みの途中で手放すと落ちるので、終わってから
  function dropVoice(a) {
    if (!a || a.michitoDropped) return; a.michitoDropped = true;
    var free = function () { try { a.removeAttribute("src"); a.load(); } catch (e) {} };
    if (a.readyState >= 4 || a.error) free(); else { a.addEventListener("canplaythrough", free, { once: true }); a.addEventListener("error", free, { once: true }); }
  }
  // 12/31 あなたの OK：声が出ている間は「声を止める」に変わり、進んだ分だけ色が満ちる
  var VOICE_ICON='<svg class="av-i" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9.6v4.8h3.3L12 18.2V5.800L7.300 9.600z" fill="currentColor" stroke="currentColor" stroke-width="1.400" stroke-linejoin="round"/><path d="M15.300 9.200a4 4 0 0 1 0 5.600M17.900 6.700a7.500 7.500 0 0 1 0 10.600" fill="none" stroke="currentColor" stroke-width="1.900" stroke-linecap="round"/></svg>',STOP_ICON='<svg class="av-i" viewBox="0 0 24 24" aria-hidden="true"><rect x="6.5" y="6.5" width="11" height="11" rx="2" fill="currentColor"/></svg>';
  function voiceLook() {
    var a = state.animeAudio, on = !!(a && !a.paused && !a.ended);
    Array.prototype.forEach.call(document.querySelectorAll(".av-v"), function (v) {
      var me = on && v.getAttribute("data-anime-id") === state.animeAudioId;
      if (!me) v.style.removeProperty("--p");
      if (v.classList.contains("is-on") === me) return;
      v.classList.toggle("is-on", me); v.setAttribute("aria-label", me ? "声を止める" : "声つきでもう一度見る");
      v.innerHTML = (me ? STOP_ICON : VOICE_ICON) + "<span>" + (me ? "声を止める" : "声つきで見る") + "</span>";
    });
  }
  // 押したらすぐ声が出るよう、アニメが画面に出た時に音を読み込んでおく（鳴らすのは押したときだけ）
  var readyVoice = null;
  function readyVoiceFor(id) { if (readyVoice && readyVoice.id === id) return; if (readyVoice) dropVoice(readyVoice.a); try { var a = new Audio(); a.preload = "auto"; a.src = "audio/anime/" + id + ".m4a"; readyVoice = { id: id, a: a }; } catch (e) { readyVoice = null; } }
  function takeVoice(id) { var r = readyVoice; readyVoice = null; if (r && r.id !== id) dropVoice(r.a); return r && r.id === id ? r.a : new Audio("audio/anime/" + id + ".m4a"); }
  function playAnimeVoice(id) {
    var now = state.animeAudio;
    if (now && !now.paused && !now.ended && state.animeAudioId === id) { if (Date.now() - (state.voiceAt || 0) >= 600) stopAnimeVoice(); return false; }   // 続けて2度押しても、鳴り始めた声を止めない
    stopAnimeVoice(); state.voiceAt = Date.now();
    try {
      var a = takeVoice(id); state.animeAudio = a; state.animeAudioId = id;
      ["playing", "pause", "error"].forEach(function (n) { a.addEventListener(n, voiceLook); });
      a.addEventListener("ended", function () { voiceLook(); if (appEl.querySelector('.av-v[data-anime-id="' + id + '"]')) readyVoiceFor(id); });
      a.addEventListener("timeupdate", function () { var v = document.querySelector(".av-v.is-on"); if (v && a === state.animeAudio && a.duration) v.style.setProperty("--p", (a.currentTime / a.duration * 100).toFixed(1) + "%"); });
      a.play().catch(voiceLook); voiceLook();
    } catch (e) {}
    return true;
  }
  document.addEventListener("visibilitychange", function () { if (document.hidden) stopAnimeVoice(); });   // アプリを離れたときも止める
  window.addEventListener("michito:leave", stopAnimeVoice);   // Android 本体からの合図
  function mountAnimes() {
    var voiced = false;
    animeRuns.forEach(function (r) { r.stop = true; }); animeRuns = [];
    if (state.animeAudio && !appEl.querySelector('[data-anime="' + state.animeAudioId + '"]')) stopAnimeVoice();   // 12/31 画面を離れたら（次の問題へ進んでも）声を止める
    [].slice.call(appEl.querySelectorAll("[data-anime]")).forEach(function (fig) {
      var sc = animeScene(fig.getAttribute("data-anime")), host = fig.querySelector(".anime-host"); if (!sc || !host) return;
      if (!voiced && fig.querySelector(".av-v")) { voiced = true; if (!(state.animeAudio && state.animeAudioId === sc.id)) readyVoiceFor(sc.id); }
      if (lastAnimeView !== sc.id) { lastAnimeView = sc.id; track("anime_view", { id: sc.id }); }  // 1.2.5 どのアニメ動画が見られているか（同じ問題の描き直しは数えない）
      var base = typeof FIGURES !== "undefined" && FIGURES[sc.fig] ? FIGURES[sc.fig].svg : "";
      var A; try { A = AnimeCore.mount(host, base, sc, fig.getAttribute("data-mode") || "a"); } catch (e) { host.innerHTML = base; return; }
      var run = { stop: false, id: sc.id, start: function () { var t0 = null; var self = this;
        var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        if (still) { A.seek(A.dur); return; }
        function step(ts) { if (self.stop || !document.body.contains(host)) return; if (t0 === null) t0 = ts; var t = (ts - t0) / 1000;
          if (t > A.dur + 1.5) { t0 = ts; t = 0; } A.seek(Math.min(t, A.dur)); requestAnimationFrame(step); }
        requestAnimationFrame(step); } };
      animeRuns.push(run); run.start();
    });
    if (!voiced && readyVoice) { dropVoice(readyVoice.a); readyVoice = null; }   // 声のある画面を離れたら、読み込んだ音も手放す
    voiceLook();
  }
  function devReviewInExplainHtml(q) {
    if (!isDevMode() || typeof DEV_REVIEW === "undefined") return "";
    var it = DEV_REVIEW.items.filter(function (x) { return x[2] === q.id; })[0]; if (!it) return "";
    var r = devReviewGet()[it[0]] || {};
    return '<div class="dev-review"><div class="dev-review-item' + (r.ok ? ' is-ok' : '') + '"><label class="dev-review-check"><input type="checkbox" data-rv-ok="' + it[0] + '"' + (r.ok ? ' checked' : '') + '><span>開発用：OK（' + escapeHtml(q.id) + '）</span></label>' +
      '<textarea class="dev-ids" rows="2" data-rv-note="' + it[0] + '" placeholder="指摘があれば">' + escapeHtml(r.note || '') + '</textarea></div></div>';
  }
  function explanationBodyHtml(q, isCorrect, selectedIndex) {
    var correctLabel = q.type === "truefalse" ? q.choices[q.correct] + (q.correct === 0 ? "（正しい）" : "（誤り）") : (CHOICE_LETTERS[q.correct] || q.correct + 1) + ". " + (q.choices[q.correct] || "");
    var html = '<section class="explain-section">';
    html += '<h2 class="explain-label">問題のポイント</h2>';
    html += '<p class="explain-text">' + furiganaHtml(q, "explanation") + "</p>";
    html += figureHtml(q);
    html += legalBasisHtml(q);
    html += devReviewInExplainHtml(q);
    html += "</section>";
    html +=
      '<div class="hint-box">' +
      '<div class="hint-title"><span class="hint-icon">' +
      ICONS.bulb +
      "</span>正答の確認</div>" +
      '<p class="hint-text">正解は<strong>「' +
      escapeHtml(correctLabel) +
      "」</strong>です。" +
      (isCorrect
        ? "<br>この判断、しっかり覚えておきましょう。"
        : "<br>あなたの回答は「" +
          escapeHtml(q.type === "truefalse" ? (q.choices[selectedIndex] || "") : (CHOICE_LETTERS[selectedIndex] || "") + ". " + (q.choices[selectedIndex] || "")) +
          "」でした。ここを覚えておけば大丈夫です。") +
      "</p>" +
      "</div>";
    return html;
  }

  // Step 6-B: 問題後の振り返り（旧フィードバック機能）
  // 「アプリの評価」ではなく「自分の理解・気持ちの振り返り」を選んでもらい、
  // ミチトから短い一言を返す。保存先・保存形式は既存のフィードバック
  // 保存の仕組み（proceedToNext内でzerodora_feedbackへ保存）をそのまま利用する。
  var REFLECTION_OPTIONS = [
    {
      key: "understood",
      emoji: "😊",
      label: "よく分かった！",
      reply: "いい感じですね！\nその調子です 👍"
    },
    {
      key: "improved",
      emoji: "💡",
      label: "前より理解できた！",
      reply: "それ、大きな一歩です！\nちゃんと理解できています 👍"
    },
    {
      key: "misunderstood",
      emoji: "😮",
      label: "間違って覚えていた！",
      reply: "気づけたのが大きいです。\n次はきっと大丈夫！"
    },
    {
      key: "wantmore",
      emoji: "🔥",
      label: "もう少し頑張りたい！",
      reply: "その気持ちがあれば大丈夫。\nもう少しだけ一緒に頑張りましょう！"
    }
  ];

  function findReflectionOption(key) {
    for (var i = 0; i < REFLECTION_OPTIONS.length; i++) {
      if (REFLECTION_OPTIONS[i].key === key) return REFLECTION_OPTIONS[i];
    }
    return null;
  }

  // ⑦ 振り返り画面
  function viewReflect() {
    var s = state.session;
    var chosen = s.reflectionChoice;
    var isLast = s.currentIndex + 1 >= s.questions.length;

    var html = '<div class="screen screen--reflect">';
    html += '<h1 class="screen-title screen-title--left">振り返り</h1>';
    html += '<p class="screen-lead screen-lead--left">今回の問題、どうでしたか？</p>';
    html += '<div class="reflect-list">';
    REFLECTION_OPTIONS.forEach(function (opt) {
      var isSelected = chosen === opt.key;
      html +=
        '<button class="reflect-item' +
        (isSelected ? " is-selected" : "") +
        '"' +
        (chosen ? " disabled" : ' data-action="select-reflection" data-key="' + opt.key + '"') +
        ">" +
        '<span class="reflect-emoji">' +
        opt.emoji +
        "</span>" +
        '<span class="reflect-label">' +
        escapeHtml(opt.label) +
        "</span>" +
        "</button>";
    });
    html += "</div>";

    if (chosen) {
      var opt = findReflectionOption(chosen);
      html +=
        '<div class="reflect-reply">' +
        '<span class="reflect-reply-icon">' +
        appIconSvg("app-icon app-icon--mini") +
        "</span>" +
        '<span class="reflect-reply-text">' +
        (opt ? nl2br(escapeHtml(opt.reply)) + "<br>" : "") +
        "今日も一歩進みました。</span>" +
        "</div>";
      html +=
        '<button class="btn-pill btn-pill--block mt-20" data-action="next-after-reflection">' +
        (isLast ? "結果を見る" : "次の問題へ") +
        ' <span aria-hidden="true">→</span></button>';
    } else {
      html +=
        '<div class="reflect-reply reflect-reply--idle">' +
        '<span class="reflect-reply-icon">' +
        appIconSvg("app-icon app-icon--mini") +
        "</span>" +
        '<span class="reflect-reply-text">今日も一歩進みました。</span>' +
        "</div>";
      html +=
        '<button class="text-link mt-20" data-action="skip-reflection">スキップして' +
        (isLast ? "結果を見る" : "次の問題へ") +
        " →</button>";
    }

    html += "</div>";
    return html;
  }

  function selectReflection(key) {
    var s = state.session;
    if (!s || s.reflectionChoice) return;
    s.reflectionChoice = key;
    render({ keepScroll: true });
  }

  function proceedFromReflection() {
    var s = state.session;
    if (!s || !s.reflectionChoice) return;
    proceedToNext({ rating: s.reflectionChoice, reasons: [], comment: "" });
  }

  // ---------- ⑨ 結果 ----------

  function viewResult() {
    var data = state.lastSession;
    if (!data) {
      return '<div class="empty-state">結果データがありません。</div>' + backHomeButtonHtml();
    }
    var s = data.summary;
    var minutes = Math.floor(s.durationSec / 60);
    var seconds = s.durationSec % 60;
    var timeText = minutes > 0 ? minutes + "分" + seconds + "秒" : seconds + "秒";
    var mistakeCount = data.mistakes.length;

    var html = '<div class="screen screen--result">';
    html += '<h1 class="result-heading">' + (data.hn === "hikkake" ? "ひっかけ問題" : "今日の5問") + ' 終了！</h1>';
    html += '<p class="result-chapter">' + escapeHtml(data.hn ? hnLabel(data.hn) : chapterLabel(data.kyoshu)) + '</p>';
    html += ringHtml(s.correctCount, s.count, "ring--result");
    html += '<div class="result-accuracy">正答率 ' + s.accuracy + "%</div>";
    html += '<p class="result-time">学習時間 ' + timeText + "</p>";
    html += '<p class="result-message">今日もお疲れさまでした。<br>少しずつでも、ちゃんと前に進んでいます。</p>';
    html += reminderAskHtml(data);

    if (mistakeCount > 0) {
      html +=
        '<div class="retry-card">' +
        '<div class="retry-card-top">' +
        '<span class="retry-card-icon">' +
        appIconSvg("app-icon app-icon--mini") +
        "</span>" +
        '<span class="retry-card-title">間違えた問題を<br>もう一度</span>' +
        "</div>" +
        '<p class="retry-card-sub">あと' +
        mistakeCount +
        "問、一緒に確認してみよう。</p>" +
        "</div>" +
        '<button class="btn-pill btn-pill--wide" data-action="open-mistakes">もう一度チャレンジ <span aria-hidden="true">→</span></button>';
    } else {
      html +=
        '<div class="retry-card retry-card--clear">' +
        '<span class="retry-card-title">🎉 ' + s.count + '問すべて正解！</span>' +
        '<p class="retry-card-sub">この調子で、次の5問も一緒に。</p>' +
        "</div>";
    }
    if (reviewButtonDue() || data.devPreview) html += '<a class="btn-pill btn-pill--wide review-link" data-testid="review-link-result" href="' + REVIEW_URL + '" target="_blank" rel="noopener">' + REVIEW_LABEL + '</a>';
    html += '<button class="btn-pill btn-pill--wide" data-action="start-same-chapter">同じ範囲でもう5問 <span aria-hidden="true">→</span></button>' +
      '<button class="text-link" data-action="open-start">ほかの範囲を選ぶ</button>';
    if (data.offerGuide) html += '<button class="btn-pill btn-pill--ghost btn-pill--wide" data-action="open-guide" data-testid="first-guide-offer">ミチトの使い方を見る <span aria-hidden="true">→</span></button>';
    if (!data.surveySubmitted) html += '<details class="session-survey"><summary><span class="survey-pill">使い心地を伝える（任意）</span><span class="survey-hint">分かりにくい所があれば、お知らせください。直します。</span></summary>' +
      '<label for="session-survey-comment">気になったこと・改善してほしいこと</label>' +
      '<textarea id="session-survey-comment" class="comment-input" maxlength="500"></textarea>' +
      '<p>「メールで送る」を押すとメールの画面が開きます。そのまま送信すると、運営者に届きます。</p><button class="btn-pill" data-action="submit-session-survey">メールで送る</button></details>';
    else html += '<p>感想を保存しました。</p>';
    html += '<button class="text-link" data-action="go-home">ホームへ戻る</button>';
    html += "</div>";
    return html;
  }

  function submitSessionSurvey() {
    var data = state.lastSession;
    var el = document.getElementById("session-survey-comment");
    if (!data || data.surveySubmitted || !el || !el.value.trim()) return;
    var log = getLocal(STORAGE_KEYS.SURVEY, []);
    if (!Array.isArray(log)) log = [];
    log.push({ sessionId: data.summary.sessionId, timestamp: new Date().toISOString(),
      comment: el.value.trim().slice(0, 500), appVersion: APP_VERSION });
    setLocal(STORAGE_KEYS.SURVEY, log);
    // 11/22 あなたの指摘：「伝える」なのに端末に保存するだけで運営者に届かなかった → サポートと同じ宛先へメールで送る
    var body = el.value.trim().slice(0, 500) + "\n\n――\nミチト " + APP_VERSION + "／5問の結果：" + data.summary.correctCount + "/" + data.summary.count;
    data.surveySubmitted = true; render();
    location.href = "mailto:support@zglab.jp?subject=" + encodeURIComponent("【ミチト】使い心地") + "&body=" + encodeURIComponent(body);
  }

  function backHomeButtonHtml() {
    return '<button class="text-link" data-action="go-home">ホームへ戻る</button>';
  }

  // ---------- ⑨ 間違い問題 ----------

  function viewMistakes() {
    var data = state.mistakeView || buildMistakeView();
    var all = data ? data.mistakeAll : [];
    var total = data ? data.mistakeTotal || 0 : 0;
    var remaining = data ? data.mistakes.length : 0;
    var cleared = total - remaining;

    var html = '<div class="screen screen--list">';
    html += topBackHtml("go-home");
    html += '<h1 class="screen-title screen-title--left">間違い問題</h1>';
    html += '<p class="screen-lead screen-lead--left">間違えた問題を、もう一度。</p>';

    if (total === 0) {
      html +=
        '<div class="panel"><div class="empty-state">間違えた問題はありません。<br>' + (isHonmen() ? '「今日の5問」や「ひっかけ問題」、「本免模試」で間違えた問題が、ここにたまります。' : '「今日の5問」や「仮免模試」で間違えた問題が、ここにたまります。') + '</div></div>';
      html += michitoTalkHtml("", "まずは今日の5問から。\n一緒に始めましょう。");
      html += backHomeButtonHtml();
      html += "</div>";
      return html;
    }

    html +=
      '<div class="panel progress-panel">' +
      '<div class="progress-panel-row"><span class="mistake-progress">' +
      total +
      "問中 " +
      cleared +
      "問クリア</span>" +
      '<span class="progress-panel-rest">' +
      (remaining > 0 ? "あと" + remaining + "問" : "すべてクリア") +
      "</span></div>" +
      '<div class="line-progress"><div class="line-progress-fill" style="width:' +
      Math.round((cleared / total) * 100) +
      '%"></div></div>' +
      "</div>";

    html += '<h2 class="list-label">間違えた問題</h2>';
    html += '<div class="panel mistake-list">';
    all.forEach(function (m, idx) {
      var preview = m.question.length > 26 ? m.question.slice(0, 26) + "…" : m.question;
      var badge = m.cleared
        ? '<span class="status-badge status-badge--clear">✓ クリア</span>'
        : '<span class="status-badge status-badge--todo">' + (m.retryNeeded ? "もう一度" : "未クリア") + "</span>";
      var inner =
        '<span class="mistake-num">' +
        (idx + 1) +
        "</span>" +
        '<span class="mistake-body"><span class="mistake-title">第' +
        (m.questionNumber || idx + 1) +
        '問</span><span class="mistake-item-preview">' +
        escapeHtml(preview) +
        "</span></span>" +
        badge +
        '<span class="menu-chevron" aria-hidden="true">›</span>';
      if (m.cleared) {
        html += '<div class="mistake-item is-cleared">' + inner + "</div>";
      } else {
        html +=
          '<button class="mistake-item' +
          (m.retryNeeded ? " is-retry" : "") +
          '" data-action="open-mistake-solve" data-index="' +
          idx +
          '">' +
          inner +
          "</button>";
      }
    });
    html += "</div>";

    html += michitoTalkHtml(
      "",
      remaining > 0
        ? "あと" + remaining + "問です。\nミチトと一緒に、もう一度やってみましょう。"
        : "全部クリアしました！\nいい感じです。"
    );
    html += backHomeButtonHtml();
    html += "</div>";
    return html;
  }

  // 間違い問題の解き直し（選ぶ → 回答する → その場で判定と解説）
  function viewMistakeSolve() {
    var m = state.mistakeSolveSnapshot;
    var html = '<div class="screen screen--question screen--split">';
    html += questionIdentityHtml(m);
    html += topBackHtml("open-mistakes");
    html += '<div class="split-layout">';
    html += '<div class="split-main">';
    html += '<div class="question-number">第' + (m.questionNumber || "") + "問（復習）</div>";
    html += '<p class="question-text">' + furiganaHtml(m, "question") + "</p>";
    html += "</div>";
    html += '<div class="split-side">';

    if (!state.mistakeAnswered) {
      html += choiceListHtml(m.choices, state.mistakePending, "pick-mistake-choice");
      html += "</div></div></div>";
      return html;
    }

    var isCorrect = state.mistakeSelected === m.correct;
    html +=
      '<div class="inline-verdict ' +
      (isCorrect ? "inline-verdict--correct" : "inline-verdict--incorrect") +
      '">' +
      '<span class="inline-verdict-icon">' +
      (isCorrect ? "○" : "×") +
      "</span>" +
      '<span class="inline-verdict-title">' +
      (isCorrect ? "正解！" : "不正解") +
      "</span>" +
      "</div>";
    html += explanationBodyHtml(m, isCorrect, state.mistakeSelected);
    if (isCorrect) {
      html +=
        '<p class="mistake-clear-note">いいですね！ 👍 ちゃんと理解できましたね。<br>この問題はクリアになりました。</p>';
    } else {
      html +=
        '<p class="mistake-retry-note">大丈夫です。もう一度だけ、一緒にやってみましょう。<br>この問題は引き続き一覧に残ります。</p>';
    }
    html += '<button class="btn-pill btn-pill--block mt-20" data-action="open-mistakes">一覧に戻る</button>';
    html += backHomeButtonHtml();
    html += "</div></div></div>";
    return html;
  }

  // ---------- ① トレーニングメモ ----------

  var TRAINING_ACTIVITIES = ["発進", "停止", "右左折", "車線変更", "駐車", "その他"];
  var TRAINING_MOODS = [
    { value: "great", emoji: "😊", label: "楽しかった" },
    { value: "normal", emoji: "🙂", label: "普通" },
    { value: "hard", emoji: "😐", label: "難しかった" },
    { value: "very_hard", emoji: "😣", label: "かなり難しかった" }
  ];

  var selectedMood = null;

  function viewTrainingNotes() {
    selectedMood = null;
    var html = '<div class="screen screen--memo">';
    html += '<h1 class="screen-title screen-title--left">トレーニングメモ</h1>';
    html += '<p class="screen-lead screen-lead--left">今日気づいたことや、覚えておきたいことを残しておこう。</p>';

    html += '<div class="memo-editor">';
    html +=
      '<textarea id="training-comment" class="comment-input" maxlength="' +
      NOTE_MAX_LENGTH +
      '" placeholder="メモを入力してください..."></textarea>';
    html += '<div class="memo-counter"><span id="memo-count">0</span>/' + NOTE_MAX_LENGTH + "</div>";
    html += "</div>";

    // 既存の記録項目（今日やったこと・今日の感想）は任意の追加項目として残す
    html += '<details class="memo-extra">';
    html += "<summary>今日やったこと・感想も記録する（任意）</summary>";
    html += '<div class="feedback-title">今日やったこと（複数選択可）</div>';
    html += '<div class="checkbox-grid">';
    TRAINING_ACTIVITIES.forEach(function (a) {
      html +=
        '<label><input type="checkbox" class="training-activity-checkbox" value="' +
        a +
        '"> ' +
        a +
        "</label>";
    });
    html += "</div>";
    html += '<div class="feedback-title">今日の感想</div>';
    html += '<div class="mood-row">';
    TRAINING_MOODS.forEach(function (m) {
      html +=
        '<button class="emoji-btn" data-action="select-mood" data-mood="' +
        m.value +
        '" title="' +
        m.label +
        '">' +
        '<span class="mood-emoji">' +
        m.emoji +
        "</span>" +
        '<span class="mood-label">' +
        escapeHtml(m.label) +
        "</span>" +
        "</button>";
    });
    html += "</div>";
    html += "</details>";

    html += '<button class="btn-pill btn-pill--block" data-action="submit-training-note">保存する</button>';

    // 最近のメモ（新しい順に3件）
    var notes = getLocal(STORAGE_KEYS.TRAINING_NOTES, []).slice().reverse();
    if (notes.length > 0) {
      html += '<h2 class="list-label">最近のメモ</h2>';
      html += '<div class="history-list">';
      notes.slice(0, 3).forEach(function (n) {
        html += trainingNoteItemHtml(n);
      });
      html += "</div>";
      html +=
        '<button class="text-link" data-action="open-training-note-history">過去のトレーニングメモをすべて見る →</button>';
    }

    html += "</div>";
    return html;
  }

  function handleSelectMood(el) {
    selectedMood = el.getAttribute("data-mood");
    var buttons = appEl.querySelectorAll(".mood-row .emoji-btn");
    buttons.forEach(function (b) {
      b.classList.toggle("is-selected", b === el);
    });
  }

  function submitTrainingNote() {
    var activities = [];
    appEl.querySelectorAll(".training-activity-checkbox:checked").forEach(function (cb) {
      activities.push(cb.value);
    });
    var commentEl = document.getElementById("training-comment");

    var note = {
      timestamp: new Date().toISOString(),
      activities: activities,
      mood: selectedMood,
      comment: commentEl ? commentEl.value.trim() : "",
      appVersion: APP_VERSION
    };

    var notes = getLocal(STORAGE_KEYS.TRAINING_NOTES, []);
    notes.push(note);
    setLocal(STORAGE_KEYS.TRAINING_NOTES, notes);

    showToast("保存しました");
    goHome();
  }

  function findTrainingMood(value) {
    for (var i = 0; i < TRAINING_MOODS.length; i++) {
      if (TRAINING_MOODS[i].value === value) return TRAINING_MOODS[i];
    }
    return null;
  }

  function formatNoteTimestamp(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return iso || "";
    var m = String(d.getMonth() + 1).padStart(2, "0");
    var day = String(d.getDate()).padStart(2, "0");
    var hh = String(d.getHours()).padStart(2, "0");
    var mm = String(d.getMinutes()).padStart(2, "0");
    return d.getFullYear() + "/" + m + "/" + day + " " + hh + ":" + mm;
  }

  function openTrainingNoteHistory() {
    state.view = "trainingNoteHistory";
    render();
  }

  function trainingNoteItemHtml(n) {
    var mood = findTrainingMood(n.mood);
    var html = '<div class="training-note-item">';
    html += '<div class="training-note-date">' + escapeHtml(formatNoteTimestamp(n.timestamp)) + "</div>";
    if (n.comment) {
      html += '<div class="training-note-comment">' + escapeHtml(n.comment) + "</div>";
    }
    if (n.activities && n.activities.length > 0) {
      html += '<div class="training-note-activities">' + escapeHtml(n.activities.join("・")) + "</div>";
    }
    if (mood) {
      html += '<div class="training-note-mood">' + mood.emoji + " " + escapeHtml(mood.label) + "</div>";
    }
    html += "</div>";
    return html;
  }

  // ---------- 過去のトレーニングメモ ----------

  function viewTrainingNoteHistory() {
    // 日付が変わっても記録は消えず、新しい順に一覧表示する
    // （次の教習の待ち時間などに見返せるようにするための画面）
    var notes = getLocal(STORAGE_KEYS.TRAINING_NOTES, []).slice().reverse();
    var html = '<div class="screen screen--memo">';
    html += topBackHtml("open-training-notes");
    html += '<h1 class="screen-title screen-title--left">過去のトレーニングメモ</h1>';

    if (notes.length === 0) {
      html +=
        '<div class="panel"><div class="empty-state">まだトレーニングメモがありません。<br>「トレーニングメモ」から記録すると、ここに一覧で表示されます。</div></div>';
    } else {
      html += '<div class="history-list">';
      notes.forEach(function (n) {
        html += trainingNoteItemHtml(n);
      });
      html += "</div>";
    }
    html += "</div>";
    return html;
  }

  // ---------- 学習履歴 ----------

  function mockHistoryChart(history, hon) {
    // 12/30 本免にも同じ推移を出す：本免は100点満点・目安90点（仮免は50問・45問）。線の高さの割合は同じ
    var M=hon?100:50, P=hon?90:45, U=hon?'点':'問', K=50/M;
    var exams=history.filter(function(h){return h && h.mode===(hon?'hmock':'mock') && (hon || h.count===50) && h.completed!==false && h.reason!=='restart';}).map(function(h){return {date:h.date,correctCount:hon?h.score:h.correctCount};}).filter(function(h){return Number.isInteger(h.correctCount) && h.correctCount>=0 && h.correctCount<=M;});
    if(hon && !exams.length) return '';
    var shown=exams.slice(-10), html='<section class="panel mock-history"><h2>'+(hon?'本免模試の歩み':'模試の歩み')+'</h2><p class="chart-caption">合格の目安：'+P+U+' / '+M+U+'</p>';
    if(!shown.length) return html+'<p>模試を採点すると、ここに点数の推移が表示されます。</p><button class="btn-pill" data-action="mock-open">模試に挑戦</button></section>';
    var latest=shown[shown.length-1], gap=Math.max(0,P-latest.correctCount);
    html+='<p class="mock-growth">最新 <strong>'+latest.correctCount+' / '+M+U+'</strong> · '+(gap?'目安まであと'+gap+U:'合格の目安に到達')+'</p>';
    if(exams.length>1) { var diff=latest.correctCount-exams[exams.length-2].correctCount; html+='<p class="chart-caption">前回より'+(diff>0?'＋'+diff+U:diff<0?'−'+Math.abs(diff)+U:'変化なし')+'</p>'; }
    var x=function(i){return shown.length===1?151:36+230*i/(shown.length-1);}, y=function(score){return 180-score*3*K;};
    var summary=shown.map(function(h,i){return (exams.length-shown.length+i+1)+'回目 '+String(h.date||'')+' '+h.correctCount+(hon?'点':'問正解');}).join('、');
    html+='<svg class="mock-history-chart" viewBox="0 0 280 218" role="img" aria-label="'+escapeHtml(summary)+'"><title>'+(hon?'本免模試の点数の推移。破線は90点の目安。':'仮免模試の正解数の推移。破線は45問の目安。')+'</title>';
    [0,M/2,M].forEach(function(score){html+='<line class="chart-grid" x1="36" y1="'+y(score)+'" x2="266" y2="'+y(score)+'"/><text class="chart-label" x="28" y="'+(y(score)+5)+'" text-anchor="end">'+score+'</text>';});
    html+='<line class="chart-target" x1="36" y1="45" x2="266" y2="45"/><text class="chart-target-label" x="28" y="50" text-anchor="end">'+P+'</text>';
    if(shown.length>1) html+='<polyline class="chart-trend" points="'+shown.map(function(h,i){return x(i).toFixed(1)+','+y(h.correctCount);}).join(' ')+'"/>';
    shown.forEach(function(h,i){html+='<circle class="chart-point" cx="'+x(i).toFixed(1)+'" cy="'+y(h.correctCount)+'" r="4"><title>'+escapeHtml(String(h.date||''))+'：'+h.correctCount+' / '+M+U+'</title></circle>';});
    var ticks=[];for(var j=0;j<Math.min(shown.length,4);j++){var index=shown.length<=4?j:Math.round(j*(shown.length-1)/3);if(ticks.indexOf(index)<0)ticks.push(index);}
    ticks.forEach(function(i){html+='<text class="chart-label" x="'+x(i).toFixed(1)+'" y="204" text-anchor="'+(shown.length===1?'middle':i===0?'start':i===shown.length-1?'end':'middle')+'">'+(exams.length-shown.length+i+1)+'回目</text>';});
    html+='</svg><p class="chart-caption">'+(hon?'点数（100点満点）':'正解数（50問）')+' · '+(exams.length>10?'直近10回 / 全'+exams.length+'回':'全'+exams.length+'回')+'</p>';
    if(shown.length===1) html+='<p class="chart-caption">2回目の採点から点が線でつながります。</p>';
    return html+'</section>';
  }

  function viewHistory() {
    var stats = computeHomeStats();
    var hon = isHonmen(), history = stageHistory().reverse();
    var html = '<div class="screen screen--history">';
    html += '<h1 class="screen-title screen-title--left">学習履歴</h1>';
    html += hon ? hnProgressPanel() + hmHistoryPanel() + mockHistoryChart(history.slice().reverse(), true) : chapterProgressPanel() + mockHistoryChart(history.slice().reverse());
    html += '<section class="history-records"><h2>学習の記録</h2>';

    html +=
      '<div class="stats-grid">' +
      '<div class="stat-box"><div class="stat-value">' +
      stats.todayCount +
      " / " +
      SESSION_SIZE +
      '</div><div class="stat-label">今日の学習</div></div>' +
      '<div class="stat-box"><div class="stat-value">' +
      stats.totalCount +
      '</div><div class="stat-label">累計</div></div>' +
      '<div class="stat-box"><div class="stat-value">' +
      stats.accuracyText +
      '</div><div class="stat-label">正答率</div></div>' +
      "</div>";

    if (history.length === 0) {
      html += '<div class="panel"><div class="empty-state">まだ学習履歴がありません。</div></div>';
    } else {
      html += '<div class="history-list">';
      history.forEach(function (h) {
        html +=
          '<div class="history-item">' +
          '<span class="history-date">' +
          escapeHtml(h.date) + (h.mode === "mock" ? "（仮免模試）" : "") + (h.hn ? "（" + hnLabel(h.hn) + "）" : "") + (h.completed === false ? "（途中）" : "") +
          "</span>" +
          '<span class="history-score">' +
          h.correctCount +
          "/" +
          h.count +
          "問正解（正答率" +
          h.accuracy +
          "%）</span>" +
          "</div>";
      });
      html += "</div>";
    }
    html += "</section></div>";
    return html;
  }

  // ---------- 設定（V4.1） ----------

  function openSettings() {
    state.view = "settings";
    render();
  }

  function settingOptionHtml(name, opt, current, inner) {
    var isSelected = opt.value === current;
    return (
      '<button class="option-card' +
      (isSelected ? " is-selected" : "") +
      '" aria-pressed="' +
      (isSelected ? "true" : "false") +
      '" data-action="set-setting" data-setting="' +
      name +
      '" data-value="' +
      opt.value +
      '">' +
      inner +
      (isSelected ? '<span class="option-check" aria-hidden="true">' + ICONS.check + "</span>" : "") +
      "</button>"
    );
  }

  function viewSettings() {
    var html = '<div class="screen screen--settings">';
    html += topBackHtml("go-home");
    html += '<h1 class="screen-title screen-title--left">設定</h1>';
    html += '<p class="screen-lead screen-lead--left">見やすい文字の大きさと色合いを選べます。選ぶとすぐに切り替わります。</p>';
    html += '<button class="text-link" data-action="open-guide">使い方を見る（絵で' + guideSteps().length + '枚）</button>';
    html += '<button class="text-link" data-action="open-updates">アップデートの履歴を見る</button>';
    if (window.michitoLog) {
      var off = getLocal(ANALYTICS_OFF_KEY, false) === true;
      html += '<section class="settings-group"><h2 class="settings-label">利用状況の集計</h2>' +
        '<p class="screen-lead screen-lead--left">アプリをよくするため、使われた画面・問題の番号と正誤・不具合の記録を、個人を特定しない形で送ります（Google の Firebase）。問題文・選んだ答え・メモは送りません。</p>' +
        '<button class="btn-pill' + (off ? '' : ' btn-pill--ghost') + '" data-action="toggle-analytics" aria-pressed="' + !off + '">' + (off ? '送らない（いまの設定）→ 送るにする' : '送る（いまの設定）→ 送らないにする') + '</button></section>';
    }
    if (window.michitoNotify) {
      var rm = getLocal(REMINDER_KEY, null) || { on: false, time: "20:00" };
      html += '<section class="settings-group"><h2 class="settings-label" id="settings-reminder">学習の通知</h2>' +
        '<p class="screen-lead screen-lead--left">選んだ時刻（3つまで選べます）に「今日の5問」をお知らせします。その日にもう学んだときは出しません（5問の途中で閉じた日は、続きができることをお知らせします）。通知は' + THIS_DEVICE + 'の中だけで作り、どこにも送りません。2週間アプリを開かないと、自然に止まります。</p>' +
        '<div class="option-grid reminder-hours" role="group" aria-labelledby="settings-reminder">';
      REMINDER_TIMES.forEach(function (t) {
        var on = reminderTimes(rm).indexOf(t) >= 0;
        html += '<button class="btn-pill' + (on ? '' : ' btn-pill--ghost') + '" data-action="reminder-time" data-time="' + t + '" aria-pressed="' + on + '">' + t.replace(/^0/, '') + '</button>';
      });
      html += '</div><button class="btn-pill' + (rm.on ? '' : ' btn-pill--ghost') + '" data-action="toggle-reminder" aria-pressed="' + !!rm.on + '">' + (rm.on ? 'オン（いまの設定）→ オフにする' : 'オフ（いまの設定）→ オンにする') + '</button>' +
        (state.reminderMaxNote ? '<p class="settings-note" role="status">時刻は3つまで選べます。ほかの時刻にするときは、選んでいる時刻をもう一度押して外してください。</p>' : '') + (state.reminderDenied ? '<p class="settings-note" role="alert">通知が許可されていません。' + NOTIFY_WHERE + 'してください。</p>' : '') + '</section>';
    }

    html += '<section class="settings-group">';
    html += '<h2 class="settings-label" id="settings-font-size">文字の大きさ</h2>';
    html += '<div class="option-grid" role="group" aria-labelledby="settings-font-size">';
    FONT_SIZE_OPTIONS.forEach(function (opt) {
      html += settingOptionHtml(
        "fontSize",
        opt,
        settings.fontSize,
        '<span class="option-sample ' +
          opt.sampleCls +
          '" aria-hidden="true">あ</span>' +
          '<span class="option-name">' +
          escapeHtml(opt.label) +
          "</span>"
      );
    });
    html += "</div>";
    html += "</section>";

    html += '<section class="settings-group">';
    html += '<h2 class="settings-label" id="settings-furigana">ふりがな</h2>';
    html += '<p class="settings-note">問題文・解説・根拠の漢字に、読みを小さく表示します。本番の試験と同じ形です。</p>';
    html += '<div class="option-grid" role="group" aria-labelledby="settings-furigana">';
    FURIGANA_OPTIONS.forEach(function (opt) {
      html += settingOptionHtml("furigana", opt, settings.furigana,
        '<span class="option-sample" aria-hidden="true">' + (opt.value === "on" ? '<ruby>道路<rt>どうろ</rt></ruby>' : '道路') + '</span>' +
        '<span class="option-name">' + escapeHtml(opt.label) + "</span>");
    });
    html += "</div>";
    html += "</section>";

    html += '<section class="settings-group">';
    html += '<h2 class="settings-label" id="settings-theme">テーマ</h2>';
    html += '<div class="option-list" role="group" aria-labelledby="settings-theme">';
    THEME_OPTIONS.forEach(function (opt) {
      html += settingOptionHtml(
        "theme",
        opt,
        settings.theme,
        '<span class="theme-swatch theme-swatch--' +
          opt.value +
          '" aria-hidden="true"><span></span><span></span><span></span></span>' +
          '<span class="option-body"><span class="option-name">' +
          escapeHtml(opt.label) +
          '</span><span class="option-desc">' +
          escapeHtml(opt.desc) +
          "</span></span>"
      );
    });
    html += "</div>";
    html += "</section>";

    // 見本：問題文と選択肢が今の設定でどう見えるか
    html += '<section class="settings-group">';
    html += '<h2 class="settings-label">表示の見本</h2>';
    html += '<div class="panel settings-preview" aria-hidden="true">';
    html += '<p class="question-text">この大きさ・色合いで、問題文や解説が表示されます。長い文章は画面の幅に合わせて折り返します。</p>';
    html +=
      '<div class="choice-list choice-list--truefalse"><div class="choice-btn is-selected"><span class="choice-letter">○</span><span class="choice-text">正しい</span></div><div class="choice-btn"><span class="choice-letter">×</span><span class="choice-text">誤り</span></div></div>';
    html += "</div>";
    html += "</section>";

    // 1.2.3（11/17）：評価の画面をいつでも開ける（Apple の窓は回数が限られるため）
    html += '<section class="settings-group">';
    html += '<h2 class="settings-label">ミチトを応援する</h2>';
    html += '<p class="settings-note">役に立ったと感じていただけたら、' + STORE_NAME + ' で評価やレビューを書いていただけると励みになります。</p>';
    html += '<p><a class="btn-pill review-link" data-testid="review-link" href="' + REVIEW_URL + '" target="_blank" rel="noopener">' + REVIEW_LABEL + '</a></p>';
    html += '</section>';

    // 協力してくださった方へ（10/16 本人：名前を出さない形 A。名簿は集めない）
    html += '<section class="settings-group">';
    html += '<h2 class="settings-label">協力してくださった方へ</h2>';
    html += '<p class="settings-note">テスト版にご参加いただいた皆さまの声をもとに、ミチトはつくられています。心より感謝いたします。</p>';
    html += '<p class="settings-note">解説のアニメ動画の声（🔊）：VOICEVOX:春日部つむぎ</p>';
    html += '</section>';

    html += '<p class="settings-note" data-action="dev-tap">ミチト v' + escapeHtml(APP_VERSION) + (window.michitoBuild ? '（版' + escapeHtml(String(window.michitoBuild)) + '）' : '') + '</p>';
    if (isDevMode()) html += devSettingsHtml();
    html += '<p class="settings-note">設定はこの端末にだけ保存されます。学習履歴やメモには影響しません。</p>';
    html += backHomeButtonHtml();
    html += "</div>";
    return html;
  }

  // ---------- 下部タブバー ----------

  var TAB_VIEWS = {
    home: "home",
    history: "history",
    trainingNotes: "memo",
    trainingNoteHistory: "memo"
  };

  function tabBarHtml(active) {
    function tab(key, action, icon, label) {
      return (
        '<button class="tab' +
        (active === key ? " is-active" : "") +
        '" data-action="' +
        action +
        '"' +
        (active === key ? ' aria-current="page"' : "") +
        ">" +
        icon +
        "<span>" +
        label +
        "</span></button>"
      );
    }
    return (
      '<nav class="tabbar" aria-label="メインメニュー">' +
      tab("home", "go-home", ICONS.tabHome, "ホーム") +
      tab("question", "open-start", ICONS.tabQuestion, "問題") +
      tab("history", "open-history", ICONS.tabHistory, "履歴") +
      tab("memo", "open-training-notes", ICONS.tabMemo, "メモ") +
      "</nav>"
    );
  }

  // ---------- レンダリング ----------


  // 12/26 あなたの指摘（Galaxy S10+）：端末の文字の大きさ8段階のどれでも、ホームの3枚のカードが下のタブに隠れないようにする。同じ日のあなたの OK で iPhone にも同じ詰め方を入れた（小さい画面・アプリの文字「大」で隠れるため）。
  // 収まらないときだけ、余白 → 景色 → 補足の文 の順に詰める（fit-1〜5）。題とボタンの文字は小さくしない（いちばん大きい段で題が折り返すときの fit-5 だけ、少し小さくして1行に）。
  // 12/29：端末の文字が大きいと「ミチト」の字に切り替え（仮免・本免）が重なるので、副題 → 名前の大きさ → 名前 の順にゆずる（切り替えの形は変えない）
  function fitHead(root) {
    var k; for (k = 1; k <= 3; k++) root.classList.remove("head-" + k);
    var sw = appEl.querySelector(".stage-sw"), text = appEl.querySelector(".brand-text"); if (!sw || !text) return;
    for (k = 1; k <= 3; k++) {
      var g = document.createRange(); g.selectNodeContents(text);
      var right = Math.max.apply(null, [0].concat([].map.call(g.getClientRects(), function (r) { return r.right; })));
      if (right <= sw.getBoundingClientRect().left - 4) return;
      root.classList.add("head-" + k);
    }
  }
  function fitHome() {
    var root = document.documentElement, k;
    for (k = 1; k <= 6; k++) root.classList.remove("fit-" + k);
    root.style.removeProperty("--grow");
    if (state.view !== "home") return;
    fitHead(root);
    var cards = appEl.querySelectorAll(".today-card"), tab = document.querySelector(".tabbar");
    if (!cards.length || !tab) return;
    // 12/30 あなたの指摘：最初の画面では「間違い問題」（赤い丸）を見せない。余った高さを枠に均等に配り、下のメニューは送ると出る位置にする。横に並ぶ画面（iPad 横など）では何もしない
    var side = appEl.querySelector(".home-side"), grow = function () {
      var end = cards[cards.length - 1].getBoundingClientRect(), y = window.pageYOffset, room = tab.getBoundingClientRect().top - 6 - (end.bottom + y);
      if (!side || side.getBoundingClientRect().top < end.bottom - 1 || room < 1) return;
      root.style.setProperty("--grow", Math.min(56, room / cards.length).toFixed(2) + "px");
    };
    var last;
    // 本免は5枚。いちばん詰めても入らない小さい画面では、無理に詰めず、4枚目（だめなら3枚目）までが収まる形にする
    for (var n = cards.length; n >= Math.min(3, cards.length); n--) {
      last = cards[n - 1];
      for (k = 1; k <= 6; k++) root.classList.remove("fit-" + k);
      for (k = 1; k <= 7; k++) {
        if (last.getBoundingClientRect().bottom + window.pageYOffset <= tab.getBoundingClientRect().top - 4) return n === cards.length ? grow() : undefined;
        if (k < 7) root.classList.add("fit-" + k);
      }
    }
  }
  window.addEventListener("resize", fitHome);
  // 上下の余白（ノッチ・ナビゲーションバー）や文字の形が後から決まることがあるので、決まった後にも計算し直す
  window.addEventListener("load", function () { fitHome(); setTimeout(fitHome, 400); });
  // 12/27 シミュレーターの点検（本免で4回中2回、仮免模試の下が隠れた）：アプリでは load の後に app.js が読まれることがあり、高さが決まる前の1回だけで終わっていた→高さが変わるたびに計算し直す
  [400, 1500].forEach(function (ms) { setTimeout(fitHome, ms); });
  if (typeof ResizeObserver === "function") { var fitWait = 0; new ResizeObserver(function () { if (!fitWait) fitWait = requestAnimationFrame(function () { fitWait = 0; fitHome(); }); }).observe(appEl); }
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitHome);
  document.addEventListener("visibilitychange", function () { if (!document.hidden) fitHome(); });

  function render(options) {
    var html = "";
    if (state.view !== state._trackedView) { state._trackedView = state.view; track("screen", { name: String(state.view) }); }
    switch (state.view) {
      case "support": html=window.MctSupport.view();break;
      case "mockSetup": html=viewMockSetup();break;
      case "mock": html=viewMock();break;
      case "mockResult": html=viewMockResult();break;
      case "hmockSetup": html = viewHmSetup(); break;
      case "hmock": html = viewHm(); break;
      case "hmockResult": html = viewHmResult(); break;
      case "examDate": html = viewExamDate(); break;
      case "examPass": html = viewExamPass(); break;
      case "hazard": html = viewHazard(); break;
      case "examNotYet": html = viewExamNotYet(); break;
      case "examResult": html = viewExamResult(); break;
      case "home":
        html = updateNoticeHtml() + viewHome();
        break;
      case "start":
        html = viewStart();
        break;
      case "question":
        html = viewQuestion();
        break;
      case "result":
        html = viewResult();
        break;
      case "mistakes":
        html = viewMistakes();
        break;
      case "mistakeSolve":
        html = viewMistakeSolve();
        break;
      case "trainingNotes":
        html = viewTrainingNotes();
        break;
      case "trainingNoteHistory":
        html = viewTrainingNoteHistory();
        break;
      case "history":
        html = viewHistory();
        break;
      case "signs":
        html = viewSigns();
        break;
      case "signDetail":
        html = viewSignDetail();
        break;
      case "signTips":
        html = viewSignTips();
        break;
      case "guide":
        html = viewGuide();
        break;
      case "settings":
        html = viewSettings();
        break;
      case "progress":
        html = viewProgress();
        break;
      case "updates":
        html = viewUpdates();
        break;
      case "devQuestions":
        html = viewDevQuestions();
        break;
      default:
        html = viewHome();
    }

    // 1.2.18（12/21 あなたの OK）：ホームの一番下は、枠付きの丸いボタン3つ（仲間に教える・応援する・意見）。ほかの画面の「意見・不具合・アンケート」は今のまま
    if(state.view==="home") html+='<div class="home-foot"><button class="text-link" data-action="share-app">ミチトを仲間に教える</button><a class="text-link review-link" data-testid="review-link-home" href="'+REVIEW_URL+'" target="_blank" rel="noopener">ミチトを応援する</a><button class="text-link support-entry" data-action="open-support">意見・不具合・アンケート</button></div>';
    else if(state.view!=="support"&&state.view!=="guide") html+='<button class="text-link support-entry" data-action="open-support">意見・不具合・アンケート</button>';
    var activeTab = TAB_VIEWS[state.view];
    if (activeTab) {
      html += tabBarHtml(activeTab);
    }
    document.body.classList.toggle("has-tabbar", !!activeTab);

    if (state.view !== "home") html = '<div class="session-home-bar"><button class="text-link" data-action="go-home">ホームへ戻る</button></div>' + html;
    if (state.resumeNotice) html = '<p class="panel" role="status">' + escapeHtml(state.resumeNotice) + "</p>" + html;
    if (state.storageWarning) html = '<p class="panel" role="alert">学習の保存ができません。この画面を閉じると続きから再開できない可能性があります。</p>' + html;
    appEl.innerHTML = html;
    fitHome();
    mountAnimes();
    if (appEl.querySelector(".hz-im")) hazardFit();
    if (!(options && options.keepScroll)) {
      window.scrollTo(0, 0);
    }
  }

  // 仮免模試。日々の学習と別に保存し、壁時計で期限を判定する。
  var MOCK_KEY = 'michito_mock_session';
  var MOCK_RESULT_KEY = 'michito_mock_result';
  var MOCK_DECK_KEY = 'michito_mock_deck';
  function mockStamp(q) { return JSON.stringify([q.id,q.question,q.choices,q.correct,q.explanation]); }
  function loadMock() {
    var e = getLocal(MOCK_KEY, null), pool = getReviewedQuestions();
    if (!e || e.schemaVersion !== 1 || !Array.isArray(e.ids) || e.ids.length !== 50 || new Set(e.ids).size !== 50 || !Array.isArray(e.answers) || e.answers.length !== 50 || !e.answers.every(function(a){return a===null||a===0||a===1;}) || !Number.isInteger(e.index) || e.index<0 || e.index>=50 || !Number.isFinite(e.startedAt) || e.deadline!==e.startedAt+1800000) return null;
    var qs=e.ids.map(function(id){return pool.find(function(q){return q.id===id;});});
    if(qs.some(function(q,i){
      if(!q || !e.stamps) return true;
      if(mockStamp(q)===e.stamps[i]) return false;
      var old=previousC011Text(q);
      if(old && JSON.stringify([q.id,old,q.choices,q.correct,q.explanation])===e.stamps[i]) {e.stamps[i]=mockStamp(q);return false;}
      return true;
    })) return null;
    e.questions=qs; return e;
  }
  function saveMock() {
    if (!state.exam) return;
    state.exam.resumeOnLoad = state.view === 'mock';
    state.storageWarning = !setLocal(MOCK_KEY, state.exam) || state.storageWarning;
  }
  function mockSetup() {
    goHome(); state.view='mockSetup'; render();
  }
  function startMock() {
    if(state.exam && !window.confirm('進行中の模試を終了し、新しい模試を始めますか？')) return;
    var pool=getReviewedQuestions(), poolIds=pool.map(function(q){return q.id;});
    if(pool.length<50) { alert('模試に必要な50問がそろっていません。');return; }
    var deck=getLocal(MOCK_DECK_KEY,null), signature=poolIds.join(',');
    var remaining=deck && deck.signature===signature && Array.isArray(deck.remaining) && new Set(deck.remaining).size===deck.remaining.length && deck.remaining.every(function(id){return poolIds.indexOf(id)>=0;}) ? deck.remaining.slice() : [];
    if(remaining.length<50) remaining=remaining.concat(shuffle(poolIds.filter(function(id){return remaining.indexOf(id)<0;})));
    // 同じ論点の○×の裏返し（pairGroup が同じ問題）は、同じ回に入れず次の回へ回す（GPT の500問点検 10/15、本人OK）
    var pairOf={}; pool.forEach(function(q){if(q.pairGroup)pairOf[q.id]=q.pairGroup;});
    var ids=[], used={}, rest=[];
    remaining.forEach(function(id){var g=pairOf[id]; if(ids.length<50&&!(g&&used[g])){ids.push(id);if(g)used[g]=1;} else rest.push(id);});
    while(ids.length<50&&rest.length) ids.push(rest.shift());
    remaining=rest;
    var qs=ids.map(function(id){return pool.find(function(q){return q.id===id;});});
    state.storageWarning=!setLocal(MOCK_DECK_KEY,{signature:signature,remaining:remaining})||state.storageWarning;
    if(qs.length!==50) { alert('模試に必要な50問がそろっていません。');return; }
    if(state.exam) finishMock('restart');
    state.exam={schemaVersion:1, sessionId:generateSessionId(), ids:qs.map(function(q){return q.id;}),stamps:qs.map(mockStamp),questions:qs,answers:Array(50).fill(null),index:0,startedAt:Date.now(),deadline:Date.now()+1800000};
    state.exam.deadline=state.exam.startedAt+1800000;
    state.view='mock'; saveMock();render();
  }
  function finishMock(reason) {
    var e=state.exam; if(!e)return;
    var score=e.questions.filter(function(q,i){return e.answers[i]===q.correct;}).length;
    var r={sessionId:e.sessionId,date:todayDateString(),mode:'mock',count:50,correctCount:score,accuracy:score*2,completed:true,durationSec:Math.max(0,Math.round((Math.min(Date.now(),e.deadline)-e.startedAt)/1000)),reason:reason,questions:e.questions,answers:e.answers};
    var history=getLocal(STORAGE_KEYS.HISTORY,[]);if(!Array.isArray(history))history=[];history=history.filter(function(h){return h.sessionId!==r.sessionId;});history.push({sessionId:r.sessionId,date:r.date,mode:r.mode,count:50,correctCount:score,accuracy:r.accuracy,completed:true,durationSec:r.durationSec,reason:r.reason});
    addMistakeIds(e.questions.filter(function(q,i){return e.answers[i]!==null&&e.answers[i]!==q.correct;}).map(function(q){return q.id;}));
    recordProgress(e.questions.map(function(q,i){return {id:q.id,ok:e.answers[i]===q.correct,a:e.answers[i]};}).filter(function(x){return x.a!==null&&x.a!==undefined;}));
    var resultSaved=setLocal(MOCK_RESULT_KEY,r),historySaved=setLocal(STORAGE_KEYS.HISTORY,history);
    state.storageWarning=(!resultSaved||!historySaved)||state.storageWarning;
    if(resultSaved&&historySaved) { try{localStorage.removeItem(MOCK_KEY);}catch(err){state.storageWarning=true;} }
    track('mock_complete',{score:score,reason:String(reason||'')});
    state.mockResult=r;state.exam=null;
    if(state.view==='mock')state.view='mockResult';
    render();
    if(reason==='manual'||reason==='timeout')maybeAskReview();
  }
  function mockTick() {
    if(!state.exam)return;
    if(Date.now()>=state.exam.deadline){finishMock('timeout');return;}
    var el=document.getElementById('mock-timer');if(el)el.textContent=mockTime();
  }
  function mockTime() {
    var sec=Math.max(0,Math.ceil((state.exam.deadline-Date.now())/1000));return String(Math.floor(sec/60)).padStart(2,'0')+':'+String(sec%60).padStart(2,'0');
  }
  function mockAction(action,target) {
    if(action==='mock-open'){mockSetup();return;}
    if(action==='mock-start'){startMock();return;}
    if(action==='mock-result'&&!getLocal(MOCK_RESULT_KEY,null)){showToast('見た目の確認用の表示です（模試の結果はまだありません）');return;}
    if(action==='mock-result'){state.mockResult=getLocal(MOCK_RESULT_KEY,null);state.view='mockResult';render();return;}
    if(action==='mock-resume'){state.exam=state.exam||loadMock();if(!state.exam)return;state.view='mock';saveMock();mockTick();render();return;}
    if(!state.exam)return;
    if(Date.now()>=state.exam.deadline){finishMock('timeout');return;}
    var i=Number(target.getAttribute('data-index'));
    if(action==='mock-answer'&&(i===0||i===1))state.exam.answers[state.exam.index]=i;
    if(action==='mock-jump'&&Number.isInteger(i)&&i>=0&&i<50)state.exam.index=i;
    if(action==='mock-finish') {
      var left=state.exam.answers.filter(function(a){return a===null;}).length;
      if(window.confirm((left?'未回答が'+left+'問あります。':'')+'模試を終了して採点しますか？'))finishMock('manual');return;
    }
    saveMock();render({keepScroll:action==='mock-answer'});
  }
  function viewMockSetup() {
    return '<section class="panel"><h1>仮免模試</h1><p>○×50問・30分。45問以上正解が合格の目安です。</p><p>途中の正誤表示はなく、終了後に採点・復習します。未回答は不正解として数えます。終了まで回答を変更できます。</p><p>HOMEへ戻ったり画面を閉じても、制限時間は進みます。</p><p class="settings-note">公式試験問題ではありません。' + getReviewedQuestions().length + '問から50問ずつ出題します。同じ端末で保存が有効な場合、まだ出ていない問題から順に出し、全部出し終えると一巡します（途中終了も1回と数えます）。試験範囲をすべて網羅した教材ではありません。</p><button class="btn-pill" data-action="mock-start">30分の模試を始める</button></section>';
  }
  function viewMock() {
    var e=state.exam;if(!e)return viewMockSetup();var q=e.questions[e.index];
    var html='<section class="panel"><h1>仮免模試</h1><p>残り <strong id="mock-timer">'+mockTime()+'</strong> ／ 回答済み '+e.answers.filter(function(a){return a!==null;}).length+'/50問</p><p class="question-number">第'+(e.index+1)+'問 / 50</p><p class="question-identity" aria-label="問題ID">問題ID：MCT:'+escapeHtml(q.id)+'</p><p class="question-text">'+furiganaHtml(q,'question')+'</p><div class="mock-choices">';
    q.choices.forEach(function(c,i){var selected=e.answers[e.index]===i;html+='<button class="btn-pill" data-action="mock-answer" data-index="'+i+'" aria-pressed="'+selected+'" aria-label="'+escapeHtml(c)+(selected?' 選択中':'を選択')+'"><span class="mock-choice-symbol" aria-hidden="true">'+escapeHtml(c)+'</span><span class="mock-choice-status" aria-hidden="true">選択中</span></button>';});
    html+='</div><div class="mock-navigation">';
    if(e.index>0)html+='<button class="text-link" data-action="mock-jump" data-index="'+(e.index-1)+'">前の問題</button>';
    if(e.index<49)html+='<button class="btn-pill" data-action="mock-jump" data-index="'+(e.index+1)+'">次の問題</button>';
    html+='</div><details><summary>問題一覧（回答済みは ✓）</summary><div class="mock-grid">';
    e.answers.forEach(function(a,i){html+='<button data-action="mock-jump" data-index="'+i+'" aria-label="第'+(i+1)+'問 '+(a===null?'未回答':'回答済み')+'"'+(i===e.index?' aria-current="step"':'')+'>'+(i+1)+(a===null?'':' ✓')+'</button>';});
    return html+'</div></details><button class="btn-pill mt-20" data-action="mock-finish">終了して採点</button></section>';
  }
  // 12/31 あなたの OK：答えていない問題は「間違い問題」に入れない（本当に間違えた問題だけを残す）。そのことを結果の画面で伝える。本免模試でも使う
  function mockBlankNote(n){return n>0?'<p class="mock-blank-note">答えていない'+n+'問は、間違い問題には入れていません。</p>':'';}
  function viewMockResult() {
    var r=state.mockResult||getLocal(MOCK_RESULT_KEY,null);if(!r)return '<section class="panel">模試の結果はまだありません。</section>';
    var html='<section class="panel"><h1>仮免模試 結果</h1><p>'+r.correctCount+'/50問正解（'+r.accuracy+'%）</p><h2>'+(r.correctCount>=45?'合格の目安に到達':'もう一度復習しよう')+'</h2><p>'+(r.reason==='timeout'?'制限時間になったため終了しました。':'模試を終了しました。')+'</p><p>未回答 '+r.answers.filter(function(a){return a===null;}).length+'問 ／ 45問以上正解が合格の目安</p>'+mockBlankNote(r.answers.filter(function(a){return a===null;}).length)+'<h2>全問の復習</h2>';
    r.questions.forEach(function(q,i){var a=r.answers[i];html+='<details class="mock-review"><summary>第'+(i+1)+'問：'+(a===q.correct?'正解':a===null?'未回答':'不正解')+'</summary><p class="question-identity" aria-label="問題ID">問題ID：MCT:'+escapeHtml(q.id)+'</p><p class="question-text">'+furiganaHtml(q,'question')+'</p><p>あなたの回答：'+(a===null?'未回答':q.choices[a])+' ／ 正解：'+q.choices[q.correct]+'</p><p class="explain-text">'+furiganaHtml(q,'explanation')+'</p>'+figureHtml(q)+legalBasisHtml(q)+'</details>';});
    return html+'<button class="btn-pill mt-20" data-action="mock-open">もう一度挑戦する</button></section>';
  }

  // ---------- 本免の模試（12/27、開発版だけ）。仮免の模試とは保存も記録も別。組み分けは questions/honmen-mock.js ----------
  // 本番の形：文章90問×1点＋イラストの危険予測5場面×2点（3問とも正しいときだけ）、50分、100点満点の90点以上（警察庁 丁運発第46号・施行規則第25条、都道府県警察の案内）
  var HM_KEY = 'michito_honmen_mock_session', HM_RESULT_KEY = 'michito_honmen_mock_results', HM_MS = 3000000, HM_TEXT = 90, HM_ALL = 95;
  var HM_CHAPTERS = { '1': '共通の心得', '4': '運転する前の心得', '5': '運転の方法', '6': '危険な場所などでの運転', '7': '高速道路での走行', '8': '二輪車の運転の方法', '10': '事故・故障・災害', '11': '所有者などの心得' };
  // ---------- 12/28 本免のホーム（あなたの決定）：今日の5問・本免模試・危険予測・ひっかけ問題 ----------
  // 練習は本免模試と同じ問題から出す（マスターは1つ）。データが無い版（仮免だけの版）では切り替えごと出さない
  var STAGE_KEY = 'michito_stage', HZ_PRACTICE_KEY = 'michito_hz_practice', hnCache = null;
  function honmenReady() { return hmSets().length > 0; }
  function stage() {
    if (!honmenReady()) return 'karimen';
    var v = getLocal(STAGE_KEY, null);
    return v === 'karimen' || v === 'honmen' ? v : (examGet('karimen').result === 'pass' ? 'honmen' : 'karimen');
  }
  function isHonmen() { return stage() === 'honmen'; }
  function hnPool() {
    if (hnCache) return hnCache;
    var by = {}, seen = {}; if (!honmenReady()) return [];
    getReviewedQuestions().concat(HONMEN_DEV).forEach(function (q) { by[q.id] = q; });
    return hnCache = [].concat.apply([], hmSets().map(function (x) { return x.text; })).filter(function (id) { return by[id] && !seen[id] && (seen[id] = true); }).map(function (id) { return by[id]; });
  }
  function stagePool() { return isHonmen() ? hnPool() : getReviewedQuestions(); }
  function hikkakeTags() { return typeof HONMEN_HIKKAKE === 'undefined' ? {} : HONMEN_HIKKAKE; }
  // 2問しかない「所有者などの心得」は、事故・故障と1つにまとめる
  var HN_CHAPTERS = [['1', '共通の心得'], ['4', '運転する前の心得'], ['5', '運転の方法'], ['6', '危険な場所などでの運転'], ['7', '高速道路での走行'], ['8', '二輪車の運転の方法'], ['10', '事故・故障・車の持ち主']];
  function hnChapter(id) { var c = hmChapter(id); return c === '11' ? '10' : c; }
  function hnKindPool(kind) {
    return hnPool().filter(function (q) {
      if (kind === 'anime') return !!animeScene(q.id);
      if (kind === 'hikkake') return !!hikkakeTags()[q.id];
      return kind === 'all' || kind === 'ch' + hnChapter(q.id);
    });
  }
  function hnLabel(kind) {
    if (kind === 'anime') return 'アニメ動画で学ぶ';
    if (kind === 'hikkake') return 'ひっかけ問題';
    if (kind === 'mock') return '本免模試';
    var c = HN_CHAPTERS.filter(function (x) { return 'ch' + x[0] === kind; })[0];
    return c ? c[1] : '全部の範囲';
  }
  // 12/29：本免のときの学習履歴。範囲・模試とも本免の分だけを出す（仮免の10の範囲や「45問 / 50問」を見せない）
  function hnChapterProgress() {
    var p = getProgress();
    return HN_CHAPTERS.map(function (x, i) {
      var pool = hnKindPool('ch' + x[0]), done = pool.filter(function (q) { return p[q.id]; });
      return { kind: 'ch' + x[0], kyoshu: i + 1, name: x[1], count: pool.length, solved: done.length, correct: done.filter(function (q) { return p[q.id].ok; }).length };
    });
  }
  function hnProgressPanel() {
    var rows = hnChapterProgress(), any = rows.some(function (c) { return c.solved; });
    var html = '<section class="panel kp-panel" data-testid="hn-progress"><h2>範囲ごとの理解度</h2><p class="chart-caption">棒の長さは、解いた問題のうち最後に正解した割合です。範囲を押すと、その範囲の5問を始めます。</p>' +
      (any ? '' : '<p class="kp-weak-note">「今日の5問」を解くと、ここに範囲ごとの結果が出ます。</p>') + '<div class="kp-list">';
    rows.forEach(function (c, i) {
      var rate = progressRate(c), lv = progressLevel(c);
      html += '<button class="kp-row" data-action="start-hn" data-kind="' + c.kind + '" aria-label="' + escapeHtml(c.name) + '。' + (rate === null ? 'まだ解いていません' : '解いた' + c.solved + '問のうち' + c.correct + '問正解、' + rate + 'パーセント。' + lv.text) + '。この範囲の5問を始める">' +
        '<span class="kp-head"><span class="kp-name"><span class="kp-no">' + (i + 1) + '</span>' + escapeHtml(c.name) + '</span><span class="kp-rate">' + (rate === null ? '−' : rate + '%') + '</span></span>' + progressBarHtml(c) +
        '<span class="kp-sub"><span class="kp-level kp-level--' + lv.cls + '">' + lv.text + '</span><span>解いた ' + c.solved + ' / ' + c.count + '問</span></span></button>';
    });
    return html + '</div></section>';
  }
  function hmHistoryPanel() {
    var res = hmResults(), html = '<section class="panel mock-history" data-testid="hm-history"><h2>本免模試の結果</h2><p class="chart-caption">合格の目安：90点 / 100点</p>', any = false;
    hmSets().forEach(function (s) {
      var r = res[s.n]; if (!r || !Number.isFinite(r.score)) return; any = true;
      html += '<p class="mock-growth">第' + s.n + '回 <strong>' + r.score + ' / 100点</strong> · ' + (r.score >= 90 ? '合格の目安に到達' : '目安まであと' + (90 - r.score) + '点') + '<br><span class="chart-caption">' + escapeHtml(String(r.date || '')) + '</span></p>';
    });
    return html + (any ? '' : '<p>本免模試を採点すると、ここに点数が表示されます。</p>') + '<button class="btn-pill" data-action="hm-setup">模試に挑戦</button></section>';
  }
  function startHonmen(kind, avoidIds) {
    var pool = hnKindPool(kind), done = getProgress(), avoid = avoidIds || []; if (!pool.length) return;
    var rank = function (q) { return (avoid.indexOf(q.id) >= 0 ? 2 : 0) + (done[q.id] ? 1 : 0); };
    var order = shuffle(pool).sort(function (a, b) { return rank(a) - rank(b); }), picked = order.slice(0, SESSION_SIZE);
    // ひっかけは×が多い（○24・×49）。「どうせ×」にならないよう、1問ずつ○か×かを半々で決めてから選ぶ
    if (kind === 'hikkake') {
      picked = [];
      while (picked.length < SESSION_SIZE && order.length) {
        var want = Math.random() < 0.5 ? 0 : 1, at = order.findIndex(function (q) { return q.correct === want; });
        picked.push(order.splice(at < 0 ? 0 : at, 1)[0]);
      }
    }
    startSession(0); if (!state.session) return;
    state.session.questions = shuffle(picked).map(function (q, idx) { return Object.assign({}, q, withShuffledChoices(q), { _instanceKey: q.id + '_' + idx }); });
    state.session.hn = kind; saveProgress(); render(); window.scrollTo(0, 0);
  }
  var HN_NOTE = '練習には、本免模試と同じ問題が入っています。初めての問題で実力を試したい方は、先に模試をどうぞ。';
  function hikkakeTagHtml(q) {
    var s = state.session, t = s && s.hn === 'hikkake' && hikkakeTags()[q.id];
    return t ? '<p class="hikkake-tag" data-testid="hikkake-tag"><span>ここに注目</span>' + escapeHtml(t) + '</p>' : '';
  }
  // 危険予測の練習：まだ解いていない場面から順に1つずつ
  function hazardIds() { return [].concat.apply([], hmSets().map(function (x) { return x.hazard; })).filter(function (id, i, a) { return a.indexOf(id) === i && hazardScene(id); }); }
  function openHazardPractice() {
    var ids = hazardIds(), p = getLocal(HZ_PRACTICE_KEY, {}) || {}, last = state.hz && state.hz.id; if (!ids.length) return;
    var t = function (id) { return p[id] && p[id].t || 0; };
    var next = ids.filter(function (id) { return id !== last || ids.length === 1; }).sort(function (a, b) { return t(a) - t(b) || ids.indexOf(a) - ids.indexOf(b); })[0];
    state.hz = { id: next, ans: [null, null, null], done: false, practice: true };
    state.view = 'hazard'; render(); window.scrollTo(0, 0);
  }
  function saveHazardPractice() {
    var h = hazardScene(state.hz.id), p = getLocal(HZ_PRACTICE_KEY, {}); if (!p || typeof p !== 'object' || Array.isArray(p)) p = {};
    p[h.id] = { ok: h.a.every(function (a, k) { return state.hz.ans[k] === a.ok; }), t: Date.now() };
    if (!setLocal(HZ_PRACTICE_KEY, p)) state.storageWarning = true;
  }
  // 切り替え H2（12/11 あなたの決定）：道路標識の青、光るのは今の段階だけ
  function stageSwitchHtml() {
    if (!honmenReady()) return '';
    var up = function (d) { return '<i aria-hidden="true"><svg viewBox="0 0 9 11"><path transform="rotate(' + d + ' 4.5 5.5)" d="M4.5 0 9 5H6v6H3V5H0z"/></svg></i>'; };
    var now = examGet('karimen').result === 'pass' ? 'honmen' : 'karimen', cur = stage();
    var b = function (k, label, en) { return '<button data-action="stage" data-stage="' + k + '" data-testid="stage-' + k + '" aria-pressed="' + (cur === k) + '" class="' + (cur === k ? 'on' + (now === k ? ' glow' : '') : '') + '"><b>' + label + '</b><small>' + en + '</small></button>'; };
    return '<div class="stage-sw" role="group" aria-label="仮免と本免の切り替え">' + b('karimen', up(-40) + '仮免', 'Karimen') + b('honmen', '本免' + up(40), 'Honmen') + '</div>';
  }
  var ICON_EYE = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>';
  var ICON_Q = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"><path d="M8.5 9a3.5 3.5 0 1 1 5 3.2c-1 .5-1.5 1.1-1.5 2.3M12 18.5v.01"/></svg>';
  function hnCardHtml(action, scene, icon, title, sub, btn, extra) {
    return '<section class="today-card today-card--more"><div class="today-card-scene">' + sceneSvg(scene) + '</div><div class="today-card-body"><h2 class="today-card-title"><span class="kp-entry-icon">' + icon + '</span>' + title + '</h2><p class="today-card-sub">' + sub + '</p><button class="btn-pill" ' + action + '>' + btn + ' <span aria-hidden="true">→</span></button>' + (extra || '') + '</div></section>';
  }
  function honmenCardsHtml() {
    var html = homeProgressEntry() + hnCardHtml('data-action="hm-setup"', 'flag', ICONS.timer, '本免模試', '95問・50分。本番と同じ形で2回分。', '模試に挑戦', state.hm ? '<button class="text-link card-link" data-action="hm-resume">模試の続きへ（時間は進みます）</button>' : '');
    if (hazardIds().length) html += hnCardHtml('data-action="hz-practice"', 'hazard', ICON_EYE, '危険予測', '運転席から見た場面を、1つずつ。', '1場面とく');
    if (hnKindPool('hikkake').length >= SESSION_SIZE) html += hnCardHtml('data-action="start-hn" data-kind="hikkake"', 'trick', ICON_Q, 'ひっかけ問題', '読み違えやすい問題だけを、まぜて5問。', '5問とく');
    return html;
  }
  function viewStartHonmen() {
    var item = function (kind, icon, cls, title, extra) { var n = hnKindPool(kind).length; return n ? '<button class="menu-item' + (extra || '') + '" data-action="start-hn" data-kind="' + kind + '"><span class="menu-icon ' + cls + ' chapter-no" aria-hidden="true">' + icon + '</span><span class="menu-body"><span class="menu-title">' + title + '</span><span class="menu-sub">' + n + '問から5問</span></span><span class="menu-chevron" aria-hidden="true">›</span></button>' : ''; };
    return '<div class="screen screen--start screen--chapters">' + topBackHtml('go-home') + '<h1 class="screen-title">今日の5問</h1><p class="screen-lead">本免の、どの範囲を解く？</p><nav class="menu-list chapter-list">' +
      item('anime', '▶', 'menu-icon--green', 'おすすめ　アニメ動画で学ぶ', ' menu-item--anime') +
      HN_CHAPTERS.map(function (c, i) { return item('ch' + c[0], i + 1, 'menu-icon--blue', escapeHtml(c[1])); }).join('') +
      item('all', '全', 'menu-icon--green', '全部の範囲から') + '</nav><p class="settings-note">' + HN_NOTE + '</p></div>';
  }
  function hmSets() { return typeof HONMEN_MOCK === "undefined" || typeof HONMEN_DEV === "undefined" || typeof HONMEN_SLOTS === "undefined" ? [] : HONMEN_MOCK; }
  function hmText(id) { return getReviewedQuestions().concat(HONMEN_DEV).filter(function (q) { return q.id === id; })[0] || null; }
  function hmStamp(id, i) { if (i < HM_TEXT) { var q = hmText(id); return q ? mockStamp(q) : ''; } var h = hazardScene(id); return h ? JSON.stringify([h.id, h.st, h.q, h.a]) : ''; }
  function hmChapter(id) { var s = HONMEN_SLOTS.filter(function (x) { return x.id === id; })[0]; return s ? s.slot.match(/^H(\d+)/)[1] : ''; }
  function hmOkAnswer(a, i) { return i < HM_TEXT ? a === null || a === 0 || a === 1 : Array.isArray(a) && a.length === 3 && a.every(function (x) { return x === null || x === true || x === false; }); }
  function hmAnswered(a, i) { return i < HM_TEXT ? a !== null : a.every(function (x) { return x !== null; }); }
  function hmCorrect(e, i) { if (i < HM_TEXT) { var q = hmText(e.ids[i]); return !!q && e.answers[i] === q.correct; } var h = hazardScene(e.ids[i]); return !!h && h.a.every(function (a, k) { return e.answers[i][k] === a.ok; }); }
  function hmValid(e) { return !!e && e.schemaVersion === 1 && hmSets().some(function (s) { return s.n === e.n; }) && Array.isArray(e.ids) && e.ids.length === HM_ALL && new Set(e.ids).size === HM_ALL && Array.isArray(e.stamps) && Array.isArray(e.answers) && e.answers.length === HM_ALL && e.answers.every(hmOkAnswer) && e.ids.every(function (id, i) { var s = hmStamp(id, i); return s && s === e.stamps[i]; }); }
  function loadHm() {
    var e = getLocal(HM_KEY, null);
    return hmValid(e) && Number.isInteger(e.index) && e.index >= 0 && e.index < HM_ALL && Number.isFinite(e.startedAt) && e.deadline === e.startedAt + HM_MS ? e : null;
  }
  function saveHm() { if (!state.hm) return; state.hm.resumeOnLoad = state.view === 'hmock'; state.storageWarning = !setLocal(HM_KEY, state.hm) || state.storageWarning; }
  function hmResults() { var r = getLocal(HM_RESULT_KEY, {}); return r && typeof r === 'object' && !Array.isArray(r) ? r : {}; }
  function startHm(n) {
    var set = hmSets().filter(function (s) { return s.n === n; })[0]; if (!set) return;
    if (state.hm && !window.confirm('進行中の本免模試を終わりにして、新しく始めますか？')) return;
    if (state.hm) finishHm('restart');
    var ids = shuffle(set.text.slice()).concat(shuffle(set.hazard.slice())), now = Date.now();
    state.hm = { schemaVersion: 1, n: n, ids: ids, stamps: ids.map(hmStamp), answers: ids.map(function (id, i) { return i < HM_TEXT ? null : [null, null, null]; }), index: 0, startedAt: now, deadline: now + HM_MS };
    if (!hmValid(state.hm)) { state.hm = null; showToast('模試の問題がそろっていません'); return; }
    state.view = 'hmock'; saveHm(); render(); window.scrollTo(0, 0);
  }
  function finishHm(reason) {
    var e = state.hm; if (!e) return;
    var t = 0, h = 0; e.ids.forEach(function (id, i) { if (hmCorrect(e, i)) { if (i < HM_TEXT) t++; else h++; } });
    var r = { schemaVersion: 1, n: e.n, date: todayDateString(), ids: e.ids, stamps: e.stamps, answers: e.answers, text: t, hazard: h, score: t + h * 2, reason: reason, durationSec: Math.max(0, Math.round((Math.min(Date.now(), e.deadline) - e.startedAt) / 1000)) };
    var all = hmResults(); all[e.n] = r;
    if (setLocal(HM_RESULT_KEY, all)) { try { localStorage.removeItem(HM_KEY); } catch (err) { state.storageWarning = true; } } else state.storageWarning = true;
    // 1.9.16：仮免模試と同じく、答えた文章問題を「間違い問題」と問題ごとの記録に、模試を「学んだ日」の履歴に残す（hn の印で仮免の履歴とは分ける。危険予測は問題の一覧に無いので入れない）
    var ans = e.ids.map(function (id, i) { return { id: id, ok: hmCorrect(e, i), a: e.answers[i], i: i }; }).filter(function (x) { return x.i < HM_TEXT && x.a !== null; });
    addMistakeIds(ans.filter(function (x) { return !x.ok; }).map(function (x) { return x.id; }));
    if (ans.length) recordProgress(ans);
    if (e.answers.some(function (a, i) { return i < HM_TEXT ? a !== null : a.some(function (x) { return x !== null; }); })) {
      var hist = getLocal(STORAGE_KEYS.HISTORY, []), sid = "hm-" + e.startedAt; hist = (Array.isArray(hist) ? hist : []).filter(function (x) { return x && x.sessionId !== sid; });
      hist.push({ sessionId: sid, date: r.date, mode: "hmock", hn: "mock", n: e.n, score: r.score, count: HM_ALL, correctCount: t + h, accuracy: Math.round((t + h) / HM_ALL * 100), completed: reason !== "restart", durationSec: r.durationSec, reason: String(reason || "") });
      if (!setLocal(STORAGE_KEYS.HISTORY, hist)) state.storageWarning = true;
    }
    track('hm_complete', { n: e.n, score: r.score, reason: String(reason || '') });
    state.hm = null; state.hmResult = r; state.hmOpen = null; state.hmFilter = r.score < 100;
    if (state.view === 'hmock') { state.view = 'hmockResult'; render(); window.scrollTo(0, 0); } else if (state.view === 'hmockSetup') render();
    if (reason === 'manual' || reason === 'timeout') maybeAskReview();
  }
  function hmTime() { var s = Math.max(0, Math.ceil((state.hm.deadline - Date.now()) / 1000)); return String(Math.floor(s / 60)).padStart(2, '0') + ':' + String(s % 60).padStart(2, '0'); }
  function hmTick() { if (!state.hm) return; if (Date.now() >= state.hm.deadline) { finishHm('timeout'); return; } var el = document.getElementById('hm-timer'); if (el) el.textContent = hmTime(); }
  function hmAction(action, target) {
    var i = Number(target.getAttribute('data-index')), n = Number(target.getAttribute('data-n'));
    if (action === 'hm-setup') { goHome(); state.view = 'hmockSetup'; render(); window.scrollTo(0, 0); return; }
    if (action === 'hm-start') { startHm(n); return; }
    if (action === 'hm-result') { var r = hmResults()[n]; if (!hmValid(r)) { showToast('問題が新しくなったため、前回の結果は開けません'); return; } state.hmResult = r; state.hmOpen = null; state.hmFilter = r.score < 100; state.view = 'hmockResult'; render(); window.scrollTo(0, 0); return; }
    if (action === 'hm-filter') { state.hmFilter = !state.hmFilter; state.hmOpen = null; render({ keepScroll: true }); return; }
    if (action === 'hm-open') { state.hmOpen = state.hmOpen === i ? null : i; render({ keepScroll: true }); var row = appEl.querySelector('[data-action="hm-open"][data-index="' + i + '"]'); if (row && state.hmOpen === i) row.scrollIntoView({ block: 'start' }); return; }
    if (!state.hm) return;
    if (Date.now() >= state.hm.deadline) { finishHm('timeout'); return; }
    var e = state.hm;
    if (action === 'hm-resume') { state.view = 'hmock'; saveHm(); render(); window.scrollTo(0, 0); return; }
    if (state.view !== 'hmock') return;
    if (action === 'hm-answer' && e.index < HM_TEXT && (i === 0 || i === 1)) e.answers[e.index] = i;
    if (action === 'hm-pick' && e.index >= HM_TEXT) e.answers[e.index][Number(target.getAttribute('data-k'))] = target.getAttribute('data-v') === '1';
    if (action === 'hm-jump' && Number.isInteger(i) && i >= 0 && i < HM_ALL) { e.index = i; saveHm(); render(); window.scrollTo(0, 0); return; }
    if (action === 'hm-finish') { var left = e.answers.filter(function (a, k) { return !hmAnswered(a, k); }).length; if (window.confirm((left ? '答えていない問題が' + left + '問あります。' : '') + '模試を終わりにして採点しますか？')) finishHm('manual'); return; }
    saveHm(); render({ keepScroll: true });
  }
  function viewHmSetup() {
    var res = hmResults();
    var html = '<section class="panel"><h1>本免模試</h1><p>文章問題90問（1問1点）と、イラストの危険予測5問（1問2点）。50分・100点満点で、90点以上が合格の目安です。</p><p>危険予測は、1つの絵につき3つの質問があり、3つとも正しいときだけ2点です。</p><p>途中の正誤表示はなく、終わったあとに採点・復習します。答えていない問題は不正解として数えます。終わるまで答えを変更できます。</p><p>ホームへ戻ったり画面を閉じても、制限時間は進みます。</p><p class="settings-note">公式試験問題ではありません。試験範囲をすべて網羅した教材ではありません。</p>';
    if (state.hm) html += '<button class="btn-pill btn-pill--wide" data-action="hm-resume">第' + state.hm.n + '回の続きへ（時間は進みます）</button>';
    hmSets().forEach(function (s) { var r = res[s.n]; html += '<div class="hm-set"><h2>第' + s.n + '回</h2>' + (r ? '<p>前回 ' + r.score + '点（' + escapeHtml(r.date) + '）</p>' : '<p>まだ解いていません</p>') + '<button class="btn-pill btn-pill--wide" data-action="hm-start" data-n="' + s.n + '">第' + s.n + '回を始める（50分）</button>' + (r ? '<button class="text-link" data-action="hm-result" data-n="' + s.n + '">前回の結果と復習</button>' : '') + '</div>'; });
    return html + '</section>';
  }
  function viewHm() {
    var e = state.hm; if (!e) return viewHmSetup();
    var i = e.index, hz = i >= HM_TEXT;
    var html = '<section class="panel hm"><h1>本免模試 第' + e.n + '回</h1><p>残り <strong id="hm-timer">' + hmTime() + '</strong> ／ 回答済み ' + e.answers.filter(hmAnswered).length + '/95問</p><p class="question-number">第' + (i + 1) + '問 / 95' + (hz ? '（危険予測・2点）' : '') + '</p>';
    if (!hz) {
      var q = hmText(e.ids[i]);
      html += '<p class="question-identity" aria-label="問題ID">問題ID：MCT:' + escapeHtml(q.id) + '</p><p class="question-text">' + furiganaHtml(q, 'question') + '</p><div class="mock-choices">';
      q.choices.forEach(function (c, k) { var on = e.answers[i] === k; html += '<button class="btn-pill" data-action="hm-answer" data-index="' + k + '" aria-pressed="' + on + '" aria-label="' + escapeHtml(c) + (on ? ' 選択中' : 'を選択') + '"><span class="mock-choice-symbol" aria-hidden="true">' + escapeHtml(c) + '</span><span class="mock-choice-status" aria-hidden="true">選択中</span></button>'; });
      html += '</div>';
    } else {
      var h = hazardScene(e.ids[i]);
      html += '<p class="question-identity" aria-label="問題ID">問題ID：MCT:' + escapeHtml(h.id) + '</p><div class="hz"><div class="hz-im"><div class="hz-im-in"><img src="' + h.qImg + '" alt="" style="width:400px"></div></div><p class="hz-st">' + escapeHtml(h.st) + '</p>';
      h.q.forEach(function (t, k) {
        html += '<div class="hz-q"><b>(' + (k + 1) + ')</b> ' + escapeHtml(t) + '<div class="hz-c">';
        [["○", true], ["✕", false]].forEach(function (c) { var on = e.answers[i][k] === c[1]; html += '<button class="hz-pick' + (on ? ' is-on' : '') + '" data-action="hm-pick" data-k="' + k + '" data-v="' + (c[1] ? 1 : 0) + '" aria-pressed="' + on + '">' + c[0] + '</button>'; });
        html += '</div></div>';
      });
      html += '</div>';
    }
    html += '<div class="mock-navigation">' + (i > 0 ? '<button class="text-link" data-action="hm-jump" data-index="' + (i - 1) + '">前の問題</button>' : '') + (i < HM_ALL - 1 ? '<button class="btn-pill" data-action="hm-jump" data-index="' + (i + 1) + '">次の問題</button>' : '') + '</div><details><summary>問題一覧（回答済みは ✓、91〜95は危険予測）</summary><div class="mock-grid">';
    e.answers.forEach(function (a, k) { var ok = hmAnswered(a, k); html += '<button data-action="hm-jump" data-index="' + k + '" aria-label="第' + (k + 1) + '問 ' + (ok ? '回答済み' : '未回答') + '"' + (k === i ? ' aria-current="step"' : '') + '>' + (k + 1) + (ok ? ' ✓' : '') + '</button>'; });
    return html + '</div></details><button class="btn-pill mt-20" data-action="hm-finish">終わりにして採点</button></section>';
  }
  function hmReviewHtml(r, i) {
    if (i >= HM_TEXT) { var h = hazardScene(r.ids[i]); return '<div class="hz hm-review-body"><img class="hm-q-img" src="' + h.qImg + '" alt="問題の絵"><p class="hz-st">' + escapeHtml(h.st) + '</p>' + h.q.map(function (t, k) { return '<p class="hm-q">(' + (k + 1) + ') ' + escapeHtml(t) + '</p>'; }).join('') + hazardAnswerHtml(h, r.answers[i]) + '</div></div>'; }
    var q = hmText(r.ids[i]), a = r.answers[i];
    return '<div class="hm-review-body"><p class="question-identity" aria-label="問題ID">問題ID：MCT:' + escapeHtml(q.id) + '</p><p class="question-text">' + furiganaHtml(q, 'question') + '</p><p>あなたの回答：' + (a === null ? '未回答' : q.choices[a]) + ' ／ 正解：' + q.choices[q.correct] + '</p><p class="explain-text">' + (q.reviewStatus === 'honmen-dev' ? furiganaHtml(q, 'explanation').split('\n【')[0] : furiganaHtml(q, 'explanation')) + '</p>' + figureHtml(q) + legalBasisHtml(q) + '</div>';
  }
  function viewHmResult() {
    var r = state.hmResult; if (!r) return viewHmSetup();
    var pass = r.score >= 90, blank = r.answers.filter(function (a, i) { return !hmAnswered(a, i); }).length, ch = {};
    r.ids.slice(0, HM_TEXT).forEach(function (id, i) { var c = hmChapter(id); ch[c] = ch[c] || [0, 0]; ch[c][1]++; if (hmCorrect(r, i)) ch[c][0]++; });
    var html = '<section class="panel hm"><h1>本免模試 第' + r.n + '回 結果</h1><p class="hm-score' + (pass ? ' is-ok' : '') + '"><strong>' + r.score + '</strong>点 / 100点</p><h2>' + (pass ? '合格の目安に到達' : '合格の目安まであと' + (90 - r.score) + '点') + '</h2><p>' + (r.reason === 'timeout' ? '制限時間になったため終了しました。' : '模試を終了しました。') + '90点以上が合格の目安です。</p>';
    html += '<table class="hm-table"><tbody><tr><th>文章問題</th><td>90問中 ' + r.text + '問正解</td><td>' + r.text + '点</td></tr><tr><th>危険予測</th><td>5問中 ' + r.hazard + '問正解</td><td>' + r.hazard * 2 + '点</td></tr><tr><th>答えた</th><td>' + (HM_ALL - blank) + '問</td><td></td></tr><tr><th>答えていない</th><td>' + blank + '問</td><td></td></tr></tbody></table>' + mockBlankNote(blank) + '<h2>文章問題の内訳（正解の数）</h2><table class="hm-table"><tbody>';
    Object.keys(HM_CHAPTERS).forEach(function (c) { if (ch[c]) html += '<tr><th>' + HM_CHAPTERS[c] + '</th><td>' + ch[c][0] + ' / ' + ch[c][1] + '問</td></tr>'; });
    var list = r.ids.map(function (id, i) { return i; }).filter(function (i) { return !state.hmFilter || !hmCorrect(r, i); });
    html += '</tbody></table><h2>復習</h2><button class="btn-pill btn-pill--wide" data-action="hm-filter">' + (state.hmFilter ? '全部の問題を見る' : 'まちがえた問題だけ見る') + '</button>';
    if (!list.length) html += '<p>まちがえた問題はありません。</p>';
    list.forEach(function (i) { var ok = hmCorrect(r, i), open = state.hmOpen === i; html += '<div class="hm-row"><button class="hm-row-head" data-action="hm-open" data-index="' + i + '" aria-expanded="' + open + '"><span>第' + (i + 1) + '問' + (i >= HM_TEXT ? '（危険予測）' : '') + '</span><span class="' + (ok ? 'is-ok' : 'is-ng') + '">' + (ok ? '正解' : hmAnswered(r.answers[i], i) ? '不正解' : '未回答') + '</span></button>' + (open ? hmReviewHtml(r, i) : '') + '</div>'; });
    return html + '<button class="btn-pill mt-20" data-action="hm-setup">本免模試の最初の画面へ</button></section>';
  }

  // ---------- 開発用：問題を番号で表示（本人の要望 10/15。利用者のメニューには出さない） ----------
  // 設定の「ミチト v…」を3秒以内に5回押すと開発モードの切り替え。番号は ID（D-M080）でも元の番号（M7D-07-004）でもよく、「D-M264〜D-M308」のような範囲も使える。
  var DEV_KEY = 'michito_dev_mode';
  var devTaps = [];
  function isDevMode() { return getLocal(DEV_KEY, false) === true; }
  function latestVerifiedDate() {
    return (questions || []).reduce(function (m, q) { return q.lastVerifiedDate && q.lastVerifiedDate > m ? q.lastVerifiedDate : m; }, '');
  }
  function reviewLogText() {
    var g = getLocal(REVIEW_LOG_KEY, null), why = { requested: "Apple の評価の窓を呼んだ", no_native: "呼んでいない（iOS アプリではない）", asked_this_version: "呼んでいない（この版ではもう呼んだ）", days_lt_2: "呼んでいない（学んだ日が2日未満）" };
    if (!g) return "まだ模試を終えていません（この版で呼んだ版：" + (getLocal(REVIEW_ASKED_KEY, "") || "なし") + "）";
    return "最後：" + String(g.at || "").replace("T", " ").slice(0, 16) + "（UTC）・版 " + g.v + "・" + (why[g.result] || g.result) + "・学んだ日 " + g.days + "日";
  }
  // 11/22 あなたの要望：開発版で「この版の確認」を項目ごとに OK・指摘できるように（結果はメールかコピーで Claude へ）
  // 1.2.5 の確認一覧（11/23 あなたの確認で全て OK、組み立て17。中身は枝 michito/v1.2.5-release）
  // ["anime-C027"…"history"] は 1.2.6 の一覧に差し替えた
  // 1.2.6 の確認一覧は枝 michito/v1.3（組み立て23）
  // 1.2.7 の確認一覧は枝 michito/v1.2.7
  // 1.2.8（27）は 11/25 16:18 のあなたの確認で7 OK、D-M027 は当たり前すぎる→D-C155 に差し替え
  // 11/26 案1：指摘の15問のアニメ動画を外した 1.2.8 の確認（外した15問に動画が出ないこと・更新の履歴）
  // 12/5 開発版 53：1〜4 は「決める」が効かず指摘（日付の部品）→ 暦のボタンに作り直し、ホームの挨拶の枠の中へ。5 の履歴は OK 済み
  var DEV_REVIEW = { v: "1.2.14", items: [
    ["v1216-result", "【1.2.16 5問の終わり】「App Store で評価する」が「同じ範囲でもう5問」の上に、同じ大きさで出るか。押すと App Store の評価の画面が開くか", "@result"],
    ["v1216-pass", "【1.2.16 合格のお祝い】「App Store で評価する」が大きく、「閉じる」がその下に小さく出るか", "@pass"],
    ["v1214-first", "【1.2.14 初めて開いた人】「試す」を押す → 使い方の説明を出さずに、アニメ動画つきの問題の1問目がすぐ出るか。答えるとアニメ動画が出るか", "@first"],
    ["v1214-first-guide", "【1.2.14 初めて開いた人】そのまま5問を解く → 結果の画面に「ミチトの使い方を見る」が出て、押すと使い方（6枚）が開くか"],
    // 12/11 あなたの依頼：本免（危険予測以外）を開発版で章ごとに解く（本番には出さない）
    ["honmen-1", "【本免】第1章（歩行者と運転者に共通の心得）を本番と同じ画面で解く", "@honmen:1"],
    ["honmen-4", "【本免】第4章（運転する前の心得）", "@honmen:4"],
    ["honmen-5", "【本免】第5章（運転の方法）", "@honmen:5"],
    ["honmen-6", "【本免】第6章（危険な場所などでの運転）", "@honmen:6"],
    ["honmen-7", "【本免】第7章（高速道路での走行）", "@honmen:7"],
    ["honmen-8", "【本免】第8章（二輪車の運転の方法）", "@honmen:8"],
    ["honmen-10", "【本免】第10章（交通事故、故障、災害などのとき）", "@honmen:10"],
    ["honmen-11", "【本免】第11章（自動車所有者・使用者などの心得）", "@honmen:11"],
    ["v1214-support", "【1.2.14 連絡先】結果の画面の「使い心地を伝える」→「メールで送る」でメールを開くと、宛先が support@zglab.jp になっているか（送らずに閉じてよい）"]
  ] };
  // 12/13 あなたの依頼：本免は章ごとでなく1問ずつ OK と指摘を付ける（中断しても印が残る）。章の項目は外し、196問を1問ずつの項目にする
  if (typeof HONMEN_DEV !== "undefined") {
    DEV_REVIEW.items = DEV_REVIEW.items.filter(function (it) { return !(it[2] && it[2].indexOf('@honmen:') === 0); });
    // 12/21 あなたの依頼：指摘16件の直しの案を確かめる版は、確認の一覧をその問題だけにし、印も新しく付け直す
    // 12/23 本免のアニメを確かめる版：確認の一覧をアニメの入った本免の問題だけにする
    var animeOkDone = ["HP-17", "HP-12"]; /* 12/24 1.9.2 で HP-17、1.9.4 で HP-12 をあなたが OK */ var animeOnly = HONMEN_DEV.filter(function (q) { return typeof ANIME_SCENES !== "undefined" && ANIME_SCENES[q.id] && animeOkDone.indexOf(q.id) < 0; }).map(function (q) { return q.id; });
    if (animeOnly.length) { DEV_REVIEW.v = "1.9.5 アニメ" + animeOnly.length + "問"; DEV_REVIEW.items = []; HONMEN_DEV.forEach(function (q) { if (animeOnly.indexOf(q.id) >= 0) DEV_REVIEW.items.push(["hq-" + q.id, "【本免アニメ】" + q.id + "：問題を解いて、解説のアニメ動画が出るか・動きが自然か・🔊で声が出るか", q.id]); }); }
    else {
    var fixOnly = typeof HONMEN_FIX_REVIEW !== "undefined" && HONMEN_FIX_REVIEW.length ? HONMEN_FIX_REVIEW : null;
    if (fixOnly) { DEV_REVIEW.v = "1.9.1 直し" + fixOnly.length + "件"; DEV_REVIEW.items = []; }
    HONMEN_DEV.forEach(function (q) { if (fixOnly && fixOnly.indexOf(q.id) < 0) return; DEV_REVIEW.items.push(["hq-" + q.id, "【本免】" + q.id + "（第" + q.chapter + "章）" + q.question.slice(0, 24) + "…", q.id]); });
    }
  }
  // 12/25 1.9.6：本免の危険予測6場面を確かめる版。確認の一覧をこの6場面だけにする（1.9.5 のアニメは 12/24 21:38 にあなたが OK）
  if (typeof HONMEN_HAZARD !== "undefined" && HONMEN_HAZARD.length) {
    var hzFix = {}; HONMEN_HAZARD.forEach(function (h) { if (animeScene(h.id)) hzFix[h.id] = "答え合わせの「解説アニメ」が動き、「声つきで見る」で動きと声が合う"; }); ["HZ-002", "HZ-010"].forEach(function (k) { if (hzFix[k]) hzFix[k] = "答え合わせの絵が見本の右の案になっている。" + hzFix[k]; });   // 1.9.10：解説アニメの入った場面（動画は 12/27 にあなたが OK）
    // 12/28 1.9.12 あなたの指摘：確認は模試の形にせず、仮免と同じく1問ずつ OK と指摘を付ける（ルールブック 29）。4つ目は組の印（2t＝第2回の文章、2h＝第2回の危険予測…）
    DEV_REVIEW.v = "1.9.17 本免を1問ずつ"; DEV_REVIEW.key = "honmen-1by1"; DEV_REVIEW.items = [];
    DEV_REVIEW.groups = [["n17", "今回の直し（1.9.17）", true], ["n17e", "新しくなった所（1.9.17）"], ["fix", "1.9.16 の直し（確認済み）", true], ["ka", "仮免の図からアニメへ（確認済み）", true], ["2t", "第2回の文章問題（確認済み）", true], ["2h", "第2回の危険予測（確認済み）"], ["etc", "ホームと声（確認済み）"], ["1t", "第1回の文章問題（確認済み）", true], ["1h", "第1回の危険予測（確認済み）"]];
    // 12/29 1.9.13：直した問題は一番上の組へ移し、印を新しく付け直す（@13）。ほかの問題の印と指摘は前の版から引き継ぐ
    var rvFix = {"HD5-04": "車の全体を見せてから運転席に寄り、窓枠にひじをかけた姿勢と正しい姿勢を見せる", "HD5-09": "左後ろが人に当たる場面のあと、人が離れてから発進して当たらない場面にした", "HD5-11": "中央線と対向車線を足し、上から下へ二輪車がすれ違う", "HD5-32": "右を向いた後、前方の青信号で進むところまで動く。右の信号も横型に。解説に、曲がり方の1文を足した", "HP-08": "中央線を外した", "HD67-04": "中央線のない、やっとすれ違える幅の山道にした", "HP-21": "レールを黄土色で光らせ、幅を狭くし、複線にした", "HD67-24": "本線に入ったあと、加速車線が終わる", "HD67-26": "トンネルに入るとゆっくり暗くなり、照明と白線が浮かぶ", "HD8-13": "上から見た二輪車が、一定の速さでなめらかに曲がる", "HD5-12": "左折の動きをなめらかにした", "HD5-30": "よけて戻る動きをなめらかにした", "HD5-31": "右折の動きをなめらかにした", "HP-04": "左折の動きをなめらかにした", "HD1-04": "遠隔操作型小型車の大きな絵を右に付け、道の上の絵も分かりやすくした", "HD4-04": "ブレーキペダルの形を、足の裏で押せる向きに直し、踏む足も描いた", "HD5-27": "中央線と木が流れて走って見える。後ろの車は下がらず、近づいてから減速する", "HD5-48": "前の車に近づくと警報が鳴り、ブレーキを助ける場面にした。その後、運転者が確かめて操作する", "HD67-05": "中央線のない、やっとすれ違える幅の山道に直した", "HD67-06": "声の間を詰めた", "HD67-13": "真上から見た車が横滑りし、アクセルを緩めてハンドルで立て直す場面にした", "HP-12": "加速車線を短くし、合流するとまもなく加速車線が終わる", "HD8-03": "初めに二輪車の全体を見せ、エンジンの力を後ろの車輪に伝えるチェーンだと分かるようにした", "HD8-05": "2台の二人乗りが走り、左は正しい服装、右は同乗者の肌が出ている", "HD8-09": "カーブを緩くし、二輪車がなめらかに曲がる", "HD8-11": "信号機を道路の上に置き、いま見る信号機に枠を付けた。右の信号も横型に", "HD8-17": "背景が流れ、スロットルを戻すと力が消えて、車体がふらつく", "HD8-19": "声の間を詰めた", "HD4-10": "声の「危険物」を「きけんぶつ」に直した", "HD5-34": "「高齢者マークだけでは、駐車できない」を、アニメと解説の文に足した", "HD5-35": "声の「取り除ける」を「とりのぞける」に直した", "HD8-01": "両足とも、つま先だけが地面に着く絵に直した", "HD5-40": "渋滞が終わると、左の先頭の車から順に、左へ進む", "HP-09": "声の「はみ出せない」を「はみだせない」に直した", "HP-01": "文字だけの解説に、声に合わせて順に見せるアニメを付けた。根拠の欄に施行令 第1条を足した", "HP-02": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD8-06": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD8-07": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD5-39": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD5-41": "文字だけの解説にアニメを付けた。自動運行装置とは何かを見せる場面を、前に足した", "HD5-47": "文字だけの解説にアニメを付けた。先進安全自動車（ASV）とは何かを見せる場面を、前に足した", "HD5-29": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD5-36": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD5-37": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD5-38": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD4-08": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD1-08": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD4-03": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD10-04": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD5-01": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD5-21": "文字だけの解説にアニメを付けた。ジグザグの動きをなめらかにした", "HD4-16": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD10-01": "文字だけの解説に、声に合わせて順に見せるアニメを付けた", "HD1-10": "問題文を分かりやすくし、解説の2文の順番を入れ替え、アニメの字幕と声を「運転させる」にそろえた"};   // 12/29 1.9.15
    var rvNew16 = "HD5-04 HD5-09 HD5-11 HD5-32 HP-08 HD67-04 HP-21 HD67-24 HD67-26 HD8-13 HD5-12 HD5-30 HD5-31 HP-04 HD1-04 HD4-04 HD5-27 HD67-05 HD67-06 HD67-13 HP-12 HD8-03 HD8-09 HD8-11 HD8-19 HD4-10 HD5-34 HD5-35 HD8-01 HD5-40 HP-09 HP-01 HP-02 HD8-06 HD8-07 HD5-39 HD5-41 HD5-47 HD5-48 HD5-29 HD5-36 HD5-37 HD5-38 HD4-08 HD1-08 HD4-03 HD10-04 HD5-01 HD5-21 HD4-16 HD8-17 HD8-05 HD10-01 HD1-10".split(" ");   // 1.9.16 で足した分だけ印を新しくする。1.9.15 の22問の印（@15）は引き継ぐ
    var rvDone = ["HP-24", "HD67-22", "HP-03", "HP-14", "HD4-02"].concat("HD4-05 HD4-06 HD4-11 HD5-13 HD5-14 HD5-26 HD67-16 HD67-25 HD8-04 HD8-12 HD8-18 HP-19 HD67-28 HP-26 HD67-15 HD67-19".split(" "));   // 後ろの16問は 1.9.15 の確認（12/29 18:09 のメール）で OK
      // 1.9.13 の確認（12/29 8:11）で OK。原本に反映済み
    Object.keys(rvFix).forEach(function (id, i, a) { var q = hmText(id); if (q) DEV_REVIEW.items.push(["hq-" + id + (rvNew16.indexOf(id) >= 0 ? "@16" : "@15"), "【今回の直し】" + (i + 1) + "／" + a.length + "　" + id + "（" + rvFix[id] + "）" + q.question.slice(0, 24) + "…", id, "fix"]); });
    // 12/29 1.9.14 あなたの OK：確認の一覧から外す53問。仮免と同じ31問と、12/18 に OK で文も絵も変わっていない本免22問（台帳 plans/honmen-review-owner-20261218.md と照合）
    var rvSkip = "D-C177 D-C151 D-C152 D-N003 D-N010 D-M043 D-M007 D-M008 D-C163 D-C092 D-M214 D-M199 D-M294 D-M018 D-C191 D-M051 D-C178 D-M035 D-N017 D-N020 D-M276 D-M004 D-C046 D-M314 D-C196 D-C062 D-C192 D-C023 D-C008 D-M211 D-M079 HD1-02 HD4-15 HD67-18 HD10-05 HD1-17".split(" "), rvOld = getLocal("michito_dev_review_honmen-1by1" + (IS_ANDROID ? "and" : "a"), null) || {};
    rvSkip = rvSkip.filter(function (id) { return !(rvOld["hq-" + id] || {}).note; });   // すでに指摘を書いた問題は外さない
    var rvSet = function (s) {
      s.text.forEach(function (id, i) { var q = hmText(id); if (!q || rvFix[id] || rvDone.indexOf(id) >= 0 || rvSkip.indexOf(id) >= 0) return; DEV_REVIEW.items.push(["hq-" + id, "【本免 第" + s.n + "回】" + (i + 1) + "／" + s.text.length + "　" + id + "（" + (animeScene(id) ? "アニメ" : figureHtml(q) ? "図" : "文字だけ") + "）" + q.question.slice(0, 24) + "…", id, s.n + "t"]); });
      s.hazard.forEach(function (id, i) { DEV_REVIEW.items.push(["hz-" + id, "【本免 第" + s.n + "回】危険予測 " + (i + 1) + "／" + s.hazard.length + "　" + id + "：" + (hzFix[id] || "答え合わせの絵と文が合っている"), "@hz:" + id, s.n + "h"]); });
    };
    var rvBy = function (n) { hmSets().forEach(function (s) { if (s.n === n) rvSet(s); }); };
    rvBy(2);
    DEV_REVIEW.items.push(["voice@16", "【声つきで見る】正解・不正解・危険予測の画面で、ボタンが新しい見た目になっている。押すとすぐ声が出て「声を止める」に変わり、もう一度押すと止まる", "D-C034", "etc"], ["carside@16", "【横から見た車の絵】右が前と分かる形（前照灯・尾灯つき）にそろえた。例：高速でトンネルに入る問題", "HD67-26", "etc"], ["home@16", "【本免のホーム】上の切り替えで本免にすると、今日の5問・あなたの現在地・本免模試・危険予測・ひっかけ問題の5つが並ぶ。「あなたの現在地」は本免の7つの範囲を出す。右上の札は「試験日」で、押すと本免の学科の日を入れられる", null, "etc"], ["hmrec@16", "【本免模試の記録】模試を採点した後、ホームの「間違い問題」に間違えた問題が入る", null, "etc"]);
    // 12/31 あなたの指摘：図だけだった仮免の12問を、声に合わせて1つずつ出すアニメに
    var ka12 = { "D-N017": "4つの標識が1つずつ出て、最後に道路標示の2種類が出る", "D-N020": "黄色の縁と白い斜線の部分を、車がよけて通る", "D-M007": "荷物が落ちる場面のあと、シートとロープで固定する", "D-M214": "停止が、駐車と停車の2つに分かれていく", "D-M211": "荷物を降ろす間に時間が進み、5分以内と6分で札が変わる", "D-M079": "踏切の前後10mに色が付き、禁止と例外が順に出る", "D-C196": "抱いた幼児に×が付き、チャイルドシートと例外が順に出る", "D-M314": "原則と例外が順に出て「必ず免除ではない」と出る", "D-C003": "右向きの青矢印で右折し、直進には×が付く", "D-C108": "直進専用からの右折に×が付き、別の例の車が右折専用を通る", "D-C016": "30km/h の道路の後に、中央線などがある 60km/h の道路が出る", "D-C159": "赤のときと黄色のとき、それぞれ左折する" };
    Object.keys(ka12).forEach(function (id, i, a) { DEV_REVIEW.items.push(["ka-" + id + "@16", "【図からアニメへ】" + (i + 1) + "／" + a.length + "　" + id + "：" + ka12[id] + "。声と動きが合っている", id, "ka"]); });
    rvBy(1);
    // 1/1 1.9.17：1.9.16 の確認で指摘のあった7問だけ印を新しくし（@17）、一番上へ。古い項目は外す
    var rv17 = { "HD5-32": "右の信号が、青→黄（2秒）→赤の順に変わる。解説に「青信号で徐行しながら、」が入った", "HD8-11": "信号が、青→黄（2秒）→赤の順に変わる", "HD5-27": "後ろの車は、ブレーキ灯が点いてから減速する", "HD8-09": "カーブの後半でやや加速し、速度の目盛りも動く", "HD5-01": "車を真上から見た絵に描き直した（ドアの開き方が分かる）", "HD1-10": "OK をもらった新しい問題文・解説の順番・声（「運転させる」）になっている", "D-C016": "2台の車がどちらも前にだけ進み、後ろへ戻る動きが無い", "HD67-15": "解説とアニメの字幕・声に「ブレーキをしっかり踏み続け、」が入った", "HP-03": "解説から「（最高は100キロメートル）」を外した", "HP-26": "解説が「幅寄せや無理な割込み」になった" };
    DEV_REVIEW.items = DEV_REVIEW.items.filter(function (it) { return !rv17[it[0].replace(/^(hq|ka)-|@\d+$/g, "")]; });
    if (IS_ANDROID) ["HD67-15", "HP-03", "HP-26"].forEach(function (k) { delete rv17[k]; });   // 1/1 OK の3問は iPhone の一覧だけ（中身は同じ。Android は動きを見る14項目のまま）
    var n17 = Object.keys(rv17).map(function (id, i, a) { return ["hq-" + id + "@17", "【今回の直し】" + (i + 1) + "／" + a.length + "　" + id + "：" + rv17[id], id, "n17"]; });
    n17.push(["guide@17", "【本免の使い方】本免のホームの下の「使い方」を押すと、本免の画面の絵が7枚出る。仮免に切り替えると、仮免の6枚が出る", null, "n17e"], ["blank@17", "【模試の結果】本免のホームの「本免模試」を、何問か答えずに採点すると、「答えていない○問は、間違い問題には入れていません。」と出る", null, "n17e"], ["share@17", "【仲間に教える】ホームの一番下の「ミチトを仲間に教える」を押すと、「仮免も本免も、アニメの解説つき。」の入った文が出る（送らずに閉じてよい）", null, "n17e"], ["hist@17", "【版数と履歴】設定のいちばん下の版数が 1.9.17 で、「アップデートの履歴」のいちばん上も v1.9.17", null, "n17e"]);
    // Android に本免を配るのはこの版が初めて。問題の中身は iPhone で確認済みなので、Android では動きだけを見る短い一覧にする
    if (IS_ANDROID) DEV_REVIEW.items = n17.concat([["update@17", "【帯から更新】アイコンから開き、上の帯を押すと更新でき、終わるとミチト開発が自動で開く（開かなければ指摘に「開かなかった」、帯が出ずにもう 1.9.17 になっていたら「帯なしで 1.9.17」と書く）", null, "n17e"], ["home@17", "【本免のホーム】上の切り替えで本免にすると、今日の5問・あなたの現在地・本免模試・危険予測・ひっかけ問題の5つが並び、端末の「戻る」でも迷わず戻れる", null, "n17e"], ["hz@17", "【危険予測】絵が大きく見え、3つの問いに答えて、答え合わせのアニメが声つきで動く", "@hz:HZ-002", "n17e"]]);
    else DEV_REVIEW.items = n17.concat(DEV_REVIEW.items);
  }
  var DEV_REVIEW_KEY = "michito_dev_review_" + (DEV_REVIEW.key || DEV_REVIEW.v) + (IS_ANDROID ? "and" : "a");
  var DEV_REVIEW_TAG = IS_ANDROID ? "【Android】" : "【iOS】"; // 12/25 あなたの依頼：確認のメールの題の最後に、iOS か Android かを付ける
  function devReviewGet() { var g = getLocal(DEV_REVIEW_KEY, null); return g && typeof g === "object" ? g : {}; }
  function devReviewText() {
    var g = devReviewGet(), lines = ["【ミチト開発の確認】" + DEV_REVIEW.v + DEV_REVIEW_TAG + (window.michitoBuild ? "（版" + window.michitoBuild + "）" : "")];
    var hq = DEV_REVIEW.items.filter(function (it) { return it[0].indexOf("hq-") === 0; });
    if (hq.length) lines.push("本免：OK " + hq.filter(function (it) { return (g[it[0]] || {}).ok; }).length + "／" + hq.length + "問・指摘 " + hq.filter(function (it) { var v = g[it[0]] || {}; return v.note && !v.ok; }).length + "問（まだの問題は書きません）");
    DEV_REVIEW.items.forEach(function (it, i) { var r = g[it[0]] || {}; if (it[0].indexOf("hq-") === 0 && !r.ok && !r.note) return; if (DEV_REVIEW.groups && r.ok && !r.note) return; lines.push((i + 1) + ". " + (r.ok ? "OK" : (r.note ? "指摘" : "未")) + "｜" + it[1] + (r.note ? "\n   → " + r.note : "")); });
    if (DEV_REVIEW.groups) { var okIds = DEV_REVIEW.items.filter(function (it) { var r = g[it[0]] || {}; return r.ok && !r.note; }).map(function (it) { return it[0].replace(/^h[qz]-|@\d+$/g, ''); }); if (okIds.length) lines.push("OK（" + okIds.length + "）：" + okIds.join(" ")); }
    var ul = IS_ANDROID ? getLocal("michito_dev_update_log", null) : null; // 1/1 帯の記録（native-android/android-extra.js）
    if (Array.isArray(ul) && ul.length) lines.push("", "（自動の記録：更新の帯）", ul.join("\n"));
    return lines.join("\n");
  }
  function devReviewHtml() {
    var g = devReviewGet(), n = DEV_REVIEW.items.filter(function (it) { return (g[it[0]] || {}).ok; }).length;
    var h = '<div class="dev-review"><h2 class="settings-label">開発用：この版の確認（' + DEV_REVIEW.v + '）</h2>' +
      (DEV_REVIEW.items.some(function (it) { return it[2] && it[2].charAt(0) !== '@'; }) ? '<button class="btn-pill btn-pill--wide" data-action="dev-real-flow">本番の流れで解く（まだ見ていない問題を全部続けて）</button>' +
      '<p class="settings-note">本番と同じ5問の画面で解き、答えた後の解説画面でアニメ動画と表示を確かめます。解説画面の下で OK と指摘を入れられます（一覧と連動）。</p>' : '') +
      '<p class="settings-note">上から順に「見る」で確かめ、よければ OK に印を、気になる所は下の欄に書いてください。最後に「結果を送る」。OK <span id="dev-review-count">' + n + '</span>／' + DEV_REVIEW.items.length + '</p><ol class="dev-review-list">';
    var groups = DEV_REVIEW.groups || null;
    if (groups) h = '<div class="dev-review"><h2 class="settings-label">開発用：この版の確認（' + DEV_REVIEW.v + '）</h2><p class="settings-note">1問ずつ解き、解説の下で OK に印を付けるか、指摘を書いてください。途中でやめても印と指摘は残り、次に押すと、まだの問題から始まります。時間制限はありません。</p>' +
      '<button class="btn-pill btn-pill--wide" data-action="dev-review-mail">ここまでの結果を送る（メール）</button><p class="settings-note">OK <span id="dev-review-count">' + n + '</span>／' + DEV_REVIEW.items.length + '</p>';
    (groups || [[null]]).forEach(function (gr) {
    var its = DEV_REVIEW.items.filter(function (it) { return !gr[0] || it[3] === gr[0]; });
    if (gr[0]) {
      if (!its.length) return;
      var seen = its.filter(function (it) { var r = g[it[0]] || {}; return r.ok || r.note; }).length;
      h += '<h3 class="settings-label">' + gr[1] + '　確認 ' + seen + '／' + its.length + '</h3>' + (gr[2] ? '<button class="btn-pill btn-pill--wide" data-action="dev-real-flow" data-set="' + gr[0] + '">' + (seen && seen < its.length ? '続きから解く（あと' + (its.length - seen) + '問）' : '続けて解く（' + its.length + '問）') + '</button><details><summary>一覧から1問ずつ選ぶ（' + its.length + '問）</summary>' : '') + '<ol class="dev-review-list">';
    }
    its.forEach(function (it) {
      var r = g[it[0]] || {};
      h += '<li class="dev-review-item' + (r.ok ? ' is-ok' : '') + '" data-rv="' + it[0] + '"><label class="dev-review-check"><input type="checkbox" data-rv-ok="' + it[0] + '"' + (r.ok ? ' checked' : '') + '><span>' + escapeHtml(it[1]) + '</span></label>' +
        (it[2] === '@hmock' ? '<button class="text-link" data-action="hm-setup">開く</button>' : it[2] && it[2].indexOf('@hz:') === 0 ? '<button class="text-link" data-action="dev-hazard" data-hz="' + it[2].slice(4) + '">解く</button>' : it[2] && it[2].indexOf('@honmen:') === 0 ? '<button class="text-link" data-action="dev-honmen" data-ch="' + it[2].slice(8) + '">解く（' + honmenDevPool(it[2].slice(8)).length + '問）</button>' : it[2] === '@pass' ? '<button class="text-link" data-action="dev-pass-preview">見る</button>' : it[2] === '@first' ? '<button class="text-link" data-action="dev-first-run">試す</button>' : it[2] === '@result' ? '<button class="text-link" data-action="dev-result-preview">見る</button>' : it[2] ? '<button class="text-link" data-action="dev-show" data-rv-key="' + it[0] + '" data-ids="' + it[2] + '">見る</button>' : '') +
        '<textarea class="dev-ids" rows="2" data-rv-note="' + it[0] + '" placeholder="指摘があれば">' + escapeHtml(r.note || '') + '</textarea></li>';
    });
    if (gr[0]) h += '</ol>' + (gr[2] ? '</details>' : '');
    });
    if (groups) h += '<ol hidden>';
    // 12/2 1.2.11：学習の通知の確かめ（端末のアプリだけ）
    if (window.michitoNotifyTest) h += '</ol><div class="dev-notify"><h3 class="settings-label">開発用：学習の通知</h3><button class="btn-pill btn-pill--wide" data-action="dev-notify-test">1分後に試しの通知</button><button class="text-link" data-action="dev-notify-pending">予約中の通知を見る</button><p class="settings-note" id="dev-notify-out" aria-live="polite"></p></div><ol hidden>';
    return h + '</ol><button class="btn-pill" data-action="dev-review-mail">結果を送る（メール）</button><button class="text-link" data-action="dev-review-copy">結果をコピー（チャットに貼る）</button></div>';
  }
  function devSettingsHtml() {
    var d = latestVerifiedDate();
    return '<section class="settings-group dev-panel"><h2 class="settings-label">開発用：問題を番号で表示</h2>' +
      '<p class="settings-note">番号を空白か「,」で区切って入れます。ID（D-M080）でも元の番号（M7D-07-004）でもかまいません。範囲は「D-M264〜D-M308」。</p>' +
      '<textarea id="dev-ids" class="dev-ids" rows="3" placeholder="D-C106 D-M080 M7F-01-005">' + escapeHtml(state.devQuery || '') + '</textarea>' +
      '<button class="btn-pill" data-action="dev-show">表示する</button>' +
      devReviewHtml() +
      '<button class="text-link" data-action="dev-show" data-preset="excluded">出題から外した問題</button>' +
      '<h2 class="settings-label">開発用：評価のお願い</h2>' +
      '<p class="settings-note" data-testid="review-log">' + escapeHtml(reviewLogText()) + '</p>' +
      '<h2 class="settings-label">開発用：あなたの現在地</h2>' +
      '<p class="settings-note">試しの記録：' + (getLocal(DEV_SAMPLE_KEY, false) ? "表示中（本当の記録は変わりません。解いても記録されません）" : "使っていない") + '</p>' +
      '<button class="text-link" data-action="dev-sample">試しの記録を' + (getLocal(DEV_SAMPLE_KEY, false) ? "やめる" : "表示する") + '</button>' +
      '<button class="text-link" data-action="dev-layout-links">ホームの「前回の模試結果」と「続きから再開」を' + (getLocal(DEV_LAYOUT_KEY, false) ? "隠す（元に戻す）" : "表示する（見た目の確認用）") + '</button>' +
      '<button class="text-link" data-action="dev-off">開発モードを終える</button></section>';
  }
  function devNorm(s) {
    return String(s).replace(/[Ａ-Ｚａ-ｚ０-９－]/g, function (c) { return String.fromCharCode(c.charCodeAt(0) - 0xFEE0); }).toUpperCase().replace(/^MCT:/, '').trim();
  }
  function devFind(text) {
    var all = (questions || []).concat(typeof HONMEN_DEV === 'undefined' ? [] : HONMEN_DEV), out = [], missing = [];  // 12/13 本免の「見る」で開けなかった
    var add = function (q) { if (out.indexOf(q) < 0) out.push(q); };
    devNorm(text).split(/[\s,、，・･／/;；]+/).filter(Boolean).forEach(function (tok) {
      var r = tok.split(/[〜~～]/);
      if (r.length === 2) {
        var m1 = /^(.*?)(\d+)$/.exec(r[0]), m2 = /^(.*?)(\d+)$/.exec(r[1]);
        if (m1 && m2 && m1[1] === m2[1]) {
          for (var n = +m1[2]; n <= +m2[2]; n++) {
            var id = m1[1] + String(n).padStart(m1[2].length, '0');
            var q = all.find(function (x) { return x.id === id || x.draftId === id; });
            if (q) add(q); else missing.push(id);
          }
          return;
        }
      }
      var hit = all.filter(function (x) { return x.id === tok || x.draftId === tok; });
      if (hit.length) hit.forEach(add); else missing.push(tok);
    });
    return { list: out, missing: missing };
  }
  // 11/22 あなたの要望：「見る」で開いた画面でもチェックと指摘、下に←（一覧の次の未点検へ）
  function devReviewHereHtml() {
    var k = state.devReviewKey; if (!k) return '';
    var it = DEV_REVIEW.items.filter(function (x) { return x[0] === k; })[0]; if (!it) return '';
    var r = devReviewGet()[k] || {};
    return '<div class="dev-review"><div class="dev-review-item' + (r.ok ? ' is-ok' : '') + '"><label class="dev-review-check"><input type="checkbox" data-rv-ok="' + k + '"' + (r.ok ? ' checked' : '') + '><span>OK（' + escapeHtml(it[1]) + '）</span></label>' +
      '<textarea class="dev-ids" rows="2" data-rv-note="' + k + '" placeholder="指摘があれば">' + escapeHtml(r.note || '') + '</textarea></div>' +
      '<button class="btn-pill" data-action="dev-review-back">← 一覧へ戻る（次の未点検へ）</button></div>';
  }
  // 12/28 1.9.12：危険予測の答え合わせにも OK と指摘の欄、同じ回の次の場面へ
  function devReviewHazardHtml() {
    var k = state.devReviewKey; if (!isDevMode() || !k || k.indexOf('hz-') !== 0) return '';
    var it = DEV_REVIEW.items.filter(function (x) { return x[0] === k; })[0]; if (!it) return '';
    var its = DEV_REVIEW.items.filter(function (x) { return x[0].indexOf('hz-') === 0 && x[3] === it[3]; }), nx = its[its.indexOf(it) + 1], r = devReviewGet()[k] || {};
    return '<div class="dev-review"><div class="dev-review-item' + (r.ok ? ' is-ok' : '') + '"><label class="dev-review-check"><input type="checkbox" data-rv-ok="' + k + '"' + (r.ok ? ' checked' : '') + '><span>開発用：OK（' + escapeHtml(k.slice(3)) + '）</span></label>' +
      '<textarea class="dev-ids" rows="2" data-rv-note="' + k + '" placeholder="指摘があれば">' + escapeHtml(r.note || '') + '</textarea></div></div>' +
      (nx ? '<button class="btn-pill btn-pill--wide" data-action="dev-hazard" data-hz="' + nx[0].slice(3) + '">次の場面へ</button>' : '') + '<button class="btn-pill btn-pill--wide" data-action="dev-review-back">確認の一覧へ戻る</button>';
  }
  function viewDevQuestions() {
    var r = state.devResult || { list: [], missing: [] };
    var html = '<div class="screen screen--settings">' + topBackHtml('open-settings');
    html += '<h1 class="screen-title screen-title--left">問題の確認（開発用）</h1>';
    html += '<p class="screen-lead screen-lead--left">' + r.list.length + '問' + (r.missing.length ? ' ／ 見つからない番号：' + escapeHtml(r.missing.join(' ')) : '') + '</p>';
    r.list.forEach(function (q) {
      var out = q.reviewStatus !== REVIEWED_STATUS;
      html += '<section class="panel dev-card">' +
        '<p class="question-identity">ID：<strong>' + escapeHtml(q.id) + '</strong>' + (q.draftId ? ' ／ 元の番号：' + escapeHtml(q.draftId) : '') + (q.kyoshu ? ' ／ 教習' + q.kyoshu : '') + (out ? ' ／ <strong>出題しない（' + escapeHtml(q.reviewStatus) + '）</strong>' : '') + '</p>' +
        '<p class="question-text">' + furiganaHtml(q, "question") + '</p>' +
        '<p class="explain-text"><strong>答え：' + escapeHtml(q.choices[q.correct] || '') + '</strong></p>' +
        '<p class="explain-text">' + furiganaHtml(q, "explanation") + '</p>' +
        (animeScene(q.id) ? '<p class="settings-label">ショートの冒頭の動き（開発版だけ）</p><figure class="explain-figure explain-anime" data-anime="' + escapeHtml(q.id) + '" data-mode="q"><div class="anime-host"></div></figure><p class="settings-label">解答の正しい動き（アプリとショート共通）</p>' : '') +
        figureHtml(q) + legalBasisHtml(q) +
        (q.quote ? '<p class="settings-note">引用：' + escapeHtml(q.quote) + '</p>' : '') +
        (q.excludedReason ? '<p class="settings-note">外した理由：' + escapeHtml(q.excludedReason) + '</p>' : '') +
        (q.lastVerifiedDate ? '<p class="settings-note">最終確認日：' + escapeHtml(q.lastVerifiedDate) + '</p>' : '') +
        '</section>';
    });
    html += devReviewHereHtml();
    html += '<button class="btn-pill" data-action="open-settings">番号を入れ直す</button></div>';
    return html;
  }
  function devAction(action, target) {
    if (action === 'dev-tap') {
      var now = Date.now();
      devTaps = devTaps.filter(function (t) { return now - t < 3000; }).concat(now);
      if (devTaps.length >= 5) {
        devTaps = [];
        setLocal(DEV_KEY, !isDevMode());
        alert(isDevMode() ? '開発モードにしました（問題を番号で表示できます）' : '開発モードを終えました');
        render({ keepScroll: true });
      }
      return;
    }
    // 1.2.18（12/22 あなたの依頼）：模試を解かなくても、ホームの「前回の模試結果」と「続きから再開」を出して見た目だけ確かめる（開発版だけ）
    if (action === 'dev-layout-links') {
      setLocal(DEV_LAYOUT_KEY, !getLocal(DEV_LAYOUT_KEY, false));
      showToast(getLocal(DEV_LAYOUT_KEY, false) ? 'ホームに「前回の模試結果」と「続きから再開」を表示します（見た目の確認用）' : '見た目の確認用の表示をやめました');
      render({ keepScroll: true }); return;
    }
    if (action === 'dev-sample') {
      setLocal(DEV_SAMPLE_KEY, !getLocal(DEV_SAMPLE_KEY, false));
      alert(getLocal(DEV_SAMPLE_KEY, false) ? '試しの記録を表示します。ホームの「あなたの現在地」で見られます' : '本当の記録の表示に戻しました');
      render({ keepScroll: true }); return;
    }
    if (action === 'dev-off') { setLocal(DEV_KEY, false); render(); return; }
    if (action === 'dev-real-flow') { devRealFlow(false, target.getAttribute('data-set')); return; }
    if (action === 'dev-review-back') {
      var from = state.devReviewKey, g = devReviewGet(), keys = DEV_REVIEW.items.map(function (x) { return x[0]; }), i = keys.indexOf(from), next = null;
      for (var j = 1; j <= keys.length; j++) { var kk = keys[(i + j) % keys.length]; if (!(g[kk] || {}).ok) { next = kk; break; } }
      state.devReviewKey = null; state.view = 'settings'; render({ keepScroll: true });
      var el = appEl.querySelector('[data-rv="' + (next || from) + '"]'); if (el && el.closest('details')) el.closest('details').open = true; if (el) el.scrollIntoView({ block: 'center' });
      return;
    }
    if (action === 'dev-honmen') { startHonmenDev(target.getAttribute('data-ch')); return; }
    if (action === 'dev-first-run') { setLocal(FIRST_GUIDE_OFFER_KEY, true); startAnimeSession(); if (state.session) { state.session.firstRun = true; saveProgress(); render(); } return; } // 開発版：記録を消さずに初めての人の流れを試す
    if (action === 'dev-hazard') { state.hz = { id: target.getAttribute('data-hz'), ans: [null, null, null], done: false }; state.devReviewKey = 'hz-' + state.hz.id; state.view = 'hazard'; render(); window.scrollTo(0, 0); return; }
    if (action === 'hz-pick') { state.hz.ans[+target.getAttribute('data-k')] = target.getAttribute('data-v') === '1'; render({ keepScroll: true }); return; }
    if (action === 'hz-check') { if (state.hz.ans.every(function (a) { return a !== null; })) { state.hz.done = true; if (state.hz.practice) saveHazardPractice(); render(); window.scrollTo(0, 0); } return; }
    if (action === 'hz-practice') { openHazardPractice(); return; }
    if (action === 'hz-retry') { state.hz = { id: state.hz.id, ans: [null, null, null], done: false, practice: state.hz.practice }; render(); window.scrollTo(0, 0); return; }
    if (action === 'dev-pass-preview') { state.examType = 'karimen'; state.view = 'examPass'; render(); return; }
    if (action === 'dev-result-preview') { state.lastSession = { summary: { count: 5, correctCount: 5, accuracy: 100, durationSec: 95 }, mistakes: [], kyoshu: null, surveySubmitted: false, devPreview: true }; state.view = 'result'; render(); return; }
    if (action === 'dev-notify-test' || action === 'dev-notify-pending') {
      var out = document.getElementById('dev-notify-out'), say = function (t) { if (out) out.textContent = t; };
      if (action === 'dev-notify-test') { say('予約しています…'); window.michitoNotifyTest().then(function (r) { say(r === 'ok' ? '1分後に「試しの通知」を予約しました。ホーム画面に戻って待ってください。' : r === 'denied' ? '通知が許可されていません。iPhone の設定 → 通知 → ミチト開発 を確かめてください。' : '予約できませんでした：' + r); }); }
      else window.michitoNotifyPending().then(function (r) { if (r && r.error) { say('読めませんでした：' + r.error); return; } var list = (r || []).slice().sort(function (a, b) { return new Date(a.at) - new Date(b.at); }); say('予約中：' + list.length + '件' + (list.length ? '。次は ' + new Date(list[0].at).toLocaleString('ja-JP', { month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit' }) + '「' + list[0].title + '」' : '') + (window.michitoNotifyLastError ? '（前回のエラー：' + window.michitoNotifyLastError + '）' : '')); });
      return;
    }
    if (action === 'dev-review-mail') { location.href = 'mailto:zg.dev2301@gmail.com?subject=' + encodeURIComponent('【ミチト開発の確認】' + DEV_REVIEW.v + DEV_REVIEW_TAG + (window.michitoBuild ? '（版' + window.michitoBuild + '）' : '')) + '&body=' + encodeURIComponent(devReviewText()); return; }
    if (action === 'dev-review-copy') { var tx = devReviewText(); try { navigator.clipboard.writeText(tx).then(function () { target.textContent = 'コピーしました'; }, function () { window.prompt('コピーしてください', tx); }); } catch (e) { window.prompt('コピーしてください', tx); } return; }
    if (action === 'dev-show') {
      var preset = target.getAttribute('data-preset');
      if (preset === 'latest') { var d = latestVerifiedDate(); state.devResult = { list: questions.filter(function (q) { return q.lastVerifiedDate === d; }), missing: [] }; }
      else if (preset === 'excluded') state.devResult = { list: questions.filter(function (q) { return q.reviewStatus !== REVIEWED_STATUS && q.reviewStatus !== 'mock'; }), missing: [] };
      else if (target.getAttribute('data-ids')) { state.devResult = devFind(target.getAttribute('data-ids')); state.devReviewKey = target.getAttribute('data-rv-key') || null; }
      else { var el = document.getElementById('dev-ids'); state.devQuery = el ? el.value : ''; state.devResult = devFind(state.devQuery); state.devReviewKey = null; }
      state.view = 'devQuestions'; render();
    }
  }

  // ---------- イベント委譲 ----------

  var guideTouchX = null;
  appEl.addEventListener("touchstart", function (e) { guideTouchX = state.view === "guide" && e.touches[0] ? e.touches[0].clientX : null; }, { passive: true });
  appEl.addEventListener("touchend", function (e) {
    if (guideTouchX === null || state.view !== "guide" || !e.changedTouches[0]) return;
    var dx = e.changedTouches[0].clientX - guideTouchX; guideTouchX = null;
    if (Math.abs(dx) < 50) return;
    var n = (state.guideIndex || 0) + (dx < 0 ? 1 : -1);
    if (n >= 0 && n < guideSteps().length) { state.guideIndex = n; render(); }
  });

  appEl.addEventListener("click", function (event) {
    var target = event.target.closest("[data-action]");
    if (!target || target.disabled) return;
    var action = target.getAttribute("data-action");
    // 1.2.18：ミチトを仲間に教える（共有の画面。無ければ文とリンクを写す）。送るのは入手ページだけで、学習の記録は送らない
    if(action==='share-app'){
      var shareUrl='https://yoshioide2301-dev.github.io/DrivingSchoolApp/get.html?from=share',shareText='運転免許の学科、ミチトで勉強してる。仮免も本免も、アニメの解説つき。仮免500問はすべて無料・広告なし・登録不要';
      track('share_app',{});
      if(navigator.share){navigator.share({title:'ミチト',text:shareText,url:shareUrl}).catch(function(){});}
      else if(navigator.clipboard&&navigator.clipboard.writeText){navigator.clipboard.writeText(shareText+' '+shareUrl).then(function(){showToast('紹介の文とリンクを写しました。LINE などに貼り付けて送れます');},function(){showToast(shareUrl);});}
      else showToast(shareUrl);
      return;
    }
    if(action==='open-support') {
      saveProgress();saveMock();saveHm();
      var q=state.view==='hmock'&&state.hm?{id:state.hm.ids[state.hm.index]}:state.view==='mock'&&state.exam?state.exam.questions[state.exam.index]:state.view==='question'&&state.session?state.session.questions[state.session.currentIndex]:null;
      window.MctSupport.setContext({appVersion:APP_VERSION,screen:state.view,questionId:q?q.id:''});
      state.view='support';render();return;
    }

    // 11/23 もう一度見る・🔊 は開発用の処理の中にあり届いていなかった（描き直しで動いて見えていた）→ ここで受ける
    if (action.indexOf('exam-') === 0 && examAction(action, target)) return;
    if (action === 'anime-replay') { stopAnimeVoice(); mountAnimes(); track("anime_replay", { id: target.getAttribute("data-anime-id") || "" }); return; }
    // 1.2.5：🔊 を押したときだけ声（解説の最初の1文、VOICEVOX:春日部つむぎ）。勝手には鳴らさない（11/22 あなたの決定 A）
    if (action === 'anime-voice') {
      var vid = target.getAttribute("data-anime-id") || "";
      if (playAnimeVoice(vid)) { mountAnimes(); track("anime_voice", { id: vid }); }
      return;
    }
    if (action.indexOf("hm-") === 0) { hmAction(action, target); return; }
    if(action.indexOf("mock-")===0){mockAction(action,target);return;}
    if(action.indexOf("dev-")===0||action.indexOf("hz-")===0){devAction(action,target);return;}
    switch (action) {
      case "start-anime":
        startAnimeSession();
        break;
      case "stage":
        setLocal(STAGE_KEY, target.getAttribute("data-stage") === "honmen" ? "honmen" : "karimen"); state.mistakeView = null; render({ keepScroll: true });
        break;
      case "start-hn":
        startHonmen(target.getAttribute("data-kind"));
        break;
      case "open-start":
        openStart();
        break;
      case "resume-session":
        if (!savedSession()) { showToast("見た目の確認用の表示です（途中の5問はありません）"); break; }
        resumeSession();
        break;
      case "next-question":
        proceedToNext();
        break;
      case "submit-session-survey":
        submitSessionSurvey();
        break;
      case "start-session":
        startSession();
        break;
      case "start-chapter":
        startSession(parseInt(target.getAttribute("data-kyoshu"), 10) || 0);
        break;
      case "start-same-chapter":
        if (state.devRealFlow && isDevMode()) { devRealFlow(true); break; }
        if (state.lastSession && state.lastSession.hn) startHonmen(state.lastSession.hn, state.lastSession.questionIds);
        else if (state.lastSession && state.lastSession.animeOnly) startAnimeSession();
        else if (state.lastSession) startSession(state.lastSession.kyoshu || 0, state.lastSession.questionIds);
        else openStart();
        break;
      case "pick-choice":
        pickChoice(parseInt(target.getAttribute("data-index"), 10));
        break;
      case "submit-answer":
        submitAnswer();
        break;
      case "show-explanation":
        setPhase("explain");
        break;
      case "back-to-verdict":
        setPhase("verdict");
        break;
      case "show-reflection":
        setPhase("reflect");
        break;
      case "select-reflection":
        selectReflection(target.getAttribute("data-key"));
        break;
      case "skip-reflection":
        proceedToNext(null);
        break;
      case "next-after-reflection":
        proceedFromReflection();
        break;
      case "open-mistakes":
        openMistakeList();
        break;
      case "open-mistake-solve":
        openMistakeSolve(parseInt(target.getAttribute("data-index"), 10));
        break;
      case "pick-mistake-choice":
        pickMistakeChoice(parseInt(target.getAttribute("data-index"), 10));
        break;
      case "submit-mistake-answer":
        submitMistakeAnswer();
        break;
      case "open-training-notes":
        openTrainingNotes();
        break;
      case "open-training-note-history":
        openTrainingNoteHistory();
        break;
      case "submit-training-note":
        submitTrainingNote();
        break;
      case "open-guide":
        openGuide();
        break;
      case "open-updates":
        state.view = "updates"; render();
        break;
      case "reminder-time":
        var rt = getLocal(REMINDER_KEY, null) || { on: false, time: "20:00" };
        var tt = target.getAttribute("data-time") || "20:00", cur = reminderTimes(rt), at = cur.indexOf(tt);
        state.reminderMaxNote = false;
        if (at >= 0) { if (cur.length > 1) cur.splice(at, 1); }
        else if (cur.length < REMINDER_MAX) cur.push(tt);
        else state.reminderMaxNote = true;
        cur.sort(); rt.times = cur; rt.time = cur[0]; setLocal(REMINDER_KEY, rt); planReminders(); render({ keepScroll: true });
        break;
      case "reminder-ask-yes":
        if (!window.michitoNotify || !state.lastSession) break;
        window.michitoNotify.request().then(function (ok) {
          var ry = getLocal(REMINDER_KEY, null) || { on: false, time: "20:00" };
          if (ok) { ry.on = true; setLocal(REMINDER_KEY, ry); planReminders(); state.lastSession.reminderAskDone = "on"; }
          else { postponeReminderAsk(); state.lastSession.reminderAskDone = "denied"; state.reminderDenied = true; }
          state.lastSession.askReminder = false; render({ keepScroll: true });
        });
        break;
      case "reminder-ask-later":
        postponeReminderAsk(); if (state.lastSession) state.lastSession.askReminder = false; render({ keepScroll: true });
        break;
      case "reminder-ask-never":
        var nv = getLocal(REMINDER_ASK_KEY, null) || {}; nv.never = true; setLocal(REMINDER_ASK_KEY, nv);
        if (state.lastSession) state.lastSession.askReminder = false; render({ keepScroll: true });
        break;
      case "toggle-reminder":
        var ro = getLocal(REMINDER_KEY, null) || { on: false, time: "20:00" };
        if (ro.on) { ro.on = false; setLocal(REMINDER_KEY, ro); var na = getLocal(REMINDER_ASK_KEY, null) || {}; na.never = true; setLocal(REMINDER_ASK_KEY, na); state.reminderDenied = false; planReminders(); render({ keepScroll: true }); break; }
        if (!window.michitoNotify) break;
        window.michitoNotify.request().then(function (ok) {
          state.reminderDenied = !ok;
          if (ok) { ro.on = true; setLocal(REMINDER_KEY, ro); planReminders(); }
          render({ keepScroll: true });
        });
        break;
      case "toggle-analytics":
        var nowOff = getLocal(ANALYTICS_OFF_KEY, false) !== true;
        setLocal(ANALYTICS_OFF_KEY, nowOff);
        try { if (window.michitoSetAnalytics) window.michitoSetAnalytics(!nowOff); } catch (e) {}
        render({ keepScroll: true });
        break;
      case "dismiss-update":
        setLocal(UPDATE_SEEN_KEY, state.storeVersion || ""); state.storeVersion = null; render({ keepScroll: true });
        break;
      case "dismiss-updated":
        state.justUpdated = false; render({ keepScroll: true });
        break;
      case "guide-next":
        state.guideIndex = (state.guideIndex || 0) + 1; render(); window.scrollTo(0, 0);
        break;
      case "guide-prev":
        state.guideIndex = Math.max(0, (state.guideIndex || 0) - 1); render(); window.scrollTo(0, 0);
        break;
      case "guide-done":
        setLocal(GUIDE_KEY, true); goHome();
        break;
      case "open-progress":
        state.view = "progress"; render(); window.scrollTo(0, 0);
        break;
      case "open-history":
        openHistory();
        break;
      case "open-signs":
        state.view = "signs"; render(); window.scrollTo(0, 0);
        break;
      case "sign-cat":
        state.signCat = target.getAttribute("data-cat"); render();
        break;
      case "sign-only-q":
        state.signOnlyQ = !state.signOnlyQ; render();
        break;
      case "open-sign":
        state.signIndex = parseInt(target.getAttribute("data-index"), 10); state.view = "signDetail"; render(); window.scrollTo(0, 0);
        break;
      case "open-tips-home":
        state.tipsFrom = "go-home"; state.tips = null; state.view = "signTips"; render(); window.scrollTo(0, 0);
        break;
      case "open-tips":
        if (state.view === "signs") state.tipsFrom = "open-signs";
        state.tips = null; state.view = "signTips"; render(); window.scrollTo(0, 0);
        break;
      case "tips-start":
        startTips(false);
        break;
      case "tips-weak":
        startTips(true);
        break;
      case "tips-quiz":
        (function () {
          var t = state.tips, p = tipsPair(t.order[t.pos]);
          // 前回まちがえた組は、前と違う問題を出す
          var rec = tipsRecord()[p.id];
          t.qi = p.quiz.length > 1 ? (rec && typeof rec.qi === "number" ? 1 - rec.qi : Math.floor(Math.random() * p.quiz.length)) : 0;
          t.phase = "quiz"; t.chosen = null; render();
        })();
        break;
      case "tips-answer":
        (function () {
          var t = state.tips, p = tipsPair(t.order[t.pos]), q = p.quiz[t.qi];
          t.chosen = target.getAttribute("data-choice");
          var rec = tipsRecord();
          rec[p.id] = { last: t.chosen === q.answer ? "r" : "w", qi: t.qi, at: Date.now() };
          setLocal(TIPS_KEY, rec); render();
        })();
        break;
      case "tips-next":
        tipsNext();
        break;
      case "sign-questions":
        startSessionWithIds((SIGNS_DATA()[state.signIndex] || {}).kq || []);
        break;
      case "go-home":
        goHome();
        break;
      case "select-mood":
        handleSelectMood(target);
        break;
      case "open-settings":
        openSettings();
        break;
      case "set-setting":
        updateSetting(target.getAttribute("data-setting"), target.getAttribute("data-value"));
        break;
      default:
        break;
    }
  });

  // トレーニングメモの文字数表示
  // この版の確認：OK の印と指摘を端末に保存（画面は描き直さない）
  function devReviewSave(k, f, v) { var g = devReviewGet(); g[k] = g[k] || {}; g[k][f] = v; setLocal(DEV_REVIEW_KEY, g); }
  appEl.addEventListener("change", function (event) {
    var t = event.target, k = t && t.getAttribute && t.getAttribute("data-rv-ok"); if (!k) return;
    devReviewSave(k, "ok", t.checked);
    var li = t.closest(".dev-review-item"); if (li) li.classList.toggle("is-ok", t.checked);
    var c = document.getElementById("dev-review-count"); if (c) c.textContent = String(document.querySelectorAll(".dev-review-item.is-ok").length);
  });
  appEl.addEventListener("input", function (event) {
    var k = event.target && event.target.getAttribute && event.target.getAttribute("data-rv-note"); if (k) devReviewSave(k, "note", event.target.value);
  });
  appEl.addEventListener("input", function (event) {
    if (event.target && event.target.id === "training-comment") {
      var countEl = document.getElementById("memo-count");
      if (countEl) countEl.textContent = String(event.target.value.length);
    }
  });

  // ---------- 初期化 ----------

  function init() {
    if (typeof questions === "undefined") {
      appEl.innerHTML = '<div class="empty-state">問題データを読み込めませんでした。</div>';
      return;
    }
    if ("serviceWorker" in navigator && !(window.Capacitor && window.Capacitor.isNativePlatform())) {
      navigator.serviceWorker.register("./service-worker.js").catch(function (err) {
        console.warn("Service Workerの登録に失敗しました", err);
      });
    }
    var stored = getLocal(STORAGE_KEYS.SESSION, null);
    var restorable = savedSession();
    if (stored && !restorable) {
      state.resumeNotice = "前の形式や更新前の問題で保存した学習は再開できません。履歴は残しています。○×形式で新しく始めてください。";
    }
    // 学習中の再読込では回答済みの判定・解説を含めて復元する。
    // 明示的にHOMEへ戻った場合は保存のみ行い、自動再開しない。
    if (stored && stored.resumeOnLoad === true && restorable) {
      state.session = restorable;
      state.view = "question";
    }
    state.exam=loadMock();
    if(state.exam && state.exam.resumeOnLoad){state.view="mock";state.session=null;}
    state.hm = loadHm();
    if (state.hm && state.hm.resumeOnLoad && state.view === "home") state.view = "hmock";
    var isFirstRun = state.view === "home" && !getLocal(GUIDE_KEY, false);
    var lastV = getLocal(LAST_VERSION_KEY, "");
    // 1.1 には版の記録が無いので、案内を見たことがある人（前から使っている人）は 1.1 からの更新とみなす
    if (!lastV && getLocal(GUIDE_KEY, false)) lastV = "1.1";
    if (lastV && lastV !== APP_VERSION && versionNewer(APP_VERSION, lastV) && visibleUpdates().some(function (u) { return u.v === APP_VERSION; })) state.justUpdated = true; // 12/25：ストアだけの版（1.2.19 など）は「変わったところ」が無いので知らせない
    setLocal(LAST_VERSION_KEY, APP_VERSION);
    if (isFirstRun) { setLocal(GUIDE_KEY, true); setLocal(FIRST_GUIDE_OFFER_KEY, true); }
    checkStoreVersion();
    planReminders();
    mockTick();
    hmTick();
    if(typeof setInterval==='function')setInterval(function(){mockTick();hmTick();},1000);
    window.addEventListener("pagehide", function(){saveProgress();saveMock();saveHm();});
    document.addEventListener("visibilitychange", function () {
      if (document.visibilityState === "hidden") {saveProgress();saveMock();saveHm();} else {mockTick();hmTick();}
    });
    if (isFirstRun) {
      track("first_run_anime", {});
      startAnimeSession();
      if (state.session) { state.session.firstRun = true; saveProgress(); render(); return; }
      state.guideIndex = 0; state.view = "guide"; // アニメ動画の問題が無いときだけ、今までどおり使い方から
    }
    render();
  }

  init();
})();
