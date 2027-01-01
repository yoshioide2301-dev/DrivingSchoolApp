# 試し（1/1）：ナビゲーションの切り替え（スワイプ⇔3ボタン）をくり返し、画面の作り直し・落ちた回数を A（今）と B（assetsPaths を足した版）で比べる
mkdir -p out; P=${PKG:-jp.zglab.michito.dev}; NB=com.android.internal.systemui.navbar
adb shell dumpsys package com.google.android.webview | grep -m2 versionName | tee out/webview.txt
go(){ adb shell am start -n $P/.MainActivity >/dev/null; sleep "$1"; }
for v in "$@"; do
  adb uninstall $P >/dev/null 2>&1; adb install -r apk/$v.apk; adb shell cmd overlay enable-exclusive --category $NB.gestural; sleep 5; go 20
  rel=0; die=0; seg=0; kill=0
  for i in $(seq 20); do
    a=$(adb shell pidof $P | tr -d '\r'); [ -z "$a" ] && { go 10; a=$(adb shell pidof $P | tr -d '\r'); }
    [ $((i%2)) = 1 ] && m=threebutton || m=gestural
    adb logcat -b all -c; adb shell cmd overlay enable-exclusive --category $NB.$m; sleep 9
    b=$(adb shell pidof $P | tr -d '\r'); adb logcat -d -b events,crash > l.txt
    r=$(grep -E 'wm_on_destroy_called|wm_relaunch' l.txt | grep -c "$P"); c=$(grep am_crash l.txt | grep -c "$P"); k=$(grep am_kill l.txt | grep -c ",$P,")
    [ "$r" -gt 0 ] && rel=$((rel+1)); [ "$a" != "$b" ] && die=$((die+1)); [ "$c" -gt 0 ] && { seg=$((seg+1)); cp l.txt out/$v-$i-crash.txt; }; [ "$k" -gt 0 ] && { kill=$((kill+1)); grep am_kill l.txt | grep ",$P," >> out/$v-kill.txt; }
    echo "$v $i $m 番号 $a→$b 作り直し$r 落ちた$c 止められた$k" | tee -a out/each.txt
    [ $i -le 2 ] && adb exec-out screencap -p > out/$v-$i-$m.png
    [ "$a" != "$b" ] && go 10
  done
  echo "まとめ $v：20回中 作り直し${rel}・番号が変わった${die}・落ちた${seg}・OSが止めた${kill}" | tee -a out/summary.txt
done
