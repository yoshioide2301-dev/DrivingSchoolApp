// 本免の危険予測（開発版だけ）。tools/honmen-hazard-build.py で作る。手で直さない
var HONMEN_HAZARD = [
 {
  "id": "HZ-001",
  "st": "片側1車線の道路を時速30キロメートルで走っています。前方左側の停留所に路線バスが止まっていて、対向車線から車が近づいています。",
  "q": [
   "バスの前は見えないので、バスの陰から人が道路に出てくるかもしれないと考え、速度を落として進む。",
   "この後、路線バスが発進の合図をした。急な操作をせずに止まれるが、バスを待たせて先に行こうと加速し、その横を通り抜ける。",
   "バスの横を安全な間隔を取って通るには、中央線を越える必要がある。対向車が近づいているので、バスの手前で止まって対向車を先に通し、安全を確かめてから進む。"
  ],
  "ex": "",
  "a": [
   {
    "n": "1",
    "ok": true,
    "t": "止まっている車の陰から、人が飛び出すことがあります。バスの前は見えないので、速度を落とします。",
    "r": "教則 第5章第3節1(5)"
   },
   {
    "n": "2",
    "ok": false,
    "t": "停留所の路線バスが発進の合図をしたら、発進を妨げてはいけません。急ブレーキや急ハンドルで避けなければならないときは別ですが、この場面では急な操作をせずに止まれるので、バスを先に通します。",
    "r": "教則 第5章第2節6(1)"
   },
   {
    "n": "3",
    "ok": true,
    "t": "進路の前方に障害物があるときは、あらかじめ一時停止か減速をして、反対方向からの車に道を譲ります。対向車が通り過ぎた後も、人やバスの動き、後方を確かめ、安全なときだけ進みます。",
    "r": "教則 第5章第6節5(2)"
   }
  ],
  "qImg": "images/hazard/HZ-001-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-001-a.jpg\" style=\"width:760px;left:-205px;top:-88px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 410\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"350\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"410\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"156.8\" y=\"-36.5\" width=\"58.3\" height=\"422.9\" fill=\"#6E747C\"/><path d=\"M189.6 386.5V-36.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M156.8 386.5V-36.5M215.2 386.5V-36.5\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"196.2\" y=\"11.7\" width=\"12.4\" height=\"32.1\" fill=\"#C9D2DB\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><polygon points=\"173.6,98.4 170.1,-36.5 120.5,-36.5 155.4,175.0 155.4,98.4 173.6,175.0\" fill=\"#141820\" opacity=\".55\"/><path d=\"M179.4,320.8L170.1,-36.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><path d=\"M179.4,320.8L120.5,-36.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><rect x=\"155.4\" y=\"98.4\" width=\"18.2\" height=\"76.6\" fill=\"#EEF1F4\" stroke=\"#17324a\" stroke-width=\"1.4\" rx=\"2\"/><text x=\"164.5\" y=\"136.7\" font-size=\"10\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\" dominant-baseline=\"middle\" transform=\"rotate(-90 164.5 136.7)\">路線バス</text><path d=\"M202.4 48.1V87.5\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><circle cx=\"180.9\" cy=\"98.4\" r=\"4\" fill=\"#D9534F\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M184.0,98.4L193.3,98.4\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><path d=\"M176.5,307.7 L176.5,240.6\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 179.4 320.8)\"><rect x=\"170.0\" y=\"307.7\" width=\"13.1\" height=\"34.3\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"179.4\" cy=\"320.8\" r=\"2\" fill=\"#FFD34D\"/><text x=\"153.6\" y=\"331.8\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text><text x=\"153.6\" y=\"240.6\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">バスの手前で待つ</text><text x=\"219.2\" y=\"94.8\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">対向車が先に通る</text><path d=\"M180.9 98.4L176.9 74.4\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"176.9\" cy=\"74.4\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"176.9\" y=\"78.4\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">1</text><path d=\"M173.6 175.0L127.6 189.0\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"127.6\" cy=\"189.0\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"127.6\" y=\"193.0\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">2</text><path d=\"M202.4 29.2L230.4 29.2\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"230.4\" cy=\"29.2\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"230.4\" y=\"33.2\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">3</text><text x=\"241.4\" y=\"33.2\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">対向車</text></g><rect x=\"4\" y=\"354\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"369\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">①バスの陰から、人が飛び出すことがある。</text><text x=\"10\" y=\"384\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">②バスが発進の合図をしたら、発進を妨げてはいけない。</text><text x=\"10\" y=\"399\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">③対向車を先に通し、安全を確かめてから進む。</text></svg>",
  "checked": false
 },
 {
  "id": "HZ-002",
  "st": "信号のある交差点で右折するため、交差点の中で止まっています。対向車線では大型トラックが右折待ちで止まっていて、その横の車線がトラックの陰になって見通せません。",
  "q": [
   "トラックの横から直進してくる二輪車がいるかもしれないので、見通しがきくまで待つ。",
   "対向車線を直進してくる車が近づいていて、自分が右折するとその車がブレーキをかけることになるが、自分の車が先に交差点に入っているので右折する。",
   "右折した先の横断歩道を渡る人がいるかもしれないので、横断歩道の手前で止まれるように速度を落として進む。"
  ],
  "ex": "絵の①③は、この後に起こり得る危険の例です",
  "a": [
   {
    "n": "1",
    "ok": true,
    "t": "右折しようとするときは、対向車線を直進する二輪車が見えにくくなることがあります。絵では、トラックの陰から直進の二輪車が出てきています。見通しがきくまで待ちます。",
    "r": "教則 第5章第7節1(1)"
   },
   {
    "n": "",
    "ok": false,
    "t": "右折しようとする場合に、直進か左折をする車があるときは、自分の車が先に交差点に入っていても、その進行を妨げてはいけません。",
    "r": "教則 第5章第7節2(5)"
   },
   {
    "n": "3",
    "ok": true,
    "t": "横断歩道に近づいたときは、横断する人がいないことが明らかな場合のほかは、その手前で停止できるように速度を落として進まなければなりません。絵のように横断している人や横断しようとしている人がいるときは、横断歩道の手前で一時停止をして道を譲らなければなりません。",
    "r": "教則 第5章第3節2(2)"
   }
  ],
  "qImg": "images/hazard/HZ-002-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-002-a.jpg\" style=\"width:400px\"><div style=\"position:absolute;left:10px;top:10px;width:130px;height:130px;border:3px solid #FFD34D;border-radius:8px;background:url(images/hazard/HZ-002-z.jpg) no-repeat;background-size:666px 499px;background-position:-333px -146px\"></div><div style=\"position:absolute;left:10px;top:146px;background:#FFD34D;color:#17324a;font-weight:900;font-size:11px;padding:1px 6px;border-radius:6px;line-height:1.35\">①を拡大<br><span style=\"font-weight:700\">点線・うすい所＝トラックの陰で見えない部分</span></div>",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 356\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"296\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"356\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"151.5\" y=\"-32.9\" width=\"69.1\" height=\"361.8\" fill=\"#6E747C\"/><rect x=\"-1152.6\" y=\"102.0\" width=\"2631.1\" height=\"154.6\" fill=\"#6E747C\"/><path d=\"M174.5 328.9V256.5\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M174.5 102.0V-32.9\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M197.5 328.9V256.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M197.5 66.4V-32.9\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M151.5 328.9V256.5M220.5 328.9V256.5\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><path d=\"M151.5 102.0V-32.9M220.5 102.0V-32.9\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><path d=\"M-1152.6 179.2H112.0\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M-1152.6 202.3H112.0\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M-1152.6 156.2H112.0\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M-1152.6 225.3H112.0\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M-1152.6 133.2H112.0\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M260.0 179.2H1478.5\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M260.0 202.3H1478.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M260.0 156.2H1478.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M260.0 225.3H1478.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M260.0 133.2H1478.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M-1152.6 248.3H112.0\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M-1152.6 110.2H112.0\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M260.0 248.3H1478.5\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M260.0 110.2H1478.5\" stroke=\"#fff\" stroke-width=\"1.2\"/><rect x=\"153.8\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"160.3\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"166.9\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"173.5\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"180.1\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"186.7\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"193.2\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"199.8\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"206.4\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"213.0\" y=\"261.8\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"152.1\" y=\"292.1\" width=\"22.4\" height=\"3.0\" fill=\"#fff\"/><rect x=\"153.8\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"160.3\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"166.9\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"173.5\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"180.1\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"186.7\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"193.2\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"199.8\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"206.4\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"213.0\" y=\"71.7\" width=\"3.3\" height=\"25.0\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"250.6\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"244.0\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"237.5\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"230.9\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"224.3\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"217.7\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"211.1\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"204.6\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"198.0\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"191.4\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"184.8\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"178.3\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"171.7\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"165.1\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"158.5\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"151.9\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"145.4\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"138.8\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"132.2\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"125.6\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"119.1\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"112.5\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"228.4\" y=\"105.9\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"250.6\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"244.0\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"237.5\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"230.9\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"224.3\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"217.7\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"211.1\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"204.6\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"198.0\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"191.4\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"184.8\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"178.3\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"171.7\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"165.1\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"158.5\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"151.9\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"145.4\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"138.8\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"132.2\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"125.6\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"119.1\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"112.5\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"118.6\" y=\"105.9\" width=\"25.0\" height=\"3.3\" fill=\"#F2F3F5\"/><rect x=\"174.5\" y=\"63.5\" width=\"45.4\" height=\"3.0\" fill=\"#fff\"/><rect x=\"198.3\" y=\"128.3\" width=\"5.0\" height=\"13.2\" fill=\"#C8372D\" stroke=\"#fff\" stroke-width=\"1.2\" rx=\"2\"/><polygon points=\"194.1,157.9 263.6,-32.9 190.0,-32.9 177.9,98.7 194.1,98.7 177.9,157.9\" fill=\"#141820\" opacity=\".55\"/><path d=\"M165.3,236.8L263.6,-32.9\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><path d=\"M165.3,236.8L190.0,-32.9\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><rect x=\"177.9\" y=\"98.7\" width=\"16.1\" height=\"59.2\" fill=\"#EEF1F4\" stroke=\"#17324a\" stroke-width=\"1.4\" rx=\"2\"/><text x=\"186.0\" y=\"128.3\" font-size=\"10\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\" dominant-baseline=\"middle\" transform=\"rotate(-90 186.0 128.3)\">トラック</text><path d=\"M200.8 3.3V207.2\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><path d=\"M210.3 90.1V114.5\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><g transform=\"translate(200.8 134.8) scale(13.81)\" fill=\"none\"><path d=\"M0 -1.0L0 -0.5\" stroke=\"#16191d\" stroke-width=\"0.2\" stroke-linecap=\"round\"/><path d=\"M0 0.6L0 1.02\" stroke=\"#16191d\" stroke-width=\"0.2\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-0.45\" rx=\"0.2\" ry=\"0.4\" fill=\"#30363d\"/><ellipse cx=\"0\" cy=\"0.35\" rx=\"0.23\" ry=\"0.42\" fill=\"#E0402F\" stroke=\"#17324a\" stroke-width=\"0.04\"/><path d=\"M-0.42 0.5L0.42 0.5\" stroke=\"#16191d\" stroke-width=\"0.1\" stroke-linecap=\"round\"/><ellipse cx=\"-0.46\" cy=\"0.4\" rx=\"0.08\" ry=\"0.05\" fill=\"#16191d\"/><ellipse cx=\"0.46\" cy=\"0.4\" rx=\"0.08\" ry=\"0.05\" fill=\"#16191d\"/><ellipse cx=\"0\" cy=\"0.74\" rx=\"0.13\" ry=\"0.09\" fill=\"#FFF6C8\" stroke=\"#17324a\" stroke-width=\"0.04\"/><path d=\"M-0.27 -0.1L-0.38 0.44\" stroke=\"#F5B700\" stroke-width=\"0.14\" stroke-linecap=\"round\"/><path d=\"M0.27 -0.1L0.38 0.44\" stroke=\"#F5B700\" stroke-width=\"0.14\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-0.16\" rx=\"0.36\" ry=\"0.22\" fill=\"#F5B700\" stroke=\"#17324a\" stroke-width=\"0.04\"/><ellipse cx=\"0\" cy=\"-0.04\" rx=\"0.19\" ry=\"0.21\" fill=\"#F2F3F5\" stroke=\"#17324a\" stroke-width=\"0.05\"/></g><rect x=\"204.7\" y=\"59.2\" width=\"11.2\" height=\"28.9\" fill=\"#C9D2DB\" stroke=\"#fff\" stroke-width=\"1.4\" rx=\"2\"/><circle cx=\"230.1\" cy=\"128.3\" r=\"4\" fill=\"#D9534F\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M230.1 134.2V150.6\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><circle cx=\"174.5\" cy=\"179.2\" r=\"3\" fill=\"#FFD34D\"/><path d=\"M225.8 177.6V157.9\" stroke=\"#fff\" stroke-width=\"3.5\"/><path d=\"M167.6,222.3 L173.0,203.4 L173.8,200.9 L174.8,198.4 L175.8,196.0 L177.0,193.6 L178.3,191.3 L179.8,189.1 L181.3,187.0 L183.0,184.9 L184.8,182.9 L186.7,181.1 L188.7,179.3 L190.8,177.7 L192.9,176.1 L195.2,174.7 L197.5,173.4 L199.9,172.2 L202.3,171.2 L204.8,170.3 L207.3,169.5 L209.9,168.9 L212.5,168.4 L215.1,168.0 L217.8,167.8 L220.4,167.7 L278.1,167.7\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(16.0 165.3 236.8)\"><rect x=\"156.7\" y=\"225.0\" width=\"11.8\" height=\"30.9\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"165.3\" cy=\"236.8\" r=\"2\" fill=\"#FFD34D\"/><text x=\"243.2\" y=\"23.0\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">← 見えない所</text><path d=\"M214.9 72.4L244.9 72.4\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"244.9\" cy=\"72.4\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"244.9\" y=\"76.4\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">2</text><text x=\"255.9\" y=\"76.4\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">直進してくる車</text><path d=\"M203.1 134.2L241.1 112.19999999999999\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"241.1\" cy=\"112.19999999999999\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"241.1\" y=\"116.19999999999999\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">1</text><text x=\"252.1\" y=\"116.19999999999999\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">直進の二輪車</text><path d=\"M230.1 128.3L258.1 150.3\" stroke=\"#fff\" stroke-width=\"1\"/><circle cx=\"258.1\" cy=\"150.3\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"258.1\" y=\"154.3\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">3</text><text x=\"269.1\" y=\"154.3\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">横断する人</text><text x=\"147.2\" y=\"246.7\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text></g><rect x=\"4\" y=\"300\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"315\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">暗い所：トラックの陰で見えない所（二輪車の後ろ側も隠れている）。</text><text x=\"10\" y=\"330\" font-size=\"9.8\" font-weight=\"800\" fill=\"#17324a\">青い点線：二輪車が通り、直進車が来ないのを確かめ、中心のすぐ内側を徐行。</text><text x=\"10\" y=\"345\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">横断歩道に人がいたら手前（白い線）で一時停止し、渡り終えてから進む。</text></svg>",
  "checked": false
 },
 {
  "id": "HZ-003",
  "st": "片側1車線の道路を走っています。前方の左側で道路工事をしていて、対向車線から車が近づいています。",
  "q": [
   "工事の場所が進路の前方にある。対向車が近づいているので、工事の手前で一時停止か減速をして、対向車を先に通す。",
   "対向車が通り過ぎ、安全が確かめられたら、工事の柵を避けるために中央線を越えて通行してよい。",
   "柵との安全な間隔を取れる位置よりもさらに右に寄り、対向車線の真ん中を通る。"
  ],
  "ex": "",
  "a": [
   {
    "n": "1",
    "ok": true,
    "t": "進路の前に障害物があるときは、あらかじめ一時停止か減速をして、反対方向からの車に道を譲ります。",
    "r": "教則 第5章第6節5(2)"
   },
   {
    "n": "2",
    "ok": true,
    "t": "絵では、柵の右端から中央線までが車の幅より狭くなっています。工事などのため左側の部分だけでは通るのに十分な幅がないときは、道路の中央から右の部分にはみ出して通ることができます。",
    "r": "教則 第5章第2節1(2)"
   },
   {
    "n": "3",
    "ok": false,
    "t": "はみ出してよいときでも、はみ出し方はできるだけ少なくしなければなりません。柵との安全な間隔を取れる位置より右に出るのは、はみ出しすぎです。",
    "r": "教則 第5章第2節1"
   }
  ],
  "qImg": "images/hazard/HZ-003-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-003-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 440\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"380\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"440\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"159.8\" y=\"-32.8\" width=\"52.4\" height=\"445.5\" fill=\"#6E747C\"/><path d=\"M189.3 412.8V-32.8\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M159.8 412.8V-32.8M212.2 412.8V-32.8\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"159.8\" y=\"157.2\" width=\"20.0\" height=\"78.6\" fill=\"#8A7F70\" stroke=\"#FFD34D\" stroke-width=\"2.2\"/><text x=\"169.8\" y=\"196.6\" font-size=\"10.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\" dominant-baseline=\"middle\" transform=\"rotate(-90 169.8 196.6)\">工事中</text><circle cx=\"162.1\" cy=\"301.4\" r=\"2.6\" fill=\"#F97316\" stroke=\"#fff\" stroke-width=\".8\"/><circle cx=\"165.6\" cy=\"288.3\" r=\"2.6\" fill=\"#F97316\" stroke=\"#fff\" stroke-width=\".8\"/><circle cx=\"169.2\" cy=\"275.2\" r=\"2.6\" fill=\"#F97316\" stroke=\"#fff\" stroke-width=\".8\"/><circle cx=\"172.7\" cy=\"262.1\" r=\"2.6\" fill=\"#F97316\" stroke=\"#fff\" stroke-width=\".8\"/><circle cx=\"176.2\" cy=\"249.0\" r=\"2.6\" fill=\"#F97316\" stroke=\"#fff\" stroke-width=\".8\"/><circle cx=\"179.8\" cy=\"235.9\" r=\"2.6\" fill=\"#F97316\" stroke=\"#fff\" stroke-width=\".8\"/><rect x=\"195.2\" y=\"10.5\" width=\"11.1\" height=\"28.8\" fill=\"#C9D2DB\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><path d=\"M200.7 43.2V104.8\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><g transform=\"rotate(0 192.2 219.5)\"><rect x=\"186.3\" y=\"204.1\" width=\"11.8\" height=\"30.8\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"1.4\" stroke-dasharray=\"3 2\" rx=\"3\"/></g><path d=\"M173.2,342.0 L173.2,314.5 L192.2,249.0 L192.2,144.1 L173.9,72.1\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 175.8 353.8)\"><rect x=\"167.3\" y=\"342.0\" width=\"11.8\" height=\"30.8\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"175.8\" cy=\"353.8\" r=\"2\" fill=\"#FFD34D\"/><rect x=\"194.8\" y=\"164.8\" width=\"11.8\" height=\"30.8\" fill=\"none\" stroke=\"#FF6B6B\" stroke-width=\"1.8\" stroke-dasharray=\"3 2\" rx=\"3\"/><path d=\"M196.7 176.2l8 8m0 -8l-8 8\" stroke=\"#FF6B6B\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><text x=\"156.8\" y=\"363.6\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text><path d=\"M200.7 26.2L228.7 26.2\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"228.7\" cy=\"26.2\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"228.7\" y=\"30.2\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">1</text><text x=\"239.7\" y=\"30.2\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">対向車が先に通る</text><path d=\"M183.1 226.7L125.1 244.7\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"125.1\" cy=\"244.7\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"125.1\" y=\"248.7\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">2</text><path d=\"M206.6 180.2L232.6 180.2\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"232.6\" cy=\"180.2\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"232.6\" y=\"184.2\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">3</text><text x=\"243.6\" y=\"184.2\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">はみ出しすぎ</text><text x=\"215.8\" y=\"231.9\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">対向車が通ったあと</text></g><rect x=\"4\" y=\"384\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"399\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">①工事の手前で一時停止か減速をして、対向車に道を譲る。</text><text x=\"10\" y=\"414\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">②左側だけで通れないときは、中央から右にはみ出してよい。</text><text x=\"10\" y=\"429\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">③はみ出し方は、できるだけ少なくする。</text></svg>",
  "checked": false
 },
 {
  "id": "HZ-004",
  "st": "片側1車線の道路を時速30キロメートルで走っています。前方の左端に車が止まっていて、対向車線から車が近づいています。",
  "q": [
   "ドアが開きかけているなどの危険はまだないが、自分の車が近づいていることを知らせるため、警音器を鳴らしながら横を通る。",
   "白い車の窓から分かる様子から、急にドアが開くことも考えて、速度を落として進む。",
   "止まっている車を避けるため右に進路を変えようとするときは、その約3秒前に右の方向指示器で合図をする。"
  ],
  "ex": "",
  "a": [
   {
    "n": "1",
    "ok": false,
    "t": "警音器を鳴らさなければならないのは「警笛鳴らせ」の標識の場所や、「警笛区間」の中の見通しのきかない交差点などを通るときです。危険を避けるためやむを得ないときは鳴らせますが、それ以外は鳴らしてはいけません。",
    "r": "教則 第5章第5節1(5)"
   },
   {
    "n": "2",
    "ok": true,
    "t": "白い車は運転席に人が乗っています。止まっている車のそばを通るときは、急にドアが開いたり、車の陰から人が出てきたりすることがあるので注意します。",
    "r": "教則 第5章第3節1(5)"
   },
   {
    "n": "3",
    "ok": true,
    "t": "同じ向きに進みながら進路を右に変えるときは、変えようとする約3秒前に合図をします。先に後ろなどの安全を確かめてから合図をします。右折の合図（交差点の手前30メートル）とは違います。",
    "r": "教則 第5章第5節1(1)"
   }
  ],
  "qImg": "images/hazard/HZ-004-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-004-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 410\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"350\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"410\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"158.0\" y=\"-35.0\" width=\"56.0\" height=\"420.0\" fill=\"#6E747C\"/><path d=\"M189.5 385.0V-35.0\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M158.0 385.0V-35.0M214.0 385.0V-35.0\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"158.7\" y=\"158.2\" width=\"11.9\" height=\"30.8\" fill=\"#F2F3F5\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><rect x=\"195.8\" y=\"11.2\" width=\"11.9\" height=\"30.8\" fill=\"#C9D2DB\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><path d=\"M201.8 46.2V119.0\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><path d=\"M173.8,309.4 L173.8,273.0 L183.2,231.0 L183.2,206.5\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 176.6 322.0)\"><rect x=\"167.4\" y=\"309.4\" width=\"12.6\" height=\"32.9\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"176.6\" cy=\"322.0\" r=\"2\" fill=\"#FFD34D\"/><path d=\"M170.6,166.6L177.2,173.6\" stroke=\"#FF6B6B\" stroke-width=\"3\" stroke-linecap=\"round\"/><text x=\"154.8\" y=\"332.5\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text><path d=\"M167.4 313.6L133.4 299.6\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"133.4\" cy=\"299.6\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"133.4\" y=\"303.6\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">1</text><path d=\"M158.7 171.5L124.69999999999999 155.5\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"124.69999999999999\" cy=\"155.5\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"124.69999999999999\" y=\"159.5\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">2</text><path d=\"M180.1 312.2L226.1 302.2\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"226.1\" cy=\"302.2\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"226.1\" y=\"306.2\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">3</text><text x=\"237.1\" y=\"306.2\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">右の合図</text><text x=\"154.8\" y=\"191.8\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">止まっている車</text><text x=\"217.8\" y=\"30.8\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">対向車</text><text x=\"217.8\" y=\"200.2\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">ドアの動きに注意</text></g><rect x=\"4\" y=\"354\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"369\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">①この場面では、近づくのを知らせるために警音器を鳴らさない。</text><text x=\"10\" y=\"384\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">②急にドアが開くことがある。速度を落とし、危ないときは手前で待つ。</text><text x=\"10\" y=\"399\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">③後ろなどの安全を確かめ、右に進路を変える約3秒前に合図をする。</text></svg>",
  "checked": false
 },
 {
  "id": "HZ-005",
  "st": "片側1車線の道路を走っています。前方の左側の路側帯を、人が同じ向きに歩いています。対向車線から車が近づいています。",
  "q": [
   "歩く人のそばを通るとき、対向車との行き違いで歩く人との安全な間隔が取れないときは、徐行して安全を確かめながら通る。",
   "対向車との間隔を取るため、歩く人がまだいない手前の路側帯に左の車輪を入れ、そのまま道路に沿って進む。",
   "歩く人との間隔が取れても、そのままでは対向車との安全な間隔を保てないときは、速度を落とし、必要なら手前で止まってから行き違う。"
  ],
  "ex": "",
  "a": [
   {
    "n": "1",
    "ok": true,
    "t": "歩行者のそばを通るときは、安全な間隔を空けるか、徐行しなければなりません。徐行しても安全に通れないときは、止まって待ちます。",
    "r": "教則 第5章第3節1(1)"
   },
   {
    "n": "2",
    "ok": false,
    "t": "車は路側帯を通ってはいけません。道路に面した場所に出入りするために横切るときなどは別ですが、この場面は当たりません。",
    "r": "教則 第5章第2節7(2)"
   },
   {
    "n": "3",
    "ok": true,
    "t": "対向車と行き違うときは、安全な間隔を保つようにします。保てないときは速度を落とし、必要なら止まって待ちます。",
    "r": "教則 第5章第6節5(1)"
   }
  ],
  "qImg": "images/hazard/HZ-005-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-005-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 390\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"330\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"390\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"147.2\" y=\"-48.5\" width=\"77.6\" height=\"427.1\" fill=\"#6E747C\"/><path d=\"M190.9 378.5V-48.5\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M154.9 378.5V-48.5\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M147.2 378.5V-48.5M224.8 378.5V-48.5\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"-241.1\" y=\"-48.5\" width=\"388.2\" height=\"427.1\" fill=\"#9FC08E\"/><rect x=\"199.6\" y=\"44.6\" width=\"16.5\" height=\"42.7\" fill=\"#C9D2DB\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><path d=\"M207.8 93.2V174.7\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><circle cx=\"150.6\" cy=\"126.2\" r=\"4\" fill=\"#D9534F\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M150.6,118.4L150.6,95.1\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><g transform=\"rotate(0 167.1 126.2)\"><rect x=\"158.3\" y=\"103.4\" width=\"17.5\" height=\"45.6\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"1.4\" stroke-dasharray=\"3 2\" rx=\"3\"/></g><path d=\"M167.1,273.7 L167.1,228.1\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 171.0 291.2)\"><rect x=\"158.3\" y=\"273.7\" width=\"17.5\" height=\"45.6\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"171.0\" cy=\"291.2\" r=\"2\" fill=\"#FFD34D\"/><rect x=\"148.1\" y=\"156.8\" width=\"17.5\" height=\"45.6\" fill=\"none\" stroke=\"#FF6B6B\" stroke-width=\"1.8\" stroke-dasharray=\"3 2\" rx=\"3\"/><path d=\"M152.9 175.6l8 8m0 -8l-8 8\" stroke=\"#FF6B6B\" stroke-width=\"2.4\" stroke-linecap=\"round\"/><path d=\"M152.5 126.2H158.3M152.5 122.2v8M158.3 122.2v8\" stroke=\"#FFD34D\" stroke-width=\"1.8\"/><text x=\"140.9\" y=\"305.7\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text><path d=\"M158.3 126.2L192.3 104.2\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"192.3\" cy=\"104.2\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"192.3\" y=\"108.2\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">1</text><path d=\"M148.6 179.6L124.6 163.6\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"124.6\" cy=\"163.6\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"124.6\" y=\"167.6\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">2</text><path d=\"M207.8 67.9L239.8 67.9\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"239.8\" cy=\"67.9\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"239.8\" y=\"71.9\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">3</text><text x=\"250.8\" y=\"71.9\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">対向車</text><text x=\"140.9\" y=\"194.1\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">路側帯に</text><text x=\"140.9\" y=\"209.6\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">車輪を入れない</text><text x=\"143.8\" y=\"43.7\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">路側帯</text><text x=\"140.9\" y=\"126.2\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">歩く人</text></g><rect x=\"4\" y=\"334\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"349\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">①歩く人との安全な間隔を空ける。空けられないときは徐行する。</text><text x=\"10\" y=\"364\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">②車は、路側帯を通ってはいけない。</text><text x=\"10\" y=\"379\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">③対向車との安全な間隔が保てないときは、必要なら止まって待つ。</text></svg>",
  "checked": false
 },
 {
  "id": "HZ-006",
  "st": "片側2車線の道路の右側の車線を、時速30キロメートルで進んでいます。左側の車線では、車が止まっています。",
  "q": [
   "左側の車線の車は、横断する人がいなくても止まっていることがあるので、そのままの速度で横断歩道を通り過ぎる。",
   "止まっている車の前から人が横断してくるかもしれないので、その車の前に出る前に、横断歩道の手前で一時停止し、安全を確かめてから進む。",
   "横断歩道の手前で止まっている車の横を、一時停止をしないで通り抜けて、早く横断歩道を通り過ぎる。"
  ],
  "ex": "絵の②は、この後に起こり得る危険の例です",
  "a": [
   {
    "n": "",
    "ok": false,
    "t": "横断歩道やその手前で止まっている車があるときは、そのそばを通って前方に出る前に一時停止をしなければなりません。",
    "r": "教則 第5章第3節2(3)"
   },
   {
    "n": "2",
    "ok": true,
    "t": "絵のように、止まっている車の陰から人が横断してくることがあります。そのそばを通って前方に出る前に一時停止をしなければなりません。横断しようとしている人がいるときは、道を譲らなければなりません。",
    "r": "教則 第5章第3節2(3)・2(2)"
   },
   {
    "n": "",
    "ok": false,
    "t": "横断歩道やその手前で止まっている車があるときは、そのそばを通って前方に出る前に一時停止をしなければなりません。一時停止をしないで通り抜けることはできません。",
    "r": "教則 第5章第3節2(3)"
   }
  ],
  "qImg": "images/hazard/HZ-006-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-006-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 300\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"240\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"300\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"136.6\" y=\"-35.3\" width=\"98.8\" height=\"310.6\" fill=\"#6E747C\"/><path d=\"M186.0 275.3V-35.3\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M161.3 275.3V-35.3\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M210.7 275.3V-35.3\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"5 4\"/><path d=\"M136.6 275.3V-35.3M235.4 275.3V-35.3\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"139.1\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"146.1\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"153.2\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"160.2\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"167.3\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"174.4\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"181.4\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"188.5\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"195.5\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"202.6\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"209.6\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"216.7\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"223.8\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"230.8\" y=\"52.9\" width=\"3.5\" height=\"28.2\" fill=\"#F2F3F5\"/><rect x=\"192.0\" y=\"-70.6\" width=\"12.7\" height=\"31.8\" fill=\"#C9D2DB\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><circle cx=\"151.1\" cy=\"75.5\" r=\"4\" fill=\"#D9534F\" stroke=\"#fff\" stroke-width=\"1.2\"/><polygon points=\"154.9,88.9 133.5,-35.3 86.8,-35.3 142.9,120.0 142.9,88.9 154.9,120.0\" fill=\"#141820\" opacity=\".55\"/><path d=\"M176.1,211.8L133.5,-35.3\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><path d=\"M176.1,211.8L86.8,-35.3\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><rect x=\"142.9\" y=\"88.9\" width=\"12.0\" height=\"31.1\" fill=\"#F2F3F5\" stroke=\"#17324a\" stroke-width=\"1.4\" rx=\"2\"/><text x=\"148.9\" y=\"104.5\" font-size=\"10\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\" dominant-baseline=\"middle\" transform=\"rotate(-90 148.9 104.5)\">車</text><path d=\"M155.3,75.5L168.0,75.5\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><path d=\"M162.4 94.6H184.9\" stroke=\"#FFD34D\" stroke-width=\"2.5\" stroke-dasharray=\"4 3\"/><text x=\"188.9\" y=\"98.6\" font-size=\"10.5\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">一時停止の目安</text><path d=\"M176.1,199.1 L176.1,97.4\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 176.1 211.8)\"><rect x=\"166.9\" y=\"199.1\" width=\"12.7\" height=\"33.2\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"176.1\" cy=\"211.8\" r=\"2\" fill=\"#FFD34D\"/><text x=\"148.2\" y=\"38.8\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">見えない所 →</text><path d=\"M151.1 75.5L175.1 49.5\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"175.1\" cy=\"49.5\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"175.1\" y=\"53.5\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">2</text><text x=\"186.1\" y=\"53.5\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">車の前から出てくる人</text><text x=\"168.0\" y=\"222.4\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text></g><rect x=\"4\" y=\"244\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"259\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">暗い所：止まっている車の陰で見えない所（横断歩道の上も見えない）。</text><text x=\"10\" y=\"274\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">止まっている車のそばを通って前に出る前に、横断歩道の手前で一時停止。</text><text x=\"10\" y=\"289\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">横断する人がいれば道を譲る（黄色の点線は止まる位置の目安）。</text></svg>",
  "checked": false
 },
 {
  "id": "HZ-007",
  "st": "住宅街の、信号機のない交差点に時速20キロメートルで近づいています。左右の角には塀があり、交差する道の様子が見えません。",
  "q": [
   "左右の見通しがきかないので、交差点の手前から徐行して、左右の安全を確かめる。",
   "交差する道から来る車は見えないが、自分の車が先に交差点に入れそうなので、速度を上げて通り過ぎる。",
   "見通しがきかないので、警音器を鳴らして自分の車が来ることを知らせ、そのままの速度で交差点に入る。"
  ],
  "ex": "絵の①は、この後に起こり得る危険の例です",
  "a": [
   {
    "n": "1",
    "ok": true,
    "t": "左右の見通しがきかない交差点（信号機などによる交通整理が行われている場合や優先道路を通行している場合を除きます）を通行するときは、徐行しなければなりません。絵のように、塀の陰から人が出てくることがあります。",
    "r": "教則 第5章第4節4(2)"
   },
   {
    "n": "",
    "ok": false,
    "t": "自分の車が先に入れそうでも、左右の見通しがきかない交差点を通行するときは、徐行しなければなりません。",
    "r": "教則 第5章第4節4(2)"
   },
   {
    "n": "",
    "ok": false,
    "t": "警音器は「警笛鳴らせ」の標識がある場所などを通るときや、危険を避けるためやむを得ない場合のほかは、鳴らしてはいけません。この交差点では、徐行しなければなりません。",
    "r": "教則 第5章第5節1(5)・第5章第4節4(2)"
   }
  ],
  "qImg": "images/hazard/HZ-007-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-007-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 300\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"240\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"300\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"166.0\" y=\"-40.0\" width=\"40.0\" height=\"320.0\" fill=\"#6E747C\"/><rect x=\"-1414.0\" y=\"72.0\" width=\"3200.0\" height=\"40.0\" fill=\"#6E747C\"/><path d=\"M166.0 280.0V112.0M206.0 280.0V112.0\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><path d=\"M166.0 72.0V-40.0M206.0 72.0V-40.0\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"160.8\" y=\"112.0\" width=\"2.4\" height=\"176.0\" fill=\"#B8B1A3\"/><rect x=\"208.8\" y=\"112.0\" width=\"2.4\" height=\"176.0\" fill=\"#B8B1A3\"/><rect x=\"26.0\" y=\"70.8\" width=\"136.0\" height=\"2.4\" fill=\"#B8B1A3\"/><rect x=\"210.0\" y=\"70.8\" width=\"136.0\" height=\"2.4\" fill=\"#B8B1A3\"/><rect x=\"160.8\" y=\"-152.0\" width=\"2.4\" height=\"224.0\" fill=\"#B8B1A3\"/><rect x=\"208.8\" y=\"-152.0\" width=\"2.4\" height=\"224.0\" fill=\"#B8B1A3\"/><polygon points=\"162.0,112.0 132.2,-40.0 -1414.0,-40.0 -1414.0,112.0\" fill=\"#141820\" opacity=\".5\"/><path d=\"M180.8,208.0L132.2,-40.0\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><polygon points=\"210.0,112.0 256.2,-40.0 1786.0,-40.0 1786.0,112.0\" fill=\"#141820\" opacity=\".5\"/><path d=\"M180.8,208.0L256.2,-40.0\" stroke=\"#fff\" stroke-width=\"1\" stroke-dasharray=\"3 3\" opacity=\".8\"/><circle cx=\"163.6\" cy=\"96.0\" r=\"4\" fill=\"#D9534F\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M168.0,96.0L181.2,96.0\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><path d=\"M167.6 118.4H188.4\" stroke=\"#FFD34D\" stroke-width=\"2.5\" stroke-dasharray=\"4 3\"/><text x=\"192.4\" y=\"122.4\" font-size=\"10.5\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">徐行して左右を確かめる</text><path d=\"M178.0,193.6 L178.0,123.2\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 180.8 208.0)\"><rect x=\"170.4\" y=\"193.6\" width=\"14.4\" height=\"37.6\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"180.8\" cy=\"208.0\" r=\"2\" fill=\"#FFD34D\"/><text x=\"106.0\" y=\"94.4\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">見えない所</text><text x=\"266.0\" y=\"94.4\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"middle\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">見えない所</text><path d=\"M163.6 96.0L193.6 52.0\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"193.6\" cy=\"52.0\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"193.6\" y=\"56.0\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">1</text><text x=\"204.6\" y=\"56.0\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">塀の陰から出てくる人</text><text x=\"171.6\" y=\"220.0\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text></g><rect x=\"4\" y=\"244\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"259\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">暗い所：塀の陰で見えない所（左右から来る人や車が見えない）。</text><text x=\"10\" y=\"274\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">この交差点では、徐行しなければならない。</text><text x=\"10\" y=\"289\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">警音器は、標識の場所や、危険を避けるためやむを得ない場合のほかは鳴らさない。</text></svg>",
  "checked": true
 },
 {
  "id": "HZ-008",
  "st": "信号機のない踏切に近づいています。踏切の向こう側では、前の車が踏切を出たすぐ先で止まっていて、その先も車が詰まっています。",
  "q": [
   "前の車に続いて通過するので、一時停止をしないで、そのまま踏切に入る。",
   "踏切の向こう側は詰まっているが、少しずつ進めば通れるので、踏切に入って待つ。",
   "停止線の手前で一時停止して左右の安全を確かめ、踏切の向こう側に自分の車全体が入れる余地ができるまで、停止線の手前で待つ。"
  ],
  "ex": "絵の①は、注意して見るべき所の例です",
  "a": [
   {
    "n": "",
    "ok": false,
    "t": "前の車に続いて通過するときでも、一時停止をし、安全を確かめなければなりません。",
    "r": "教則 第6章第1節1(4)"
   },
   {
    "n": "",
    "ok": false,
    "t": "踏切の向こう側が混雑しているため、そのまま進むと踏切内で動きがとれなくなるおそれがあるときは、入ってはいけません。",
    "r": "教則 第6章第1節1(4)"
   },
   {
    "n": "1",
    "ok": true,
    "t": "踏切を通過しようとするときは、その直前（停止線があるときは、その直前）で一時停止をし、自分の目と耳で左右の安全を確かめなければなりません。向こう側が混雑していて踏切内で動きがとれなくなるおそれがあるときは、入ってはいけません。この絵では余地がないので、踏切に入らず停止線の手前で待ちます。",
    "r": "教則 第6章第1節1(1)・(4)"
   }
  ],
  "qImg": "images/hazard/HZ-008-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-008-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 300\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"240\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"300\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"167.1\" y=\"-31.6\" width=\"37.9\" height=\"303.2\" fill=\"#6E747C\"/><path d=\"M186.0 271.6V-31.6\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M167.1 271.6V-31.6M204.9 271.6V-31.6\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"-1077.2\" y=\"101.1\" width=\"2526.3\" height=\"25.3\" fill=\"#8C857A\"/><rect x=\"167.1\" y=\"101.1\" width=\"37.9\" height=\"25.3\" fill=\"#5E646B\"/><rect x=\"-1077.2\" y=\"117.8\" width=\"2526.3\" height=\"0.9\" fill=\"#D8DCE0\"/><rect x=\"-1077.2\" y=\"108.7\" width=\"2526.3\" height=\"0.9\" fill=\"#D8DCE0\"/><rect x=\"167.7\" y=\"138.9\" width=\"18.3\" height=\"2.8\" fill=\"#fff\"/><rect x=\"171.2\" y=\"31.6\" width=\"10.7\" height=\"27.8\" fill=\"#F2F3F5\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><rect x=\"171.2\" y=\"66.9\" width=\"10.7\" height=\"27.8\" fill=\"#F2F3F5\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><path d=\"M176.5,203.4 L176.5,146.5\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 178.7 214.7)\"><rect x=\"170.5\" y=\"203.4\" width=\"11.4\" height=\"29.7\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"178.7\" cy=\"214.7\" r=\"2\" fill=\"#FFD34D\"/><text x=\"207.5\" y=\"113.7\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">踏切</text><path d=\"M176.5 99.2L202.5 87.2\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"202.5\" cy=\"87.2\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"202.5\" y=\"91.2\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">1</text><text x=\"213.5\" y=\"91.2\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">踏切の向こうに入る余地がない</text><text x=\"170.8\" y=\"224.2\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text></g><rect x=\"4\" y=\"244\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"259\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">停止線の手前で一時停止し、自分の目と耳で左右の安全を確かめる。</text><text x=\"10\" y=\"274\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">前の車に続くときも一時停止。向こう側が詰まっていて、</text><text x=\"10\" y=\"289\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">踏切の中で動けなくなるおそれがあるときは、踏切に入らない。</text></svg>",
  "checked": true
 },
 {
  "id": "HZ-009",
  "st": "信号機のある交差点を、青信号で左折しようとしています。左折した先の横断歩道の近くに、人が立っています。",
  "q": [
   "あらかじめできるだけ道路の左端に寄り、交差点の側端に沿って徐行しながら左折する。",
   "左折した先の横断歩道を人が渡ろうとしていたら、横断歩道の手前で一時停止して、人が渡り終えるのを待つ。",
   "信号が青なので、人が渡り始める前に、速度を上げて先に左折する。"
  ],
  "ex": "絵の②は、この後に起こり得る危険の例です",
  "a": [
   {
    "n": "",
    "ok": true,
    "t": "左折しようとするときは、あらかじめできるだけ道路の左端に寄り、交差点の側端に沿って徐行しながら通行しなければなりません。",
    "r": "教則 第5章第7節2(1)"
   },
   {
    "n": "2",
    "ok": true,
    "t": "絵のように、横断歩道を横断している人や横断しようとしている人がいるときは、横断歩道の手前で一時停止をして道を譲らなければなりません。",
    "r": "教則 第5章第3節2(2)"
   },
   {
    "n": "",
    "ok": false,
    "t": "左折するときは、交差点の側端に沿って徐行しながら通行しなければなりません。横断しようとしている人がいるときは、横断歩道の手前で一時停止をして道を譲らなければなりません。",
    "r": "教則 第5章第7節2(1)・第5章第3節2(2)"
   }
  ],
  "qImg": "images/hazard/HZ-009-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-009-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 300\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"240\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"300\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"161.3\" y=\"-35.3\" width=\"49.4\" height=\"310.6\" fill=\"#6E747C\"/><rect x=\"-1238.1\" y=\"42.4\" width=\"2823.5\" height=\"70.6\" fill=\"#6E747C\"/><path d=\"M186.0 275.3V112.9\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M186.0 42.4V-35.3\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M161.3 275.3V112.9M210.7 275.3V112.9\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><path d=\"M161.3 42.4V-35.3M210.7 42.4V-35.3\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><path d=\"M-1238.1 77.6H118.9\" stroke=\"#fff\" stroke-width=\"1.6\"/><path d=\"M253.1 77.6H1585.4\" stroke=\"#fff\" stroke-width=\"1.6\"/><rect x=\"163.8\" y=\"9.9\" width=\"3.5\" height=\"26.8\" fill=\"#F2F3F5\"/><rect x=\"170.8\" y=\"9.9\" width=\"3.5\" height=\"26.8\" fill=\"#F2F3F5\"/><rect x=\"177.9\" y=\"9.9\" width=\"3.5\" height=\"26.8\" fill=\"#F2F3F5\"/><rect x=\"184.9\" y=\"9.9\" width=\"3.5\" height=\"26.8\" fill=\"#F2F3F5\"/><rect x=\"192.0\" y=\"9.9\" width=\"3.5\" height=\"26.8\" fill=\"#F2F3F5\"/><rect x=\"199.1\" y=\"9.9\" width=\"3.5\" height=\"26.8\" fill=\"#F2F3F5\"/><rect x=\"206.1\" y=\"9.9\" width=\"3.5\" height=\"26.8\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"106.6\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"99.5\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"92.5\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"85.4\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"78.4\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"71.3\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"64.2\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"57.2\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"50.1\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"219.2\" y=\"43.1\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"106.6\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"99.5\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"92.5\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"85.4\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"78.4\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"71.3\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"64.2\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"57.2\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"50.1\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"126.0\" y=\"43.1\" width=\"26.8\" height=\"3.5\" fill=\"#F2F3F5\"/><rect x=\"186.0\" y=\"1.1\" width=\"24.0\" height=\"3.2\" fill=\"#fff\"/><circle cx=\"139.8\" cy=\"98.8\" r=\"4\" fill=\"#D9534F\" stroke=\"#fff\" stroke-width=\"1.2\"/><path d=\"M139.8,94.6L139.8,81.9\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><circle cx=\"186.0\" cy=\"77.6\" r=\"3\" fill=\"#FFD34D\"/><path d=\"M154.2 108.7V80.5\" stroke=\"#FFD34D\" stroke-width=\"2.5\" stroke-dasharray=\"4 3\"/><text x=\"150.2\" y=\"121.7\" font-size=\"10.5\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\" text-anchor=\"end\">停止位置の目安</text><g transform=\"rotate(-19.1 166.4 100.0)\"><rect x=\"160.1\" y=\"83.4\" width=\"12.7\" height=\"33.2\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"1.4\" stroke-dasharray=\"3 2\" rx=\"3\"/></g><path d=\"M168.4,215.6 L168.4,111.5 L168.3,110.1 L168.2,108.6 L168.1,107.1 L167.9,105.7 L167.6,104.2 L167.3,102.8 L166.9,101.4 L166.4,100.0\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><g transform=\"rotate(0.0 171.2 211.8)\"><rect x=\"162.0\" y=\"199.1\" width=\"12.7\" height=\"33.2\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"171.2\" cy=\"211.8\" r=\"2\" fill=\"#FFD34D\"/><path d=\"M139.8 98.8L129.8 64.8\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"129.8\" cy=\"64.8\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"129.8\" y=\"68.8\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">2</text><text x=\"140.8\" y=\"68.8\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">横断歩道を渡る人</text><text x=\"161.6\" y=\"222.4\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text></g><rect x=\"4\" y=\"244\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"259\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">青い点線：左端に寄り、交差点の側端に沿って徐行して左折する。</text><text x=\"10\" y=\"274\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">左折した先の横断歩道を人が渡ろうとしているときは、</text><text x=\"10\" y=\"289\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">横断歩道の手前（黄色の点線は止まる位置の目安）で一時停止して道を譲る。</text></svg>",
  "checked": true
 },
 {
  "id": "HZ-010",
  "st": "黄色の中央線が引かれた片側1車線の道路を、時速30キロメートルで走っています。前の車はゆっくり走っていて、対向車は遠くに見えます。",
  "q": [
   "前の車が遅く、対向車もまだ遠いので、中央線をはみ出して前の車を追い越す。",
   "中央線をはみ出さずに、前の車が急に止まっても追突しないような車間距離をとって、ついていく。",
   "対向車が中央線をはみ出してくるかもしれないので、対向車の動きにも注意しながら進む。"
  ],
  "ex": "絵の③は、この後に起こり得る危険の例です",
  "a": [
   {
    "n": "",
    "ok": false,
    "t": "黄色の中央線は、追越しのために道路の右側部分にはみ出して通行することを禁止する標示です。標識や標示で示されているときは、追越しのために道路の右側部分にはみ出して通行してはいけません。",
    "r": "教則 第5章第6節1(4)"
   },
   {
    "n": "",
    "ok": true,
    "t": "前の車が急に止まっても、これに追突しないような安全な車間距離をとらなければなりません。",
    "r": "教則 第5章第4節2(4)"
   },
   {
    "n": "3",
    "ok": true,
    "t": "絵のように、対向車が中央線をはみ出してくることがあります。対向車と行き違うときは安全な間隔を保つようにし、道路や交通の状況に応じた安全な速度で、対向車の動きにも注意して進みます。",
    "r": "教則 第5章第6節5(1)・第4節1(3)（場面への当てはめ）"
   }
  ],
  "qImg": "images/hazard/HZ-010-q.jpg",
  "aIm": "<img src=\"images/hazard/HZ-010-a.jpg\" style=\"width:400px\">",
  "topTitle": "真上から見ると（起こり得る危険の例）",
  "topSvg": "<svg viewBox=\"0 0 372 390\" width=\"372\" style=\"border-radius:12px;display:block\"><defs><marker id=\"m\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#FFD34D\"/></marker><clipPath id=\"mc\"><rect width=\"372\" height=\"330\"/></clipPath><marker id=\"mb\" markerUnits=\"userSpaceOnUse\" markerWidth=\"12\" markerHeight=\"12\" viewBox=\"0 0 7 7\" refX=\"4\" refY=\"3.5\" orient=\"auto\"><path d=\"M0 0L7 3.5L0 7z\" fill=\"#8EC5FF\"/></marker></defs><rect width=\"372\" height=\"390\" fill=\"#D8CFBF\"/><g clip-path=\"url(#mc)\"><rect x=\"159.8\" y=\"-40.2\" width=\"52.3\" height=\"410.5\" fill=\"#6E747C\"/><path d=\"M186.0 370.2V-40.2\" stroke=\"#F5B700\" stroke-width=\"1.6\"/><path d=\"M159.8 370.2V-40.2M212.2 370.2V-40.2\" stroke=\"#E5E7EB\" stroke-width=\"1.4\"/><rect x=\"179.2\" y=\"20.9\" width=\"13.7\" height=\"35.4\" fill=\"#F4B6B6\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><rect x=\"166.3\" y=\"101.4\" width=\"13.7\" height=\"35.4\" fill=\"#F2F3F5\" stroke=\"#17324a\" stroke-width=\"1\" rx=\"2\"/><g transform=\"translate(207.7 99.8) scale(18.51)\" fill=\"none\"><ellipse cx=\"0\" cy=\"0\" rx=\"0.42\" ry=\"1.0\" fill=\"#fff\" opacity=\".22\"/><path d=\"M0 -0.9L0 -0.35\" stroke=\"#16191d\" stroke-width=\"0.1\" stroke-linecap=\"round\"/><path d=\"M0 0.4L0 0.95\" stroke=\"#16191d\" stroke-width=\"0.1\" stroke-linecap=\"round\"/><path d=\"M0 -0.4L0 0.45\" stroke=\"#2E9E6B\" stroke-width=\"0.08\" stroke-linecap=\"round\"/><path d=\"M-0.33 0.42L0.33 0.42\" stroke=\"#16191d\" stroke-width=\"0.08\" stroke-linecap=\"round\"/><rect x=\"-.17\" y=\".5\" width=\".34\" height=\".28\" rx=\".04\" fill=\"#D5DAE0\" stroke=\"#17324a\" stroke-width=\".04\"/><path d=\"M-0.24 -0.02L-0.3 0.38\" stroke=\"#F28C28\" stroke-width=\"0.11\" stroke-linecap=\"round\"/><path d=\"M0.24 -0.02L0.3 0.38\" stroke=\"#F28C28\" stroke-width=\"0.11\" stroke-linecap=\"round\"/><ellipse cx=\"0\" cy=\"-0.08\" rx=\"0.32\" ry=\"0.2\" fill=\"#F28C28\" stroke=\"#17324a\" stroke-width=\"0.04\"/><ellipse cx=\"0\" cy=\"0.02\" rx=\"0.15\" ry=\"0.18\" fill=\"#F2F3F5\" stroke=\"#17324a\" stroke-width=\"0.05\"/></g><path d=\"M207.7 121.5V146.5\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><rect x=\"179.2\" y=\"20.9\" width=\"6.8\" height=\"35.4\" fill=\"#E5484D\"/><path d=\"M173.1,283.3 L173.1,229.4\" fill=\"none\" stroke=\"#8EC5FF\" stroke-width=\"3\" stroke-dasharray=\"7 5\" stroke-linejoin=\"round\" marker-end=\"url(#mb)\"/><path d=\"M186.0,58.0C186.0,66.0 186.0,74.0 186.0,86.9\" fill=\"none\" stroke=\"#FFD34D\" stroke-width=\"2.5\" marker-end=\"url(#m)\"/><g transform=\"rotate(0.0 175.9 297.8)\"><rect x=\"165.5\" y=\"283.3\" width=\"14.5\" height=\"37.8\" fill=\"#2F6FD6\" stroke=\"#fff\" stroke-width=\"1.5\" rx=\"3\"/></g><circle cx=\"175.9\" cy=\"297.8\" r=\"2\" fill=\"#FFD34D\"/><text x=\"157.8\" y=\"120.7\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"end\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">遅い前の車</text><path d=\"M190.0 38.6L212.0 38.6\" stroke=\"#FFD34D\" stroke-width=\"1.5\"/><circle cx=\"212.0\" cy=\"38.6\" r=\"8\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"1.2\"/><text x=\"212.0\" y=\"42.6\" font-size=\"11\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"middle\">3</text><text x=\"223.0\" y=\"42.6\" font-size=\"12\" font-weight=\"900\" fill=\"#FFD34D\" stroke=\"#17324a\" stroke-width=\"2.4\" paint-order=\"stroke\">中央線をはみ出した対向車</text><text x=\"223.8\" y=\"94.2\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">自転車の追越しで</text><text x=\"223.8\" y=\"109.5\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">はみ出してくる</text><text x=\"188.4\" y=\"225.4\" font-size=\"11.5\" font-weight=\"900\" fill=\"#fff\" text-anchor=\"start\" stroke=\"#17324a\" stroke-width=\"2.6\" paint-order=\"stroke\">黄色の中央線</text><text x=\"161.9\" y=\"309.9\" font-size=\"11.5\" font-weight=\"900\" fill=\"#17324a\" text-anchor=\"end\" stroke=\"#fff\" stroke-width=\"2.6\" paint-order=\"stroke\">あなた</text></g><rect x=\"4\" y=\"334\" width=\"364\" height=\"52\" rx=\"8\" fill=\"#fff\" opacity=\".95\"/><text x=\"10\" y=\"349\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">黄色の中央線：追越しのために右側にはみ出してはいけない。</text><text x=\"10\" y=\"364\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">前の車とは、急に止まっても追突しない車間距離をとる。</text><text x=\"10\" y=\"379\" font-size=\"10.2\" font-weight=\"800\" fill=\"#17324a\">対向車がはみ出してくることもあるので、対向車の動きにも注意する。</text></svg>",
  "checked": true
 }
];
