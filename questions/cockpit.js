// 12/15 本免の型「運転席から前の窓越し」第2版（あなたの方向：カメラで視線を動かす設問・動いて種明かしの解答・真上の小窓・絵を整える）。
// 台本 "kind":"cockpit"。物は横の位置 x（m、右が＋）と道の上の位置 z（m）で置く。自分の車 keys [[時刻,速さkm/h,横の位置m]]。
// gaze [{t,t2,n,x,z,y}]＝確認の番号と円（世界の位置）。cam [[時刻,倍率,gaze の番号 or -1(全体)]]＝視線の寄り引き。inset {t,t2}＝真上の小窓。
// 日本の車：運転席は右。ミチト独自の枠（手は描かない・メーターは中央寄り）。
(function () {
  var NS = "http://www.w3.org/2000/svg", W = 320, H = 240, HOR = 96, F = 230, EYE = 1.2;
  function el(tag, at, p) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
  function ln(keys, t, i) { if (t <= keys[0][0]) return keys[0][i]; for (var k = 1; k < keys.length; k++) if (t <= keys[k][0]) { var a = keys[k - 1], b = keys[k]; return a[i] + (b[i] - a[i]) * (t - a[0]) / (b[0] - a[0] || 1); } return keys[keys.length - 1][i]; }
  function lx(keys, t, i) { if (t <= keys[0][0]) return keys[0][i]; for (var k = 1; k < keys.length; k++) if (t <= keys[k][0]) { var a = keys[k - 1], b = keys[k], u = (t - a[0]) / (b[0] - a[0] || 1); u = u * u * u * (u * (6 * u - 15) + 10); return a[i] + (b[i] - a[i]) * u; } return keys[keys.length - 1][i]; }
  function lk(keys, t, i) { if (t <= keys[0][0]) return keys[0][i]; for (var k = 1; k < keys.length; k++) if (t <= keys[k][0]) { var a = keys[k - 1], b = keys[k], u = (t - a[0]) / (b[0] - a[0] || 1); u = u * u * (3 - 2 * u); return a[i] + (b[i] - a[i]) * u; } return keys[keys.length - 1][i]; }
  function inR(t, a, b) { return t >= a && (b == null || t < b); }
  function pts(a) { return a.map(function (q) { return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "); }
  function mountCockpit(host, scene, mode) {
    if (scene[mode] && scene[mode].world) scene = Object.assign({}, scene, scene[mode].world);   // 12/26 アニメだけ道の形の位置をずらす（問いの絵は変えない）
    var S = scene[mode] || {}, F = S.F || scene.F || 230, dur = S.dur || 6, keys = S.keys || [[0, 30, 0]], L = scene.left || -2.75, R = scene.right || 5.25;
    host.innerHTML = ""; var svg = el("svg", { viewBox: "0 0 " + W + " " + H, xmlns: NS }, host);
    var defs = el("defs", {}, svg), sky = el("linearGradient", { id: "ck-sky", x1: 0, y1: 0, x2: 0, y2: 1 }, defs);
    el("stop", { offset: 0, "stop-color": "#7EC3EA" }, sky); el("stop", { offset: 1, "stop-color": "#DDF1FB" }, sky);
    var camG = el("g", {}, svg), world = el("g", {}, camG), marks = el("g", {}, camG), over = el("g", {}, camG), ui = el("g", {}, svg);
    // 運転席の枠（ミチト独自）：屋根・左右の柱・ダッシュボード・メーター・ルームミラー・左右のドアミラー
    el("path", { d: "M0 0H320V12C240 7 80 7 0 12Z", fill: "#232a36" }, over);
    el("path", { d: "M0 0L22 0L6 188L0 190Z", fill: "#232a36" }, over); el("path", { d: "M320 0L292 0L312 188L320 190Z", fill: "#232a36" }, over);
    el("path", { d: "M0 192C90 180 230 180 320 192V240H0Z", fill: "#2f3846" }, over);
    el("path", { d: "M0 192C90 180 230 180 320 192", fill: "none", stroke: "#4b5566", "stroke-width": 2 }, over);
    var meterBg = el("rect", { x: 204, y: 186, width: 76, height: 24, rx: 8, fill: "#1b2029", stroke: "#4b5566" }, over);   // メーター（右の運転席の前）
    // 12/23 右ハンドル（運転席は右）と両手：運転している目線だと一目で分かるように
    el("path", { d: "M188 258A56 56 0 0 1 296 258", fill: "none", stroke: "#15191f", "stroke-width": 10, "stroke-linecap": "round" }, over);   // 12/23 速度表示と重ならないよう下げた
    el("path", { d: "M190 255A54 54 0 0 1 294 255", fill: "none", stroke: "#3a4250", "stroke-width": 2 }, over);
    [[199, 234, -38], [285, 234, 38]].forEach(function (h) { var hg = el("g", { transform: "translate(" + h[0] + " " + h[1] + ") rotate(" + h[2] + ")" }, over);
      el("rect", { x: -9, y: -7, width: 18, height: 15, rx: 7, fill: "#D9A27E", stroke: "#9c6b4f", "stroke-width": 1 }, hg); el("path", { d: "M-7 -2H7M-7 2H7", stroke: "#b8805f", "stroke-width": .8 }, hg);
      el("ellipse", { cx: h[2] < 0 ? 8 : -8, cy: -3, rx: 3.2, ry: 5.2, transform: "rotate(" + (h[2] < 0 ? 28 : -28) + (h[2] < 0 ? " 8 -3)" : " -8 -3)"), fill: "#D9A27E", stroke: "#9c6b4f", "stroke-width": .8 }, hg);   // 12/24 親指（ハンドルの内側）
      el("rect", { x: -8, y: 7, width: 16, height: 12, rx: 3, fill: "#3b4a63" }, hg); el("rect", { x: -8.5, y: 6.5, width: 17, height: 3, rx: 1.5, fill: "#55688a" }, hg); });   // 手と袖（12/24 袖口）
    var spd = el("text", { x: 242, y: 203, "font-size": 14, "font-weight": 800, fill: "#FFD66B", "text-anchor": "middle" }, over);
    var mg = el("linearGradient", { id: "ck-mir", x1: 0, y1: 0, x2: 0, y2: 1 }, defs); [[0, "#cfe6f5"], [.48, "#b9d3e6"], [.5, "#8a929c"], [1, "#6c737c"]].forEach(function (q) { el("stop", { offset: q[0], "stop-color": q[1] }, mg); });   // 12/23 ミラーに空と道の映り込み
    el("rect", { x: 134, y: 13, width: 52, height: 15, rx: 5, fill: "url(#ck-mir)", stroke: "#1b2029", "stroke-width": 2.5 }, over);   // ルームミラー
    el("path", { d: "M140 26L150 19H170L180 26", fill: "none", stroke: "#3b4350", "stroke-width": 1.4 }, over);   // ルームミラーに映る後ろの窓の枠
    [[4, 150], [286, 150]].forEach(function (m, i) { el("rect", { x: m[0], y: m[1], width: 30, height: 20, rx: 7, fill: "url(#ck-mir)", stroke: "#1b2029", "stroke-width": 2.5 }, over);
      el("path", { d: i ? "M" + (m[0] + 3) + " " + (m[1] + 16) + "L" + (m[0] + 12) + " " + (m[1] + 10) : "M" + (m[0] + 27) + " " + (m[1] + 16) + "L" + (m[0] + 18) + " " + (m[1] + 10), stroke: "#fff", "stroke-width": 1.2, opacity: .8 }, over); });   // ドアミラー（白線の映り込み）
    var mirC = el("g", {}, over), marksTop = el("g", {}, camG);   // 12/15 ミラーに映る車・ミラーを指す円は枠の上に
    var YAW = 0;
    var YC = Math.cos(scene.yaw || 0), YS = Math.sin(scene.yaw || 0);   // 12/25 scene.yaw：車が右（＋）を向いて止まっている（右折待ち）
    function P(x, z, y) { if (YS) { var xr = x * YC - z * YS, zr = x * YS + z * YC; x = xr; z = Math.max(zr, .25); } else if (S.near) z = Math.max(z, .3); return [W / 2 + F * x / z - F * Math.tan(YAW) * (S.yawk == null ? .5 : S.yawk), HOR + F * (EYE - (y || 0)) / z]; }
    function camZ(t) { var z = 0, n = Math.max(1, Math.round(t * 60)), dt = t / n; for (var k = 0; k < n; k++) z += lk(keys, (k + .5) * dt, 1) / 3.6 * dt; (S.jump || []).forEach(function (j) { if (t >= j[0]) z += j[1]; }); return z; }
    function quad(x0, x1, za, zb, cx, cz, y0, y1) { if (YS) { var Q = [[x0 - cx, za - cz, y0 || 0], [x1 - cx, za - cz, y0 || 0], [x1 - cx, zb - cz, y1 || 0], [x0 - cx, zb - cz, y1 || 0]].map(function (r) { return [r[0] * YC - r[1] * YS, r[0] * YS + r[1] * YC, r[2]]; }), N = .6, O = [];   // 12/25 向きがあるときは手前の面で正しく切る
        for (var i = 0; i < 4; i++) { var A = Q[i], B = Q[(i + 1) % 4], ia = A[1] >= N, ib = B[1] >= N; if (ia) O.push(A); if (ia !== ib) { var u = (N - A[1]) / (B[1] - A[1]); O.push([A[0] + (B[0] - A[0]) * u, N, A[2] + (B[2] - A[2]) * u]); } }
        return O.length < 3 ? null : O.map(function (r) { return [W / 2 + F * r[0] / r[1], HOR + F * (EYE - r[2]) / r[1]]; }); }
      var a = za - cz, b = zb - cz; if (b < 1) return null; a = Math.max(a, 1); return [P(x0 - cx, a, y0 || 0), P(x1 - cx, a, y0 || 0), P(x1 - cx, b, y1 || 0), P(x0 - cx, b, y1 || 0)]; }
    function poly(q, at, p) { if (q) el("polygon", Object.assign({ points: pts(q) }, at), p || world); }
    var BC = ["#E9DCC8", "#D7E0E8", "#F1E6D2", "#C9D6CF", "#E6D3C3", "#DADDE3"], RC = ["#7A5C4A", "#5C6B7A", "#8A4F3F", "#4F6A5A"];
    function house(side, i, z0, cz, cx) { // 道に面した家（側面＋手前の面＋屋根）
      var d = 9, h = 5.5 + (i % 3) * 1.2, xn = side < 0 ? L - 3.45 : R + 3.15, xf = xn + side * 7, z1 = z0 + d; if (z1 - cz < 1) return;
      var col = BC[i % BC.length], g = el("g", {}, world);
      var a = Math.max(z0 - cz, 1), b = z1 - cz;
      poly([P(xn - cx, a, 0), P(xn - cx, b, 0), P(xn - cx, b, h), P(xn - cx, a, h)], { fill: col, stroke: "#9a8f80", "stroke-width": .5 }, g);   // 道に面した壁
      if (z0 - cz > 1) poly([P(xn - cx, a, 0), P(xf - cx, a, 0), P(xf - cx, a, h), P(xn - cx, a, h)], { fill: col, opacity: scene.cross ? 1 : .85, stroke: "#9a8f80", "stroke-width": .5 }, g);
      if (scene.cross && z0 - cz > 1) for (var fw = 0; fw < 3; fw++) [[1, 2.2], [3.4, 4.6]].forEach(function (yy) { if (yy[1] > h - .3) return; var wx0 = xn + side * (1 + fw * 2.1), wx1 = wx0 + side * 1.3; poly([P(wx0 - cx, a, yy[0]), P(wx1 - cx, a, yy[0]), P(wx1 - cx, a, yy[1]), P(wx0 - cx, a, yy[1])], { fill: "#8FB3CC", stroke: "#fff", "stroke-width": .4 }, g); });   // 12/25 交差点の角の建物は手前の面にも窓   // 手前の面
      if (!(scene.cross && z0 - cz > 1)) poly([P(xn - cx, a, h), P(xn - cx, b, h), P(xn + side * 3.5 - cx, b, h + 2), P(xn + side * 3.5 - cx, a, h + 2)], { fill: RC[i % RC.length] }, g);   // 屋根（12/25 交差点の角の建物は平らな屋上）
      for (var w = 0; w < 2; w++) { var wz0 = z0 + 1.5 + w * 4, wz1 = wz0 + 1.8; if (wz0 - cz < 1) continue; [[1, 2.2], [3.4, 4.6]].forEach(function (yy) { if (yy[1] > h - .3) return; poly([P(xn - cx, wz0 - cz, yy[0]), P(xn - cx, wz1 - cz, yy[0]), P(xn - cx, wz1 - cz, yy[1]), P(xn - cx, wz0 - cz, yy[1])], { fill: "#8FB3CC", stroke: "#fff", "stroke-width": .4 }, g); }); }
    }
    function pole(x, z, cz, cx) { var zz = z - cz; if (zz < 1.5) return; var a = P(x - cx, zz, 0), b = P(x - cx, zz, 9); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#8b8f96", "stroke-width": Math.max(.6, 60 / zz) }, world); var c = P(x - cx - .8, zz, 8.3), d = P(x - cx + .8, zz, 8.3); el("line", { x1: c[0], y1: c[1], x2: d[0], y2: d[1], stroke: "#6b7078", "stroke-width": Math.max(.4, 30 / zz) }, world); }
    function tree(x, z, cz, cx) { var zz = z - cz; if (zz < 1.5) return; var a = P(x - cx, zz, 0), b = P(x - cx, zz, 2.2), r = F * 1.4 / zz; el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#7a5a3a", "stroke-width": Math.max(.6, F * .25 / zz) }, world); el("circle", { cx: b[0], cy: b[1] - r * .6, r: r, fill: "#4F9A5B" }, world); el("circle", { cx: b[0] - r * .4, cy: b[1] - r * .9, r: r * .6, fill: "#62AE6C" }, world); }
    function drawWorld(cz, cx) {
      el("rect", { x: -200, y: -200, width: W + 400, height: HOR + 200, fill: "url(#ck-sky)" }, world);
      el("rect", { x: -200, y: HOR, width: W + 400, height: H, fill: "#A9C99A" }, world);
      el("path", { d: "M-200 " + HOR + " Q 40 " + (HOR - 14) + " 160 " + (HOR - 6) + " T 520 " + HOR + "Z", fill: "#9DB7A8" }, world);   // 遠くの山
      var far = cz + 160;
      poly(quad(L - 3.3, L - .15, cz, far, cx, cz), { fill: scene.walkL || "#CFC8BA" });   // 12/22 walkL：左の歩道の色（草地にして歩道のない道に）
      poly(quad(R + .15, R + 2.8, cz, far, cx, cz), { fill: "#CFC8BA" });   // 歩道
      poly(quad(L, R, cz, far, cx, cz), { fill: "#6E747C" });
      poly(quad(L - .15, L, cz, far, cx, cz), { fill: "#E5E7EB" }); poly(quad(R, R + .15, cz, far, cx, cz), { fill: "#E5E7EB" });
      poly(quad(L + .1, L + .25, cz, far, cx, cz), { fill: "#fff" }); poly(quad(R - .25, R - .1, cz, far, cx, cz), { fill: "#fff" });
      if (scene.lines) scene.lines.forEach(function (ln) { var c0 = ln.color || "#fff", w = ln.w || .15; if (ln.dash) { for (var z = Math.floor(cz / 8) * 8; z < far; z += 8) poly(quad(ln.x - w, ln.x + w, z, z + 5, cx, cz), { fill: c0 }); } else poly(quad(ln.x - w, ln.x + w, cz, far, cx, cz), { fill: c0 }); });   // 12/15 線を台本で
      else for (var z = Math.floor(cz / 8) * 8; z < far; z += 8) poly(quad(1.65, 1.85, z, z + 5, cx, cz), { fill: "#fff" });
      if (S.zebra || scene.zebra) (S.zebra || scene.zebra).forEach(function (zb) { for (var sx0 = (zb.x0 != null ? zb.x0 : L) + .35; sx0 < (zb.x1 != null ? zb.x1 : R) - .4; sx0 += 1.0) poly(quad(sx0, sx0 + .5, zb.z0, zb.z1, cx, cz), { fill: "#F2F3F5" }); if (zb.stop != null) poly(quad(zb.sx0 != null ? zb.sx0 : L + .1, zb.sx1 != null ? zb.sx1 : (scene.center || 1.75), zb.z0 - zb.stop - .45, zb.z0 - zb.stop, cx, cz), { fill: "#fff" }); });   // 12/25 交差点のない横断歩道（と手前の停止線）
      if (scene.rail) { var RL = scene.rail;   // 12/25 踏切（砂利・板・レール・停止線）
        poly(quad(-80, 80, RL.z0, RL.z1, cx, cz), { fill: "#8C857A" }); poly(quad(L, R, RL.z0, RL.z1, cx, cz), { fill: "#5E646B" });
        (RL.tracks || [(RL.z0 + RL.z1) / 2]).forEach(function (tz) { [tz - .72, tz + .72].forEach(function (rz) { poly(quad(-80, 80, rz - .06, rz + .06, cx, cz), { fill: "#D8DCE0" }); }); });
        if (RL.stop != null) poly(quad(L + .1, scene.center != null ? scene.center : 0, RL.z0 - RL.stop - .45, RL.z0 - RL.stop, cx, cz), { fill: "#fff" }); }
      var CR = scene.cross;   // 12/25 交差点（横の道・横断歩道・停止線）：{z0,z1}
      if (CR) { var z0c = CR.z0, z1c = CR.z1;
        poly(quad(-80, 80, z0c, z1c, cx, cz), { fill: "#6E747C" });
        [[-80, L - .15], [R + .15, 80]].forEach(function (r) { poly(quad(r[0], r[1], z1c, z1c + .15, cx, cz), { fill: "#E5E7EB" }); poly(quad(r[0], r[1], z1c + .15, z1c + 2.8, cx, cz), { fill: "#CFC8BA" });
          if (!CR.plain) for (var xx = r[0] < 0 ? L - 9 : R + 7; r[0] < 0 ? xx > -80 : xx < 80; xx += r[0] < 0 ? -8 : 8) poly(quad(Math.min(xx, xx + (r[0] < 0 ? -5 : 5)), Math.max(xx, xx + (r[0] < 0 ? -5 : 5)), (z0c + z1c) / 2 - .08, (z0c + z1c) / 2 + .08, cx, cz), { fill: "#fff" }); });
        if (!CR.plain) for (var sx0 = L + .35; sx0 < R - .4; sx0 += 1.0) poly(quad(sx0, sx0 + .5, z1c + .8, z1c + 4.6, cx, cz), { fill: "#F2F3F5" });   // 向こうの横断歩道
        if (!CR.plain) [[R + 1.2, R + 5.0], [L - 5.0, L - 1.2]].forEach(function (r) { for (var sz = z0c + .4; sz < z1c - .5; sz += 1.0) poly(quad(r[0], r[1], sz, sz + .5, cx, cz), { fill: "#F2F3F5" }); });   // 左右の道の横断歩道
        if (!CR.plain) poly(quad(scene.center || 1.75, R - .1, z1c + 5.4, z1c + 5.85, cx, cz), { fill: "#fff" });   // 対向の停止線
        if (CR.shoulder) [[-80, L - 6], [R + 6, 80]].forEach(function (r) { [z0c + CR.shoulder, z1c - CR.shoulder].forEach(function (zs0) { poly(quad(r[0], r[1], zs0 - .06, zs0 + .06, cx, cz), { fill: "#fff" }); }); });   // 12/25 路肩の線
        if (CR.lanes) [[-80, L - 6], [R + 6, 80]].forEach(function (r) { [].concat(CR.lanes).reduce(function (acc, v) { return acc.concat([-v, v]); }, []).forEach(function (dz) { var zm = (z0c + z1c) / 2 + dz; for (var xx = r[0]; xx < r[1]; xx += 6) poly(quad(xx, Math.min(xx + 3.5, r[1]), zm - .06, zm + .06, cx, cz), { fill: "#fff" }); }); });   // 12/25 横の道の車線の境（片側2車線）
      }
      if (scene.env === "highway") { // 12/15 高速道路：ガードレール・土手・加速車線の終わり（ゼブラ）
        poly(quad(L - 3.3, L - .15, cz, far, cx, cz), { fill: "#8DB87F" }); poly(quad(R + .15, R + 2.8, cz, far, cx, cz), { fill: "#8DB87F" });
        [L - .6, R + .6].forEach(function (gx) { poly([P(gx - cx, 1, .55), P(gx - cx, far - cz, .55), P(gx - cx, far - cz, .8), P(gx - cx, 1, .8)], { fill: "#D9DDE2", stroke: "#9aa1a9", "stroke-width": .4 });
          for (var zp = Math.ceil(cz / 4) * 4; zp < far; zp += 4) { var zz = zp - cz; if (zz < 1.5) continue; var a = P(gx - cx, zz, 0), b = P(gx - cx, zz, .8); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#8b9199", "stroke-width": Math.max(.4, F * .08 / zz) }, world); } });
        if (scene.taper) { var t0 = scene.taper[0], t1 = scene.taper[1]; { var za = Math.max(t0 - cz, 1), zb = Math.max(t1 - cz, za), ze = far - cz;   /* 12/29 終わりを通り過ぎた後も、閉じたままにする */
          el("polygon", { points: pts([P(L - cx, za, 0), P(L + (1.75 - L) * Math.max(0, Math.min(1, (za + cz - t0) / (t1 - t0))) - cx, za, 0), P(1.75 - cx, zb, 0), P(1.75 - cx, ze, 0), P(L - cx, ze, 0)]), fill: "#8DB87F" }, world); } }
        for (var tz = Math.floor(cz / 40) * 40; tz < far; tz += 40) { tree(L - 6, tz + 15, cz, cx); tree(R + 6, tz + 35, cz, cx); }
        return;
      }
      var list = [];
      for (var i = Math.floor(cz / 12) - 1; i < Math.floor(far / 12) + 1; i++) { list.push([i * 12 + 3, 0, i]); list.push([i * 12 + 8, 1, i]); }
      for (var j = Math.floor(cz / 30); j < far / 30 + 1; j++) { list.push([j * 30 + 10, 2, j]); list.push([j * 30 + 25, 3, j]); }
      list.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (o) {
        if (scene.rail && o[0] < scene.rail.z1 + 8 && o[0] + 9 > scene.rail.z0 - 8) return;
        if (CR && (o[1] < 2 ? (o[0] < CR.z1 + 7 && o[0] + 9 > CR.z0 - 1) : (o[0] > CR.z0 - 2 && o[0] < CR.z1 + 7))) return;   // 12/25 交差点の角は空ける
        if (o[1] === 0) house(-1, Math.abs(o[2] * 7) % 11, o[0], cz, cx); else if (o[1] === 1) house(1, Math.abs(o[2] * 5 + 3) % 11, o[0], cz, cx);
        else if (o[1] === 2) pole(L - 1.2, o[0], cz, cx); else tree(R + 1.6, o[0], cz, cx);
      });
      if (scene.rail) [[L - .7, scene.rail.z0 - 1.2, -1], [R + .7, scene.rail.z1 + 1.2, 1]].sort(function (p, q) { return q[1] - p[1]; }).forEach(function (pp) {   // 12/25 踏切の警報機（しゃ断機は上がっている）
        var zz = pp[1] - cz; if (zz < 1.5) return; var x = pp[0] - cx, sw = Math.max(.8, F * .1 / zz), seg = function (x1, y1, x2, y2, c, w) { var a = P(x1, zz, y1), b = P(x2, zz, y2); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: c, "stroke-width": w, "stroke-linecap": "butt" }, world); };
        for (var k = 0; k < 7; k++) seg(x, k * .5, x, k * .5 + .5, k % 2 ? "#F5C400" : "#1b1b1b", sw * 1.3);
        seg(x - .55, 3.75, x + .55, 3.15, "#1b1b1b", sw * 2.2); seg(x - .55, 3.15, x + .55, 3.75, "#1b1b1b", sw * 2.2); seg(x - .55, 3.75, x + .55, 3.15, "#F5C400", sw * 1.4); seg(x - .55, 3.15, x + .55, 3.75, "#F5C400", sw * 1.4);
        seg(x - .45, 2.6, x + .45, 2.6, "#1b1b1b", sw * 3.2); [-.3, .3].forEach(function (dx) { var c = P(x + dx, zz, 2.6); el("circle", { cx: c[0], cy: c[1], r: Math.max(.8, F * .13 / zz), fill: "#7A1F1F" }, world); });
        var bx = x - pp[2] * .3; for (var k2 = 0; k2 < 8; k2++) seg(bx, 1.0 + k2 * .45, bx, 1.45 + k2 * .45, k2 % 2 ? "#F5C400" : "#1b1b1b", sw);
      });
      if (scene.walls) scene.walls.slice().sort(function (p, q) { return (q.z1 != null ? q.z1 : q.z) - (p.z1 != null ? p.z1 : p.z); }).forEach(function (w) {   // 12/25 ブロック塀
        var h = w.h || 1.8, col = w.color || "#C9C4B8", st = { fill: col, stroke: "#8f887a", "stroke-width": .6 }, ln = function (p1, p2) { el("line", { x1: p1[0], y1: p1[1], x2: p2[0], y2: p2[1], stroke: "#a39c8e", "stroke-width": .5 }, world); };
        if (w.x != null) { var a = Math.max(w.z0 - cz, 1), b = w.z1 - cz; if (b < 1) return; poly([P(w.x - cx, a, 0), P(w.x - cx, b, 0), P(w.x - cx, b, h), P(w.x - cx, a, h)], st); for (var yy = .3; yy < h; yy += .3) ln(P(w.x - cx, a, yy), P(w.x - cx, b, yy)); poly([P(w.x - cx, a, h), P(w.x - cx, b, h), P(w.x - cx, b, h + .08), P(w.x - cx, a, h + .08)], { fill: "#B5AFA2" }); }
        else { var zz = w.z - cz; if (zz < 1) return; poly([P(w.x0 - cx, zz, 0), P(w.x1 - cx, zz, 0), P(w.x1 - cx, zz, h), P(w.x0 - cx, zz, h)], st); for (var y2 = .3; y2 < h; y2 += .3) ln(P(w.x0 - cx, zz, y2), P(w.x1 - cx, zz, y2)); }
      });
    }
    function shd(hex, a) { var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255; function f(v) { return Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a); } return "#" + ((1 << 24) + (f(r) << 16) + (f(gg) << 8) + f(b)).toString(16).slice(1); }
    function carKit(g, z, cz) { // 12/23 車の部品（立体の面・タイヤ・ガラス・人）
      var K = {};   // 12/27 TRN：曲がっているトラック（奥行きは見ている向きで測る）
      K.f = function (arr, at) { var q = arr.map(function (a) { return P(a[0], z + a[1], a[2]); }), zm = z + arr.reduce(function (m, a) { return m + a[1]; }, 0) / arr.length; if (S.near) zm = Math.max(zm, .3); if (TRN) zm = arr.reduce(function (m, a) { return m + TD(a[0], z + a[1]); }, 0) / arr.length; var rr = (at.rd == null ? .07 : at.rd) * F / zm; var a2 = Object.assign({}, at); delete a2.rd;
        if (rr < .3) return el("polygon", Object.assign({ points: pts(q) }, a2), g);
        var n = q.length, d = "";   // 12/23 角を丸める（辺の半分までに抑える）
        for (var i = 0; i < n; i++) { var A = q[(i - 1 + n) % n], B = q[i], C = q[(i + 1) % n], l1 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, l2 = Math.hypot(C[0] - B[0], C[1] - B[1]) || 1, r1 = Math.min(rr, l1 / 2), r2 = Math.min(rr, l2 / 2);
          var p1 = [B[0] + (A[0] - B[0]) * r1 / l1, B[1] + (A[1] - B[1]) * r1 / l1], p2 = [B[0] + (C[0] - B[0]) * r2 / l2, B[1] + (C[1] - B[1]) * r2 / l2];
          d += (i ? "L" : "M") + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + "Q" + B[0].toFixed(1) + " " + B[1].toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1); }
        return el("path", Object.assign({ d: d + "Z" }, a2), g); };
      K.tire = function (sx, wz, r, inn) { if (S.near && z + wz < .8) return; if (TRN && sx * YS + (z + wz) * YC < 1.5) return; var a = P(sx, z + wz - r, r), b = P(sx, z + wz + r, r), c = P(sx, z + wz, r), ry = F * r / TD(sx, z + wz), rx = Math.max(Math.abs(a[0] - b[0]) / 2, ry * .42); if (inn) c = [c[0] + inn * rx * .4, c[1]];   // 12/23 近い側のタイヤにも厚み／12/24 横の面から外へはみ出さないよう、幅の分だけ内へ
        el("ellipse", { cx: c[0], cy: c[1], rx: rx, ry: ry, fill: "#16191d" }, g); el("ellipse", { cx: c[0], cy: c[1], rx: rx * .58, ry: ry * .58, fill: "#8d949c" }, g);
        el("ellipse", { cx: c[0], cy: c[1], rx: rx * .42, ry: ry * .42, fill: "#b9c0c7" }, g); el("ellipse", { cx: c[0], cy: c[1], rx: rx * .14, ry: ry * .14, fill: "#5b6168" }, g); };
      K.clip = function (list) { var id = "cc" + Math.round(Math.random() * 1e9), cp = el("clipPath", { id: id }, g); list.forEach(function (arr) { el("polygon", { points: pts(arr.map(function (a) { return P(a[0], z + a[1], a[2]); })) }, cp); }); return el("g", { "clip-path": "url(#" + id + ")" }, g); };
      K.person = function (x, zz, y, toward, pg) { if (S.near && z + zz < .6) return; var g0 = g; if (pg) g = pg; var hp = P(x, z + zz, y), r = F * .14 / (z + zz);
        el("ellipse", { cx: hp[0], cy: hp[1] + r * 2.3, rx: r * 2.0, ry: r * 1.25, fill: toward ? "#7d9bd6" : "#6684bd", stroke: toward ? "#dfe8f7" : "none", "stroke-width": toward ? r * .16 : 0 }, g);   // 12/24 前から見た人は肩を明るく・縁取り（暗い前窓から浮かせる） el("path", { d: "M" + (hp[0] - r * .7) + " " + (hp[1] + r * 1.25) + "L" + hp[0] + " " + (hp[1] + r * 1.9) + "L" + (hp[0] + r * .7) + " " + (hp[1] + r * 1.25), fill: "#f2f4f7" }, g);   // 肩と白い襟
        el("rect", { x: hp[0] - r * .45, y: hp[1] + r * .7, width: r * .9, height: r * .9, fill: "#d9a98a" }, g);   // 首
        el("circle", { cx: hp[0], cy: hp[1], r: r, fill: toward ? "#e2b394" : "#3a2a20", stroke: toward ? "none" : "#d9a98a", "stroke-width": toward ? 0 : r * .18 }, g);   // 顔（前から）／後頭部（耳と首の肌色の縁で窓から浮かせる）
        if (toward) el("path", { d: "M" + (hp[0] - r) + " " + hp[1] + "A" + r + " " + r + " 0 0 1 " + (hp[0] + r) + " " + hp[1] + "Z", fill: "#2b2622" }, g); g = g0; };
      return K;
    }
    function drawCar(o, cz, cx, t) { // 後ろから見た車（12/23 描き直し：面の3段の濃淡・後ろ窓・角のランプ・ナンバー台・横の窓とドアの境目・取っ手・ミラー・ホイール・影）
      var z = o.z - cz; if (z < (S.near ? -4 : 1.2)) return; var w = o.w || 1.7, Ln = 4.4, x0 = o.x - w / 2 - cx, x1 = o.x + w / 2 - cx, g = el("g", {}, world), c = o.color || "#F2F3F5", K = carKit(g, z, cz);
      var dk = shd(c, -.2), dk2 = shd(c, -.34), lt = shd(c, .35), ED = "#6f7781", GL = "#263445", GL2 = "#3d5068";
      K.f([[x0 - .08, -.15, 0], [x1 + .12, -.15, 0], [x1 + .12, Ln + .1, 0], [x0 - .08, Ln + .1, 0]], { fill: "#000", opacity: .28 });
      K.f([[x0 + .15, .2, 0], [x1 - .15, .2, 0], [x1 - .15, Ln - .2, 0], [x0 + .15, Ln - .2, 0]], { fill: "#000", opacity: .25 });
      var sx = x1 < 0 ? x1 : (x0 > 0 ? x0 : null), si = x1 < 0 ? -1 : 1;
      if (sx != null) {   // 見える側の横の面
        [.85, Ln - .85].forEach(function (wz) { K.f([[sx - si * .03, wz - .44, 0], [sx - si * .03, wz - .44, .22], [sx - si * .03, wz - .36, .5], [sx - si * .03, wz - .18, .64], [sx - si * .03, wz + .18, .64], [sx - si * .03, wz + .36, .5], [sx - si * .03, wz + .44, .22], [sx - si * .03, wz + .44, 0]], { fill: "#0c0e11", rd: .02 }); });   // 12/24 タイヤの奥の暗い囲い（車輪をフェンダーの中に）
        K.tire(sx, .85, .3, si); K.tire(sx, Ln - .85, .3, si);
        K.f([[sx, .05, .22], [sx, .85 - .44, .22], [sx, .85 - .36, .5], [sx, .85 - .18, .64], [sx, .85 + .18, .64], [sx, .85 + .36, .5], [sx, .85 + .44, .22], [sx, (Ln - .85) - .44, .22], [sx, (Ln - .85) - .36, .5], [sx, (Ln - .85) - .18, .64], [sx, (Ln - .85) + .18, .64], [sx, (Ln - .85) + .36, .5], [sx, (Ln - .85) + .44, .22], [sx, Ln - .1, .22], [sx, Ln - .12, .82], [sx, Ln - .9, .93], [sx, .25, .95], [sx, .06, .9]], { fill: dk, stroke: ED, "stroke-width": .4, rd: .03 });
        K.f([[sx, .3, .9], [sx, Ln - .9, .9], [sx, Ln - .9, .93], [sx, .3, .95]], { fill: lt, opacity: .7 });   // 肩の光
        K.f([[sx, 1.31, .22], [sx, Ln - 1.31, .22], [sx, Ln - 1.31, .36], [sx, 1.31, .36]], { fill: dk2, opacity: .85, rd: .01 });   // 12/24 下の陰（敷居）
        K.f([[sx, .5, .62], [sx, Ln - .7, .62], [sx, Ln - .7, .66], [sx, .5, .66]], { fill: lt, opacity: .35, rd: 0 });   // 12/24 腰の折れ目の光
        var gx = sx + si * .1;
        var gt = sx + si * .2; K.f([[gx, .06, .95], [gx, 3.25, .95], [gt, 2.5, 1.42], [gt, .48, 1.42]], { fill: shd(c, -.08), stroke: ED, "stroke-width": .4 });   // 12/24 柱は横の面より一段暗く
        K.f([[gt, .5, 1.42], [gt, 2.48, 1.42], [gt + si * .25, 2.4, 1.43], [gt + si * .25, .58, 1.43]], { fill: lt, opacity: .55 });   // 12/24 屋根の光
        K.f([[gx, .5, .99], [gx, 1.0, .99], [gt, 1.0, 1.37], [gt, .72, 1.37]], { fill: GL });
        K.f([[gx, 1.08, .99], [gx, 2.04, .99], [gt, 2.04, 1.37], [gt, 1.12, 1.37]], { fill: GL });
        K.f([[gx, 2.14, .99], [gx, 3.08, .99], [gt, 2.5, 1.37], [gt, 2.14, 1.37]], { fill: GL });
        K.f([[gx, 1.12, 1.25], [gx, 2.04, 1.25], [gt, 2.04, 1.37], [gt, 1.12, 1.37]], { fill: GL2, opacity: .5 });
        [1.05, 2.1, 3.15].forEach(function (dz) { var a = P(sx, z + dz, .34), b = P(sx, z + dz, .95); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: dk2, "stroke-width": Math.max(.4, F * .02 / (z + dz)) }, g); });
        [1.35, 2.4].forEach(function (dz) { K.f([[sx, dz, .78], [sx, dz + .22, .78], [sx, dz + .22, .82], [sx, dz, .82]], { fill: dk2 }); });
        K.f([[sx, 3.0, .9], [sx - si * .1, 3.12, .96], [sx - si * .1, 3.12, 1.0], [sx, 3.05, .97]], { fill: dk2, rd: 0 }); K.f([[sx - si * .06, 3.08, .94], [sx - si * .17, 3.12, .94], [sx - si * .17, 3.12, 1.05], [sx - si * .06, 3.08, 1.05]], { fill: c, stroke: "#30363d", "stroke-width": .5, rd: .03 });   // ミラー（支柱つき）
      }
      [[x0 + .08, x0 + .36], [x1 - .36, x1 - .08]].forEach(function (r, i) { if (sx != null && (i ? si < 0 : si > 0)) return; K.f([[r[0] + .02, 0, 0], [r[1] - .02, 0, 0], [r[1], 0, .22], [r[0], 0, .22]], { fill: "#16191d", rd: .04 }); });   // 後ろのタイヤ（横が見える側は横のタイヤで描く）
      K.f([[x0 + .02, 0, .2], [x1 - .02, 0, .2], [x1, 0, .48], [x0, 0, .48]], { fill: dk, stroke: ED, "stroke-width": .5 });   // バンパー
      K.f([[x0 + .1, 0, .2], [x1 - .1, 0, .2], [x1 - .1, 0, .27], [x0 + .1, 0, .27]], { fill: "#2b3038" });
      K.f([[x0, 0, .48], [x1, 0, .48], [x1 - .03, 0, .95], [x0 + .03, 0, .95]], { fill: c, stroke: ED, "stroke-width": .5 });   // 後ろの扉
      K.f([[x0 + .03, 0, .9], [x1 - .03, 0, .9], [x1 - .03, 0, .95], [x0 + .03, 0, .95]], { fill: lt });
      K.f([[x0 + .06, 0, .95], [x1 - .06, 0, .95], [x1 - .2, .48, 1.42], [x0 + .2, .48, 1.42]], { fill: c, stroke: ED, "stroke-width": .5 });
      K.f([[x0 + .16, .04, 1.0], [x1 - .16, .04, 1.0], [x1 - .27, .44, 1.37], [x0 + .27, .44, 1.37]], { fill: "#566c88" });   // 後ろ窓（12/23 中の人が見えるよう少し明るく）
      K.f([[x0 + .3, .3, 1.24], [x1 - .3, .3, 1.24], [x1 - .3, .36, 1.3], [x0 + .3, .36, 1.3]], { fill: GL2, opacity: .6 });
      K.f([[o.x - cx - .16, .45, 1.36], [o.x - cx + .16, .45, 1.36], [o.x - cx + .16, .46, 1.39], [o.x - cx - .16, .46, 1.39]], { fill: o.brake ? "#FF2A3A" : "#5a1a20", rd: .01 });   // 上の止まるランプ（消えている時は暗い）
      var lc = o.hazard && Math.floor(t * 2.5) % 2 === 0 ? "#FFB000" : (o.brake ? "#FF2A3A" : "#9E1A26"), lh = o.brake ? "#ffd0d0" : "#c95a62";
      [[[x0 + .03, .64], [x0 + .42, .64], [x0 + .42, .74], [x0 + .19, .9], [x0 + .03, .9]], [[x1 - .42, .64], [x1 - .03, .64], [x1 - .03, .9], [x1 - .19, .9], [x1 - .42, .74]]].forEach(function (q) { K.f(q.map(function (a) { return [a[0], 0, a[1]]; }), { fill: lc, stroke: "#5a0b14", "stroke-width": .4 });
        K.f([[q[0][0] + .06, 0, .67], [q[1][0] - .06, 0, .67], [q[1][0] - .06, 0, .71], [q[0][0] + .06, 0, .71]], { fill: lh, opacity: .7, rd: .01 }); });
      var px = o.x - cx; K.f([[px - .3, 0, .52], [px + .3, 0, .52], [px + .3, 0, .72], [px - .3, 0, .72]], { fill: dk2, rd: .02 });   // ナンバーの台
      K.f([[px - .25, 0, .55], [px + .25, 0, .55], [px + .25, 0, .69], [px - .25, 0, .69]], { fill: "#fff", stroke: "#2f7d3a", "stroke-width": .5, rd: .02 });
      K.f([[px - .17, 0, .6], [px + .17, 0, .6], [px + .17, 0, .64], [px - .17, 0, .64]], { fill: "#2f7d3a", opacity: .7, rd: 0 });
      if (o.driver) { var win = [[[x0 + .16, .04, 1.0], [x1 - .16, .04, 1.0], [x1 - .27, .44, 1.37], [x0 + .27, .44, 1.37]]]; if (sx != null) win.push([[gx, 1.08, .99], [gx, 3.08, .99], [gt, 2.5, 1.37], [gt, 1.12, 1.37]]); K.person(x1 - (o.dx || .45), o.dz || 2.6, o.dy || 1.15, false, K.clip(win)); }   // 運転席（右）に人：後頭部・首・肩
      if (o.door && t >= o.door[0] && !(o.door[2] && t >= o.door[2] + .5)) { var u = Math.min(1, (t - o.door[0]) / (o.door[1] || .5), o.door[2] ? 1 - (t - o.door[2]) / .5 : 1), hz = z + 3.1, ex = x1 + .95 * u, ez = hz - 1.0 + .25 * (1 - u), s = function (a) { return pts(a); };
        el("polygon", { points: s([P(x1, hz, .35), P(ex, ez, .35), P(ex, ez, 1.25), P(x1, hz, 1.25)]), fill: c, stroke: "#8b929c", "stroke-width": .8 }, g);
        el("polygon", { points: s([P(x1, hz, .95), P(ex, ez, .95), P(ex, ez, 1.22), P(x1, hz, 1.22)]), fill: "#56657a" }, g); }
    }
    function drawFront(o, cz, cx) { // 対向車（前から見た形。12/23 描き直し：ボンネットの上面・前窓と運転する人・前照灯・グリル・ナンバー・バンパー・ミラー・横の面と窓・ホイール・影）
      var z = o.z - cz; if (z < (S.near ? -4 : 1.2)) return; var w = o.w || 1.7, Ln = 4.4, x0 = o.x - w / 2 - cx, x1 = o.x + w / 2 - cx, c = o.color || "#D9534F", g = el("g", {}, world), K = carKit(g, z, cz);
      var dk = shd(c, -.22), dk2 = shd(c, -.4), lt = shd(c, .22), ED = shd(c, -.55), GL = "#263445", GL2 = "#4a6080";
      K.f([[x0 - .1, -.2, 0], [x1 + .1, -.2, 0], [x1 + .1, Ln + .1, 0], [x0 - .1, Ln + .1, 0]], { fill: "#000", opacity: .28 });
      K.f([[x0 + .15, .2, 0], [x1 - .15, .2, 0], [x1 - .15, Ln - .2, 0], [x0 + .15, Ln - .2, 0]], { fill: "#000", opacity: .25 });
      var sx = x0 > 0 ? x0 : (x1 < 0 ? x1 : null), si = x0 > 0 ? 1 : -1;
      if (sx != null) {   // 見える側の横の面（前が手前）
        K.tire(sx - si * .02, .8, .31); K.tire(sx - si * .02, Ln - .83, .31);
        K.f([[sx, .06, .22], [sx, .8 - .44, .22], [sx, .8 - .36, .5], [sx, .8 - .18, .64], [sx, .8 + .18, .64], [sx, .8 + .36, .5], [sx, .8 + .44, .22], [sx, (Ln - .83) - .44, .22], [sx, (Ln - .83) - .36, .5], [sx, (Ln - .83) - .18, .64], [sx, (Ln - .83) + .18, .64], [sx, (Ln - .83) + .36, .5], [sx, (Ln - .83) + .44, .22], [sx, Ln - .05, .22], [sx, Ln - .08, .9], [sx, 1.0, .93], [sx, .1, .84]], { fill: dk, stroke: ED, "stroke-width": .4, rd: .03 });
        K.f([[sx, 1.0, .89], [sx, Ln - .4, .89], [sx, Ln - .4, .93], [sx, 1.0, .93]], { fill: lt, opacity: .6 });
        var gx = sx + si * .1, gt = sx + si * .24;
        K.f([[gx, 1.15, .95], [gx, Ln - .5, .95], [gt, Ln - 1.05, 1.42], [gt, 1.95, 1.42]], { fill: c, stroke: ED, "stroke-width": .4 });
        K.f([[gx, 1.32, .99], [gx, 2.3, .99], [gt, 2.3, 1.37], [gt, 1.98, 1.37]], { fill: GL });
        K.f([[gx, 2.4, .99], [gx, Ln - .7, .99], [gt, Ln - 1.1, 1.37], [gt, 2.4, 1.37]], { fill: GL });
        [1.2, 2.35, 3.4].forEach(function (dz) { var a = P(sx, z + dz, .34), b = P(sx, z + dz, .93); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: dk2, "stroke-width": Math.max(.4, F * .02 / (z + dz)) }, g); });
        [1.95, 3.0].forEach(function (dz) { K.f([[sx, dz, .78], [sx, dz + .22, .78], [sx, dz + .22, .82], [sx, dz, .82]], { fill: dk2 }); });
      }
      [[x0 + .08, x0 + .36], [x1 - .36, x1 - .08]].forEach(function (r, i) { if (sx != null && (i ? si < 0 : si > 0)) return; K.f([[r[0] + .02, 0, 0], [r[1] - .02, 0, 0], [r[1], 0, .22], [r[0], 0, .22]], { fill: "#16191d", rd: .04 }); });   // 前のタイヤ
      K.f([[x0 + .02, 0, .2], [x1 - .02, 0, .2], [x1, 0, .5], [x0, 0, .5]], { fill: dk, stroke: ED, "stroke-width": .5 });   // バンパー
      K.f([[x0 + .4, 0, .25], [x1 - .4, 0, .25], [x1 - .45, 0, .36], [x0 + .45, 0, .36]], { fill: "#1f242b" });   // 下の開口
      var px = o.x - cx; K.f([[px - .25, 0, .36], [px + .25, 0, .36], [px + .25, 0, .5], [px - .25, 0, .5]], { fill: "#fff", stroke: "#2f7d3a", "stroke-width": .5, rd: .02 });   // ナンバー
      K.f([[px - .17, 0, .41], [px + .17, 0, .41], [px + .17, 0, .45], [px - .17, 0, .45]], { fill: "#2f7d3a", opacity: .7, rd: 0 });
      K.f([[x0, 0, .5], [x1, 0, .5], [x1 - .03, 0, .82], [x0 + .03, 0, .82]], { fill: c, stroke: ED, "stroke-width": .5 });   // 前の面
      K.f([[x0 + .5, 0, .56], [x1 - .5, 0, .56], [x1 - .52, 0, .74], [x0 + .52, 0, .74]], { fill: "#20252d", stroke: "#8b929c", "stroke-width": .4 });   // グリル
      [.61, .66, .71].forEach(function (y) { K.f([[x0 + .54, 0, y], [x1 - .54, 0, y], [x1 - .54, 0, y + .012], [x0 + .54, 0, y + .012]], { fill: "#5a6270" }); });
      [[[x0 + .05, .62], [x0 + .47, .64], [x0 + .45, .78], [x0 + .07, .8]], [[x1 - .47, .64], [x1 - .05, .62], [x1 - .07, .8], [x1 - .45, .78]]].forEach(function (q, i) {   // 前照灯
        K.f(q.map(function (a) { return [a[0], 0, a[1]]; }), { fill: o.lights ? "#F4F8FB" : "#C9D2DB", stroke: "#3a4048", "stroke-width": .5 });
        var m = i ? -1 : 1, cxl = (q[0][0] + q[1][0]) / 2 + m * .04; K.f([[cxl - .1, 0, .66], [cxl + .1, 0, .66], [cxl + .1, 0, .76], [cxl - .1, 0, .76]], { fill: o.lights ? "#FFFBE0" : "#E3E8ED", rd: .04 }); K.f([[cxl - .06, 0, .69], [cxl + .06, 0, .69], [cxl + .06, 0, .73], [cxl - .06, 0, .73]], { fill: "#9aa6b2", rd: .02 });
        K.f([[q[0][0] + (i ? .3 : .02), 0, .63], [q[0][0] + (i ? .4 : .1), 0, .63], [q[0][0] + (i ? .4 : .1), 0, .67], [q[0][0] + (i ? .3 : .02), 0, .67]], { fill: "#B98A4A", rd: .01 }); });
      if (sx != null) K.f([[sx, 0, .82], [sx + si * .06, 0, .82], [sx + si * .12, 1.15, .95], [sx, 1.15, .93]], { fill: c, rd: 0 });   // フェンダーの上（すき間を閉じる）
      K.f([[x0 + .03, 0, .82], [x1 - .03, 0, .82], [x1 - .12, 1.15, .95], [x0 + .12, 1.15, .95]], { fill: lt, stroke: ED, "stroke-width": .4 });   // ボンネットの上面
      K.f([[px - .05, 0, .82], [px + .05, 0, .82], [px + .03, 1.15, .95], [px - .03, 1.15, .95]], { fill: c, opacity: .5 });
      K.f([[x0 + .12, 1.15, .95], [x1 - .12, 1.15, .95], [x1 - .24, 1.95, 1.43], [x0 + .24, 1.95, 1.43]], { fill: dk2 });   // 前窓の枠
      K.f([[x0 + .18, 1.17, .98], [x1 - .18, 1.17, .98], [x1 - .28, 1.92, 1.39], [x0 + .28, 1.92, 1.39]], { fill: "#34465e" });   // 前窓（12/24 少し明るく：中の人の肌と肩との差を出す）
      K.person(x0 + .5, 2.25, 1.15, true, K.clip([[[x0 + .18, 1.17, .98], [x1 - .18, 1.17, .98], [x1 - .28, 1.92, 1.39], [x0 + .28, 1.92, 1.39]]]));   // 運転する人（右の席＝こちらから見て左）
      K.f([[x1 - .7, 1.5, 1.2], [x1 - .3, 1.5, 1.2], [x1 - .36, 1.8, 1.34], [x1 - .76, 1.8, 1.34]], { fill: GL2, opacity: .55 });   // 映り込み
      K.f([[x0 + .24, 1.95, 1.43], [x1 - .24, 1.95, 1.43], [x1 - .26, 2.1, 1.46], [x0 + .26, 2.1, 1.46]], { fill: c });   // 屋根の前の縁
      [[x0 - .22, x0 - .04, x0 + .06], [x1 + .04, x1 + .22, x1 - .06]].forEach(function (r, i) { var st = i ? r[0] : r[1]; K.f([[r[2], 1.15, .93], [st, 1.2, .97], [st, 1.2, 1.0], [r[2], 1.15, .98]], { fill: dk2, rd: 0 }); K.f([[r[0], 1.2, .95], [r[1], 1.2, .95], [r[1], 1.2, 1.08], [r[0], 1.2, 1.08]], { fill: c, stroke: "#30363d", "stroke-width": .5, rd: .03 }); });   // ミラー（支柱つき）
    }
    function drawSignal(o, cz, cx) { // 12/25 信号機（角の柱から腕を道の上へ。横型の灯：左から青・黄・赤）
      var z = o.z - cz; if (z < 2) return; var k = F / z, a = P(o.x - cx, z, 0), b = P(o.x - cx, z, 5.6), e = P(o.ax - cx, z, 5.5);
      el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#8b8f96", "stroke-width": Math.max(.8, .22 * k) }, world);
      el("line", { x1: b[0], y1: e[1], x2: e[0], y2: e[1], stroke: "#8b8f96", "stroke-width": Math.max(.6, .14 * k) }, world);
      var h0 = P(o.ax - .7 - cx, z, 5.85), h1 = P(o.ax + .7 - cx, z, 5.3);
      el("rect", { x: h0[0], y: h0[1], width: h1[0] - h0[0], height: h1[1] - h0[1], rx: .08 * k, fill: "#3a3f47", stroke: "#22262c", "stroke-width": .5 }, world);
      ["#2FD3A6", "#5a5440", "#5a3c3c"].forEach(function (col, i) { var c0 = P(o.ax - .45 + i * .45 - cx, z, 5.575); el("circle", { cx: c0[0], cy: c0[1], r: .17 * k, fill: i === (o.lamp || 0) ? col : (i === 0 ? "#2c4a44" : col) }, world); if (i === (o.lamp || 0)) el("circle", { cx: c0[0], cy: c0[1], r: .3 * k, fill: col, opacity: .3 }, world); });
    }
    function drawTruck(o, cz, cx, t) { // 12/25 大型トラック（前から見た形）：キャブ・大きな前窓と運転する人・荷台の箱・横の面・タイヤ3軸・方向指示器
      var z = o.z - cz; if (z < 1.5 && !TRN) return; var w = o.w || 2.45, x0 = o.x - w / 2 - cx, x1 = o.x + w / 2 - cx, c = o.color || "#E9EDF1", g = el("g", {}, world), K = carKit(g, z, cz);
      var dk = shd(c, -.2), dk2 = shd(c, -.45), ED = "#4a525c", BX = o.box || "#F4F5F2", BXd = shd(BX, -.18), ST = o.stripe || "#2E6FB8", CL = 2.1, BL = 9.0, CH = 2.95, BH = 3.55;
      K.f([[x0 - .15, -.2, 0], [x1 + .15, -.2, 0], [x1 + .15, BL + .2, 0], [x0 - .15, BL + .2, 0]], { fill: "#000", opacity: .3, rd: 0 });
      var sx = x0 > 0 ? x0 : (x1 < 0 ? x1 : null), si = x0 > 0 ? 1 : -1;
      if (sx != null) { var bx = sx - si * .02;
        [1.05, 6.4, 7.75].forEach(function (wz) { K.tire(bx, wz, .52); });
        K.f([[bx, CL + .15, .95], [bx, BL, .95], [bx, BL, BH], [bx, CL + .15, BH]], { fill: BXd, stroke: ED, "stroke-width": .5, rd: .02 });   // 荷台の箱の横
        [3.4, 5.0, 6.6].forEach(function (dz) { var a = P(bx, z + dz, 1.0), b = P(bx, z + dz, BH - .05); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: shd(BX, -.3), "stroke-width": Math.max(.4, F * .02 / TD(bx, z + dz)) }, g); });
        K.f([[bx, CL + .15, .7], [bx, BL, .7], [bx, BL, .95], [bx, CL + .15, .95]], { fill: "#2a2f36", rd: 0 });   // 車台
        K.f([[sx, 0, .55], [sx, CL, .55], [sx, CL, CH], [sx, .25, CH], [sx, 0, CH - .2]], { fill: dk, stroke: ED, "stroke-width": .5, rd: .04 });   // キャブの横
        K.f([[sx, .35, 1.75], [sx, 1.55, 1.75], [sx, 1.55, 2.6], [sx, .45, 2.6]], { fill: "#263445", rd: .03 });   // ドアの窓
        K.f([[sx, .1, 1.15], [sx, CL - .05, 1.15], [sx, CL - .05, 1.3], [sx, .1, 1.3]], { fill: ST, rd: 0 });
        K.tire(bx, 1.05, .52);
      }
      if (TRN && z + BL < 0) { K.f([[x0, BL, .95], [x1, BL, .95], [x1, BL, BH], [x0, BL, BH]], { fill: BX, stroke: ED, "stroke-width": .6, rd: .02 }); K.f([[o.x - cx - .02, BL, 1], [o.x - cx + .02, BL, 1], [o.x - cx + .02, BL, BH - .05], [o.x - cx - .02, BL, BH - .05]], { fill: ED, rd: 0 }); K.f([[x0, BL, .6], [x1, BL, .6], [x1, BL, .95], [x0, BL, .95]], { fill: "#2a2f36", rd: 0 }); [[x0 + .08, x0 + .45], [x1 - .45, x1 - .08]].forEach(function (q) { K.f([[q[0], BL, .68], [q[1], BL, .68], [q[1], BL, .86], [q[0], BL, .86]], { fill: "#C8372D", rd: .02 }); }); }
      if (TRN && z < .1) return;   // 前の面が見えない向き
      K.f([[x0 - .02, 0, BH - .6], [x1 + .02, 0, BH - .6], [x1 + .02, CL + .15, BH], [x0 - .02, CL + .15, BH]], { fill: BX, stroke: ED, "stroke-width": .5, rd: .02 });   // 箱の前の面の上（キャブの屋根の上に見える）
      K.f([[x0 + .1, CL + .15, CH], [x1 - .1, CL + .15, CH], [x1 - .1, CL + .15, BH - .02], [x0 + .1, CL + .15, BH - .02]], { fill: BX, stroke: ED, "stroke-width": .5, rd: .02 });
      [[x0 + .15, x0 + .55], [x1 - .55, x1 - .15]].forEach(function (r) { K.f([[r[0], 0, 0], [r[1], 0, 0], [r[1], 0, .5], [r[0], 0, .5]], { fill: "#16191d", rd: .05 }); });   // 前のタイヤ
      K.f([[x0, 0, .35], [x1, 0, .35], [x1, 0, .78], [x0, 0, .78]], { fill: "#3d434b", stroke: "#22262c", "stroke-width": .5, rd: .03 });   // バンパー
      var px = o.x - cx; K.f([[px - .25, 0, .42], [px + .25, 0, .42], [px + .25, 0, .58], [px - .25, 0, .58]], { fill: "#fff", stroke: "#2f7d3a", "stroke-width": .5, rd: .02 });   // ナンバー
      K.f([[px - .17, 0, .47], [px + .17, 0, .47], [px + .17, 0, .51], [px - .17, 0, .51]], { fill: "#2f7d3a", opacity: .7, rd: 0 });
      K.f([[x0, 0, .78], [x1, 0, .78], [x1, 0, CH - .05], [x0, 0, CH - .05]], { fill: c, stroke: ED, "stroke-width": .6, rd: .06 });   // キャブの前の面
      K.f([[x0 + .5, 0, .9], [x1 - .5, 0, .9], [x1 - .5, 0, 1.4], [x0 + .5, 0, 1.4]], { fill: "#2a3038", stroke: "#8b929c", "stroke-width": .4 });   // グリル
      [1.0, 1.1, 1.2, 1.3].forEach(function (y) { K.f([[x0 + .55, 0, y], [x1 - .55, 0, y], [x1 - .55, 0, y + .02], [x0 + .55, 0, y + .02]], { fill: "#66707c", rd: 0 }); });
      K.f([[x0 + .02, 0, 1.47], [x1 - .02, 0, 1.47], [x1 - .02, 0, 1.6], [x0 + .02, 0, 1.6]], { fill: ST, rd: 0 });   // 青い帯
      [[x0 + .08, x0 + .45], [x1 - .45, x1 - .08]].forEach(function (r) { K.f([[r[0], 0, .86], [r[1], 0, .86], [r[1], 0, 1.12], [r[0], 0, 1.12]], { fill: "#DCE3EA", stroke: "#3a4048", "stroke-width": .5, rd: .04 }); });   // 前照灯
      var wl = o.winker && t >= o.winker[0] && Math.floor((t - o.winker[0]) / .4) % 2 === 0 || (o.winker && o.winkerOn);   // 方向指示器（右折＝トラックの右＝こちらから見て左）
      [[x0 - .04, x0 + .1], [x1 - .1, x1 + .04]].forEach(function (r, i) { var on = wl && (o.winker[2] === "L" ? i === 1 : i === 0); K.f([[r[0], 0, .9], [r[1], 0, .9], [r[1], 0, 1.25], [r[0], 0, 1.25]], { fill: on ? "#FFA51F" : "#B98A4A", rd: .02 }); if (on) { var cc = P(r[0] + .07, z, 1.07); el("circle", { cx: cc[0], cy: cc[1], r: F * .3 / TD(r[0], z), fill: "#FFB43A", opacity: .35 }, g); } });
      var WS = [[x0 + .12, 0, 1.68], [x1 - .12, 0, 1.68], [x1 - .14, 0, 2.72], [x0 + .14, 0, 2.72]];
      K.f(WS, { fill: "#34465e", stroke: "#22262c", "stroke-width": .6, rd: .05 });   // 大きな前窓
      K.person(x0 + .65, .7, 1.75, true, K.clip([WS]));   // 運転する人（右の席＝こちらから見て左）
      K.f([[x1 - .8, 0, 2.1], [x1 - .3, 0, 2.1], [x1 - .3, 0, 2.6], [x1 - .8, 0, 2.6]], { fill: "#4a6080", opacity: .5, rd: 0 });   // 映り込み
      K.f([[x0 + .3, 0, 2.78], [x1 - .3, 0, 2.78], [x1 - .3, 0, 2.88], [x0 + .3, 0, 2.88]], { fill: dk2, rd: 0 });   // 屋根の縁
      [[x0 - .42, x0 - .12, x0], [x1 + .12, x1 + .42, x1]].forEach(function (r, i) { var st = i ? r[0] : r[1]; K.f([[r[2], .3, 2.3], [st, .3, 2.3], [st, .3, 2.36], [r[2], .3, 2.36]], { fill: "#30363d", rd: 0 }); K.f([[r[0], .3, 1.75], [r[1], .3, 1.75], [r[1], .3, 2.45], [r[0], .3, 2.45]], { fill: "#3a4048", stroke: "#22262c", "stroke-width": .5, rd: .04 }); });   // 大きなミラー
    }
    var TRN = false; function TD(x, zz) { return TRN ? Math.max(.6, x * YS + zz * YC) : zz; }
    function drawTruckT(o, cz, cx, t) { // 12/27 あなたの指摘（HZ-002）：トラックも右折して出ていく。o.ph＝向き（0＝こちら向き、90度＝左へ）。前の面の真ん中を軸に、見る側を逆に回して描く
      if (!o.ph) return drawTruck(o, cz, cx, t); var a = YC, b = YS, c = Math.cos(o.ph), n = Math.sin(o.ph), wx = cx - o.x, wz = cz - o.z;
      YC = a * c + b * n; YS = (b * c - a * n) || 1e-9; TRN = true; try { drawTruck(Object.assign({}, o, { x: 0, z: 0 }), wx * n + wz * c, wx * c - wz * n, t); } finally { YC = a; YS = b; TRN = false; } }
    function drawBike(o, cz, cx) { // 12/26 夜 あなたの指摘で描き直し：前から見た二輪車と乗る人。1m＝k の縮尺の1枚の絵にして、向きが変わっても部品がばらけないようにした
      var bz = o.z - cz; if (!YS && bz < 1.5) return; var f0 = P(o.x - cx, bz, 0), zr = (o.x - cx) * YS + bz * YC, k = F / zr, C = o.color || "#C8372D", J = o.jacket || "#2d3a4f"; if (zr < 1.5) return;
      var g = el("g", o.ghost ? { opacity: .62 } : {}, world); if (o.ghost && o.clipR != null) { var gid = "gh" + Math.round(Math.random() * 1e9), gcp = el("clipPath", { id: gid }, g), gr = P(o.clipR - cx, bz, 0); el("rect", { x: -2000, y: -2000, width: gr[0] + 2000, height: 4000 }, gcp); g = el("g", { "clip-path": "url(#" + gid + ")" }, g); }   // 隠れた部分だけ
      if (o.ghost) el("rect", { x: f0[0] - .55 * k, y: f0[1] - 1.9 * k, width: 1.1 * k, height: 1.95 * k, rx: 3, fill: "none", stroke: "#fff", "stroke-width": 1.2, "stroke-dasharray": "3 2" }, g);
      var r0 = P(o.x - cx, bz + 1.35, 0), sk = (r0[0] - f0[0]) / k, sy = (r0[1] - f0[1]) / k, sr = zr / (zr + 1.35), b = el("g", { transform: "translate(" + f0[0] + " " + f0[1] + ") scale(" + k + ")" }, g), INK = "#1b2027", DK = "#262c34";
      sk = Math.max(-.3, Math.min(.3, sk * .6)); sy *= .8;
      function p(d, f, at, h) { return el("path", Object.assign({ d: d, fill: f, "stroke-linejoin": "round", "stroke-linecap": "round" }, at || {}), h || b); }
      function ln(d, c, w, h) { return p(d, "none", { stroke: c, "stroke-width": w }, h); }
      function two(fn) { [-1, 1].forEach(fn); }
      el("ellipse", { cx: sk * .5, cy: sy * .5, rx: .42 + Math.abs(sk) * .5, ry: .07 + Math.abs(sy) * .5, fill: "#000", opacity: .3 }, b);
      var rr = el("g", { transform: "translate(" + sk + " " + sy + ") scale(" + sr + ")" }, b);   // 後ろの車輪・後ろの足まわり
      el("rect", { x: -.085, y: -.62, width: .17, height: .62, rx: .08, fill: "#14171b" }, rr); el("rect", { x: .1, y: -.42, width: .1, height: .2, rx: .05, fill: "#8d96a0", stroke: INK, "stroke-width": .012 }, rr);   // 後輪とマフラー
      if (Math.abs(sk) > .05) { var qs = sk < 0 ? -1 : 1; p("M" + qs * .06 + " -.92L" + (sk + qs * .1) + " " + (sy - .84) + "L" + (sk + qs * .06) + " " + (sy - .34) + "L" + qs * .1 + " -.3Z", "#2f3740", { stroke: INK, "stroke-width": .012 }); ln("M" + sk + " " + (sy - .3) + "L" + qs * .08 + " -.36", "#8d96a0", .045); }   // 横から見える胴とつなぎの棒
      p("M" + (sk - .13) + " " + (sy - .8) + "L" + (sk + .13) + " " + (sy - .8) + "L.16 -.72L.15 -.98L-.15 -.98L-.16 -.72Z", shd(C, -.35), { stroke: INK, "stroke-width": .012 });   // 座席と後ろの胴
      p("M-.17 -.72L.17 -.72L.15 -.36Q0 -.28 -.15 -.36Z", "#3a424c", { stroke: INK, "stroke-width": .012 });   // エンジン
      [-.62, -.56, -.5, -.44].forEach(function (y) { ln("M-.13 " + y + "H.13", "#6b7580", .014); });
      two(function (q) {   // 足（膝を曲げてステップに乗せる）
        ln("M" + q * .13 + " -.93L" + q * .29 + " -.8", "#33425c", .17); ln("M" + q * .29 + " -.8L" + q * .25 + " -.42", "#2b3850", .13);
        p("M" + q * .17 + " -.44L" + q * .33 + " -.44L" + q * .345 + " -.27L" + q * .16 + " -.27Z", "#15181c"); ln("M" + q * .14 + " -.265H" + q * .37, "#7b858f", .025); });
      el("rect", { x: -.072, y: -.61, width: .144, height: .61, rx: .07, fill: "#15181c", stroke: "#000", "stroke-width": .008 }, b);   // 前輪
      [-.1, -.17, -.24].forEach(function (y) { ln("M-.05 " + y + "L0 " + (y + .035) + "L.05 " + y, "#3a424c", .012); });
      two(function (q) { el("ellipse", { cx: q * .092, cy: -.3, rx: .016, ry: .13, fill: "#b9c1c9", stroke: "#5b646e", "stroke-width": .008 }, b); ln("M" + q * .115 + " -.3L" + q * .105 + " -.62", "#4a535d", .05); ln("M" + q * .105 + " -.6L" + q * .1 + " -1.0", "#cfd6dd", .036); });   // ブレーキの円盤とフォーク
      p("M-.085 -.5Q-.095 -.7 0 -.71Q.095 -.7 .085 -.5L.06 -.55Q0 -.6 -.06 -.55Z", C, { stroke: INK, "stroke-width": .01 });   // 前のどろよけ
      p("M-.19 -.98Q-.21 -.8 -.11 -.74H.11Q.21 -.8 .19 -.98Q.12 -1.08 0 -1.08Q-.12 -1.08 -.19 -.98Z", C, { stroke: INK, "stroke-width": .014 }); p("M-.16 -.99Q-.1 -1.05 0 -1.05L0 -1.0Q-.1 -1.0 -.15 -.93Z", shd(C, .35));   // 燃料タンクと前の覆い
      p("M-.21 -1.0Q-.27 -1.2 -.25 -1.42Q-.13 -1.5 0 -1.5Q.13 -1.5 .25 -1.42Q.27 -1.2 .21 -1.0Q0 -.93 -.21 -1.0Z", J, { stroke: INK, "stroke-width": .014 }); p("M.06 -.965Q.17 -.97 .21 -1.0Q.27 -1.2 .25 -1.42L.14 -1.47Q.17 -1.2 .06 -.965Z", shd(J, -.18));   // 上着
      ln("M0 -1.46V-.97", INK, .012); p("M-.235 -1.27H.235L.232 -1.2H-.232Z", "#EEF2F5", { opacity: .9 }); p("M-.09 -1.5L0 -1.41L.09 -1.5L.07 -1.55H-.07Z", shd(J, -.3), { stroke: INK, "stroke-width": .01 });
      two(function (q) {   // 腕・手袋
        ln("M" + q * .235 + " -1.38L" + q * .4 + " -1.2L" + q * .335 + " -1.06", INK, .135); ln("M" + q * .235 + " -1.38L" + q * .4 + " -1.2L" + q * .335 + " -1.06", q > 0 ? shd(J, -.14) : J, .11); });
      ln("M-.4 -1.03Q-.24 -1.04 -.14 -1.0H.14Q.24 -1.04 .4 -1.03", DK, .035);   // ハンドル
      two(function (q) { ln("M" + q * .27 + " -1.035L" + q * .41 + " -1.03", "#0f1114", .06); ln("M" + q * .315 + " -1.05L" + q * .36 + " -1.045", "#20262e", .095); ln("M" + q * .25 + " -1.0L" + q * .4 + " -.985", "#c3cad1", .014);
        ln("M" + q * .25 + " -1.05Q" + q * .27 + " -1.18 " + q * .37 + " -1.235", DK, .018); el("ellipse", { cx: q * .4, cy: -1.265, rx: .072, ry: .05, fill: "#9fc3da", stroke: DK, "stroke-width": .02 }, b);   // ミラー
        ln("M" + q * .12 + " -.89H" + q * .21, DK, .02); el("circle", { cx: q * .225, cy: -.89, r: .032, fill: "#F59A23", stroke: DK, "stroke-width": .01 }, b); });   // 方向指示器
      el("rect", { x: -.08, y: -1.08, width: .16, height: .08, rx: .03, fill: DK }, b);   // 計器
      if (o.lights !== false) { el("circle", { cx: 0, cy: -.89, r: .26, fill: "#FFF3B0", opacity: .22 }, b); el("circle", { cx: 0, cy: -.89, r: .17, fill: "#FFF3B0", opacity: .35 }, b); }
      el("circle", { cx: 0, cy: -.89, r: .115, fill: "#d9dfe5", stroke: DK, "stroke-width": .018 }, b); el("circle", { cx: 0, cy: -.89, r: .088, fill: o.lights === false ? "#C9D2DB" : "#FFFBE0" }, b); el("circle", { cx: 0, cy: -.89, r: .04, fill: "#fff" }, b);   // 前照灯（昼も点灯）
      var H0 = o.helmet || "#F4F5F7";   // 顔まで覆うヘルメット
      p("M-.135 -1.62Q-.145 -1.79 0 -1.8Q.145 -1.79 .135 -1.62Q.13 -1.5 .06 -1.475H-.06Q-.13 -1.5 -.135 -1.62Z", H0, { stroke: INK, "stroke-width": .014 }); p("M.05 -1.79Q.145 -1.77 .135 -1.62Q.13 -1.5 .06 -1.475H.03Q.09 -1.6 .05 -1.79Z", shd(H0, -.14));
      p("M-.118 -1.68Q0 -1.72 .118 -1.68L.112 -1.6Q0 -1.555 -.112 -1.6Z", "#1d2936", { stroke: INK, "stroke-width": .01 }); p("M-.095 -1.672Q-.05 -1.69 -.01 -1.692L-.04 -1.6Q-.075 -1.603 -.095 -1.61Z", "#6f8aa3", { opacity: .7 });
      p("M-.03 -1.795L.03 -1.795L.022 -1.71H-.022Z", C); ln("M-.045 -1.52H.045", "#4a535d", .014);
    }
    function drawCycle(o, cz, cx) { // 12/25 自転車（前から見た形）：細い前輪・泥よけ・前かご・ハンドル・こいでいる人（ヘルメット）
      var z = o.z - cz; if (z < 1.5) return; var g = el("g", {}, world), x = o.x - cx, k = F / z, J = o.jacket || "#F28C28", C = o.color || "#2E9E6B";
      function sg(a, b, w, c) { var p = P(x + a[0], z, a[1]), q = P(x + b[0], z, b[1]); el("line", { x1: p[0], y1: p[1], x2: q[0], y2: q[1], stroke: c, "stroke-width": w * k, "stroke-linecap": "round" }, g); }
      function ov(a, rx, ry, c, st) { var p = P(x + a[0], z, a[1]); el("ellipse", Object.assign({ cx: p[0], cy: p[1], rx: rx * k, ry: ry * k, fill: c }, st || {}), g); }
      function pg(a, c, st) { el("polygon", Object.assign({ points: pts(a.map(function (q) { return P(x + q[0], z, q[1]); })), fill: c, "stroke-linejoin": "round" }, st || {}), g); }
      ov([0, .01], .42, .06, "#000", { opacity: .28 });   // 影
      ov([0, .33], .045, .33, "#16191d");   // 前輪
      sg([-.07, .33], [-.05, .78], .03, "#C9D2DB"); sg([.07, .33], [.05, .78], .03, "#C9D2DB");   // フォーク
      sg([0, .5], [0, .68], .09, C);   // 泥よけ
      sg([-.13, .95], [-.2, .66], .15, "#2B3A55"); sg([-.2, .66], [-.15, .3], .11, "#2B3A55"); sg([-.21, .24], [-.12, .24], .09, "#F2F3F5");   // 足（上げている側）
      sg([.13, .95], [.17, .5], .15, "#2B3A55"); sg([.17, .5], [.15, .17], .11, "#2B3A55"); sg([.12, .11], [.21, .11], .09, "#F2F3F5");   // 足（下げている側）
      pg([[-.2, .92], [.2, .92], [.25, 1.42], [.12, 1.5], [-.12, 1.5], [-.25, 1.42]], J, { stroke: J, "stroke-width": .05 * k });   // 胴
      sg([-.25, 1.38], [-.34, 1.18], .11, J); sg([.25, 1.38], [.34, 1.18], .11, J); sg([-.34, 1.18], [-.28, 1.02], .08, "#E8B58F"); sg([.34, 1.18], [.28, 1.02], .08, "#E8B58F");   // 腕
      sg([-.31, 1.01], [.31, 1.01], .045, "#22262c");   // ハンドル
      pg([[-.18, .97], [.18, .97], [.14, .7], [-.14, .7]], "#D5DAE0", { stroke: "#4a525c", "stroke-width": .022 * k });   // 前かご
      [-.09, 0, .09].forEach(function (d) { sg([d, .95], [d * .8, .72], .014, "#4a525c"); }); sg([-.16, .84], [.16, .84], .014, "#4a525c");
      ov([0, .63], .045, .045, "#FFF6C8", { stroke: "#3a4048", "stroke-width": .4 });   // 前照灯
      sg([0, 1.5], [0, 1.57], .1, "#E8B58F"); ov([0, 1.67], .115, .14, "#F0C29C");   // 首と顔
      (function () { var a = P(x - .145, z, 1.7), b = P(x + .145, z, 1.7), r = .145 * k; el("path", { d: "M" + a[0] + " " + a[1] + "A" + r + " " + r * 1.1 + " 0 0 1 " + b[0] + " " + b[1] + "Z", fill: "#F2F3F5", stroke: "#3a4048", "stroke-width": .5 }, g); })();   // ヘルメット
    }
    function drawPed(o, cz, cx, t) {
      if (o.show && !inR(t, o.show[0], o.show[1])) return; var x = o.keys ? lk(o.keys, t, 1) : o.x, z = o.z - cz; if (z < 1.2) return;
      var f = P(x - cx, z, 0), hd = P(x - cx, z, 1.65), h = f[1] - hd[1], g = el("g", {}, world), sw = Math.sin(t * 9) * h * .1 * (o.step || o.keys && t < o.keys[o.keys.length - 1][0] ? 1 : 0), X = f[0], C = o.color || "#D9534F"; if (o.wall && o.wall[1] - cz > .3) { var wid = "pw" + Math.round(Math.random() * 1e9), wcp = el("clipPath", { id: wid }, g), we = P(o.wall[0] - cx, o.wall[1] - cz, 0)[0]; el("rect", { x: we, y: -2000, width: 4000, height: 4000 }, wcp); g.setAttribute("clip-path", "url(#" + wid + ")"); }   // 12/26 塀の陰にいる間は、塀の端から先に出た分だけ見せる（HZ-007）
      el("ellipse", { cx: X, cy: f[1], rx: h * .18, ry: h * .04, fill: "#000", opacity: .25 }, g);
      if (o.walk) {   // 12/23 歩いている姿（後ろから）：片足は踏み出して靴の裏が見え、腕は前後に振る
        var hip = hd[1] + h * .55;
        el("path", { d: "M" + (X - h * .05) + " " + hip + "L" + (X - h * .07) + " " + (f[1] - h * .02), stroke: "#2d3a4f", "stroke-width": h * .1, "stroke-linecap": "round", fill: "none" }, g);
        el("path", { d: "M" + (X + h * .05) + " " + hip + "L" + (X + h * .07) + " " + (hip + h * .2) + "L" + (X + h * .05) + " " + (f[1] - h * .12), stroke: "#2d3a4f", "stroke-width": h * .1, "stroke-linecap": "round", "stroke-linejoin": "round", fill: "none" }, g);
        el("ellipse", { cx: X - h * .07, cy: f[1] - h * .01, rx: h * .055, ry: h * .03, fill: "#222" }, g); el("ellipse", { cx: X + h * .05, cy: f[1] - h * .1, rx: h * .05, ry: h * .035, fill: "#ddd", stroke: "#222", "stroke-width": h * .012 }, g);
        el("rect", { x: X - h * .13, y: hd[1] + h * .17, width: h * .26, height: h * .42, rx: h * .08, fill: C }, g);
        el("path", { d: "M" + (X - h * .12) + " " + (hd[1] + h * .22) + "L" + (X - h * .2) + " " + (hd[1] + h * .5), stroke: C, "stroke-width": h * .07, "stroke-linecap": "round" }, g);
        el("path", { d: "M" + (X + h * .12) + " " + (hd[1] + h * .22) + "L" + (X + h * .14) + " " + (hd[1] + h * .42), stroke: shd(C, -.25), "stroke-width": h * .07, "stroke-linecap": "round" }, g);
        el("circle", { cx: X - h * .2, cy: hd[1] + h * .52, r: h * .035, fill: "#F2C9A0" }, g);
        el("rect", { x: X - h * .05, y: hd[1] + h * .16, width: h * .1, height: h * .04, fill: "#F2C9A0" }, g);
        el("circle", { cx: X, cy: hd[1] + h * .09, r: h * .095, fill: "#3b2a20" }, g); return;
      }
      el("line", { x1: X - (o.back ? h * .05 : 0), y1: hd[1] + h * .55, x2: X - sw - (o.back ? h * .07 : 0), y2: f[1], stroke: "#2d3a4f", "stroke-width": h * .1, "stroke-linecap": "round" }, g);
      el("line", { x1: X + (o.back ? h * .05 : 0), y1: hd[1] + h * .55, x2: X + sw + (o.back ? h * .07 : 0), y2: f[1], stroke: "#2d3a4f", "stroke-width": h * .1, "stroke-linecap": "round" }, g);
      el("rect", { x: X - h * .13, y: hd[1] + h * .17, width: h * .26, height: h * .42, rx: h * .08, fill: o.color || "#D9534F" }, g);
      el("line", { x1: X - h * .12, y1: hd[1] + h * .22, x2: X - h * .16 + sw, y2: hd[1] + h * .5, stroke: o.color || "#D9534F", "stroke-width": h * .07, "stroke-linecap": "round" }, g);
      el("line", { x1: X + h * .12, y1: hd[1] + h * .22, x2: X + h * .16 - sw, y2: hd[1] + h * .5, stroke: o.color || "#D9534F", "stroke-width": h * .07, "stroke-linecap": "round" }, g);
      el("circle", { cx: X, cy: hd[1] + h * .09, r: h * .095, fill: o.back ? "#3b2a20" : "#F2C9A0" }, g); el("path", { d: "M" + (X - h * .095) + " " + (hd[1] + h * .08) + "a" + h * .095 + " " + h * .095 + " 0 0 1 " + h * .19 + " 0Z", fill: "#3b2a20" }, g);
    }
    // 12/19 本免のイラスト場面：路線バス（後ろから）・対向車（前から）・停留所。scene.ordered=true で奥から順に描く（バスの陰に人を隠す）
    function drawBus(o, cz, cx, t) { // 路線バスの後ろ（12/19 あなたの指摘で描き直し：丸い角・大きな後ろ窓・窓の中の行き先・屋根の機械・横の窓の列。クリームと緑は宅配便に見えるので使わない）
      var z = o.z - cz; if (z < 1.2) return; var w = 2.5, len = o.len || 10.5, T = 3.02, B = .3, x0 = o.x - w / 2 - cx, x1 = o.x + w / 2 - cx, g = el("g", {}, world), k = F / z;
      var BODY = "#F3F6FA", BLUE = "#2F6FC4", RED = "#E2553D", EDGE = "#5d6876", GLASS = "#26313f";
      function q(a, y) { return P(x0 + a, z, y); }
      function r(a, b, y0, y1, at, rd) { var p = q(a, y1), e = q(b, y0); return el("rect", Object.assign({ x: p[0], y: p[1], width: e[0] - p[0], height: e[1] - p[1], rx: (rd || 0) * k }, at), g); }
      function sd(za, zb, y0, y1, at) { el("polygon", Object.assign({ points: pts([P(x1, z + za, y0), P(x1, z + zb, y0), P(x1, z + zb, y1), P(x1, z + za, y1)]) }, at), g); }
      function tx(a, y, sz, c, s, sp) { var p = q(a, y), e = el("text", { x: p[0], y: p[1], "font-size": sz * k, "font-weight": 900, fill: c, "text-anchor": "middle" }, g); if (sp) { e.setAttribute("textLength", sp * k); e.setAttribute("lengthAdjust", "spacingAndGlyphs"); } e.textContent = s; }
      el("polygon", { points: pts([P(x0 - .1, z - .3, 0), P(x1 + .3, z - .3, 0), P(x1 + .3, z + len, 0), P(x0 - .1, z + len, 0)]), fill: "#000", opacity: .25 }, g);
      if (x1 < 0) {
        sd(.1, len, B, T - .06, { fill: "#DCE3EB", stroke: EDGE, "stroke-width": .4 }); sd(.1, len, B, 1.2, { fill: "#2560AE" }); sd(.1, len, 1.2, 1.32, { fill: RED });
        for (var i = 0; i < 6; i++) sd(.5 + i * 1.65, .5 + i * 1.65 + 1.45, 1.55, 2.62, { fill: GLASS });
        [2.3, 8.2].forEach(function (c) { sd(c - .5, c + .5, 0, .95, { fill: "#1b1f25" }); });
        var m = P(x1 + .28, z + len, 2.2), mk = F / (z + len); el("rect", { x: m[0] - .12 * mk, y: m[1], width: .24 * mk, height: .5 * mk, rx: .05 * mk, fill: "#1b1f25" }, g);
      }
      r(.14, .5, 0, .5, { fill: "#1b1f25" }, .05); r(2.0, 2.36, 0, .5, { fill: "#1b1f25" }, .05);
      r(.55, 1.95, T - .1, T + .2, { fill: "#D5DCE4", stroke: EDGE, "stroke-width": .5 }, .09);
      var id = "bus" + Math.round(Math.random() * 1e9), cp = el("clipPath", { id: id }, g); (function () { var p = q(0, T), e = q(2.5, B); el("rect", { x: p[0], y: p[1], width: e[0] - p[0], height: e[1] - p[1], rx: .26 * k }, cp); })();
      r(0, 2.5, B, T, { fill: BODY }, .26); var g0 = g; g = el("g", { "clip-path": "url(#" + id + ")" }, g0);
      r(0, 2.5, B, 1.2, { fill: BLUE }); r(0, 2.5, 1.2, 1.32, { fill: RED }); r(0, 2.5, B - .1, .52, { fill: "#2b3038" }); g = g0;
      r(0, 2.5, B, T, { fill: "none", stroke: EDGE, "stroke-width": .8 }, .26);
      r(.14, 2.36, 1.98, 2.86, { fill: GLASS, stroke: "#11161d", "stroke-width": .6 }, .13); r(.2, 2.3, 2.02, 2.2, { fill: "#4b6078", opacity: .55 }, .08);
      r(.42, 2.08, 2.42, 2.78, { fill: "#0b0d10" }, .03); tx(1.25, 2.5, .29, "#FFA62B", o.dest || "中央駅 行", 1.45);
      r(.6, 1.9, 1.62, 1.86, { fill: "#1F58A8" }, .03); tx(1.25, 1.68, .17, "#fff", "ノンステップバス", 1.18);
      r(.62, 1.88, .78, 1.14, { fill: "none", stroke: "#1d4c8c", "stroke-width": .6 }, .04); r(.16, .4, .6, 1.1, { fill: "#1b1f25" }, .03);
      r(1.0, 1.5, .55, .76, { fill: "#2E7D4F", stroke: "#fff", "stroke-width": .5 }, .02);
      var on = o.winker && inR(t, o.winker[0], o.winker[1]) && Math.floor((t - o.winker[0]) / .4) % 2 === 0;   // 12/26 依頼357：点滅（真上の小窓と同じ拍）
      [[.08, .3, .5], [2.2, 2.42, 2.0]].forEach(function (b, i) { var y = on && i === 1; r(Math.min(b[0], b[2] - .2), Math.max(b[1], b[2]), 1.34, 1.58, { fill: "#3a1216" }, .03);
        r(i ? 2.0 : .3, i ? 2.2 : .5, 1.36, 1.56, { fill: "#D0202F" }, .02); r(b[0], b[1], 1.36, 1.56, { fill: y ? "#FFB000" : "#B9772A", stroke: y ? "#fff" : "none", "stroke-width": .9 }, .02); });
    }
    function drawStop(o, cz, cx) { var z = o.z - cz; if (z < 1.5) return; var a = P(o.x - cx, z, 0), b = P(o.x - cx, z, 2.3), k = F / z;
      el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#5b6470", "stroke-width": k * .07 }, world); el("rect", { x: a[0] - k * .3, y: P(0, z, 1.75)[1], width: k * .6, height: k * .8, fill: "#fff", stroke: "#5b6470", "stroke-width": .4 }, world);
      el("circle", { cx: b[0], cy: b[1], r: k * .36, fill: "#1F6FB2", stroke: "#fff", "stroke-width": .7 }, world); var tx = el("text", { x: b[0], y: b[1] + k * .1, "font-size": k * .27, "font-weight": 900, fill: "#fff", "text-anchor": "middle" }, world); tx.textContent = "バス"; }
    function drawWork(o, cz, cx, t) { // 12/15 工事の場所（掘った路面・正面と横の黄黒の柵・手前のコーンの斜め並び・「工事中」の看板）
      var x0 = o.x0, x1 = o.x1, z0 = o.z0, z1 = o.z1, g = el("g", {}, world); if (z1 - cz < 1.2) return;
      poly(quad(x0, x1, Math.max(z0, cz + 1), z1, cx, cz), { fill: "#8C8173" }, g);
      for (var z = Math.max(z0, cz + 1); z < z1; z += 1) { var zb = Math.min(z + 1, z1), k = Math.round(z - z0) % 2; if (zb - cz < 1.2) continue;
        poly([P(x1 - cx, z - cz, .15), P(x1 - cx, zb - cz, .15), P(x1 - cx, zb - cz, 1.0), P(x1 - cx, z - cz, 1.0)], { fill: k ? "#1b1b1b" : "#FFD21F", stroke: "#6b5a00", "stroke-width": .3 }, g); }
      if (z0 - cz > 1.2) for (var x = x0; x < x1 - .01; x += .5) { var xb = Math.min(x + .5, x1), kk = Math.round((x - x0) / .5) % 2;
        poly([P(x - cx, z0 - cz, .15), P(xb - cx, z0 - cz, .15), P(xb - cx, z0 - cz, 1.0), P(x - cx, z0 - cz, 1.0)], { fill: kk ? "#1b1b1b" : "#FFD21F", stroke: "#6b5a00", "stroke-width": .3 }, g); }
      (o.cones || []).forEach(function (q) { var zz = q[1] - cz; if (zz < 1.2) return; var b = P(q[0] - cx, zz, 0), tp = P(q[0] - cx, zz, .7), r = F * .2 / zz;
        el("polygon", { points: pts([[b[0] - r, b[1]], [b[0] + r, b[1]], [tp[0], tp[1]]]), fill: "#F26B1D", stroke: "#8a3a0a", "stroke-width": .4 }, g);
        var m = P(q[0] - cx, zz, .38); el("rect", { x: m[0] - r * .55, y: m[1] - r * .2, width: r * 1.1, height: r * .4, fill: "#fff" }, g); });
      if (o.sign) { var sz = o.sign[1] - cz; if (sz > 1.5) { var a = P(o.sign[0] - .6 - cx, sz, 1.6), b = P(o.sign[0] + .6 - cx, sz, .5), lg = P(o.sign[0] - cx, sz, 0);
        el("line", { x1: lg[0], y1: lg[1], x2: lg[0], y2: b[1], stroke: "#555", "stroke-width": Math.max(.5, F * .06 / sz) }, g);
        el("rect", { x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1], fill: "#FFD21F", stroke: "#1b1b1b", "stroke-width": Math.max(.4, F * .04 / sz) }, g);
        var tx = el("text", { x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 + F * .13 / sz, "font-size": F * .36 / sz, "font-weight": 900, fill: "#1b1b1b", "text-anchor": "middle" }, g); tx.textContent = "工事中"; } }
    }
    // 12/26 HZ-009・002：交差点を曲がる動き。path {x,z,yaw,seg:[[長さ,曲がり(1/半径、右が＋)]…]}＝車の中心の通り道、look [[時刻,首を向ける角度]]
    function pathAt(s) { var q = S.path, x = q.x, z = q.z, a = q.yaw || 0, left = s; for (var i = 0; i < q.seg.length && left > 1e-6; i++) { var L1 = Math.min(left, q.seg[i][0]), k = q.seg[i][1] || 0; left -= L1;
        if (!k) { x += Math.sin(a) * L1; z += Math.cos(a) * L1; } else { var a2 = a + k * L1; x += (Math.cos(a) - Math.cos(a2)) / k; z += (Math.sin(a2) - Math.sin(a)) / k; a = a2; } }
      return [x, z, a]; }
    function poly3(A, at, cz, cx, p) { var Q = A.map(function (r) { var x = r[0] - cx, z = r[1] - cz; return [x * YC - z * YS, x * YS + z * YC, r[2] || 0]; }), N = .5, O = [];
      for (var i = 0; i < Q.length; i++) { var a = Q[i], b = Q[(i + 1) % Q.length], ia = a[1] >= N, ib = b[1] >= N; if (ia) O.push(a); if (ia !== ib) { var u = (N - a[1]) / (b[1] - a[1]); O.push([a[0] + (b[0] - a[0]) * u, N, a[2] + (b[2] - a[2]) * u]); } }
      if (O.length < 3) return; var q = O.map(function (r) { return [W / 2 + F * r[0] / r[1], HOR + F * (EYE - r[2]) / r[1]]; }), xs = q.map(function (r) { return r[0]; }); if (Math.max.apply(0, xs) < -60 || Math.min.apply(0, xs) > W + 60) return;
      el("polygon", Object.assign({ points: pts(q) }, at), p || world); }
    function drawTurn(cz, cx, t, objs) {
      var CR = scene.cross, z0 = CR.z0, z1 = CR.z1, zm = (z0 + z1) / 2, B = 90, cc = scene.center || 1.75;
      function gr(x0, x1, za, zb, c) { poly3([[x0, za], [x1, za], [x1, zb], [x0, zb]], { fill: c }, cz, cx); }
      el("rect", { x: -200, y: -200, width: W + 400, height: HOR + 200, fill: "url(#ck-sky)" }, world);
      el("rect", { x: -200, y: HOR, width: W + 400, height: H, fill: "#A9C99A" }, world);
      el("path", { d: "M-200 " + HOR + " Q 40 " + (HOR - 14) + " 160 " + (HOR - 6) + " T 520 " + HOR + "Z", fill: "#9DB7A8" }, world);
      var SW = "#CFC8BA", RD = "#6E747C", KB = "#E5E7EB", ZB = "#F2F3F5";
      [[-B, z0], [z1, B + 60]].forEach(function (v) { gr(L - 3.3, L, v[0], v[1], SW); gr(R, R + 2.8, v[0], v[1], SW); });
      [[-B, L], [R, B]].forEach(function (h) { gr(h[0], h[1], z1, z1 + 2.8, SW); gr(h[0], h[1], z0 - 2.8, z0, SW); });
      gr(L, R, -B, B + 60, RD); gr(-B, B, z0, z1, RD);
      [[-B, z0], [z1, B + 60]].forEach(function (v) { gr(L - .15, L, v[0], v[1], KB); gr(R, R + .15, v[0], v[1], KB); gr(L + .1, L + .25, v[0], v[1], "#fff"); gr(R - .25, R - .1, v[0], v[1], "#fff"); });
      [[-B, L], [R, B]].forEach(function (h) { gr(h[0], h[1], z1, z1 + .15, KB); gr(h[0], h[1], z0 - .15, z0, KB); });
      (scene.lines || []).forEach(function (q) { var w = q.w || .15; [[-B, z0 - 6], [z1 + 5.6, B + 60]].forEach(function (v) { if (q.dash) for (var z = v[0]; z < v[1]; z += 8) gr(q.x - w, q.x + w, z, Math.min(z + 5, v[1]), "#fff"); else gr(q.x - w, q.x + w, v[0], v[1], "#fff"); }); });
      [[-B, L - 6], [R + 6, B]].forEach(function (h) { gr(h[0], h[1], zm - .08, zm + .08, "#fff"); (CR.lanes ? [].concat(CR.lanes) : []).forEach(function (d) { [-d, d].forEach(function (dz) { for (var x = h[0]; x < h[1]; x += 6) gr(x, Math.min(x + 3.5, h[1]), zm + dz - .06, zm + dz + .06, "#fff"); }); });
        if (CR.shoulder) [z0 + CR.shoulder, z1 - CR.shoulder].forEach(function (z) { gr(h[0], h[1], z - .06, z + .06, "#fff"); }); });
      for (var sx = L + .35; sx < R - .4; sx += 1) { gr(sx, sx + .5, z1 + .8, z1 + 4.6, ZB); gr(sx, sx + .5, z0 - 4.6, z0 - .8, ZB); }
      [[R + 1.2, R + 5], [L - 5, L - 1.2]].forEach(function (h) { for (var z = z0 + .4; z < z1 - .5; z += 1) gr(h[0], h[1], z, z + .5, ZB); });
      gr(cc, R - .1, z1 + 5.4, z1 + 5.85, "#fff"); gr(L + .1, cc, z0 - 5.85, z0 - 5.4, "#fff");
      gr(L - 6.0, L - 5.55, zm, z1 - .1, "#fff"); gr(R + 5.55, R + 6.0, z0 + .1, zm, "#fff");   // 横の道の停止線（左から来る車は北側、右から来る車は南側…日本は左側通行）
      var D = [];
      function box(x0, x1, za, zb, h, col) { var g = el("g", {}, world), st = { fill: col, stroke: "#9a8f80", "stroke-width": .5 };
        function face(ax, az, bx, bz, sh) { poly3([[ax, az, 0], [bx, bz, 0], [bx, bz, h], [ax, az, h]], Object.assign({}, st, { fill: shd(col, sh) }), cz, cx, g); var len = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / len, uz = (bz - az) / len;
          for (var w = 1; w + 1.4 < len; w += 2.4) [[1, 2.2], [3.4, 4.6]].forEach(function (y) { if (y[1] > h - .3) return; var a = [ax + ux * w, az + uz * w], b = [ax + ux * (w + 1.4), az + uz * (w + 1.4)]; poly3([[a[0], a[1], y[0]], [b[0], b[1], y[0]], [b[0], b[1], y[1]], [a[0], a[1], y[1]]], { fill: "#8FB3CC", stroke: "#fff", "stroke-width": .4 }, cz, cx, g); }); }
        if (cx < x0) face(x0, za, x0, zb, 0); if (cx > x1) face(x1, za, x1, zb, 0); if (cz < za) face(x0, za, x1, za, -.05); if (cz > zb) face(x0, zb, x1, zb, -.05); }
      function add(x, z, f) { var zr = (x - cx) * YS + (z - cz) * YC; D.push([Math.hypot(x - cx, z - cz), f, zr]); }
      function bb(x, z, f) { var dx = x - cx, dz = z - cz, xr = dx * YC - dz * YS, zr = dx * YS + dz * YC; if (zr < 1 || Math.abs(xr) > zr * .75 + 3) return; add(x, z, function () { var a = YC, b = YS; YC = 1; YS = 0; f(cx + xr, cz + zr); YC = a; YS = b; }); }   // 立っている物は、見ている向きに直してから描く
      function hs(x0, z, x1, zb, i) { add((x0 + x1) / 2, (z + zb) / 2, function () { box(x0, x1, z, zb, 5.5 + (i % 3) * 1.2, BC[i % BC.length]); }); }
      for (var i = -7; i < 12; i++) [[i * 12 + 3, -1, Math.abs(i * 7) % 11], [i * 12 + 8, 1, Math.abs(i * 5 + 3) % 11]].forEach(function (q) { if (q[0] < z1 + 7 && q[0] + 9 > z0 - (S.path.gap || 7)) return; if (q[1] < 0) hs(L - 10.45, q[0], L - 3.45, q[0] + 9, q[2]); else hs(R + 3.15, q[0], R + 10.15, q[0] + 9, q[2]); });
      for (var j = 0; j < 6; j++) { hs(L - 23 - j * 12, z1 + 3.4, L - 14 - j * 12, z1 + 10.4, (j * 4 + 1) % 11); hs(L - 21 - j * 12, z0 - 10.4, L - 12 - j * 12, z0 - 3.4, (j * 3 + 2) % 11); hs(R + 13 + j * 12, z1 + 3.4, R + 22 + j * 12, z1 + 10.4, (j * 5 + 4) % 11); hs(R + 14 + j * 12, z0 - 10.4, R + 23 + j * 12, z0 - 3.4, (j * 2 + 3) % 11); }
      for (var k = -2; k < 5; k++) { var pz = k * 30 + 10, tz = k * 30 + 25; if (!(pz > z0 - 2 && pz < z1 + 7)) bb(L - 1.2, pz, function (x, z) { pole(x, z, cz, cx); }); if (!(tz > z0 - 2 && tz < z1 + 7)) bb(R + 1.6, tz, function (x, z) { tree(x, z, cz, cx); }); }
      [-1, 1].forEach(function (sd) { for (var m = 0; m < 4; m++) bb((sd < 0 ? L - 11 : R + 11) + sd * m * 14, z1 + 1.8, function (x, z) { tree(x, z, cz, cx); }); });
      objs.forEach(function (o) { if (o.show && !inR(t, o.show[0], o.show[1])) return;
        if (o.type === "ped") return bb(o.x, o.z, function (x, z) { drawPed(Object.assign({}, o, { x: x, z: z, show: null, step: o.step && inR(t, o.step[0], o.step[1]) }), cz, cx, t); });
        if (o.ph) { var ox = o.x + 4.5 * Math.sin(o.ph), oz = o.z + 4.5 * Math.cos(o.ph); return add(ox, oz, function () { drawTruckT(o, cz, cx, t); }); }   // 曲がっているトラック
        var zr = (o.x - cx) * YS + (o.z - cz) * YC, xr = (o.x - cx) * YC - (o.z - cz) * YS; if (zr < 1.8 || xr < -zr * .8 - 4 || xr > zr * .8 + 4) return;
        var hf = (o.w || (o.type === "bike" ? .8 : o.type === "truck" ? 2.45 : 1.7)) / 2, f = { signal: drawSignal, truck: drawTruck, front: drawFront, bike: drawBike, car: drawCar }[o.type]; if (!f) return;
        add(o.x, o.zs != null ? o.zs : o.z, function () { f(o, cz, cx, t); }); });
      D.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (q) { q[1](); });
      if (S.fade) S.fade.forEach(function (q) { var d = Math.abs(t - q[0]) / q[1]; if (d < 1) el("rect", { x: -200, y: -200, width: W + 400, height: H + 400, fill: "#1b2029", opacity: Math.min(1, (1 - d) * 1.6) }, world); });   // 時間を飛ばすときの暗転
    }
    function gazePt(gz, cz, cx) { if (S.path && gz.sx == null) { var go = gz.follow != null ? S._objs.filter(function (q) { return q.id === (S.objs || scene.objs)[gz.follow].id; })[0] : gz; return P(go.x - cx, go.z - cz, gz.y || 0); }
      if (gz.sx != null) return [gz.sx, gz.sy];
      if (gz.follow != null && S._objs) { var src = (S.objs || scene.objs)[gz.follow], o = S._objs.filter(function (q) { return q.id === src.id; })[0] || src; if (o.type === "ped" && o.keys) return P(lk(o.keys, S._tt || 0, 1) - cx, Math.max(o.z - cz, 1.5), gz.y || .8); return P(o.x - cx, Math.max(o.z + 1 - cz, 1.5), gz.y || .8); }
      var z = Math.max(gz.z - cz, 1.5); return P(gz.x - cx, z, gz.y || 0); }
    function drawGaze(cz, cx, t) {
      (S.gaze || []).forEach(function (gz) { if (!inR(t, gz.t, gz.t2)) return; var p = gazePt(gz, cz, cx), k = t - gz.t, r = gz.r || 13 + 4 * Math.sin(k * 7), bx = p[0] + (gz.bx == null ? -r * .8 : gz.bx), by = p[1] + (gz.by == null ? -r * .8 : gz.by), col = gz.kind === "ng" ? "#E5243B" : "#FFD34D";
        var mk = gz.sx != null ? marksTop : marks;
        // 12/24 あなたの指摘（1.9.3 HP-09 ④）：直接目で確かめる場面は丸の中に何もない→顔を向ける向きの矢印（dir:"R"/"L"）にする
        if (gz.dir) { var sg = gz.dir === "L" ? -1 : 1, ax = p[0], ay = p[1], wv = 4 + 2 * Math.sin(k * 7); el("path", { d: "M" + (ax - sg * 22) + "," + (ay - 5) + "L" + (ax + sg * (2 + wv)) + "," + (ay - 5) + "L" + (ax + sg * (2 + wv)) + "," + (ay - 12) + "L" + (ax + sg * (16 + wv)) + "," + ay + "L" + (ax + sg * (2 + wv)) + "," + (ay + 12) + "L" + (ax + sg * (2 + wv)) + "," + (ay + 5) + "L" + (ax - sg * 22) + "," + (ay + 5) + "Z", fill: col, stroke: "#1b2029", "stroke-width": 1.4 }, mk); }
        else el("circle", { cx: p[0], cy: p[1], r: r, fill: "none", stroke: col, "stroke-width": 2.6 }, mk);
        if (gz.n) { if (gz.bx != null) el("line", { x1: p[0] + gz.bx * Math.min(1, r / Math.hypot(gz.bx, gz.by)), y1: p[1] + gz.by * Math.min(1, r / Math.hypot(gz.bx, gz.by)), x2: bx, y2: by, stroke: col, "stroke-width": 1.6 }, mk); el("circle", { cx: bx, cy: by, r: 7, fill: col, stroke: "#1b2029", "stroke-width": 1 }, mk); var tx = el("text", { x: bx, y: by + 4, "font-size": 10, "font-weight": 900, fill: "#1b2029", "text-anchor": "middle" }, mk); tx.textContent = gz.n; } });
    }
    function camAt(t, cz, cx) { // 視線の寄り引き：gaze の番号の場所へ寄る（-1 は全体）
      var C = S.cam; if (!C) return [W / 2, H / 2, 1];
      function pt(i) { if (i < 0 || !S.gaze[i]) return [W / 2, H / 2]; return gazePt(S.gaze[i], cz, cx); }
      var k = 0; while (k < C.length - 1 && t > C[k + 1][0]) k++; var a = C[k], b = C[Math.min(k + 1, C.length - 1)], u = b[0] > a[0] ? Math.max(0, Math.min(1, (t - a[0]) / (b[0] - a[0]))) : 0; u = u * u * (3 - 2 * u);
      var pa = pt(a[2]), pb = pt(b[2]); return [pa[0] + (pb[0] - pa[0]) * u, pa[1] + (pb[1] - pa[1]) * u, a[1] + (b[1] - a[1]) * u];
    }
    function carTop(g, x, y, w, h, col, me) { // 真上から見た車（前が上）：車体・前後の窓・屋根・タイヤ・ミラー・影
      el("rect", { x: x - w * .5 + 1, y: y + 1.5, width: w, height: h, rx: w * .3, fill: "#000", opacity: .25 }, g);
      [[-.56, .16], [.44, .16], [-.56, .7], [.44, .7]].forEach(function (q) { el("rect", { x: x + w * q[0], y: y + h * q[1], width: w * .12, height: h * .16, rx: 1, fill: "#1f2328" }, g); });
      el("rect", { x: x - w * .5, y: y, width: w, height: h, rx: w * .32, fill: col, stroke: me ? "#123a7a" : "#7b828c", "stroke-width": .8 }, g);
      el("path", { d: "M" + (x - w * .36) + " " + (y + h * .3) + "L" + (x + w * .36) + " " + (y + h * .3) + "L" + (x + w * .3) + " " + (y + h * .2) + "L" + (x - w * .3) + " " + (y + h * .2) + "Z", fill: "#3d4d63" }, g);
      el("path", { d: "M" + (x - w * .34) + " " + (y + h * .78) + "L" + (x + w * .34) + " " + (y + h * .78) + "L" + (x + w * .3) + " " + (y + h * .86) + "L" + (x - w * .3) + " " + (y + h * .86) + "Z", fill: "#3d4d63" }, g);
      el("rect", { x: x - w * .36, y: y + h * .32, width: w * .72, height: h * .44, rx: 2, fill: me ? "#3f80e6" : "#ffffff", opacity: .55 }, g);
      [[-1, 1], [1, 1]].forEach(function (q) { el("rect", { x: x + q[0] * w * .5 - (q[0] < 0 ? w * .14 : 0), y: y + h * .27, width: w * .14, height: h * .05, rx: .8, fill: col, stroke: "#555", "stroke-width": .4 }, g); });
      el("rect", { x: x - w * .42, y: y + h * .02, width: w * .2, height: h * .04, rx: .8, fill: "#FFF4C2" }, g); el("rect", { x: x + w * .22, y: y + h * .02, width: w * .2, height: h * .04, rx: .8, fill: "#FFF4C2" }, g);
      el("rect", { x: x - w * .42, y: y + h * .94, width: w * .2, height: h * .04, rx: .8, fill: "#C8102E" }, g); el("rect", { x: x + w * .22, y: y + h * .94, width: w * .2, height: h * .04, rx: .8, fill: "#C8102E" }, g);
    }
    function insetCross(c, mp, sc, t, objs, cz, cx, X0, w) { // 12/26 曲がる場面の小窓：横断歩道・線・通り道・トラック・二輪車・見えない所
      var CR = scene.cross, z0 = CR.z0, z1 = CR.z1, zm = (z0 + z1) / 2, cc = scene.center || 1.75;
      function rc(x0, x1, za, zb, f, at) { var a = mp(x0, zb), b = mp(x1, za); el("rect", Object.assign({ x: a[0], y: a[1], width: Math.max(.5, b[0] - a[0]), height: Math.max(.5, b[1] - a[1]), fill: f }, at || {}), c); }
      rc(L + .1, R - .1, z0 - .2, z1 + .2, "#6E747C");
      for (var sx = L + .35; sx < R - .4; sx += 1) { rc(sx, sx + .5, z1 + .8, z1 + 4.6, "#F2F3F5"); rc(sx, sx + .5, z0 - 4.6, z0 - .8, "#F2F3F5"); }
      [[R + 1.2, R + 5], [L - 5, L - 1.2]].forEach(function (h) { for (var z = z0 + .4; z < z1 - .5; z += 1) rc(h[0], h[1], z, z + .5, "#F2F3F5"); });
      rc(-80, L - 6, zm - .08, zm + .08, "#fff"); rc(R + 6, 80, zm - .08, zm + .08, "#fff"); rc(L + .1, cc, z0 - 5.85, z0 - 5.4, "#fff");
      var tot = S.path.seg.reduce(function (a, q) { return a + q[0]; }, 0), d = ""; for (var s = 0; s <= tot; s += .5) { var q = pathAt(s), m = mp(q[0], q[1]); d += (s ? "L" : "M") + m[0].toFixed(1) + " " + m[1].toFixed(1); } el("path", { d: d, fill: "none", stroke: "#9ecbff", "stroke-width": 1.4, "stroke-dasharray": "3 2" }, c);
      objs.forEach(function (o) { if (o.show && !inR(t, o.show[0], o.show[1])) return;
        if (o.type === "truck") { var len = o.len || 9, hw = 1.22; if (S.inset.blind && inR(t, S.inset.blind[0], S.inset.blind[1])) { var cs = [[-hw, 0], [hw, 0], [-hw, len], [hw, len]].map(function (k) { var c1 = Math.cos(o.ph || 0), s1 = Math.sin(o.ph || 0); return [o.x + k[0] * c1 + k[1] * s1, o.z - k[0] * s1 + k[1] * c1]; }).sort(function (a, b) { return Math.atan2(a[0] - cx, a[1] - cz) - Math.atan2(b[0] - cx, b[1] - cz); }), e0 = cs[0], e1 = cs[3], fr = function (e) { return mp(cx + (e[0] - cx) * 9, cz + (e[1] - cz) * 9); }; el("polygon", { points: pts([mp(e0[0], e0[1]), fr(e0), fr(e1), mp(e1[0], e1[1])]), fill: "#10151d", opacity: .55 }, c); }
          if (o.ph) { var tq = function (x0, x1, a0, a1, at) { var c1 = Math.cos(o.ph), s1 = Math.sin(o.ph); el("polygon", Object.assign({ points: pts([[x0, a0], [x1, a0], [x1, a1], [x0, a1]].map(function (k) { return mp(o.x + k[0] * c1 + k[1] * s1, o.z - k[0] * s1 + k[1] * c1); })) }, at), c); }; tq(-hw, hw, 0, len, { fill: "#E9EDF1", stroke: "#26313f", "stroke-width": .8 }); tq(-hw + .2, hw - .2, .3, 1.2, { fill: "#3d4d63" }); } else { rc(o.x - hw, o.x + hw, o.z, o.z + len, "#E9EDF1", { stroke: "#26313f", "stroke-width": .8, rx: 1.5 }); rc(o.x - hw + .2, o.x + hw - .2, o.z + .3, o.z + 1.2, "#3d4d63"); } }
        if (o.type === "bike") { var b0 = mp(o.x, o.z + 1), bg = el("g", { transform: "translate(" + b0[0] + " " + b0[1] + ")" }, c), bl = function (d, col, bw) { el("path", { d: d, fill: "none", stroke: col, "stroke-width": bw, "stroke-linecap": "round" }, bg); };   // 真上から見た二輪車（前が下）：車輪・車体・ハンドル・肩・ヘルメット
          bl("M0 -5.2V5.4", "#14171b", 1.7); bl("M0 -3.2V3", o.color || "#C8372D", 2.6); bl("M-2.7 2.6L0 3.4L2.7 2.6", "#14171b", .9); el("ellipse", { cx: 0, cy: -.4, rx: 2.9, ry: 1.6, fill: o.jacket || "#2d3a4f", stroke: "#1b2029", "stroke-width": .5 }, bg); el("circle", { cx: 0, cy: -.2, r: 1.35, fill: "#F4F5F7", stroke: "#1b2029", "stroke-width": .5 }, bg); } });
    }
    function inset(cz, cx, t, objs) { // 真上の小窓（縦横同じ縮尺。自分の車・止まっている車・ドア・人・間隔）
      var I = S.inset; if (!I || !inR(t, I.t, I.t2) || I.hide && inR(t, I.hide[0], I.hide[1])) return; var X0 = I.side === "L" && !(I.sideR && inR(t, I.sideR[0], I.sideR[1])) ? 10 : 214, Y0 = 34, w = 96, h = I.h || 132, sc = I.scK ? lk(I.scK, t, 1) : I.sc || 6.0, z0 = I.z0 != null ? I.z0 : cz - (I.backK ? lk(I.backK, t, 1) : I.back || 5.5), VS = I.visK ? lk(I.visK, t, 1) : I.vis || 1;   // 12/27 scK・backK・visK：前の車が離れるのに合わせて小窓を引く（HZ-001 のバス）
     
      function mp(x, z) { return [I.xc != null ? X0 + w / 2 + (x - I.xc) * sc : X0 + (x + 4.6) * sc, Y0 + h - (z - z0) * sc]; }
      var g = el("g", {}, ui); el("rect", { x: X0 - 3, y: Y0 - 16, width: w + 6, height: h + 19, rx: 8, fill: "#fff", stroke: "#1F6FB2", "stroke-width": 2 }, g);
      var tt = el("text", { x: X0 + w / 2, y: Y0 - 4, "font-size": 10, "font-weight": 800, fill: "#1F6FB2", "text-anchor": "middle" }, g); tt.textContent = "真上から";
      var clip = el("clipPath", { id: "ck-in" + (I.sideR ? X0 : "") }, defs); el("rect", { x: X0, y: Y0, width: w, height: h }, clip); var c = el("g", { "clip-path": "url(#ck-in" + (I.sideR ? X0 : "") + ")" }, g);
      el("rect", { x: X0, y: Y0, width: w, height: h, fill: "#CFC8BA" }, c);
      var a = mp(L, 0), b = mp(R, 0); el("rect", { x: a[0], y: Y0, width: b[0] - a[0], height: h, fill: "#6E747C" }, c);
      el("line", { x1: a[0] + .7, y1: Y0, x2: a[0] + .7, y2: Y0 + h, stroke: "#fff", "stroke-width": 1 }, c); el("line", { x1: b[0] - .7, y1: Y0, x2: b[0] - .7, y2: Y0 + h, stroke: "#fff", "stroke-width": 1 }, c);
      var off = ((cz * sc) % 16); (scene.lines || [{ x: 1.75, dash: true }]).forEach(function (ln) { var cl = mp(ln.x, 0); if (I.scK && ln.dash) { for (var dz = Math.floor(z0 / 3) * 3; dz < z0 + h / sc; dz += 3) { var d0 = mp(ln.x, dz), d1 = mp(ln.x, dz + 1.5); el("line", { x1: d0[0], y1: d0[1], x2: d1[0], y2: d1[1], stroke: ln.color || "#fff", "stroke-width": 1.2 }, c); } return; } el("line", { x1: cl[0], y1: Y0 - 16 + off, x2: cl[0], y2: Y0 + h + 16, stroke: ln.color || "#fff", "stroke-width": 1.2, "stroke-dasharray": ln.dash ? "8 8" : "none" }, c); });
      objs.forEach(function (o) { if (o.type !== "work") return; var a = mp(o.x0, o.z1), b = mp(o.x1, o.z0); el("rect", { x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1], fill: "#8C8173", stroke: "#FFD21F", "stroke-width": 1.6 }, c);
        (o.cones || []).forEach(function (q) { var cp = mp(q[0], q[1]); el("circle", { cx: cp[0], cy: cp[1], r: 1.6, fill: "#F26B1D" }, c); }); });
      if (I.all) {   // 12/26 HZ-006・008：横断歩道・踏切・停止線と、「ここまで進むと」の影（inset.all の場面だけ）
        (S.zebra || scene.zebra || []).forEach(function (zb) { for (var zx = L + .35; zx < R - .4; zx += 1) { var q0 = mp(zx, zb.z1), q1 = mp(zx + .5, zb.z0); el("rect", { x: q0[0], y: q0[1], width: q1[0] - q0[0], height: q1[1] - q0[1], fill: "#F2F3F5" }, c); } });
        if (scene.cross) { var ca = mp(0, scene.cross.z1), cb = mp(0, scene.cross.z0); el("rect", { x: X0, y: ca[1], width: w, height: cb[1] - ca[1], fill: "#6E747C" }, c); }
        if (S.path) insetCross(c, mp, sc, t, objs, cz, cx, X0, w);
        (scene.walls || []).forEach(function (wl) { var p0 = wl.x != null ? mp(wl.x, wl.z0) : mp(wl.x0, wl.z), p1 = wl.x != null ? mp(wl.x, wl.z1) : mp(wl.x1, wl.z); el("line", { x1: p0[0], y1: p0[1], x2: p1[0], y2: p1[1], stroke: "#7A3E22", "stroke-width": 3 }, c); });   // 塀
        if (scene.rail) { var Q = scene.rail, r0 = mp(L, Q.z1), r1 = mp(R, Q.z0); el("rect", { x: X0, y: r0[1], width: w, height: r1[1] - r0[1], fill: "#8C857A" }, c); el("rect", { x: r0[0], y: r0[1], width: r1[0] - r0[0], height: r1[1] - r0[1], fill: "#5E646B" }, c);
          [-.72, .72].forEach(function (d) { var y = mp(0, (Q.z0 + Q.z1) / 2 + d)[1]; el("line", { x1: X0, y1: y, x2: X0 + w, y2: y, stroke: "#D8DCE0", "stroke-width": 1.2 }, c); });
          if (Q.stop != null) { var s0 = mp(L + .1, Q.z0 - Q.stop), s1 = mp(scene.center || 0, Q.z0 - Q.stop - .45); el("rect", { x: s0[0], y: s0[1], width: s1[0] - s0[0], height: s1[1] - s0[1], fill: "#fff" }, c); } } }
      objs.forEach(function (o) { if (o.type !== "car") return; var p = mp(o.x, o.z + 4.4);
        if (o.door && t >= o.door[0] && !(o.door[2] && t >= o.door[2] + .25)) { var d0 = mp(o.x + .85, o.z + 3.1), d1 = mp(o.x + 1.8, o.z + 2.25); el("line", { x1: d0[0], y1: d0[1], x2: d1[0], y2: d1[1], stroke: "#E5243B", "stroke-width": 2.6, "stroke-linecap": "round" }, c); }
        carTop(c, p[0], p[1], 1.7 * sc * (I.vis || 1), 4.4 * sc * (I.vis || 1), o.color || "#F2F3F5", false); });
      if (I.all) objs.forEach(function (o) {   // 12/26 危険予測：路線バスと対向車も真上の小窓に（inset.all の場面だけ）
        if (o.type === "bus") { var bl2 = o.len || 10.5, bw = 2.5 * VS, b0 = mp(o.x - bw / 2, o.z + bl2); el("rect", { x: b0[0], y: b0[1], width: bw * sc, height: bl2 * sc, rx: 2, fill: "#F3F6FA", stroke: "#2560AE", "stroke-width": 1.4 }, c); el("rect", { x: b0[0] + 1.5, y: b0[1] + 1.5, width: bw * sc - 3, height: 3, fill: "#26313f" }, c); if (I.busText) { var bt2 = el("text", { x: mp(R, 0)[0] + 4, y: b0[1] + bl2 * sc / 2 + 3, "font-size": 8, "font-weight": 900, fill: "#123a7a" }, c); bt2.textContent = I.busText; }
          if (o.winker && inR(t, o.winker[0], o.winker[1]) && Math.floor((t - o.winker[0]) / .4) % 2 === 0) [1.5, bl2 * sc - 1.5].forEach(function (dy) { el("circle", { cx: b0[0] + bw * sc, cy: b0[1] + dy, r: 2, fill: "#FFB000" }, c); }); }
        if (o.type === "front") { var f0 = mp(o.x, o.z + 4.4), fg = el("g", { transform: "rotate(180 " + f0[0] + " " + (f0[1] + 2.2 * sc) + ")" }, c); carTop(fg, f0[0], f0[1], 1.7 * sc * (I.visK ? VS : 1), 4.4 * sc, o.color || "#F2F3F5", false); } });
      objs.forEach(function (o) { if (o.type === "ped" && (!o.show || inR(t, o.show[0], o.show[1]))) { var pp = mp(o.keys ? lk(o.keys, t, 1) : o.x, o.z); el("circle", { cx: pp[0], cy: pp[1], r: 3.4, fill: "#D9534F", stroke: "#fff", "stroke-width": 1.2 }, c); el("circle", { cx: pp[0], cy: pp[1], r: 1.6, fill: "#F2C9A0" }, c); } });
      if (I.all) objs.forEach(function (o) { if (o.type !== "cycle") return; var q0 = mp(o.x, o.z + 1.7), q1 = mp(o.x, o.z); el("line", { x1: q0[0], y1: q0[1], x2: q1[0], y2: q1[1], stroke: "#1b2029", "stroke-width": 1.8, "stroke-linecap": "round" }, c); el("circle", { cx: q0[0], cy: (q0[1] + q1[1]) / 2, r: 2.2, fill: "#2F9E6E", stroke: "#fff", "stroke-width": .8 }, c); });   // 自転車
      if (I.strip && inR(t, I.strip.t, I.strip.t2)) { var t0s = mp(I.strip.x0, 0), t1s = mp(I.strip.x1, 0); el("rect", { x: t0s[0], y: Y0, width: t1s[0] - t0s[0], height: h, fill: "#E5243B", opacity: .55 }, c); }   // 12/26 通ってはいけない帯（HZ-005 の路側帯）
      if (I.ghost && inR(t, I.ghost.t, I.ghost.t2)) { var gp = mp(I.ghost.x, I.ghost.z); el("rect", { x: gp[0] - .85 * sc, y: gp[1], width: 1.7 * sc, height: 4.4 * sc, rx: 3, fill: "#E5243B", "fill-opacity": .35, stroke: "#E5243B", "stroke-width": 1.6, "stroke-dasharray": "3 2" }, c); el("text", { x: gp[0] + 1.1 * sc, y: gp[1] + 2.5 * sc, "font-size": 8, "font-weight": 900, fill: "#fff", stroke: "#a3122a", "stroke-width": 2, "paint-order": "stroke" }, c).textContent = I.ghost.text; }   // 前の端が z
      var pl = mp(cx - .85, cz + 2.2); if (!S.path) el("line", { x1: pl[0], y1: pl[1], x2: pl[0], y2: I.busText ? Math.max(Y0, Math.min.apply(0, [pl[1]].concat(objs.filter(function (o) { return o.type === "bus" && o.z > cz; }).map(function (o) { return mp(0, o.z)[1] + 1; })))) : Y0, stroke: "#9ecbff", "stroke-width": 1, "stroke-dasharray": "3 2" }, c);   // あなたの車の左端が通る線
      var V = VS, me = mp(cx, cz + 2.2), mg = el("g", { transform: "rotate(" + (YAW * 57.3).toFixed(2) + " " + me[0].toFixed(2) + " " + (me[1] + 2.2 * sc * V).toFixed(2) + ")" }, c); carTop(mg, me[0], me[1], 1.7 * sc * V, 4.4 * sc * V, "#2E6FD8", true);
      if (S._blinkOn) [1, 4.4 * sc * V - 1].forEach(function (dy) { el("circle", { cx: me[0] + .85 * sc * V * (S._blinkDir === "L" ? -1 : 1), cy: me[1] + dy, r: 2, fill: "#FFB000" }, mg); });
      if (I.gapCar != null) { var gc = objs.filter(function (o) { return o.id === I.gapCar; })[0]; if (gc && gc.z > cz + 2.2) { var gx = I.gapX != null ? I.gapX : cx, ga = mp(gx, cz + 2.2 + 4.4 * V * .0), gb = mp(gx, gc.z); el("line", { x1: ga[0] + 9, y1: ga[1], x2: gb[0] + 9, y2: Math.max(gb[1], Y0 + 2), stroke: I.gapCol || "#FFD34D", "stroke-width": 1.6, "stroke-dasharray": "3 2" }, c);
        var gt2 = el("text", { x: ga[0] + 12, y: (ga[1] + Math.max(gb[1], Y0 + 2)) / 2, "font-size": 8, "font-weight": 900, fill: "#123a7a" }, c); gt2.textContent = I.gapText || "車間 約" + Math.round((gc.z - cz - 2.2) / 10) * 10 + "m"; } }
      if (I.gap) { var pc = objs.filter(function (o) { return o.type === "car"; })[0], gz = pc ? pc.z + 1.2 : cz, g0 = mp(cx - .85, gz), g1 = mp(pc ? pc.x + .85 : -.95, gz); el("line", { x1: g0[0], y1: g0[1], x2: g1[0], y2: g1[1], stroke: "#FFD34D", "stroke-width": 2, "stroke-dasharray": "2 1.5" }, c); var gt = el("text", { x: g0[0] + 3, y: g0[1] + 3, "font-size": 7, "font-weight": 800, fill: "#FFD34D", "text-anchor": "start" }, c); gt.textContent = "間隔"; }
      var yt = el("text", { x: me[0] + 1.7 * sc + 6, y: me[1] + 2.4 * sc, "font-size": 8, "font-weight": 900, fill: "#123a7a", "text-anchor": "start" }, c); yt.textContent = "あなた"; if (I.hide && t >= I.hide[1]) { yt.setAttribute("x", me[0] - 2.4 * sc - 4); yt.setAttribute("text-anchor", "end"); }   // 12/26 HZ-002：小窓を一度しまって出し直す。渡る人に文字が重ならないよう左に
    }
    function tag(b, t) { if (!inR(t, b.t, b.t2)) return; var fs = b.size || 13, lines = b.text.split("\n"), w = Math.max.apply(0, lines.map(function (s) { return s.length; })) * fs + 16, h = lines.length * fs * 1.3 + 9;
      var col = b.kind === "ng" ? "#C8102E" : b.kind === "check" ? "#1b2029" : "#1F6FB2", bg = b.kind === "check" ? "#FFD34D" : "#fff", x = b.x == null ? (W - w) / 2 : b.x;
      var g = el("g", {}, ui); el("rect", { x: x, y: b.y, width: w, height: h, rx: 8, fill: bg, stroke: col, "stroke-width": 2 }, g);
      lines.forEach(function (s, i) { var tx = el("text", { x: x + w / 2, y: b.y + 5 + fs * (1.02 + i * 1.3), "font-size": fs, "font-weight": 800, fill: col, "text-anchor": "middle" }, g); tx.textContent = s; }); }
    // 12/24 案1（あなたの OK）：テロップを声で読む。声が長い場面だけゆっくり再生する。tmap [[再生の時刻, 場面の時刻]…]
    function tmapF(T) { var m = S.tmap; if (!m) return T; if (T <= m[0][0]) return m[0][1]; for (var i = 1; i < m.length; i++) if (T <= m[i][0]) return m[i-1][1] + (m[i][1] - m[i-1][1]) * (T - m[i-1][0]) / (m[i][0] - m[i-1][0]); return m[m.length-1][1]; }
    function seek(T) { var t = tmapF(T); S._T = T;
      [world, marks, ui, mirC, marksTop].forEach(function (g) { while (g.firstChild) g.removeChild(g.firstChild); });
      var cz = camZ(t), cx = (S.soft ? lx : lk)(keys, t, 2), objs = (S.objs || scene.objs || []).map(function (o) { if (!o.zk && !o.xk && !o.tk) return o; var c = Object.assign({}, o); if (o.zk) c.z = (o.zk.length > 4 ? ln : lk)(o.zk, t, 1); if (o.xk) c.x = lk(o.xk, t, 1); if (o.tk) { c.x = ln(o.tk, t, 1); c.z = ln(o.tk, t, 2); c.ph = ln(o.tk, t, 3); } return c; }).sort(function (a, b) { return (b.zs != null ? b.zs : b.z) - (a.zs != null ? a.zs : a.z); });   // 12/25 zs：描く順だけ変える
      YAW = S.soft ? Math.atan2((lx(keys, t + .05, 2) - lx(keys, t - .05, 2)) / .1, Math.max(3, lk(keys, t, 1) / 3.6)) : 0;
      var cyaw = 0; if (S.path) { var pq = pathAt(cz); cx = pq[0]; cz = pq[1]; cyaw = pq[2]; var va = cyaw + (S.look ? lk(S.look, t, 1) : 0); YC = Math.cos(va); YS = Math.sin(va) || 1e-9; YAW = 0; }
      S._tt = t; S._objs = objs; S._cz = cz; S._cx = cx;
      if (S.path) drawTurn(cz, cx, t, objs); else drawWorld(cz, cx); if (S.path) {} else if (scene.ordered) objs.forEach(function (o) { ({ bus: drawBus, front: drawFront, stop: drawStop, car: drawCar, ped: drawPed, work: drawWork, truck: drawTruck, signal: drawSignal, bike: drawBike, cycle: drawCycle }[o.type] || function () {})(o, cz, cx, t); }); else { objs.forEach(function (o) { if (o.type === "work") drawWork(o, cz, cx, t); }); objs.forEach(function (o) { if (o.type === "car") drawCar(o, cz, cx, t); }); objs.forEach(function (o) { if (o.type === "ped") drawPed(o, cz, cx, t); }); }
      if (S.ngArrow && inR(t, S.ngArrow.t, S.ngArrow.t2)) {   // 12/26 してはいけない動き（前の車を追い越す矢印）と ×
        var N = S.ngArrow, u = Math.min(1, (t - N.t) / .9), pa = N.pts.map(function (q) { return P(q[0] - cx, q[1], 0); }), nn = Math.max(2, Math.ceil(u * pa.length)), pu = pa.slice(0, nn), e1 = pu[nn - 1], e0 = pu[nn - 2], an = Math.atan2(e1[1] - e0[1], e1[0] - e0[0]) * 57.3;
        el("polyline", { points: pts(pu), fill: "none", stroke: "#1b2029", "stroke-width": 7, "stroke-linejoin": "round", "stroke-linecap": "round", opacity: .55 }, marks); el("polyline", { points: pts(pu), fill: "none", stroke: "#fff", "stroke-width": 4, "stroke-dasharray": "9 5", "stroke-linejoin": "round" }, marks);
        el("path", { d: "M9 0L-3 -7L-3 7Z", fill: "#fff", stroke: "#1b2029", "stroke-width": 1.2, transform: "translate(" + e1[0] + " " + e1[1] + ") rotate(" + an + ")" }, marks);
        if (t > N.t + 1) { var xp = P(N.at[0] - cx, N.at[1], 0); [["#fff", 10], ["#E5243B", 6]].forEach(function (q) { el("path", { d: "M-13 -13L13 13M13 -13L-13 13", stroke: q[0], "stroke-width": q[1], "stroke-linecap": "round", transform: "translate(" + xp[0] + " " + xp[1] + ")" }, marks); }); } }
      drawGaze(cz, cx, t);
      objs.forEach(function (o) { if (o.type !== "car") return; var dz = o.z - cz; if (S.near) {   // 12/26 あなたの指摘（HZ-004）：車の前の端がドアミラーより後ろに回った分だけ、実際の位置と大きさで映す（真横にいる間は映らない）
          var sd = o.x > cx ? 1 : -1, D = cz + .6 - (o.z + 4.4), dd = Math.abs(o.x - cx) - .95; if (D < .5 || D > 45) return;
          var k0 = 35 / D, ks = S.mirrorMin ? Math.max(k0, S.mirrorMin + 60 / (D + 10)) : k0, vx = sd < 0 ? 24 : 296, xa = vx + sd * (k0 * dd - ks * .85), xb = vx + sd * (k0 * dd + ks * .85), xl = Math.min(xa, xb), mw = 1.7 * ks, yb = 160 + Math.max(k0, S.mirrorMin ? ks * .75 : 0), yt = yb - 1.42 * ks, mh = yb - yt;
          var cid = "ck-mr" + (sd < 0 ? "L" : "R"), cp0 = el("clipPath", { id: cid }, mirC); el("rect", { x: sd < 0 ? 5.2 : 287.2, y: 151.2, width: 27.6, height: 17.6, rx: 6 }, cp0); var mk = el("g", { "clip-path": "url(#" + cid + ")" }, mirC);
          el("rect", { x: xl, y: yb - mh * .12, width: mw, height: mh * .14, fill: "#000", opacity: .35 }, mk);
          el("rect", { x: xl, y: yt + mh * .3, width: mw, height: mh * .6, rx: mw * .1, fill: o.color || "#F2F3F5", stroke: "#1b2029", "stroke-width": .6 }, mk);
          el("path", { d: "M" + (xl + mw * .06) + " " + (yt + mh * .34) + "L" + (xl + mw * .18) + " " + yt + "H" + (xl + mw * .82) + "L" + (xl + mw * .94) + " " + (yt + mh * .34) + "Z", fill: "#3d4d63", stroke: "#1b2029", "stroke-width": .5 }, mk);
          [.06, .76].forEach(function (q) { el("rect", { x: xl + mw * q, y: yt + mh * .52, width: mw * .18, height: mh * .12, rx: .5, fill: "#FFF4C2", stroke: "#8b929c", "stroke-width": .3 }, mk); }); return; }
        if (dz > -1 || dz < -45) return; // 後ろの車をドアミラーに（右の車は右のミラー）
        var mx = o.x > cx ? 301 : 19, k = Math.min(1, 6 / (-dz + 2)), w = 6 + 18 * k, h = w * .62, y = 161 - h * .1;
        el("rect", { x: mx - w / 2, y: y - h / 2, width: w, height: h, rx: w * .18, fill: o.color || "#F2F3F5", stroke: "#1b2029", "stroke-width": .6 }, mirC);
        el("rect", { x: mx - w * .36, y: y - h * .42, width: w * .72, height: h * .38, rx: 1, fill: "#3d4d63" }, mirC);
        [[-.4, .25], [.22, .25]].forEach(function (q) { el("rect", { x: mx + w * q[0], y: y + h * q[1], width: w * .18, height: h * .14, fill: "#FFF4C2" }, mirC); }); });
      if (S.mirrorCar && (S.mirrorCar === true || inR(t, S.mirrorCar[0], S.mirrorCar[1]))) { var mcc = S.mirrorCarColor || "#E6D6B0";
        // 12/24 あなたの指摘（1.9.4 HP-09）：追い越した車は左の車線→ルームミラーではやや左に映り、離れるほど小さく。後ろの車の位置から計算（後ろに車がなければ真ん中）
        var bk = objs.filter(function (o) { return o.type === "car" && o.z < cz; }).sort(function (a, b) { return b.z - a.z; })[0], mpx = 160, mpy = 21, msc = 1;
        if (bk) { var bd = Math.max(1, cz - bk.z); mpx = 160 + Math.max(-15, Math.min(15, (bk.x - cx) / (bd + 3) * 55)); msc = Math.max(.38, Math.min(1, 9 / (bd + 6))); mpy = 21 - (1 - msc) * 2.5; }
        var mg = el("g", { transform: "translate(" + mpx + " " + mpy + ") scale(" + msc + ") translate(-160 -21)" }, mirC); el("rect", { x: 151, y: 16.5, width: 18, height: 9, rx: 2.5, fill: mcc, stroke: "#5b5346", "stroke-width": 0.6 }, mg); el("rect", { x: 153.5, y: 17.5, width: 13, height: 3.6, rx: 1, fill: "#3b4656" }, mg); el("circle", { cx: 153.6, cy: 23.3, r: 1.1, fill: "#FFF6C8" }, mg); el("circle", { cx: 166.4, cy: 23.3, r: 1.1, fill: "#FFF6C8" }, mg); }
      var c = camAt(t, cz, cx).slice(); c[0] = Math.max(W / 2 / c[2], Math.min(W - W / 2 / c[2], c[0])); c[1] = Math.max(H / 2 / c[2], Math.min(H - H / 2 / c[2], c[1])); camG.setAttribute("transform", "translate(" + (W / 2) + " " + (H / 2) + ") scale(" + c[2] + ") translate(" + (-c[0]) + " " + (-c[1]) + ")");
      spd.textContent = Math.round(lk(keys, t, 1)) + " km/h";
      // 12/24 依頼325：最後の帯（y=204〜）と速度計（186〜210）が重ならないよう、帯の間は速度計を8上げる
      var up = S.band && t >= S.band.t ? 8 : 0; meterBg.setAttribute("y", 186 - up); spd.setAttribute("y", 203 - up);
      var bl = (S.blink || []).filter(function (b) { return inR(t, b.t, b.t2); })[0]; S._blinkOn = !!(bl && Math.floor((S._T - tmapF0(bl.t)) * 3) % 2 === 0); S._blinkDir = bl && bl.dir;
      if (bl) { var ax = bl.dir === "L" ? 184 : 301, sg = bl.dir === "L" ? -1 : 1; el("path", { d: "M" + (ax - 8 * sg) + " 203L" + (ax + 8 * sg) + " 213L" + (ax - 8 * sg) + " 223Z", fill: S._blinkOn ? "#3BD16F" : "#24402e" }, ui); }   // 12/15 方向指示器（メーターの横で点滅）
      if (S.path) YAW = cyaw; inset(cz, cx, t, objs); if (S.path) YAW = 0; (S.labels || []).forEach(function (b) { tag(b, t); });
      (S.flash || []).forEach(function (f) { var k = t - f; if (k >= 0 && k < .5) el("rect", { x: 0, y: 0, width: W, height: H, fill: "#fff", opacity: 1 - k / .5 }, ui); });
      if (S.band && t >= S.band.t) { var col = S.band.kind === "ng" ? "#C8102E" : "#1F6FB2"; el("rect", { x: 0, y: 204, width: W, height: 36, fill: col, opacity: .94 }, ui); var bt = el("text", { x: W / 2, y: 228, "font-size": 16, "font-weight": 900, fill: "#fff", "text-anchor": "middle" }, ui); bt.textContent = S.band.text; }
      return { tags: [], label: null };
    }
    function tmapF0(t) { var m = S.tmap; if (!m) return t; for (var i = 1; i < m.length; i++) if (t <= m[i][1]) return m[i-1][0] + (m[i][0] - m[i-1][0]) * (t - m[i-1][1]) / ((m[i][1] - m[i-1][1]) || 1); return m[m.length-1][0]; }
    seek(0); return { dur: S.tmap ? S.tmap[S.tmap.length-1][0] : dur, log: ["cockpit v2"], seek: seek };
  }
  var core = window.AnimeCore, base = core.mount;
  core.mount = function (host, svgText, scene, mode) { return scene.kind === "cockpit" ? mountCockpit(host, scene, mode) : base(host, svgText, scene, mode); };
})();
