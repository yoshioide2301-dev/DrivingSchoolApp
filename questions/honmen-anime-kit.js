// 本免の解説アニメの部品（12/28、見本3つの OK を受けて組み込み）
// 本免アニメの共通部品（見本 12/27）。scene.kind==="kit"、scene.draw で場面を選ぶ。絵は 0〜166、下の帯は字幕と結論。
(function () {
  var NS = "http://www.w3.org/2000/svg", D = {}, C = window.AnimeCore, base = C.mount;
  function el(n, a, p) { var e = document.createElementNS(NS, n); for (var k in a) e.setAttribute(k, a[k]); if (p) p.appendChild(e); return e; }
  function txt(p, x, y, s, size, fill, a) { a = a || {}; var o = { x: x, y: y, "font-size": size, "font-weight": 900, fill: fill, "text-anchor": a.anchor || "middle" }; if (a.halo) { o.stroke = "#fff"; o["stroke-width"] = 3; o["paint-order"] = "stroke"; o["stroke-linejoin"] = "round"; } var t = el("text", o, p); t.textContent = s; return t; }
  function lk(K, t) { if (t <= K[0][0]) return K[0].slice(1); for (var i = 1; i < K.length; i++) if (t <= K[i][0]) { var a = K[i - 1], b = K[i], u = (t - a[0]) / (b[0] - a[0] || 1); u = u * u * (3 - 2 * u); return a.slice(1).map(function (v, j) { return v + (b[j + 1] - v) * u; }); } return K[K.length - 1].slice(1); }
  function cl(x) { return Math.max(0, Math.min(1, x)); }
  // ── 左折と内輪差（真上から。1単位＝1m、y は北が正）。前輪と後輪の跡は、ハンドルの角度から計算した本当の通り道
  D.leftTurn = function (g, S) {
    var W = el("g", {}, g), Y = function (y) { return -y; };
    el("rect", { x: -60, y: -60, width: 120, height: 120, fill: "#DCE9D5" }, W);
    var road = "M-5 60V3A3 3 0 0 0 -8 0H-60V-10H-8A3 3 0 0 0 -5 -13V-60H5V-13A3 3 0 0 0 8 -10H60V0H8A3 3 0 0 0 5 3V60Z";
    el("path", { d: road, fill: "#6B727C", stroke: "#F3F0E6", "stroke-width": .5 }, W);
    [["0 3V60"], ["0 -13V-60"], ["-8 -5H-60"], ["8 -5H60"]].forEach(function (q) { el("path", { d: "M" + q[0], stroke: "#fff", "stroke-width": .16, "stroke-dasharray": "2 1.6", fill: "none" }, W); });
    var L = 2.7, HW = .75, dt = .02, P = [], x = -2.1, y = 0, h = 90, i, n = Math.round(S.dur / dt);
    // 速さと位置：止まる所（後輪 y=-4.1）から逆に始まりを決める
    var v = function (t) { return lk(S.speed, t)[0]; }, sum = 0; for (i = 0; i * dt < S.wait; i++) sum += v(i * dt) * dt; y = -4.1 - sum;
    var turn = 0, hh = Math.PI / 2, s2 = 0;
    for (i = 0; i <= n; i++) { var t = i * dt, vv = v(t), de = 0; if (t < S.wait) { var sx = function (q) { return -2.1 - .9 * lk([[S.shift[0], 0], [S.shift[1], 1]], q)[0]; }; x = sx(t); hh = Math.PI / 2 + Math.atan2((sx(t) - sx(t + .02)) / .02, Math.max(vv, .8)); }
      else { if (!s2) hh = Math.PI / 2; s2 += vv * dt; var lim = 28.5 * Math.PI / 180, left = Math.PI - hh; de = lim * cl((s2 - .75) / 1.1); if (left < .3) de = lim * Math.max(0, left / .3); hh += vv / L * Math.tan(de) * dt; x += Math.cos(hh) * vv * dt; }
      y += (t < S.wait ? 1 : Math.sin(hh)) * vv * dt; var c = Math.cos(hh), s = Math.sin(hh); P.push([x, y, hh, x - s * HW, y + c * HW, x + c * L - s * HW, y + s * L + c * HW, de]); }
    var GM = [0, 0], gb = 0; for (i = Math.round(S.wait / dt); i <= n; i += 10) { if (P[i][0] < -14) break; if (P[i][4] < P[Math.round(S.wait / dt)][6]) continue; var m2 = 99, q2 = 0; for (var j = Math.round(S.wait / dt); j <= n; j += 10) { var d2 = Math.hypot(P[j][5] - P[i][3], P[j][6] - P[i][4]); if (d2 < m2) { m2 = d2; q2 = j; } } if (m2 > gb) { gb = m2; GM = [(P[i][3] + P[q2][5]) / 2, (P[i][4] + P[q2][6]) / 2]; } }
    var gap = el("path", { fill: "#E5243B", opacity: 0 }, W), tf = el("polyline", { fill: "none", stroke: "#2F8BFF", "stroke-width": .22, "stroke-linejoin": "round" }, W), tr = el("polyline", { fill: "none", stroke: "#FF4B4B", "stroke-width": .22, "stroke-linejoin": "round" }, W);
    var look = el("path", { fill: "#FFD84D", opacity: 0 }, W);
    // 車（後輪の中心が原点、前が +x）
    var car = el("g", {}, W); var wh = [[0, -HW], [0, HW], [L, -HW], [L, HW]].map(function (q) { var a = el("g", { transform: "translate(" + q[0] + " " + q[1] + ")" }, car); el("rect", { x: -.36, y: -.14, width: .72, height: .28, rx: .08, fill: "#111" }, a); return a; });
    var body = el("g", {}, car); el("rect", { x: -.85, y: -.85, width: 4.45, height: 1.7, rx: .5, fill: "#2F7FE0", stroke: "#0A192F", "stroke-width": .09 }, body);
    el("path", { d: "M2.45 -.66L1.8 -.56V.56L2.45 .66Q2.65 0 2.45 -.66ZM-.35 -.6L.05 -.52V.52L-.35 .6Q-.5 0 -.35 -.6Z", fill: "#D8ECFB" }, body);
    var bl = [[3.4, -.72], [-.7, -.72]].map(function (q) { return el("circle", { cx: q[0], cy: q[1], r: .24, fill: "#FFB000", stroke: "#fff", "stroke-width": .07 }, body); });
    var dots = el("g", {}, body); el("circle", { cx: 0, cy: -HW, r: .3, fill: "#FF4B4B", stroke: "#fff", "stroke-width": .08 }, dots); el("circle", { cx: L, cy: -HW, r: .3, fill: "#2F8BFF", stroke: "#fff", "stroke-width": .08 }, dots);
    var bs = [-.6, .3].map(function (q) { return el("rect", { x: -.95, y: q, width: .22, height: .3, fill: "#FF2A2A" }, body); });
    var bk = el("g", {}, W); el("path", { d: "M-.55 0H.85", stroke: "#111", "stroke-width": .14, "stroke-linecap": "round" }, bk); el("path", { d: "M.45 -.32V.32", stroke: "#444", "stroke-width": .09 }, bk); el("ellipse", { cx: 0, cy: 0, rx: .3, ry: .36, fill: "#F08A24" }, bk); el("circle", { cx: .12, cy: 0, r: .2, fill: "#fff", stroke: "#333", "stroke-width": .06 }, bk);
    var me = el("g", {}, g), lb = el("rect", { x: -23, y: -9, width: 46, height: 17, rx: 6, fill: "#fff", stroke: "#0A192F", "stroke-width": 1.2 }, me); txt(me, 0, 4.2, "あなた", 12, "#2160B0");
    var leg = el("g", {}, g); [["#2F8BFF", "左前輪の跡", 20], ["#FF4B4B", "左後輪の跡", 40]].forEach(function (q) { el("rect", { x: 200, y: q[2] - 13, width: 112, height: 18, rx: 5, fill: "#fff", opacity: .95 }, leg); el("path", { d: "M206 " + (q[2] - 4) + "H226", stroke: q[0], "stroke-width": 4, "stroke-linecap": "round" }, leg); txt(leg, 270, q[2] + .5, q[1], 12.5, "#123"); });
    var nm = el("g", {}, g); var nl = el("path", { fill: "none", stroke: "#C8102E", "stroke-width": 2 }, nm); el("rect", { x: 22, y: 112, width: 74, height: 26, rx: 7, fill: "#C8102E" }, nm); txt(nm, 59, 130.5, "内輪差", 17, "#fff");
    var pl = function (a, b, i0) { var r = []; for (var k = Math.round(S.wait / dt); k <= i0; k += 5) if (P[k][b] >= P[Math.round(S.wait / dt)][6]) r.push(P[k][a].toFixed(3) + "," + (-P[k][b]).toFixed(3)); return r; };
    return function (t) { var i = Math.min(n, Math.round(t / dt)), p = P[i], cy = Math.min(-1.2, p[1] + lk([[S.near[0], -.8], [S.near[1], 3]], t)[0]), c = t < S.zoom[0] ? [-4.5, cy, 11] : lk([[S.zoom[0], -4.5, cy, 11], [S.zoom[0] + 1.5, -5.5, -1, 11.5], [S.zoom[1], -5.5, -1, 11.5], [S.zoom[1] + 1.2, -5.2, -.4, 21]], t);
      W.setAttribute("transform", "translate(160 83) scale(" + c[2] + ") translate(" + (-c[0]) + " " + c[1] + ")");
      car.setAttribute("transform", "translate(" + p[0] + " " + (-p[1]) + ") rotate(" + (-p[2] * 57.2958) + ")"); [2, 3].forEach(function (k) { wh[k].setAttribute("transform", "translate(" + L + " " + (k === 2 ? -HW : HW) + ") rotate(" + (-p[7] * 57.2958) + ")"); });
      var on = t >= S.sig[0] && t < S.sig[1] && Math.floor((t - S.sig[0]) / .33) % 2 === 0; bl.forEach(function (b) { b.setAttribute("display", on ? "inline" : "none"); });
      bk.setAttribute("transform", "translate(-4.4 " + (-(S.bike[1] + (t - S.bike[0]) * S.bike[2])) + ") rotate(-90)");
      var lo = (S.look || []).some(function (q) { return t >= q[0] && t < q[1]; }); look.setAttribute("opacity", lo ? .5 : 0); if (lo) { var q = function (a, b) { var cc = Math.cos(p[2]), ss = Math.sin(p[2]); return (p[0] + cc * a - ss * b).toFixed(2) + " " + (-(p[1] + ss * a + cc * b)).toFixed(2); }; look.setAttribute("d", "M" + q(1.5, .85) + "L" + q(1, 2.1) + "L" + q(-9, 2.1) + "L" + q(-9, .95) + "Z"); }
      dots.setAttribute("opacity", t >= S.legend - .6 ? 1 : 0); var bo = t < S.wait - .05 && v(t + .05) < v(t) - .01 || t < S.wait && v(t) < .05; bs.forEach(function (b) { b.setAttribute("opacity", bo ? 1 : 0); });
      var ah = S.ahead && t >= S.ahead[0] && t < S.ahead[1]; if (ah) { look.setAttribute("opacity", .5); look.setAttribute("d", (look.getAttribute("d") || "") + "M" + (p[0] - .5) + " " + (-(p[1] + 3.3)) + "L-6.2 -.3L-13 -.5V-4.7L-4 -4.2Z"); }
      var tk = t >= S.wait, f = tk ? pl(5, 6, i) : [], r = tk ? pl(3, 4, i) : []; tf.setAttribute("points", f.join(" ")); tr.setAttribute("points", r.join(" "));
      if (t >= S.gap) { gap.setAttribute("d", "M" + f.join("L") + "L" + r.slice().reverse().join("L") + "Z"); gap.setAttribute("opacity", .22 + .28 * cl((t - S.gap) / .5)); }
      else gap.setAttribute("opacity", 0);
      leg.setAttribute("opacity", cl((t - S.legend) / .4)); nm.setAttribute("opacity", cl((t - S.gap - .3) / .4));
      var gp = [160 + (GM[0] - c[0]) * c[2], 83 - (GM[1] - c[1]) * c[2]]; nl.setAttribute("d", "M90 112L" + gp[0] + " " + gp[1]);
      var mx = 160 + (p[0] + Math.cos(p[2]) * 1.4 - c[0]) * c[2], my = 83 - (p[1] + Math.sin(p[2]) * 1.4 - c[1]) * c[2], hv = Math.sin(p[2]); me.setAttribute("transform", "translate(" + (mx + 42 * Math.max(hv, 0) + 14 * Math.sin(2 * p[2] - Math.PI) ) + " " + (my + 27 * (1 - hv) + 10 * Math.sin(2 * p[2] - Math.PI)) + ")"); me.setAttribute("opacity", 1 - cl((t - S.zoom[1]) / .4));
      return { P: P, L: L }; };
  };
  // ── 停止距離（真横から）。車の先頭で距離を測る
  D.stopDist = function (g, S) {
    el("rect", { x: 0, y: 0, width: 320, height: 100, fill: "#DFF0FA" }, g); el("rect", { x: 0, y: 92, width: 320, height: 8, fill: "#C9DDC0" }, g); el("rect", { x: 0, y: 100, width: 320, height: 16, fill: "#6B727C" }, g); el("rect", { x: 0, y: 116, width: 320, height: 50, fill: "#F4F8FB" }, g);
    function side(p, col) { var c = el("g", {}, p); el("ellipse", { cx: -24, cy: 1, rx: 25, ry: 2, fill: "#000", opacity: .25 }, c);
      el("path", { d: "M-48 -5V-12Q-48 -14 -45 -14.5L-40 -22Q-39 -23.5 -36 -23.5H-21Q-18 -23.5 -16 -21L-11 -14.5L-3 -13Q0 -12 0 -9V-5Q0 -4 -2 -4H-46Q-48 -4 -48 -5Z", fill: col, stroke: "#0A192F", "stroke-width": 1.2 }, c); el("path", { d: "M-41.5 -14.5L-37.5 -21H-29.5V-14.5ZM-27.5 -14.5V-21H-20.5L-14.5 -14.5Z", fill: "#D8ECFB" }, c);
      [-37, -10.5].forEach(function (x) { el("circle", { cx: x, cy: -4, r: 5, fill: "#15191f" }, c); el("circle", { cx: x, cy: -4, r: 2.2, fill: "#C9CED6" }, c); }); var b = el("rect", { x: -48.6, y: -13, width: 3.4, height: 4.5, rx: 1, fill: "#7A1620" }, c); return { g: c, b: b }; }
    var X = S.x, me = side(g, "#2F7FE0"), ot = side(g, "#C9CED6"); ot.g.setAttribute("transform", "translate(" + (X[2] + 72) + " 112)"); ot.b.setAttribute("fill", "#FF2A2A");
    var lab = el("g", {}, g); el("rect", { x: -23, y: 0, width: 46, height: 17, rx: 6, fill: "#fff", stroke: "#0A192F", "stroke-width": 1.2 }, lab); txt(lab, 0, 13, "あなた", 12, "#2160B0");
    var bang = el("g", {}, g); el("circle", { cx: 0, cy: 0, r: 11, fill: "#FFD84D", stroke: "#0A192F", "stroke-width": 1.5 }, bang); txt(bang, 0, 6, "！", 16, "#C8102E");
    var brk = el("g", {}, g); el("rect", { x: -46, y: -9, width: 92, height: 18, rx: 6, fill: "#C8102E" }, brk); txt(brk, 0, 4.5, "ブレーキが効く", 12, "#fff");
    [0, 1, 2].forEach(function (i) { X["l" + i] = el("path", { d: "M" + X[i] + " 100V158", stroke: "#33475B", "stroke-width": 1.4, "stroke-dasharray": "3 2" }, g); });
    function bar(col, name) { var q = el("g", {}, g), r = el("rect", { y: 121, height: 17, fill: col }, q), t = txt(q, 0, 134.5, name, 13, "#fff"); return { g: q, r: r, t: t }; }
    var a = bar("#D97400", "空走距離"), b = bar("#C8102E", "制動距離"), tot = el("g", {}, g); el("rect", { x: X[0], y: 142, width: X[2] - X[0], height: 17, fill: "#1F6FB2" }, tot); txt(tot, (X[0] + X[2]) / 2, 155.5, "停止距離（空走＋制動）", 13, "#fff");
    var hi = el("rect", { x: X[1] - 2, y: 119, width: X[2] - X[1] + 4, height: 21, fill: "none", stroke: "#FFD84D", "stroke-width": 4 }, g);
    var pau = el("g", {}, g); el("rect", { x: 222, y: 7, width: 90, height: 18, rx: 6, fill: "#33475B" }, pau); txt(pau, 267, 20.5, "スロー再生", 12.5, "#fff"); txt(g, 8, 20, "模式図：距離は速度や路面で変わる", 11, "#33475B", { anchor: "start" });
    var stp = el("g", {}, g); el("rect", { x: -46, y: -9, width: 92, height: 18, rx: 6, fill: "#fff", stroke: "#C8102E", "stroke-width": 1.5 }, stp); txt(stp, 0, 4.5, "ブレーキを踏む", 12, "#C8102E");
    return function (t) { var T = S.t, V = (X[1] - X[0]) / (T[2] - T[1]), x;   // T：[気づく, 動き出す, 効き始め, 効いて動く, 停止]
      if (t < T[0]) x = X[0] - V * (T[0] - t); else if (t < T[1]) x = X[0]; else if (t < T[2]) x = X[0] + V * (t - T[1]); else if (t < T[3]) x = X[1]; else { var u = cl((t - T[3]) / (T[4] - T[3])); x = X[1] + (X[2] - X[1]) * (2 * u - u * u); }
      me.g.setAttribute("transform", "translate(" + x + " 112)"); me.b.setAttribute("fill", t >= S.step ? "#FF2A2A" : "#7A1620"); lab.setAttribute("transform", "translate(" + Math.max(25, x - 24) + " 66)");
      bang.setAttribute("transform", "translate(" + (x + 12) + " 74)"); bang.setAttribute("opacity", t >= T[0] && t < T[2] ? 1 : 0); brk.setAttribute("transform", "translate(" + (x + 2) + " 50)"); brk.setAttribute("opacity", t >= T[2] && t < T[4] ? 1 : 0);
      X.l0.setAttribute("opacity", t >= T[0] ? 1 : 0); X.l1.setAttribute("opacity", t >= T[2] ? 1 : 0); X.l2.setAttribute("opacity", t >= T[4] ? 1 : 0);
      [[a, X[0], Math.min(x, X[1]), t >= T[1]], [b, X[1], x, t >= T[3]]].forEach(function (q) { var w = Math.max(0, q[2] - q[1]); q[0].g.setAttribute("opacity", q[3] ? 1 : 0); q[0].r.setAttribute("x", q[1]); q[0].r.setAttribute("width", w); q[0].t.setAttribute("x", q[1] + w / 2); q[0].t.setAttribute("opacity", w > 56 ? 1 : 0); });
      tot.setAttribute("opacity", cl((t - S.total) / .4)); hi.setAttribute("opacity", t >= S.hi && (t > S.hi + 2 || Math.floor((t - S.hi) * 2.5) % 2 === 0) ? 1 : 0);
      pau.setAttribute("opacity", t < T[4] ? 1 : 0); stp.setAttribute("transform", "translate(" + (x + 2) + " 50)"); stp.setAttribute("opacity", t >= S.step && t < T[2] ? 1 : 0); return { x: x }; };
  };
  // 12/28 汎用：S.parts＝[{svg, k:[[t,x,y,不透明度,回転,大きさ],…]}]。物は台本に書いた時刻だけ動く（途中で勝手に消えない）
  D.parts = function (g, S) {
    el("rect", { x: 0, y: 0, width: 320, height: 166, fill: S.bg || "#F4F8FB" }, g);
    var P = S.parts.map(function (p) { var q = el("g", {}, g); q.innerHTML = p.svg; return { g: q, k: p.k || [[0, 0, 0, 1, 0, 1]] }; });
    return function (t) { P.forEach(function (p) { var v = lk(p.k, t); p.g.setAttribute("transform", "translate(" + v[0] + " " + v[1] + ") rotate(" + (v[3] || 0) + ") scale(" + (v[4] == null ? 1 : v[4]) + ")"); p.g.setAttribute("opacity", v[2] == null ? 1 : v[2]); }); return {}; };
  };
  C.mount = function (host, svgText, scene, mode) {
    if (scene.kind !== "kit") return base(host, svgText, scene, mode);
    var S = scene.a; host.innerHTML = '<svg viewBox="0 0 320 200" xmlns="' + NS + '" font-family="sans-serif"></svg>'; var svg = host.querySelector("svg"), id = "kc" + scene.id; el("rect", { x: 0, y: 0, width: 320, height: 166 }, el("clipPath", { id: id }, svg));
    var g = el("g", { "clip-path": "url(#" + id + ")" }, svg), f = D[scene.draw](g, S); el("rect", { x: 0, y: 166, width: 320, height: 34, fill: "#12202E" }, svg); var ui = el("g", {}, svg);
    function st(T) { var m = S.tmap; if (!m) return T; for (var i = 1; i < m.length; i++) if (T <= m[i][0]) return m[i - 1][1] + (m[i][1] - m[i - 1][1]) * (T - m[i - 1][0]) / ((m[i][0] - m[i - 1][0]) || 1); return m[m.length - 1][1]; }
    function seek(T) { var t = st(T), r = f(t); ui.innerHTML = ""; var l = (S.labels || []).filter(function (q) { return t >= q.t; }).pop();
      if (S.band && t >= S.band.t) { el("rect", { x: 0, y: 166, width: 320, height: 34, fill: S.band.kind === "ng" ? "#C8102E" : "#1F6FB2" }, ui); txt(ui, 160, 188.5, S.band.text, Math.min(16, 304 / S.band.text.length), "#fff"); } else if (l) txt(ui, 160, 188.5, l.text, Math.min(16, 304 / l.text.length), "#fff"); return { me: null, label: null, tags: [], r: r }; }
    seek(0); return { seek: seek, dur: S.tmap ? S.tmap[S.tmap.length - 1][0] : S.dur, log: [], svg: svg };
  };
})();
