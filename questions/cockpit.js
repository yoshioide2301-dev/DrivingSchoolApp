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
    var F = scene.F || 230, S = scene[mode] || {}, dur = S.dur || 6, keys = S.keys || [[0, 30, 0]], L = scene.left || -2.75, R = scene.right || 5.25;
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
    function P(x, z, y) { return [W / 2 + F * x / z - F * Math.tan(YAW) * (S.yawk == null ? .5 : S.yawk), HOR + F * (EYE - (y || 0)) / z]; }
    function camZ(t) { var z = 0, n = Math.max(1, Math.round(t * 60)), dt = t / n; for (var k = 0; k < n; k++) z += lk(keys, (k + .5) * dt, 1) / 3.6 * dt; (S.jump || []).forEach(function (j) { if (t >= j[0]) z += j[1]; }); return z; }
    function quad(x0, x1, za, zb, cx, cz, y0, y1) { var a = za - cz, b = zb - cz; if (b < 1) return null; a = Math.max(a, 1); return [P(x0 - cx, a, y0 || 0), P(x1 - cx, a, y0 || 0), P(x1 - cx, b, y1 || 0), P(x0 - cx, b, y1 || 0)]; }
    function poly(q, at, p) { if (q) el("polygon", Object.assign({ points: pts(q) }, at), p || world); }
    var BC = ["#E9DCC8", "#D7E0E8", "#F1E6D2", "#C9D6CF", "#E6D3C3", "#DADDE3"], RC = ["#7A5C4A", "#5C6B7A", "#8A4F3F", "#4F6A5A"];
    function house(side, i, z0, cz, cx) { // 道に面した家（側面＋手前の面＋屋根）
      var d = 9, h = 5.5 + (i % 3) * 1.2, xn = side < 0 ? L - 3.45 : R + 3.15, xf = xn + side * 7, z1 = z0 + d; if (z1 - cz < 1) return;
      var col = BC[i % BC.length], g = el("g", {}, world);
      var a = Math.max(z0 - cz, 1), b = z1 - cz;
      poly([P(xn - cx, a, 0), P(xn - cx, b, 0), P(xn - cx, b, h), P(xn - cx, a, h)], { fill: col, stroke: "#9a8f80", "stroke-width": .5 }, g);   // 道に面した壁
      if (z0 - cz > 1) poly([P(xn - cx, a, 0), P(xf - cx, a, 0), P(xf - cx, a, h), P(xn - cx, a, h)], { fill: col, opacity: .85, stroke: "#9a8f80", "stroke-width": .5 }, g);   // 手前の面
      poly([P(xn - cx, a, h), P(xn - cx, b, h), P(xn + side * 3.5 - cx, b, h + 2), P(xn + side * 3.5 - cx, a, h + 2)], { fill: RC[i % RC.length] }, g);   // 屋根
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
      if (scene.env === "highway") { // 12/15 高速道路：ガードレール・土手・加速車線の終わり（ゼブラ）
        poly(quad(L - 3.3, L - .15, cz, far, cx, cz), { fill: "#8DB87F" }); poly(quad(R + .15, R + 2.8, cz, far, cx, cz), { fill: "#8DB87F" });
        [L - .6, R + .6].forEach(function (gx) { poly([P(gx - cx, 1, .55), P(gx - cx, far - cz, .55), P(gx - cx, far - cz, .8), P(gx - cx, 1, .8)], { fill: "#D9DDE2", stroke: "#9aa1a9", "stroke-width": .4 });
          for (var zp = Math.ceil(cz / 4) * 4; zp < far; zp += 4) { var zz = zp - cz; if (zz < 1.5) continue; var a = P(gx - cx, zz, 0), b = P(gx - cx, zz, .8); el("line", { x1: a[0], y1: a[1], x2: b[0], y2: b[1], stroke: "#8b9199", "stroke-width": Math.max(.4, F * .08 / zz) }, world); } });
        if (scene.taper) { var t0 = scene.taper[0], t1 = scene.taper[1]; if (t1 - cz > 1) { var za = Math.max(t0 - cz, 1), zb = t1 - cz, ze = far - cz;
          el("polygon", { points: pts([P(L - cx, za, 0), P(L + (1.75 - L) * Math.max(0, (za + cz - t0) / (t1 - t0)) - cx, za, 0), P(1.75 - cx, zb, 0), P(1.75 - cx, ze, 0), P(L - cx, ze, 0)]), fill: "#8DB87F" }, world); } }
        for (var tz = Math.floor(cz / 40) * 40; tz < far; tz += 40) { tree(L - 6, tz + 15, cz, cx); tree(R + 6, tz + 35, cz, cx); }
        return;
      }
      var list = [];
      for (var i = Math.floor(cz / 12) - 1; i < Math.floor(far / 12) + 1; i++) { list.push([i * 12 + 3, 0, i]); list.push([i * 12 + 8, 1, i]); }
      for (var j = Math.floor(cz / 30); j < far / 30 + 1; j++) { list.push([j * 30 + 10, 2, j]); list.push([j * 30 + 25, 3, j]); }
      list.sort(function (a, b) { return b[0] - a[0]; }).forEach(function (o) {
        if (o[1] === 0) house(-1, Math.abs(o[2] * 7) % 11, o[0], cz, cx); else if (o[1] === 1) house(1, Math.abs(o[2] * 5 + 3) % 11, o[0], cz, cx);
        else if (o[1] === 2) pole(L - 1.2, o[0], cz, cx); else tree(R + 1.6, o[0], cz, cx);
      });
    }
    function shd(hex, a) { var n = parseInt(hex.slice(1), 16), r = n >> 16, gg = n >> 8 & 255, b = n & 255; function f(v) { return Math.round(a < 0 ? v * (1 + a) : v + (255 - v) * a); } return "#" + ((1 << 24) + (f(r) << 16) + (f(gg) << 8) + f(b)).toString(16).slice(1); }
    function carKit(g, z, cz) { // 12/23 車の部品（立体の面・タイヤ・ガラス・人）
      var K = {};
      K.f = function (arr, at) { var q = arr.map(function (a) { return P(a[0], z + a[1], a[2]); }), zm = z + arr.reduce(function (m, a) { return m + a[1]; }, 0) / arr.length, rr = (at.rd == null ? .07 : at.rd) * F / zm; var a2 = Object.assign({}, at); delete a2.rd;
        if (rr < .3) return el("polygon", Object.assign({ points: pts(q) }, a2), g);
        var n = q.length, d = "";   // 12/23 角を丸める（辺の半分までに抑える）
        for (var i = 0; i < n; i++) { var A = q[(i - 1 + n) % n], B = q[i], C = q[(i + 1) % n], l1 = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, l2 = Math.hypot(C[0] - B[0], C[1] - B[1]) || 1, r1 = Math.min(rr, l1 / 2), r2 = Math.min(rr, l2 / 2);
          var p1 = [B[0] + (A[0] - B[0]) * r1 / l1, B[1] + (A[1] - B[1]) * r1 / l1], p2 = [B[0] + (C[0] - B[0]) * r2 / l2, B[1] + (C[1] - B[1]) * r2 / l2];
          d += (i ? "L" : "M") + p1[0].toFixed(1) + " " + p1[1].toFixed(1) + "Q" + B[0].toFixed(1) + " " + B[1].toFixed(1) + " " + p2[0].toFixed(1) + " " + p2[1].toFixed(1); }
        return el("path", Object.assign({ d: d + "Z" }, a2), g); };
      K.tire = function (sx, wz, r, inn) { var a = P(sx, z + wz - r, r), b = P(sx, z + wz + r, r), c = P(sx, z + wz, r), ry = F * r / (z + wz), rx = Math.max(Math.abs(a[0] - b[0]) / 2, ry * .42); if (inn) c = [c[0] + inn * rx * .4, c[1]];   // 12/23 近い側のタイヤにも厚み／12/24 横の面から外へはみ出さないよう、幅の分だけ内へ
        el("ellipse", { cx: c[0], cy: c[1], rx: rx, ry: ry, fill: "#16191d" }, g); el("ellipse", { cx: c[0], cy: c[1], rx: rx * .58, ry: ry * .58, fill: "#8d949c" }, g);
        el("ellipse", { cx: c[0], cy: c[1], rx: rx * .42, ry: ry * .42, fill: "#b9c0c7" }, g); el("ellipse", { cx: c[0], cy: c[1], rx: rx * .14, ry: ry * .14, fill: "#5b6168" }, g); };
      K.clip = function (list) { var id = "cc" + Math.round(Math.random() * 1e9), cp = el("clipPath", { id: id }, g); list.forEach(function (arr) { el("polygon", { points: pts(arr.map(function (a) { return P(a[0], z + a[1], a[2]); })) }, cp); }); return el("g", { "clip-path": "url(#" + id + ")" }, g); };
      K.person = function (x, zz, y, toward, pg) { var g0 = g; if (pg) g = pg; var hp = P(x, z + zz, y), r = F * .14 / (z + zz);
        el("ellipse", { cx: hp[0], cy: hp[1] + r * 2.3, rx: r * 2.0, ry: r * 1.25, fill: toward ? "#7d9bd6" : "#6684bd", stroke: toward ? "#dfe8f7" : "none", "stroke-width": toward ? r * .16 : 0 }, g);   // 12/24 前から見た人は肩を明るく・縁取り（暗い前窓から浮かせる） el("path", { d: "M" + (hp[0] - r * .7) + " " + (hp[1] + r * 1.25) + "L" + hp[0] + " " + (hp[1] + r * 1.9) + "L" + (hp[0] + r * .7) + " " + (hp[1] + r * 1.25), fill: "#f2f4f7" }, g);   // 肩と白い襟
        el("rect", { x: hp[0] - r * .45, y: hp[1] + r * .7, width: r * .9, height: r * .9, fill: "#d9a98a" }, g);   // 首
        el("circle", { cx: hp[0], cy: hp[1], r: r, fill: toward ? "#e2b394" : "#3a2a20", stroke: toward ? "none" : "#d9a98a", "stroke-width": toward ? 0 : r * .18 }, g);   // 顔（前から）／後頭部（耳と首の肌色の縁で窓から浮かせる）
        if (toward) el("path", { d: "M" + (hp[0] - r) + " " + hp[1] + "A" + r + " " + r + " 0 0 1 " + (hp[0] + r) + " " + hp[1] + "Z", fill: "#2b2622" }, g); g = g0; };
      return K;
    }
    function drawCar(o, cz, cx, t) { // 後ろから見た車（12/23 描き直し：面の3段の濃淡・後ろ窓・角のランプ・ナンバー台・横の窓とドアの境目・取っ手・ミラー・ホイール・影）
      var z = o.z - cz; if (z < 1.2) return; var w = o.w || 1.7, Ln = 4.4, x0 = o.x - w / 2 - cx, x1 = o.x + w / 2 - cx, g = el("g", {}, world), c = o.color || "#F2F3F5", K = carKit(g, z, cz);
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
      if (o.door && t >= o.door[0]) { var u = Math.min(1, (t - o.door[0]) / (o.door[1] || .5)), hz = z + 3.1, ex = x1 + .95 * u, ez = hz - 1.0 + .25 * (1 - u), s = function (a) { return pts(a); };
        el("polygon", { points: s([P(x1, hz, .35), P(ex, ez, .35), P(ex, ez, 1.25), P(x1, hz, 1.25)]), fill: c, stroke: "#8b929c", "stroke-width": .8 }, g);
        el("polygon", { points: s([P(x1, hz, .95), P(ex, ez, .95), P(ex, ez, 1.22), P(x1, hz, 1.22)]), fill: "#56657a" }, g); }
    }
    function drawFront(o, cz, cx) { // 対向車（前から見た形。12/23 描き直し：ボンネットの上面・前窓と運転する人・前照灯・グリル・ナンバー・バンパー・ミラー・横の面と窓・ホイール・影）
      var z = o.z - cz; if (z < 1.2) return; var w = o.w || 1.7, Ln = 4.4, x0 = o.x - w / 2 - cx, x1 = o.x + w / 2 - cx, c = o.color || "#D9534F", g = el("g", {}, world), K = carKit(g, z, cz);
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
    function drawPed(o, cz, cx, t) {
      if (o.show && !inR(t, o.show[0], o.show[1])) return; var x = o.keys ? lk(o.keys, t, 1) : o.x, z = o.z - cz; if (z < 1.2) return;
      var f = P(x - cx, z, 0), hd = P(x - cx, z, 1.65), h = f[1] - hd[1], g = el("g", {}, world), sw = Math.sin(t * 9) * h * .1 * (o.keys && t < o.keys[o.keys.length - 1][0] ? 1 : 0), X = f[0], C = o.color || "#D9534F";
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
      var on = o.winker && inR(t, o.winker[0], o.winker[1]);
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
    function gazePt(gz, cz, cx) { if (gz.sx != null) return [gz.sx, gz.sy];
      if (gz.follow != null && S._objs) { var src = (S.objs || scene.objs)[gz.follow], o = S._objs.filter(function (q) { return q.id === src.id; })[0] || src; return P(o.x - cx, Math.max(o.z + 1 - cz, 1.5), gz.y || .8); }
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
    function inset(cz, cx, t, objs) { // 真上の小窓（縦横同じ縮尺。自分の車・止まっている車・ドア・人・間隔）
      var I = S.inset; if (!I || !inR(t, I.t, I.t2)) return; var X0 = 214, Y0 = 34, w = 96, h = I.h || 132, sc = I.sc || 6.0, z0 = cz - (I.back || 5.5);
      function mp(x, z) { return [I.xc != null ? X0 + w / 2 + (x - I.xc) * sc : X0 + (x + 4.6) * sc, Y0 + h - (z - z0) * sc]; }
      var g = el("g", {}, ui); el("rect", { x: X0 - 3, y: Y0 - 16, width: w + 6, height: h + 19, rx: 8, fill: "#fff", stroke: "#1F6FB2", "stroke-width": 2 }, g);
      var tt = el("text", { x: X0 + w / 2, y: Y0 - 4, "font-size": 10, "font-weight": 800, fill: "#1F6FB2", "text-anchor": "middle" }, g); tt.textContent = "真上から";
      var clip = el("clipPath", { id: "ck-in" }, defs); el("rect", { x: X0, y: Y0, width: w, height: h }, clip); var c = el("g", { "clip-path": "url(#ck-in)" }, g);
      el("rect", { x: X0, y: Y0, width: w, height: h, fill: "#CFC8BA" }, c);
      var a = mp(L, 0), b = mp(R, 0); el("rect", { x: a[0], y: Y0, width: b[0] - a[0], height: h, fill: "#6E747C" }, c);
      el("line", { x1: a[0] + .7, y1: Y0, x2: a[0] + .7, y2: Y0 + h, stroke: "#fff", "stroke-width": 1 }, c); el("line", { x1: b[0] - .7, y1: Y0, x2: b[0] - .7, y2: Y0 + h, stroke: "#fff", "stroke-width": 1 }, c);
      var off = ((cz * sc) % 16); (scene.lines || [{ x: 1.75, dash: true }]).forEach(function (ln) { var cl = mp(ln.x, 0); el("line", { x1: cl[0], y1: Y0 - 16 + off, x2: cl[0], y2: Y0 + h + 16, stroke: ln.color || "#fff", "stroke-width": 1.2, "stroke-dasharray": ln.dash ? "8 8" : "none" }, c); });
      objs.forEach(function (o) { if (o.type !== "work") return; var a = mp(o.x0, o.z1), b = mp(o.x1, o.z0); el("rect", { x: a[0], y: a[1], width: b[0] - a[0], height: b[1] - a[1], fill: "#8C8173", stroke: "#FFD21F", "stroke-width": 1.6 }, c);
        (o.cones || []).forEach(function (q) { var cp = mp(q[0], q[1]); el("circle", { cx: cp[0], cy: cp[1], r: 1.6, fill: "#F26B1D" }, c); }); });
      objs.forEach(function (o) { if (o.type !== "car") return; var p = mp(o.x, o.z + 4.4);
        if (o.door && t >= o.door[0]) { var d0 = mp(o.x + .85, o.z + 3.1), d1 = mp(o.x + 1.8, o.z + 2.25); el("line", { x1: d0[0], y1: d0[1], x2: d1[0], y2: d1[1], stroke: "#E5243B", "stroke-width": 2.6, "stroke-linecap": "round" }, c); }
        carTop(c, p[0], p[1], 1.7 * sc * (I.vis || 1), 4.4 * sc * (I.vis || 1), o.color || "#F2F3F5", false); });
      objs.forEach(function (o) { if (o.type === "ped" && (!o.show || inR(t, o.show[0], o.show[1]))) { var pp = mp(o.keys ? lk(o.keys, t, 1) : o.x, o.z); el("circle", { cx: pp[0], cy: pp[1], r: 3.4, fill: "#D9534F", stroke: "#fff", "stroke-width": 1.2 }, c); el("circle", { cx: pp[0], cy: pp[1], r: 1.6, fill: "#F2C9A0" }, c); } });
      var pl = mp(cx - .85, cz + 2.2); el("line", { x1: pl[0], y1: pl[1], x2: pl[0], y2: Y0, stroke: "#9ecbff", "stroke-width": 1, "stroke-dasharray": "3 2" }, c);   // あなたの車の左端が通る線
      var V = I.vis || 1, me = mp(cx, cz + 2.2), mg = el("g", { transform: "rotate(" + (YAW * 57.3).toFixed(2) + " " + me[0].toFixed(2) + " " + (me[1] + 2.2 * sc * V).toFixed(2) + ")" }, c); carTop(mg, me[0], me[1], 1.7 * sc * V, 4.4 * sc * V, "#2E6FD8", true);
      if (S._blinkOn) [1, 4.4 * sc * V - 1].forEach(function (dy) { el("circle", { cx: me[0] + .85 * sc * V * (S._blinkDir === "L" ? -1 : 1), cy: me[1] + dy, r: 2, fill: "#FFB000" }, mg); });
      if (I.gapCar != null) { var gc = objs.filter(function (o) { return o.id === I.gapCar; })[0]; if (gc && gc.z > cz + 2.2) { var gx = I.gapX != null ? I.gapX : cx, ga = mp(gx, cz + 2.2 + 4.4 * V * .0), gb = mp(gx, gc.z); el("line", { x1: ga[0] + 9, y1: ga[1], x2: gb[0] + 9, y2: Math.max(gb[1], Y0 + 2), stroke: "#FFD34D", "stroke-width": 1.6, "stroke-dasharray": "3 2" }, c);
        var gt2 = el("text", { x: ga[0] + 12, y: (ga[1] + Math.max(gb[1], Y0 + 2)) / 2, "font-size": 8, "font-weight": 900, fill: "#123a7a" }, c); gt2.textContent = "車間 約" + Math.round((gc.z - cz - 2.2) / 10) * 10 + "m"; } }
      if (I.gap) { var pc = objs.filter(function (o) { return o.type === "car"; })[0], gz = pc ? pc.z + 1.2 : cz, g0 = mp(cx - .85, gz), g1 = mp(pc ? pc.x + .85 : -.95, gz); el("line", { x1: g0[0], y1: g0[1], x2: g1[0], y2: g1[1], stroke: "#FFD34D", "stroke-width": 2, "stroke-dasharray": "2 1.5" }, c); var gt = el("text", { x: g0[0] + 3, y: g0[1] + 3, "font-size": 7, "font-weight": 800, fill: "#FFD34D", "text-anchor": "start" }, c); gt.textContent = "間隔"; }
      var yt = el("text", { x: me[0] + 1.7 * sc + 6, y: me[1] + 2.4 * sc, "font-size": 8, "font-weight": 900, fill: "#123a7a", "text-anchor": "start" }, c); yt.textContent = "あなた";
    }
    function tag(b, t) { if (!inR(t, b.t, b.t2)) return; var fs = b.size || 13, lines = b.text.split("\n"), w = Math.max.apply(0, lines.map(function (s) { return s.length; })) * fs + 16, h = lines.length * fs * 1.3 + 9;
      var col = b.kind === "ng" ? "#C8102E" : b.kind === "check" ? "#1b2029" : "#1F6FB2", bg = b.kind === "check" ? "#FFD34D" : "#fff", x = b.x == null ? (W - w) / 2 : b.x;
      var g = el("g", {}, ui); el("rect", { x: x, y: b.y, width: w, height: h, rx: 8, fill: bg, stroke: col, "stroke-width": 2 }, g);
      lines.forEach(function (s, i) { var tx = el("text", { x: x + w / 2, y: b.y + 5 + fs * (1.02 + i * 1.3), "font-size": fs, "font-weight": 800, fill: col, "text-anchor": "middle" }, g); tx.textContent = s; }); }
    // 12/24 案1（あなたの OK）：テロップを声で読む。声が長い場面だけゆっくり再生する。tmap [[再生の時刻, 場面の時刻]…]
    function tmapF(T) { var m = S.tmap; if (!m) return T; if (T <= m[0][0]) return m[0][1]; for (var i = 1; i < m.length; i++) if (T <= m[i][0]) return m[i-1][1] + (m[i][1] - m[i-1][1]) * (T - m[i-1][0]) / (m[i][0] - m[i-1][0]); return m[m.length-1][1]; }
    function seek(T) { var t = tmapF(T); S._T = T;
      [world, marks, ui, mirC, marksTop].forEach(function (g) { while (g.firstChild) g.removeChild(g.firstChild); });
      var cz = camZ(t), cx = (S.soft ? lx : lk)(keys, t, 2), objs = (S.objs || scene.objs || []).map(function (o) { if (!o.zk && !o.xk) return o; var c = Object.assign({}, o); if (o.zk) c.z = (o.zk.length > 4 ? ln : lk)(o.zk, t, 1); if (o.xk) c.x = lk(o.xk, t, 1); return c; }).sort(function (a, b) { return b.z - a.z; });
      YAW = S.soft ? Math.atan2((lx(keys, t + .05, 2) - lx(keys, t - .05, 2)) / .1, Math.max(3, lk(keys, t, 1) / 3.6)) : 0;
      S._objs = objs; S._cz = cz; S._cx = cx;
      drawWorld(cz, cx); if (scene.ordered) objs.forEach(function (o) { ({ bus: drawBus, front: drawFront, stop: drawStop, car: drawCar, ped: drawPed, work: drawWork }[o.type] || function () {})(o, cz, cx, t); }); else { objs.forEach(function (o) { if (o.type === "work") drawWork(o, cz, cx, t); }); objs.forEach(function (o) { if (o.type === "car") drawCar(o, cz, cx, t); }); objs.forEach(function (o) { if (o.type === "ped") drawPed(o, cz, cx, t); }); }
      drawGaze(cz, cx, t);
      objs.forEach(function (o) { if (o.type !== "car") return; var dz = o.z - cz; if (dz > -1 || dz < -45) return; // 後ろの車をドアミラーに（右の車は右のミラー）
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
      inset(cz, cx, t, objs); (S.labels || []).forEach(function (b) { tag(b, t); });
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
