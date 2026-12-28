#!/bin/bash
# シミュレーターの点検（11/16）。native-ios/selftest/mself.js が出す「MSELF:」の合図を見て、写真を撮り、iOS の許可の画面で「許可」を押す。
# 使い方：sim-check.sh <App.app のパス> <写真の置き場>
set -u
APP="$1"; OUT="$2"; mkdir -p "$OUT"
BUNDLE=com.yoshioide2301.michito
UDID=$(xcrun simctl list devices available -j | python3 -c "import json,sys;d=json.load(sys.stdin)['devices'];print([x['udid'] for k,v in d.items() if 'iOS' in k for x in v if x['name'].startswith('iPhone')][-1])")
echo "シミュレーター：$UDID"
xcrun simctl boot "$UDID" || true
xcrun simctl bootstatus "$UDID" -b
xcrun simctl install "$UDID" "$APP"
# 試験の起動を利用状況の集計に混ぜない（アプリの「送らない」を先に入れておく）
xcrun simctl spawn "$UDID" defaults write "$BUNDLE" CapacitorStorage.michito_analytics_off -string true
LOG="$OUT/app-log.txt"; : > "$LOG"
# 画面出力をため込まずにすぐ書かせる（Xcode と同じ設定。11/16：まとめて遅れて届き、写真と「許可」が遅れた）
SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --terminate-running-process --stdout="$LOG" --stderr="$LOG" "$UDID" "$BUNDLE"
SEEN=0; END=$((SECONDS+420))
while [ $SECONDS -lt $END ]; do
  sleep 1
  # 合図はアプリの画面出力（Capacitor の [log]）から読む（11/16：UserDefaults は外から読めなかった）
  LINES=$(grep -a -o 'MSELF:.*' "$LOG" | tail -n +$((SEEN+1)))
  [ -z "$LINES" ] && continue
  while IFS= read -r L; do
    SEEN=$((SEEN+1)); echo "$L"
    case "$L" in
      MSELF:SHOT:*) xcrun simctl io "$UDID" screenshot "$OUT/${L#MSELF:SHOT:}.png" >/dev/null 2>&1 ;;
      MSELF:WAIT_PERMISSION)
        sleep 3; xcrun simctl io "$UDID" screenshot "$OUT/03_iOSの許可の画面.png" >/dev/null 2>&1
        # 「許可」（英語の環境では Allow）のボタンを探して押す
        for i in 1 2 3 4 5 6; do
          XY=$(idb ui describe-all --udid "$UDID" --json 2>/dev/null | python3 -c "
import json,sys
for e in json.load(sys.stdin):
    l=(e.get('AXLabel') or '')
    if l in ('Allow','許可'):
        f=e['frame'];print(int(f['x']+f['width']/2),int(f['y']+f['height']/2));break")
          if [ -n "$XY" ]; then idb ui tap --udid "$UDID" $XY && echo "許可を押した：$XY" && sleep 3 && xcrun simctl io "$UDID" screenshot "$OUT/03b_許可を押した直後.png" >/dev/null 2>&1 && break; fi
          sleep 2
        done ;;
      MSELF:DONE) END=0 ;;
    esac
  done <<< "$LINES"
done
grep -a -o 'MSELF:RESULT:.*' "$LOG" > "$OUT/results.txt" || true
grep -a -q 'MSELF:DONE' "$LOG" || echo 'MSELF:RESULT:FAIL:台本が最後まで進まなかった（時間切れ）:' >> "$OUT/results.txt"
cat "$OUT/results.txt"
# 12/27：端末の文字の大きさ（さらに大きな文字）を変えて開き直し、ホームの写真を撮って測る
sleep 2
for N in extra-small large extra-extra-extra-large accessibility-extra-extra-extra-large large-2 large-3 large-4 large-5 large-6 large-7; do
  SZ="$N"; xcrun simctl ui "$UDID" content_size "${N%-[2-7]}"
  FL="$OUT/fs-$SZ.txt"; : > "$FL"
  SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --terminate-running-process --stdout="$FL" --stderr="$FL" "$UDID" "$BUNDLE" >/dev/null
  for i in $(seq 1 45); do sleep 1; grep -a -q 'MSELF:FSDONE' "$FL" && break; done
  xcrun simctl io "$UDID" screenshot "$OUT/fs-$SZ.png" >/dev/null 2>&1
  L=$(grep -a -o 'MSELF:RESULT:.*' "$FL" | tail -1); [ -z "$L" ] && L='MSELF:RESULT:FAIL:端末の文字の大きさ:測れなかった'
  echo "$L" | sed "s/端末の文字の大きさ/端末の文字の大きさ $SZ/" | tee -a "$OUT/results.txt"
done
xcrun simctl ui "$UDID" content_size large
# 12/28：通信を切ったまま、入れた直後の状態から使えるか（ストアに「通信がなくても使える」と書く前の点検）
# シミュレーターは Mac の通信を使うので、Mac の外向きの通信を pf で止める。止めっぱなしを防ぐため、200秒で必ず戻す。
OFFAPP="$(dirname "$APP")/off/App.app"; mkdir -p "$(dirname "$OFFAPP")"; cp -R "$APP" "$OFFAPP"
cp "$(dirname "$0")/../../native-ios/selftest/moff.js" "$OFFAPP/public/mself.js"
xcrun simctl terminate "$UDID" "$BUNDLE" 2>/dev/null; xcrun simctl uninstall "$UDID" "$BUNDLE"; xcrun simctl install "$UDID" "$OFFAPP"
xcrun simctl spawn "$UDID" defaults write "$BUNDLE" CapacitorStorage.michito_analytics_off -string true
OL="$OUT/off-log.txt"; : > "$OL"; OR="$OUT/off-results.txt"; : > "$OR"
net() { curl -s -o /dev/null -m 6 https://www.apple.com/ && echo つながる || echo つながらない; }
B1=$(net)
( sleep 200; sudo pfctl -q -d ) >/dev/null 2>&1 & GUARD=$!
printf 'set skip on lo0\nblock drop quick all\n' | sudo pfctl -q -f - ; sudo pfctl -q -e; sudo pfctl -q -F states
B2=$(net)
[ "$B1$B2" = "つながるつながらない" ] && R=PASS || R=FAIL
echo "MSELF:RESULT:$R:通信なし：通信が切れている:切る前=$B1 切った後=$B2" >> "$OR"
launch_off() { SIMCTL_CHILD_NSUnbufferedIO=YES xcrun simctl launch --terminate-running-process --stdout="$1" --stderr="$1" "$UDID" "$BUNDLE"; }
O1="$OUT/off-log1.txt"; : > "$O1"; launch_off "$O1"; CUR="$O1"; SEEN=0; END=$((SECONDS+165))
while [ $SECONDS -lt $END ]; do
  sleep 0.5; LINES=$(grep -a -o 'MSELF:.*' "$CUR" | tail -n +$((SEEN+1))); [ -z "$LINES" ] && continue
  while IFS= read -r L; do
    SEEN=$((SEEN+1)); echo "$L"
    case "$L" in
      MSELF:SHOT:*) xcrun simctl io "$UDID" screenshot "$OUT/${L#MSELF:SHOT:}.png" >/dev/null 2>&1 ;;
      MSELF:RESULT:*) echo "$L" >> "$OR" ;;
      MSELF:NEXT) sleep 5; CUR="$OL"; SEEN=0; launch_off "$OL"; break ;;
      MSELF:DONE) END=0 ;;
    esac
  done <<< "$LINES"
done
B3=$(net); [ "$B3" = つながらない ] && R=PASS || R=FAIL
echo "MSELF:RESULT:$R:通信なし：最後まで切れたまま:$B3" >> "$OR"
sudo pfctl -q -d; kill $GUARD 2>/dev/null
grep -a -q 'MSELF:DONE' "$OL" || echo 'MSELF:RESULT:FAIL:通信なし：最後まで進まなかった:' >> "$OR"
cat "$OR" | tee -a "$OUT/results.txt"
