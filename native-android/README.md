# ミチト Android（組み立ての土台）

- 固定の番号（applicationId）：`jp.zglab.michito`（12/19 あなたの OK。公開後は変えられない）
- 中身：iPhone 版と同じ Web。`../native-ios/prepare-web.mjs` と `native-bootstrap.js` をそのまま使う（写しを作らない）
- 組み立て：`.github/workflows/michito-android-build.yml`（GitHub の中で部品を取得。12/19 あなたの OK）。いまは署名なしの試しの APK だけ
- 署名の鍵（A6）：アップロード用の鍵は GitHub の暗号化された秘密の置き場だけに置く。repo・記録・チャットに出さない
- まだの所：受け入れの基準（plans/MULTI-APP-ANDROID-PLAN-20261207.md）の戻る操作・全画面・通知・保存・Firebase・16KB など（A7〜A11）
