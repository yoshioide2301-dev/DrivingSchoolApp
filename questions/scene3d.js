// 12/16 本免の型「立体」第1版（見本 P17 の作り直し）。外の部品なしの WebGL2。単位は m、x 右・y 上・z 前。
// 車・家・人を立体で置き、影と、切り替えのない一続きのカメラで見せる。札・番号は SVG で上に重ねる（320×240 の座標）。
// 台本 "kind":"scene3d"：q / a それぞれ dur・z0（自分の車の前端の初めの位置）・own[[秒,速さkm/h,横m]]・cam[[秒,車内0〜外1]]・door[[秒,開き0〜1]]・ped・marks・labels・gap・zone・you・band
(function () {
  var W = 320, H = 240, NS = "http://www.w3.org/2000/svg";
  var VS = "#version 300 es\nin vec3 p; in vec3 n; in vec4 c; uniform mat4 M,V,L; out vec3 wn,wp; out vec4 col; out vec4 sp;\nvoid main(){ vec4 w=M*vec4(p,1.); wp=w.xyz; wn=mat3(M)*n; col=c; sp=L*w; gl_Position=V*w; }";
  var FS = `#version 300 es
  precision highp float; in vec3 wn,wp; in vec4 col; in vec4 sp; uniform vec3 eye,sun; uniform highp sampler2DShadow sh; uniform float gloss; out vec4 o;
  void main(){ vec3 N=normalize(wn), E=normalize(eye-wp); if(dot(N,E)<0.)N=-N; float d=max(dot(N,sun),0.);
    vec3 s=sp.xyz/sp.w*.5+.5; float sd=1.; if(s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.){ sd=0.; for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++) sd+=texture(sh,vec3(s.xy+vec2(i,j)/2048.,s.z-.0008-.002*(1.-d))); sd/=9.; }
    vec3 amb=mix(vec3(.50,.48,.46),vec3(.62,.68,.76),N.y*.5+.5); vec3 k=col.rgb*(amb+vec3(.52,.48,.40)*d*sd);
    float hl=pow(max(dot(reflect(-sun,N),E),0.),40.)*gloss*sd, fr=pow(1.-max(dot(N,E),0.),3.)*gloss*.35; k+=hl*.6+fr*vec3(.7,.8,.9);
    float f=1.-exp(-pow(max(length(eye-wp)-30.,0.)/95.,1.3)); o=vec4(mix(k,vec3(.80,.89,.94),f),col.a); o.rgb*=o.a; }`;
  var SVS = "#version 300 es\nin vec3 p; uniform mat4 M,L; void main(){ gl_Position=L*M*vec4(p,1.); }", SFS = "#version 300 es\nprecision mediump float; void main(){}";
  var KVS = "#version 300 es\nout vec2 u; void main(){ vec2 q=vec2((gl_VertexID<<1)&2,gl_VertexID&2); u=q*2.-1.; gl_Position=vec4(u,.9999,1.); }";
  var KFS = `#version 300 es
  precision highp float; in vec2 u; uniform vec3 f,r,t; out vec4 o;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9,78.2)))*43758.5);} float ns(vec2 p){vec2 i=floor(p),q=fract(p);q=q*q*(3.-2.*q);return mix(mix(h(i),h(i+vec2(1,0)),q.x),mix(h(i+vec2(0,1)),h(i+1.),q.x),q.y);}
  void main(){ vec3 d=normalize(f+u.x*r+u.y*t); float y=clamp(d.y,0.,1.); vec3 c=mix(vec3(.80,.89,.94),vec3(.33,.62,.86),pow(y,.6)); vec2 q=d.xz/(abs(d.y)+.12)*1.1; float n=ns(q)*.55+ns(q*2.1)*.3+ns(q*4.3)*.15; c=mix(c,vec3(1),smoothstep(.55,.8,n)*smoothstep(.02,.2,d.y)*.8); o=vec4(c,1.); }`;
  // --- 行列（列優先） ---
  function mul(a, b) { var o = new Float32Array(16); for (var c = 0; c < 4; c++) for (var r = 0; r < 4; r++) { var s = 0; for (var k = 0; k < 4; k++) s += a[k * 4 + r] * b[c * 4 + k]; o[c * 4 + r] = s; } return o; }
  function T(x, y, z, ry, sc, rx) { var c = Math.cos(ry || 0), s = Math.sin(ry || 0), k = sc || 1, m = new Float32Array([c * k, 0, -s * k, 0, 0, k, 0, 0, s * k, 0, c * k, 0, x, y, z, 1]); if (rx) { var a = Math.cos(rx), b = Math.sin(rx); m = mul(m, new Float32Array([1, 0, 0, 0, 0, a, b, 0, 0, -b, a, 0, 0, 0, 0, 1])); } return m; }
  function sub(a, b) { return [a[0] - b[0], a[1] - b[1], a[2] - b[2]]; } function cross(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function dot(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; } function nrm(a) { var l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  function look(e, at) { var f = nrm(sub(at, e)), r = nrm(cross([0, 1, 0], f)), u = cross(f, r); return { f: f, r: r, u: u, m: new Float32Array([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -dot(r, e), -dot(u, e), dot(f, e), 1]) }; }
  function persp(fy, as, n, f) { var t = 1 / Math.tan(fy / 2); return new Float32Array([t / as, 0, 0, 0, 0, t, 0, 0, 0, 0, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]); }
  function ortho(s, n, f) { return new Float32Array([1 / s, 0, 0, 0, 0, 1 / s, 0, 0, 0, 0, -2 / (f - n), 0, 0, 0, -(f + n) / (f - n), 1]); }
  // --- 形 ---
  function hex(s, a) { var v = parseInt(s.slice(1), 16); return [(v >> 16) / 255, (v >> 8 & 255) / 255, (v & 255) / 255, a == null ? 1 : a]; }
  function Mesh() { this.f = []; }
  Mesh.prototype = {
    face: function (p, c) { this.f.push([p, typeof c === "string" ? hex(c) : c]); return this; },
    box: function (x0, x1, y0, y1, z0, z1, c, top) { var t; if (x0 > x1) { t = x0; x0 = x1; x1 = t; } var a = [x0, y0, z0], b = [x1, y0, z0], d = [x1, y1, z0], e = [x0, y1, z0], A = [x0, y0, z1], B = [x1, y0, z1], D = [x1, y1, z1], E = [x0, y1, z1];
      return this.face([a, e, d, b], c).face([A, B, D, E], c).face([a, A, E, e], c).face([b, d, D, B], c).face([e, E, D, d], top || c).face([a, b, B, A], c); },
    loft: function (rings, col, cap0, cap1) { for (var i = 0; i < rings.length - 1; i++) { var a = rings[i], b = rings[i + 1], n = a.length; for (var j = 0; j < n; j++) { var k = (j + 1) % n; this.face([a[j], a[k], b[k], b[j]], typeof col === "function" ? col(i, j) : col); } }
      if (cap0) this.face(rings[0].slice().reverse(), cap0); if (cap1) this.face(rings[rings.length - 1], cap1); return this; },
    ball: function (x, y, z, rx, ry, rz, c, n) { n = n || 12; var R = []; for (var i = 0; i <= n / 2; i++) { var a = -Math.PI / 2 + Math.PI * Math.min(Math.max(i / (n / 2), .01), .99), q = []; for (var j = 0; j < n; j++) { var b = j / n * 6.2832; q.push([x + rx * Math.cos(a) * Math.cos(b), y + ry * Math.sin(a), z + rz * Math.cos(a) * Math.sin(b)]); } R.push(q); } return this.loft(R, c); },
    tube: function (p, q, r0, r1, c, n) { n = n || 10; var d = nrm(sub(q, p)), u = nrm(cross(Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0], d)), v = cross(d, u); function ring(o, r) { var a = []; for (var j = 0; j < n; j++) { var t = j / n * 6.2832; a.push([0, 1, 2].map(function (i) { return o[i] + r * (Math.cos(t) * u[i] + Math.sin(t) * v[i]); })); } return a; } return this.loft([ring(p, r0), ring(q, r1)], c, c, c); },
    build: function (gl, crease) { // 角の浅い所だけ法線をならす
      crease = crease == null ? .72 : crease; var map = {}, key = function (p) { return Math.round(p[0] * 500) + "," + Math.round(p[1] * 500) + "," + Math.round(p[2] * 500); }, D = [];
      this.f.forEach(function (f) { var p = f[0], n = [0, 0, 0]; for (var i = 0; i < p.length; i++) { var a = p[i], b = p[(i + 1) % p.length]; n[0] += (a[1] - b[1]) * (a[2] + b[2]); n[1] += (a[2] - b[2]) * (a[0] + b[0]); n[2] += (a[0] - b[0]) * (a[1] + b[1]); } f[2] = nrm(n); p.forEach(function (q) { var k = key(q); (map[k] = map[k] || []).push(f[2]); }); });
      this.f.forEach(function (f) { var v = f[0].map(function (q) { var s = [0, 0, 0]; map[key(q)].forEach(function (m) { if (dot(m, f[2]) > crease) { s[0] += m[0]; s[1] += m[1]; s[2] += m[2]; } }); return q.concat(nrm(s), f[1]); }); for (var i = 1; i < v.length - 1; i++) [v[0], v[i], v[i + 1]].forEach(function (w) { for (var k = 0; k < 10; k++) D.push(w[k]); }); });
      var vao = gl.createVertexArray(); gl.bindVertexArray(vao); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(D), gl.STATIC_DRAW);
      [[0, 3, 0], [1, 3, 12], [2, 4, 24]].forEach(function (a) { gl.enableVertexAttribArray(a[0]); gl.vertexAttribPointer(a[0], a[1], gl.FLOAT, false, 40, a[2]); }); return { vao: vao, n: D.length / 10 }; } };
  function rrect(y, x, z0, z1, r, n) { var o = []; [[x - r, z1 - r, 0], [-x + r, z1 - r, 1], [-x + r, z0 + r, 2], [x - r, z0 + r, 3]].forEach(function (c) { for (var i = 0; i <= n; i++) { var a = (c[2] + i / n) * Math.PI / 2; o.push([c[0] + r * Math.cos(a), y, c[1] + r * Math.sin(a)]); } }); return o; }
  // 車（後ろの端 z=0、前の端 z=4.2。右ハンドル）
  function carMeshes(col, opt) { opt = opt || {}; var b = new Mesh(), g = new Mesh(), c = hex(col);
    var st = [[0, .70, .42, .78], [.05, .78, .30, .88], [.25, .835, .24, .93], [.9, .85, .22, .93], [2.0, .85, .22, .92], [3.0, .85, .22, .91], [3.55, .83, .23, .84], [3.95, .77, .26, .74], [4.12, .68, .32, .66], [4.2, .56, .38, .58]];
    b.loft(st.map(function (s) { var w = s[1], y0 = s[2], y1 = s[3], h = y1 - y0; return [[w * .9, y0], [w * .985, y0 + h * .2], [w, y0 + h * .5], [w * .985, y0 + h * .8], [w * .9, y1 - .015], [w * .6, y1 + .015], [0, y1 + .025], [-w * .6, y1 + .015], [-w * .9, y1 - .015], [-w * .985, y0 + h * .8], [-w, y0 + h * .5], [-w * .985, y0 + h * .2], [-w * .9, y0]].map(function (q) { return [q[0], q[1], s[0]]; }); }),
      function (i, j) { return j === 12 ? hex("#22262c") : (j === 0 || j === 11) && i > 1 && i < 6 ? hex("#3a4048") : c; }, c, c);
    var R = [[.90, .79, .22, 3.12, .16], [.97, .775, .27, 3.0, .16], [1.36, .665, .62, 2.33, .16], [1.44, .62, .78, 2.17, .2], [1.475, .48, .98, 1.98, .2]].map(function (l) { return rrect(l[0], l[1], l[2], l[3], l[4], 4); });
    b.loft([R[0], R[1]], c); b.loft([R[2], R[3], R[4]], c, null, c); g.loft([R[1], R[2]], hex("#1f3140", .66));
    [[1.52, 1.62, 1.45, 1.55], [.43, .62, .78, .95], [2.80, 2.86, 2.13, 2.19]].forEach(function (z) { [1, -1].forEach(function (s) { b.face([[s * .781, .97, z[0]], [s * .781, .97, z[1]], [s * .671, 1.36, z[3]], [s * .671, 1.36, z[2]]], c); }); });
    [[.31, .65], [2.96, 2.30]].forEach(function (z) { [1, -1].forEach(function (s) { b.tube([s * .70, .96, z[0]], [s * .60, 1.37, z[1]], .035, .035, c, 6); }); });
    [.72, 3.38].forEach(function (z) { [1, -1].forEach(function (s) { b.tube([s * .60, .31, z], [s * .862, .31, z], .355, .355, "#15181c", 22); b.tube([s * .66, .30, z], [s * .875, .30, z], .30, .30, "#2a2e34", 22); b.tube([s * .80, .30, z], [s * .885, .30, z], .185, .175, "#c3c8ce", 16); b.tube([s * .86, .30, z], [s * .892, .30, z], .05, .05, "#7c838b", 8); }); });
    [1, -1].forEach(function (s) { b.box(s * .50, s * .765, .66, .82, -.012, .10, opt.brake ? "#ff2a2a" : "#b3122a"); b.box(s * .44, s * .69, .53, .63, 4.0, 4.145, "#f7f9fb"); b.box(s * .80, s * .98, .93, 1.06, 2.62, 2.72, c); b.box(s * .845, s * .856, .34, .90, 1.565, 1.578, "#5d646d"); b.box(s * .845, s * .856, .34, .90, 2.66, 2.673, "#5d646d"); b.box(s * .845, s * .868, .76, .785, 1.64, 1.80, "#8a9199"); });
    b.box(-.23, .23, .50, .63, -.02, .02, "#fdfdfd"); b.box(-.16, .16, .545, .60, -.026, -.02, "#2d7a43"); b.box(-.66, .66, .32, .42, -.005, .06, "#3a4048"); b.box(-.35, .35, .42, .50, 4.14, 4.21, "#2b3036");
    [.36, -.36].forEach(function (x) { b.box(x - .20, x + .20, .85, 1.12, 1.49, 1.61, "#3b4048"); b.box(x - .12, x + .12, 1.14, 1.29, 1.51, 1.59, "#3b4048"); });
    if (opt.driver) { b.ball(.36, 1.20, 1.80, .095, .12, .105, "#eebf98"); b.ball(.36, 1.235, 1.775, .105, .105, .11, "#2c221c"); b.ball(.36, .92, 1.78, .21, .16, .13, "#4a78a8"); }
    return [b, g]; }
  function doorMesh(col) { var d = new Mesh(), g = new Mesh(); // 蝶番 (0,0,0)、後ろへ 1.08m
    d.loft([0, -.2, -.95, -1.08].map(function (z) { return [[0, .33, z], [.015, .62, z], [-.01, .93, z], [-.07, .93, z], [-.07, .33, z]]; }), hex(col), hex(col), hex(col));
    d.box(-.085, -.07, .38, .88, -1.0, -.08, "#4a5058"); [[[-.03, .93, -.02], [-.14, 1.36, -.55]], [[-.14, 1.36, -.55], [-.14, 1.36, -1.06]], [[-.14, 1.36, -1.06], [-.04, .93, -1.06]]].forEach(function (e) { d.tube(e[0], e[1], .022, .022, col, 6); });
    g.face([[-.04, .93, -.04], [-.14, 1.35, -.55], [-.14, 1.35, -1.05], [-.04, .93, -1.05]], hex("#1f3140", .45)); d.box(.012, .035, .76, .79, -1.0, -.84, "#8a9199"); return [d, g]; }
  // 人（関節ごとの部品。歩く）
  function pedParts() { var P = {}, sk = "#eebf98", sh = "#e2493f", pt = "#33445e", b = P.body = new Mesh();
    b.loft([[.80, .125, .085], [.95, .135, .095], [1.15, .165, .105], [1.28, .17, .10], [1.34, .11, .07], [1.37, .055, .055]].map(function (r) { var o = []; for (var j = 0; j < 14; j++) { var a = j / 14 * 6.2832; o.push([Math.cos(a) * r[1], r[0], Math.sin(a) * r[2]]); } return o; }), hex(sh), sh, sh);
    b.tube([0, 1.35, 0], [0, 1.43, .005], .045, .045, sk); b.ball(0, 1.525, .01, .092, .118, .10, sk, 16); b.ball(0, 1.56, -.018, .102, .10, .105, "#33261f", 16); b.ball(0, 1.50, .108, .013, .02, .016, sk, 6);
    [-1, 1].forEach(function (s) { b.ball(s * .034, 1.535, .10, .011, .014, .008, "#22201e", 6); }); b.box(-.13, .13, .96, 1.27, -.20, -.10, "#2f6fb0");
    P.thigh = new Mesh().tube([0, 0, 0], [0, -.42, 0], .078, .058, pt); P.shin = new Mesh().tube([0, 0, 0], [0, -.40, 0], .057, .042, pt).ball(0, 0, 0, .058, .058, .058, pt, 8); P.shin.box(-.045, .045, -.45, -.385, -.07, .16, "#f3f3f3");
    P.arm = new Mesh().tube([0, 0, 0], [0, -.27, 0], .05, .042, sh).ball(0, 0, 0, .055, .055, .055, sh, 8); P.fore = new Mesh().tube([0, 0, 0], [0, -.24, 0], .036, .03, sk).ball(0, -.27, 0, .038, .045, .03, sk, 8); return P; }
  function rnd(s) { var x = Math.sin(s * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function tree(m, x, z, h) { m.tube([x, 0, z], [x, h * .55, z], .10, .07, "#7a5d42", 8); [[0, .72, 0, .34], [.2, .6, .1, .26], [-.2, .64, -.12, .27], [.04, .62, -.22, .25], [-.05, .9, .06, .24]].forEach(function (q, i) { var r = h * q[3]; m.ball(x + q[0] * h * .8, h * q[1] + .2, z + q[2] * h * .8, r, r * .85, r, ["#4e8f4c", "#5d9f57", "#6fae62", "#478246", "#7bb86c"][i], 12); }); }
  function townMesh(S) { // 道・歩道・家・塀・木・電柱（大きさ・屋根・色・奥行きを変え、同じ形を続けない）
    var m = new Mesh(), hw = S.half || 4.6, Z0 = -90, Z1 = 170, z;
    m.face([[-80, -.16, Z0], [-80, -.16, Z1], [80, -.16, Z1], [80, -.16, Z0]], "#9dbb8c");
    for (z = Z0; z < Z1; z += 10) { m.face([[-hw, 0, z], [-hw, 0, z + 10], [hw, 0, z + 10], [hw, 0, z]], "#6a7078"); m.face([[-.075, .008, z], [-.075, .008, z + 5], [.075, .008, z + 5], [.075, .008, z]], "#f4f5f6"); }
    [-1, 1].forEach(function (s) { for (var z = Z0; z < Z1; z += 2) { m.box(s * hw, s * (hw + .18), 0, .15, z + .01, z + 1.99, "#c9ccd0"); m.box(s * (hw + .18), s * (hw + 2.4), -.1, .13, z, z + 2, (z / 2 & 1) ? "#cfc6b6" : "#c8bfae"); }
      m.face([[s * (hw - .36), .008, Z0], [s * (hw - .36), .008, Z1], [s * (hw - .22), .008, Z1], [s * (hw - .22), .008, Z0]], "#f2f3f4"); });
    var WL = ["#efe6d6", "#dfe5ea", "#e9d8c6", "#f4f1ea", "#cfd8d2", "#d9cdbd", "#e8dfe0", "#c8b8a4"], RF = ["#4f5a66", "#7b4a3c", "#5f6b5a", "#3e4650", "#8a6a50"];
    [-1, 1].forEach(function (s) { var z = Z0, i = 0; while (z < Z1) { var q = i * 2 + (s > 0 ? 301 : 7), w = 7.5 + rnd(q) * 4.5, gap = 1.2 + rnd(q + .3) * 2.6, set = 1.0 + rnd(q + .5) * 2.4, two = rnd(q + .7) > .22, h = two ? 5.4 + rnd(q + .1) * .8 : 3.0, dp = 7 + rnd(q + .9) * 3, wc = WL[Math.floor(rnd(q + .2) * WL.length)], rc = RF[Math.floor(rnd(q + .4) * RF.length)], X0 = hw + 2.4 + set, kind = Math.floor(rnd(q + .6) * 3), z1 = z + w;
      var B = function (x0, x1, y0, y1, za, zb, c, t) { m.box(s * x0, s * x1, y0, y1, za, zb, c, t); }, F = function (a) { m.face(a.map(function (p) { return [s * p[0], p[1], p[2]]; }), rc); };
      B(X0, X0 + dp, -.1, h, z, z1, wc); B(X0 - .02, X0 + dp + .02, -.1, .35, z - .02, z1 + .02, "#a9a59d"); if (two && rnd(q + .15) > .4) B(X0 - .03, X0, 2.75, 2.95, z, z1, "#b8ad9c");
      var o = .45, a = X0 - o, b = X0 + dp + o, c = z - o, d = z1 + o, mx = (a + b) / 2, mz = (z + z1) / 2, t = h + 1.5 + rnd(q + .8) * .7, r1 = Math.min(w, dp) / 2;
      if (kind === 0) { F([[a, h, c], [a, h, d], [mx, t, d], [mx, t, c]]); F([[b, h, c], [b, h, d], [mx, t, d], [mx, t, c]]); [z, z1].forEach(function (e) { m.face([[s * X0, h, e], [s * (X0 + dp), h, e], [s * mx, t - .2, e]], wc); }); }
      else if (kind === 1) { F([[a, h, c], [b, h, c], [b, t, mz], [a, t, mz]]); F([[a, h, d], [b, h, d], [b, t, mz], [a, t, mz]]); m.face([[s * X0, h, z], [s * X0, h, z1], [s * X0, t - .2, mz]], wc); }
      else { F([[a, h, c], [a, h, d], [a + r1, t, d - r1], [a + r1, t, c + r1]]); F([[b, h, c], [b, h, d], [b - r1, t, d - r1], [b - r1, t, c + r1]]); F([[a, h, c], [b, h, c], [b - r1, t, c + r1], [a + r1, t, c + r1]]); F([[a, h, d], [b, h, d], [b - r1, t, d - r1], [a + r1, t, d - r1]]); }
      B(a, a + .1, h - .16, h + .03, c, d, "#f3f3f1");
      var nW = w > 10 ? 3 : 2, dr = Math.floor(rnd(q + .33) * nW); for (var k = 0; k < nW; k++) { var wz = z + w * (k + .5) / nW, ww = .75 + rnd(q + k) * .35; for (var fl = 0; fl < (two ? 2 : 1); fl++) { var y = fl ? 3.65 : 1.0; if (!fl && k === dr) { B(X0 - .05, X0, 0, 2.15, wz - .5, wz + .5, "#6b4a35"); B(X0 - .9, X0, 2.35, 2.47, wz - .95, wz + .95, rc); continue; }
        B(X0 - .05, X0, y - .07, y + 1.27, wz - ww - .07, wz + ww + .07, "#fbfbfa"); B(X0 - .07, X0 - .04, y, y + 1.2, wz - ww, wz + ww, "#7fa3ba"); B(X0 - .08, X0 - .06, y, y + 1.2, wz - .03, wz + .03, "#fbfbfa"); if (fl && rnd(q + k + .9) > .7) B(X0 - .95, X0, 2.9, 3.9, wz - ww - .4, wz + ww + .4, "#e6e2da", "#b9b4aa"); } }
      [1.5, dp - 2.2].forEach(function (dx, k) { [1.1, 3.8].forEach(function (y, fl) { if ((fl && !two) || rnd(q + k + fl * .37) < .35) return; m.box(s * (X0 + dx - .06), s * (X0 + dx + 1.16), y - .06, y + 1.06, z - .04, z, "#fbfbfa"); m.box(s * (X0 + dx), s * (X0 + dx + 1.1), y, y + 1.0, z - .06, z, "#7fa3ba"); }); });
      var fk = Math.floor(rnd(q + .55) * 3), fx = hw + 2.42, zd = z + w * (dr + .5) / nW; if (set > 1.2) [[z, zd - .9], [zd + .9, z1]].forEach(function (e) { if (e[1] - e[0] < .5) return; if (fk === 0) B(fx, fx + .15, 0, 1.1, e[0], e[1], "#c9c3b6", "#ddd8cd"); else if (fk === 1) B(fx, fx + .5, 0, 1.0, e[0], e[1], "#5f8f57", "#74a568"); });
      if (set > 2 || gap > 2.6) tree(m, s * (hw + 3.2), z1 + gap / 2, 2.6 + rnd(q + .77) * 1.6); z = z1 + gap; i++; } });
    for (z = Z0 + 8; z < Z1; z += 28) { var x = -(hw + .55); m.tube([x, 0, z], [x, 8.6, z], .15, .10, "#a7a59f", 10); m.box(x - .9, x + .9, 7.9, 8.02, z - .05, z + .05, "#7d8086"); m.tube([x + .3, 6.5, z], [x + .3, 7.3, z], .2, .2, "#9a9da2", 10); [-.8, 0, .8].forEach(function (dx) { var p = null; for (var k = 0; k <= 8; k++) { var u = k / 8, q = [x + dx, 8.1 - 1.6 * u * (1 - u), z + 28 * u]; if (p) m.tube(p, q, .012, .012, "#3c4046", 3); p = q; } }); }
    for (z = Z0 + 18; z < Z1; z += 34) tree(m, hw + 1.1, z, 3.6);
    return m; }
  function lk(K, t, i) { if (!K) return 0; if (t <= K[0][0]) return K[0][i]; for (var k = 1; k < K.length; k++) if (t <= K[k][0]) { var a = K[k - 1], b = K[k], u = (t - a[0]) / (b[0] - a[0] || 1); u = u * u * (3 - 2 * u); return a[i] + (b[i] - a[i]) * u; } return K[K.length - 1][i]; }
  function inR(t, a, b) { return t >= a && (b == null || t < b); }
  function el(tag, at, p) { var e = document.createElementNS(NS, tag); for (var k in at) e.setAttribute(k, at[k]); if (p) p.appendChild(e); return e; }
  function prog(gl, v, f) { var p = gl.createProgram(); [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]].forEach(function (a) { var s = gl.createShader(a[0]); gl.shaderSource(s, a[1]); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); gl.attachShader(p, s); }); ["p", "n", "c"].forEach(function (n, i) { gl.bindAttribLocation(p, i, n); }); gl.linkProgram(p); var u = {}; for (var i = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); i < n; i++) { var a = gl.getActiveUniform(p, i); u[a.name] = gl.getUniformLocation(p, a.name); } return { p: p, u: u }; }

  function mount3d(host, scene, mode) {
    var S = scene[mode], dur = S.dur; host.innerHTML = "";
    var box = document.createElement("div"); box.style.cssText = "position:relative;width:100%;aspect-ratio:4/3;border-radius:14px;overflow:hidden;background:#cfe3ee"; host.appendChild(box);
    var cv = document.createElement("canvas"), pw = Math.round((box.clientWidth || 340) * Math.min(3, window.devicePixelRatio || 1)); cv.width = pw; cv.height = Math.round(pw * .75); cv.style.cssText = "position:absolute;inset:0;width:100%;height:100%"; box.appendChild(cv);
    var svg = el("svg", { viewBox: "0 0 320 240", style: "position:absolute;inset:0;width:100%;height:100%;font-family:'Yu Gothic UI','Hiragino Sans','Meiryo',sans-serif" }, box), dash = el("g", {}, svg), ui = el("g", {}, svg);
    var gl = cv.getContext("webgl2", { antialias: true, preserveDrawingBuffer: true }); if (!gl) throw new Error("webgl2 なし");
    var P = prog(gl, VS, FS), Q = prog(gl, SVS, SFS), K = prog(gl, KVS, KFS), blank = gl.createVertexArray(), tex = gl.createTexture(), fb = gl.createFramebuffer();
    gl.bindTexture(gl.TEXTURE_2D, tex); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, 2048, 2048, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null);
    [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE]].forEach(function (a) { gl.texParameteri(gl.TEXTURE_2D, a[0], a[1]); });
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, tex, 0);
    var bl = function (a) { return a.map(function (m) { return m.build(gl); }); }, pc = scene.park.color || "#f1f2f4", town = townMesh(scene).build(gl, .6), park = bl(carMeshes(pc, { driver: true })), me = bl(carMeshes("#2f6fd6", { driver: true })), meB = bl(carMeshes("#2f6fd6", { driver: true, brake: true })), door = bl(doorMesh(pc)), wink = new Mesh().box(.70, .80, .66, .82, -.03, .12, "#ffab1a").box(.66, .80, .53, .64, 4.0, 4.16, "#ffab1a").box(.865, .90, .66, .74, 3.0, 3.16, "#ffab1a").build(gl), hole = new Mesh().box(.80, .858, .34, .92, 1.60, 2.66, "#24282e").build(gl);
    var pp = pedParts(); for (var n in pp) pp[n] = pp[n].build(gl);
    var sun = nrm([.55, 1.05, -.62]), px = scene.park.x, pz = scene.park.z || 0, VP, C;
    function ownZ(t) { var z = S.z0, n = Math.max(1, Math.round(t * 120)), d = t / n; for (var k = 0; k < n; k++) z += lk(S.own, (k + .5) * d, 1) / 3.6 * d; return z; }
    function winkOn(t) { return (S.wink || []).some(function (w) { return inR(t, w[0], w[1]) && ((t - w[0]) % .72) < .4; }); }
    function pedDraw(o, t, D) { var x = lk(o.keys, t, 1), mv = Math.abs(lk(o.keys, t + .05, 1) - lk(o.keys, t - .05, 1)) / .1, a = Math.min(1, mv / .8) * .55, ph = x * 5.2, M0 = T(x, Math.abs(Math.cos(ph)) * a * .03, o.z, Math.PI / 2 + lk(o.turn, t, 1), o.h ? o.h / 1.64 : 1);
      D(pp.body, M0); [1, -1].forEach(function (s) { var q = Math.sin(ph) * a * s, th = mul(M0, T(s * .075, .86, 0, 0, 1, -q)), ar = mul(M0, T(s * .205, 1.27, 0, 0, 1, q * .9)); D(pp.thigh, th); D(pp.shin, mul(th, T(0, -.42, 0, 0, 1, Math.max(0, -Math.cos(ph) * s) * a * 1.1 + .03))); D(pp.arm, ar); D(pp.fore, mul(ar, T(0, -.27, 0, 0, 1, -.25 - a * .5))); }); }
    function items(t, zf, cx, out) { var L = [], G = [], D = function (m, M, g, gs) { (g ? G : L).push([m, M, gs || 0]); }, pm = T(px, 0, pz), d = lk(S.door, t, 1); D(town, T(0, 0, 0)); D(park[0], pm, 0, 1); D(park[1], pm, 1, 1);
      if (d > .01) { D(hole, pm); var dm = T(px + .865, 0, pz + 2.66, -d * 1.13); D(door[0], dm, 0, 1); D(door[1], dm, 1, 1); }
      if (S.ped && t >= S.ped.keys[0][0] - .01) pedDraw(S.ped, t, D);
      if (out > .06) { var v0 = lk(S.own, t - .06, 1), v1 = lk(S.own, t + .06, 1), st = v1 < .3 || v1 < v0 - .05, yaw = Math.atan2((lk(S.own, t + .05, 2) - lk(S.own, t - .05, 2)) / .1, Math.max(2, v1 / 3.6)) * .75, mm = T(cx - Math.sin(yaw) * 3.4, 0, zf - 1 - Math.cos(yaw) * 3.2, yaw); D((st ? meB : me)[0], mm, 0, 1); if (winkOn(t)) D(wink, mm, 0, 0); D(me[1], mm, 1, 1); }
      return [L, G]; }
    function camera(t, zf, cx) { var u = lk(S.cam || [[0, 0]], t, 1), o = scene.outer, E0 = [cx + .36, 1.22, zf - 2.35], A0 = [cx * .55 + px * .45 + .9, .92, Math.max(zf + 12, pz)], E1 = [cx + o.e[0], o.e[1], zf + o.e[2]], A1 = [(cx + px) / 2 + o.a[0], o.a[1], zf + o.a[2]];
      var e = [0, 1, 2].map(function (i) { return E0[i] + (E1[i] - E0[i]) * u; }), at = [0, 1, 2].map(function (i) { return A0[i] + (A1[i] - A0[i]) * u; }); e[1] += Math.sin(u * Math.PI) * .8; var k = lk(S.zoom || [[0, 0]], t, 1); if (k) at = [0, 1, 2].map(function (i) { return at[i] + ([px + 1.5, .3, pz + 1.2][i] - at[i]) * k * .55; }); return { e: e, l: look(e, at), fy: (44 - 6 * u - 11 * k) * Math.PI / 180, u: u }; }
    function pr(p) { var x = VP[0] * p[0] + VP[4] * p[1] + VP[8] * p[2] + VP[12], y = VP[1] * p[0] + VP[5] * p[1] + VP[9] * p[2] + VP[13], w = VP[3] * p[0] + VP[7] * p[1] + VP[11] * p[2] + VP[15]; return [(x / w * .5 + .5) * W, (.5 - y / w * .5) * H]; }
    function poly(a) { return a.map(function (p) { var q = pr(p); return q[0].toFixed(1) + "," + q[1].toFixed(1); }).join(" "); }
    function txt(x, y, s, fs, col, g) { var e = el("text", { x: x, y: y, "font-size": fs, "font-weight": 900, fill: col, "text-anchor": "middle" }, g || ui); e.textContent = s; return e; }
    function pill(b, t) { if (!inR(t, b.t, b.t2)) return; var fs = b.size || 14, w = [].reduce.call(b.text, function (s, c) { return s + (c.charCodeAt(0) < 256 ? .6 : 1); }, 0) * fs + 20, h = fs * 1.75, x = (W - w) / 2, y = b.y == null ? 12 : b.y, c = b.kind === "ng" ? ["#D3172E", "#fff"] : b.kind === "check" ? ["#FFD34D", "#1b2029"] : ["#1765B0", "#fff"], g = el("g", { opacity: Math.min(1, (t - b.t) / .18) }, ui);
      el("rect", { x: x, y: y + 1.5, width: w, height: h, rx: h / 2, fill: "#000", opacity: .22 }, g); el("rect", { x: x, y: y, width: w, height: h, rx: h / 2, fill: c[0], stroke: "#fff", "stroke-width": 1.6 }, g); txt(x + w / 2, y + h * .5 + fs * .36, b.text, fs, c[1], g); }
    function seek(t) {
      t = Math.max(0, Math.min(t, dur)); var zf = ownZ(t), cx = lk(S.own, t, 2); C = camera(t, zf, cx); VP = mul(persp(C.fy, W / H, .25, 320), C.l.m); var it = items(t, zf, cx, C.u);
      var f = [(cx + px) / 2, 0, zf + 6], L = mul(ortho(26, 5, 130), look([f[0] + sun[0] * 60, sun[1] * 60, f[2] + sun[2] * 60], f).m);
      gl.bindTexture(gl.TEXTURE_2D, null); gl.bindFramebuffer(gl.FRAMEBUFFER, fb); gl.viewport(0, 0, 2048, 2048); gl.enable(gl.DEPTH_TEST); gl.depthMask(true); gl.clear(gl.DEPTH_BUFFER_BIT); gl.disable(gl.BLEND); gl.useProgram(Q.p); gl.uniformMatrix4fv(Q.u.L, false, L);
      it[0].forEach(function (a) { gl.uniformMatrix4fv(Q.u.M, false, a[1]); gl.bindVertexArray(a[0].vao); gl.drawArrays(gl.TRIANGLES, 0, a[0].n); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cv.width, cv.height); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.depthMask(false); gl.useProgram(K.p); var ty = Math.tan(C.fy / 2), tx = ty * W / H; gl.uniform3fv(K.u.f, C.l.f); gl.uniform3fv(K.u.r, C.l.r.map(function (v) { return v * tx; })); gl.uniform3fv(K.u.t, C.l.u.map(function (v) { return v * ty; })); gl.bindVertexArray(blank); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
      gl.useProgram(P.p); gl.uniformMatrix4fv(P.u.V, false, VP); gl.uniformMatrix4fv(P.u.L, false, L); gl.uniform3fv(P.u.eye, C.e); gl.uniform3fv(P.u.sun, sun); gl.bindTexture(gl.TEXTURE_2D, tex); gl.uniform1i(P.u.sh, 0);
      function dr(a) { gl.uniformMatrix4fv(P.u.M, false, a[1]); gl.uniform1f(P.u.gloss, a[2]); gl.bindVertexArray(a[0].vao); gl.drawArrays(gl.TRIANGLES, 0, a[0].n); } it[0].forEach(dr); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); it[1].forEach(dr);
      // 上に重ねるもの
      [dash, ui].forEach(function (g) { while (g.firstChild) g.removeChild(g.firstChild); }); var G;
      var da = Math.max(0, 1 - C.u / .06); if (da > 0) { dash.setAttribute("opacity", da); el("path", { d: "M0 206C60 196 130 197 188 200C206 189 278 188 298 200L320 205V240H0Z", fill: "#262c36" }, dash); el("path", { d: "M0 206C60 196 130 197 188 200C206 189 278 188 298 200L320 205", fill: "none", stroke: "#59636f", "stroke-width": 1.4 }, dash); ["M0 0H320V5C220 1 100 1 0 5Z", "M0 0H9L0 120Z", "M320 0H306L320 150Z"].forEach(function (d) { el("path", { d: d, fill: "#20252e" }, dash); });
        el("rect", { x: 112, y: 5, width: 62, height: 17, rx: 6, fill: "#20252e" }, dash); el("rect", { x: 115, y: 7.5, width: 56, height: 12, rx: 4, fill: "#a9c0d0" }, dash); el("path", { d: "M117 19.5L138 12H148L169 19.5Z", fill: "#6a7078" }, dash); el("path", { d: "M143 12.5V14M143 15.2V18.5", stroke: "#f4f5f6", "stroke-width": 1 }, dash); el("path", { d: "M115 12h23l-21 7.5h-2zM171 12h-23l21 7.5h2z", fill: "#8fae80" }, dash); el("rect", { x: 208, y: 205, width: 72, height: 24, rx: 8, fill: "#12161c" }, dash); txt(244, 222, Math.round(lk(S.own, t, 1)) + " km/h", 13, "#FFD66B", dash); if ((S.wink || []).some(function (w) { return inR(t, w[0], w[1]); })) el("path", { d: "M286 211h9v-5l10 10.5l-10 10.5v-5h-9z", fill: winkOn(t) ? "#3DDC6E" : "#234433" }, dash); if (S.mirror && inR(t, S.mirror.t, S.mirror.t2)) { el("rect", { x: 110, y: 3, width: 66, height: 21, rx: 7, fill: "none", stroke: "#FFD34D", "stroke-width": 3 }, dash); } }
      if (S.zone && inR(t, S.zone.t, S.zone.t2)) { var z0 = pz + 2.66, pl = [[px + .86, .02, z0]]; for (var i = 0; i <= 8; i++) { var a = i / 8 * 1.13; pl.push([px + .86 + Math.sin(a) * 1.1, .02, z0 - Math.cos(a) * 1.1]); } el("polygon", { points: poly(pl), fill: "#E5243B", opacity: .5, stroke: "#fff", "stroke-width": 1 }, ui); }
      (S.gap || []).forEach(function (g) { if (!inR(t, g.t, g.t2)) return; var x0 = px + .86, x1 = cx - .86, zz = pz + (g.z == null ? -.35 : g.z), zb = Math.max(pz - .2, zf + .3); G = el("g", { opacity: Math.min(1, (t - g.t) / .3) }, ui); el("polygon", { points: poly([[x0, .02, zb], [x0, .02, pz + 4.2], [x1, .02, pz + 4.2], [x1, .02, zb]]), fill: "#FFD34D", opacity: .42 }, G);
        var p0 = pr([x0, .03, zz]), p1 = pr([x1, .03, zz]), mx = (p0[0] + p1[0]) / 2, my = Math.max(p0[1], p1[1]); el("line", { x1: p0[0] + 3, y1: p0[1], x2: p1[0] - 3, y2: p1[1], stroke: "#1b2029", "stroke-width": 2 }, G); [[p0, 1], [p1, -1]].forEach(function (q) { el("path", { d: "M" + q[0][0] + " " + q[0][1] + "l" + 6 * q[1] + " -3.6v7.2z", fill: "#1b2029" }, G); }); el("rect", { x: mx - 19, y: my + 6, width: 38, height: 17, rx: 8.5, fill: "#fff", stroke: "#1b2029", "stroke-width": 1.2 }, G); txt(mx, my + 18.6, "間隔", 12, "#1b2029", G); });
      (S.marks || []).forEach(function (m) { if (!inR(t, m.t, m.t2)) return; var q = pr([px + m.x, m.y, pz + m.z]), a = Math.min(1, (t - m.t) / .2), r = (m.r || 16) * (1 + .05 * Math.sin((t - m.t) * 6)) * (1.35 - .35 * a), c = m.kind === "ng" ? "#E5243B" : "#FFD34D", s = m.side || -1; G = el("g", { opacity: a }, ui); el("circle", { cx: q[0], cy: q[1], r: r, fill: "none", stroke: "#fff", "stroke-width": 5 }, G); el("circle", { cx: q[0], cy: q[1], r: r, fill: "none", stroke: c, "stroke-width": 3 }, G);
        if (m.n) { el("circle", { cx: q[0] + s * r * .8, cy: q[1] - r * .8, r: 8.5, fill: c, stroke: "#1b2029", "stroke-width": 1.2 }, G); txt(q[0] + s * r * .8, q[1] - r * .8 + 4.6, m.n, 13, "#1b2029", G); } });
      if (S.you && inR(t, S.you.t, S.you.t2)) { var y = pr([cx, 1.5, zf - 2.4]); G = el("g", {}, ui); el("rect", { x: y[0] - 22, y: y[1] - 24, width: 44, height: 16, rx: 8, fill: "#1765B0", stroke: "#fff", "stroke-width": 1.2 }, G); el("path", { d: "M" + (y[0] - 4) + " " + (y[1] - 8.6) + "h8l-4 5z", fill: "#1765B0" }, G); txt(y[0], y[1] - 12.2, "あなた", 11, "#fff", G); }
      if (C.u > .9) { el("rect", { x: 254, y: 182, width: 60, height: 19, rx: 9.5, fill: "#12161c", opacity: .82 }, ui); txt(284, 195.8, Math.round(lk(S.own, t, 1)) + " km/h", 12, "#FFD66B"); }
      (S.labels || []).forEach(function (b) { pill(b, t); });
      if (S.band && t >= S.band.t) { G = el("g", { opacity: Math.min(1, (t - S.band.t) / .25) }, ui); el("rect", { x: 0, y: 206, width: W, height: 34, fill: "#1765B0" }, G); txt(W / 2, 229, S.band.text, 16.5, "#fff", G); }
      return { tags: [], label: null };
    }
    seek(0); return { dur: dur, log: ["scene3d v1"], seek: seek, ownZ: ownZ };
  }
  var core = window.AnimeCore = window.AnimeCore || {}, base = core.mount;
  core.mount = function (host, svgText, scene, mode) { return scene.kind === "scene3d" ? mount3d(host, scene, mode) : base(host, svgText, scene, mode); };
})();
