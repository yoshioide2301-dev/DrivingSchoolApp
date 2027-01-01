// 1.2.5 解説のアニメ動画の声（🔊 を押したときだけ鳴る。11/22 あなたの決定「A：解説のアニメ動画だけ、🔊 で声つき」）
// 文は解説の最初の1文（ショートの解答で読む文と同じ。新しい文は足さない）。読みは questions/furigana.js の照合済みの読み。
// 声は VOICEVOX:春日部つむぎ（クレジットは設定の画面に表示）。速さ 1.1（聞き取りやすさ優先）。
// 使い方: node tools/anime-voice.cjs [ID ...]   （ID なしは anime.js の全部）→ audio/anime/<ID>.m4a
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const ROOT = path.join(__dirname, '..'), OUT = path.join(ROOT, 'audio', 'anime');
const VV = 'http://127.0.0.1:50021', SPEAKER = 8, SPEED = 1.1;
const load = (f, name) => new Function(fs.readFileSync(path.join(ROOT, f), 'utf8') + ';return ' + name + ';')();
const src = fs.readFileSync(path.join(ROOT, 'questions', 'questions.js'), 'utf8');
const qs = eval(src.slice(src.indexOf('['), src.lastIndexOf(']') + 1)).concat(fs.existsSync(path.join(ROOT, 'questions', 'honmen-dev.js')) ? load('questions/honmen-dev.js', 'HONMEN_DEV') : []);   // 12/23 本免（開発版）の問題も読む
const FURIGANA = load('questions/furigana.js', 'FURIGANA'), SCENES = load('questions/anime.js', 'ANIME_SCENES');
const yomi = s => s.replace(/km\/h/g, 'キロ').replace(/(\d+(?:\.\d+)?)m/g, '$1メートル').replace(/はみだ([すせさしそ])/g, (m, c) => 'ハミダ' + String.fromCharCode(c.charCodeAt(0) + 0x60)).replace(/○/g, 'マル').replace(/×/g, 'バツ');
const kana = (q, field) => { const r = FURIGANA[q.id] && FURIGANA[q.id][field]; const s = r && r.replace(/《[^》]*》/g, '') === q[field] ? r.replace(/([一-鿿々〆ヶ]+)《([^》]*)》/g, '$2') : q[field]; return yomi(s); };
// 1文目が原則の説明で、1文だけだと答えと逆に聞こえる問題は「ただし」の2文目まで読む（11/23。ショートの build-shorts-voice.cjs と同じ一覧）
const TWO = ["D-C098", "D-C115", "D-C023", "D-C099"];   // 11/25 D-C023・12/1 D-C099 を追加（1文目だけでは答えが伝わらない）
// 12/21：条文の番号のかっこ（「（第42条第1号）」など）は声では読まない（画面の文はそのまま）
const first = (s, id) => s.split("。").slice(0, TWO.includes(id) ? 2 : 1).join("。").replace(/（だい[^）]*）/g, "") + "。";
const ids = process.argv.slice(2).length ? process.argv.slice(2) : Object.keys(SCENES);
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'av-')); const list = [];
  for (const id of ids) {
    const q = qs.find(x => x.id === id); if (!q) { console.log('見つからない', id); continue; }
    // 12/24 あなたの指摘（1.9.3 HP-25）：「十分なはばが」を音声の道具が「十分なわ／ばが」と区切り「ばば」に聞こえた→幅の読みはカタカナで渡す
    // 1/1 「さいだいはば」がサイダイワバ、「ろくかげつ」がロクカゲツになっていた→読みだけ直す（文はそのまま）
    const text = first(kana(q, 'explanation'), id).replace(/さいだいはば/g, '最大ハバ').replace(/はば(?=[がのをはもに])/g, 'ハバ').replace(/ろくかげつ/g, '6か月').replace(/こうめん/g, 'コウメン');
    const aq = await (await fetch(VV + '/audio_query?speaker=' + SPEAKER + '&text=' + encodeURIComponent(text), { method: 'POST' })).json();
    aq.speedScale = SPEED; aq.outputSamplingRate = 44100; aq.prePhonemeLength = 0.1; aq.postPhonemeLength = 0.2;
    const r = await fetch(VV + '/synthesis?speaker=' + SPEAKER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(aq) });
    const wav = path.join(tmp, id + '.wav'); fs.writeFileSync(wav, Buffer.from(await r.arrayBuffer()));
    execFileSync('ffmpeg', ['-v', 'error', '-y', '-i', wav, '-ac', '1', '-c:a', 'aac', '-b:a', '64k', path.join(OUT, id + '.m4a')]);
    list.push(id + '\t' + text); console.log(id, text);
  }
  // 一部の ID だけ作り直したときも、一覧は全体を保つ（11/23）
  const lf = path.join(OUT, '読み上げの文.txt'), old = {};
  if (fs.existsSync(lf)) fs.readFileSync(lf, 'utf8').split(/\r?\n/).filter(Boolean).forEach(l => { old[l.split('\t')[0]] = l; });
  list.forEach(l => { old[l.split('\t')[0]] = l; });
  fs.writeFileSync(lf, Object.keys(SCENES).filter(id => old[id]).map(id => old[id]).join('\n') + '\n');
})();
