// ホームの風景（あなたの OK の絵、12/30）の元の絵と、画像にする道具。
// Android 13〜16 の仮想端末で、この絵をその場で描くと端末ごと止まったため、先に画像（home/*.webp）にしてアプリに入れる。
// 絵を直すとき：この中の色・形を直して `node tools/build-home-scenes.cjs` → home/ の画像ができる。
const fs = require("fs"), path = require("path"), { chromium } = require("playwright");
const out = path.join(__dirname, "..", "home");
let theme = "day", svgSeq = 0;
const document = { documentElement: { getAttribute: () => (theme === "night" ? "yoru" : "") } };
  var PAINT = {
    day: [
      ['#BFDDEC','#E9EEE6','#FBE9D2','#FFE3B0',318,92,'#C9D6DE','#A9C3CC','#B4CDA0','#86B68A','#9CC498','#B4B9BC','#7F8B95','#FFF4E2',.45],
      ['#B5DAEC','#D9EDF3','#F2F8F6','#FFFFFF',330,40,'#C3D9E4','#A6C6D4','#A9CD9B','#7DB585','#95C294','#AEB8C0','#75838F','#FFFFFF',.3],
      ['#C4D9E2','#F0E6D2','#FAD9AE','#FFD48A',338,98,'#CDCFD0','#B0BCC0','#C2C891','#93B07C','#A9BC8A','#B9B3AA','#867F7D','#FFE9C4',.45],
      ['#CFDDE2','#DFE8EA','#EDF1F0','#FFFFFF',250,84,'#D6E0E4','#C6D5DA','#BFD2C4','#9BBDA8','#ACC8B4','#BFC7CB','#929EA6','#F6F9F9',.85],
      ['#B9C6E2','#DCD3E6','#F4DDD9','#FBD9D2',322,96,'#C5C6DA','#A9B1CB','#A9BEAE','#7FA392','#95B3A2','#ABADBB','#777C90','#F1E4EE',.45]],
    night: [
      ['#1C3350','#3A5068','#6D6C70','#C9A67C',318,96,'#3B4F66','#2F455B','#34524F','#29463F','#2F4E46','#535C68','#39424E','#8D8576',.22],
      ['#1A3553','#2F516E','#54748A','#A9CBDD',330,38,'#36536C','#2B475F','#30544F','#264840','#2C5047','#505D6B','#37424F','#7C97A8',.2],
      ['#1F3049','#4A4C5C','#8A6E5A','#D9A566',338,99,'#444C5E','#364355','#454F43','#343F36','#3B483D','#57555A','#3C3D45','#A98A68',.22],
      ['#263B50','#3E5568','#5D7180','#B4C6CF',250,82,'#465C6D','#3C5262','#3B5653','#2F4946','#365350','#56626D','#3D4853','#8FA2AD',.42],
      ['#232C52','#474670','#776483','#C79BB0',322,97,'#40446A','#343B5B','#36494F','#2A3C42','#30464B','#4F5168','#383B4F','#8F7A9A',.24]]
  };
  var PAINT_ORDER = { card: 0, map: 1, hero: 1, goal: 2, flag: 2, hazard: 3, trick: 4 };
  var PAINT_MARK = {
    day: { pin: ["#4FA5AB", "#2F868F", "#F7FBFA"], pole: "#93A1AC", flag: ["#FAF8F2", "#54677A"], tri: ["#FBEFCB", "#F0D998", "#86704A"], dia: ["#E0D8EE", "#BFB4DB", "#62578B"], back: "#9F95C2", rim: 0.75, shade: 0.16 },
    night: { pin: ["#4F949B", "#37777F", "#C9DADB"], pole: "#8493A0", flag: ["#C9CBC8", "#2C3B4C"], tri: ["#CDBB8E", "#AD9A6C", "#4C432E"], dia: ["#A79FC4", "#867DAA", "#443C66"], back: "#686090", rim: 0.35, shade: 0.35 }
  };
  function paintMark(variant, id, M) {
    var grad = function (c) { return '<defs><linearGradient id="' + id + 'm" x1=".1" y1="0" x2=".8" y2="1"><stop offset="0" stop-color="' + c[0] + '"/><stop offset="1" stop-color="' + c[1] + '"/></linearGradient></defs>'; };
    var F = "url(#" + id + "m)", pole = function (y) { return '<path d="M232 146V' + y + '" stroke="' + M.pole + '" stroke-width="2.2" stroke-linecap="round"/>'; };
    var shade = '<ellipse cx="241" cy="146.5" rx="15" ry="2" fill="#0E2433" opacity="' + M.shade + '" filter="url(#' + id + 'b)"/>';
    var body = function (p, f) { return '<path d="' + p + '" fill="' + f + '" stroke="' + f + '" stroke-width="5" stroke-linejoin="round"/>'; };
    var dia = "M0-15.5 15.5 0 0 15.5-15.5 0Z";
    if (variant === "map") return grad(M.pin) + shade + '<path d="M232 146C225 135 217.5 127 217.5 117a14.5 14.5 0 0 1 29 0C246.5 127 239 135 232 146Z" fill="' + F + '" stroke="#fff" stroke-opacity="' + M.rim + '" stroke-width=".9"/><circle cx="232" cy="117" r="5.2" fill="' + M.pin[2] + '"/>';
    if (variant === "goal" || variant === "flag") {
      for (var c = "", y = 0; y < 3; y++) for (var x = 0; x < 4; x++) if ((x + y) % 2 === 0) c += '<rect x="' + (x * 6.2).toFixed(1) + '" y="' + y * 5 + '" width="6.2" height="5"/>';
      return shade + pole(103) + '<g transform="translate(233 103) skewY(4)"><rect width="24.8" height="15" fill="' + M.flag[0] + '"/><g fill="' + M.flag[1] + '">' + c + "</g></g>";
    }
    // 危険予測：注意の△に「！」
    if (variant === "hazard") return grad(M.tri) + shade + pole(122) + '<g transform="translate(232 112) scale(.84)">' + body("M0-14.5 16 12.5H-16Z", F) + '<path d="M0-6.2V3.6" stroke="' + M.tri[2] + '" stroke-width="3.2" stroke-linecap="round"/><circle cy="9" r="1.9" fill="' + M.tri[2] + '"/></g>';
    // ひっかけ問題：◇の「？」の後ろに、もう1枚かくれている（この問題には裏がある）
    if (variant === "trick") return grad(M.dia) + shade + pole(122) + '<g transform="translate(236 109.5) scale(.84) rotate(9)">' + body(dia, M.back) + '</g><g transform="translate(232 110.5) scale(.84)">' + body(dia, F) + '<path d="M-4.3-4.3a4.3 4.3 0 1 1 6.2 4Q0 .8 0 3.2" fill="none" stroke="' + M.dia[2] + '" stroke-width="2.9" stroke-linecap="round"/><circle cy="8.4" r="1.8" fill="' + M.dia[2] + '"/></g>';
    return "";
  }
  function paintSvg(variant) {
    var night = document.documentElement.getAttribute("data-theme") === "yoru", n = PAINT_ORDER[variant], hero = variant === "hero";
    var c = PAINT[night ? "night" : "day"][n], id = "sc" + ++svgSeq, i = hero ? 1 : n;
    var stop = function (o, col, a) { return '<stop offset="' + o + '" stop-color="' + col + '"' + (a === undefined ? "" : ' stop-opacity="' + a + '"') + "/>"; };
    var city = hero ? '<g fill="' + (night ? "#4A667C" : "#B3CBDA") + '"><rect x="300" y="58" width="9" height="46"/><rect x="311" y="46" width="11" height="58"/><rect x="324" y="64" width="8" height="40"/><rect x="334" y="52" width="10" height="52"/><rect x="346" y="70" width="8" height="34"/><rect x="356" y="60" width="9" height="44"/><rect x="286" y="74" width="10" height="30"/><rect x="368" y="76" width="12" height="28"/></g>' : "";
    return '<svg class="scene scene--paint" data-scene="' + variant + '" viewBox="0 0 400 160" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>' +
      '<linearGradient id="' + id + 's" gradientUnits="userSpaceOnUse" x1="0" y1="-60" x2="0" y2="160">' + stop(0, c[0]) + stop(0.42, c[1]) + stop(0.7, c[2]) + "</linearGradient>" +
      '<radialGradient id="' + id + 'g">' + stop(0, c[3], night ? 0.75 : 0.95) + stop(0.35, c[3], night ? 0.28 : 0.42) + stop(1, c[3], 0) + "</radialGradient>" +
      '<linearGradient id="' + id + 'r" x1="1" y1="0" x2="0" y2="1">' + stop(0, c[11]) + stop(1, c[12]) + "</linearGradient>" +
      '<linearGradient id="' + id + 'f" x1="1" y1="0" x2=".3" y2="1">' + stop(0, c[8]) + stop(1, c[9]) + "</linearGradient>" +
      '<linearGradient id="' + id + 'h" x1="0" y1="0" x2="0" y2="1">' + stop(0, c[13], 0) + stop(0.55, c[13], c[14]) + stop(1, c[13], 0) + "</linearGradient>" +
      '<filter id="' + id + 'b" x="-50%" y="-150%" width="200%" height="400%"><feGaussianBlur stdDeviation="1.3"/></filter><filter id="' + id + 'c" x="-20%" y="-60%" width="140%" height="220%"><feGaussianBlur stdDeviation="2.2"/></filter></defs>' +
      '<rect x="-600" y="-600" width="1600" height="760" fill="url(#' + id + 's)"/><circle cx="' + c[4] + '" cy="' + c[5] + '" r="86" fill="url(#' + id + 'g)"/>' +
      '<g fill="#fff" opacity="' + (night ? 0.13 : 0.7) + '" filter="url(#' + id + 'c)"><ellipse cx="' + (286 - i * 9) + '" cy="' + (36 + i * 3 % 9) + '" rx="34" ry="5"/><ellipse cx="' + (304 - i * 9) + '" cy="' + (31 + i * 3 % 9) + '" rx="17" ry="6"/><ellipse cx="' + (176 + i * 7) + '" cy="52" rx="28" ry="3.5"/></g>' +
      '<path d="M0 98C26 88 44 80 66 88S98 74 118 72 154 88 176 84 206 70 226 74 262 90 288 82 326 78 348 86 380 90 400 84V160H0Z" fill="' + c[6] + '"/>' +
      '<path d="M0 106C40 94 66 98 96 101S142 88 170 93 214 103 246 97 300 92 330 99 376 100 400 96V160H0Z" fill="' + c[7] + '"/>' + city +
      '<rect y="78" width="400" height="44" fill="url(#' + id + 'h)"/>' +
      '<path d="M0 113C70 102 130 107 190 111S320 103 400 109V160H0Z" fill="' + c[8] + '"/><path d="M0 123C80 112 150 122 230 118S350 111 400 118V160H0Z" fill="url(#' + id + 'f)"/>' +
      '<path d="M120 160C210 142 290 126 338 111L350 111C318 128 282 146 250 160Z" fill="url(#' + id + 'r)"/>' +
      '<g fill="none" stroke="#fff" stroke-width="1.5" opacity="' + (night ? 0.32 : 0.75) + '"><path d="M120 160C210 142 290 126 338 111M250 160C282 146 318 128 350 111"/><path d="M186 160C250 142 305 126 344 111" stroke-dasharray="9 8"/></g>' +
      '<path d="M0 138C90 128 160 140 240 150L260 160H0Z" fill="' + c[10] + '" opacity=".9"/>' +
      (variant === "hazard" ? '<rect y="96" width="400" height="46" fill="url(#' + id + 'h)" opacity=".62"/>' : "") +
      '<g transform="translate(232 146) scale(1.26) translate(-232 -146)">' + paintMark(variant, id, PAINT_MARK[night ? "night" : "day"]) + "</g></svg>";
  }


(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch({ channel: "chrome" }), p = await b.newPage(), sky = {};
  for (theme of ["day", "night"]) {
    sky[theme] = {};
    for (const v of ["card", "map", "hero", "goal", "flag", "hazard", "trick"]) {
      const svg = paintSvg(v).replace('viewBox="0 0 400 160"', 'xmlns="http://www.w3.org/2000/svg" width="1200" height="660" viewBox="0 -60 400 220"');
      const url = await p.evaluate(async (s) => {
        const im = new Image(); im.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(s); await im.decode();
        const c = document.createElement("canvas"); c.width = 1200; c.height = 660; c.getContext("2d").drawImage(im, 0, 0);
        return c.toDataURL("image/webp", 0.95);
      }, svg);
      fs.writeFileSync(path.join(out, v + "-" + theme + ".webp"), Buffer.from(url.split(",")[1], "base64"));
      sky[theme][v] = PAINT[theme][PAINT_ORDER[v]][0];
    }
  }
  await b.close(); console.log("空の色（app.js の SCENE_SKY と同じこと）", JSON.stringify(sky));
})();
