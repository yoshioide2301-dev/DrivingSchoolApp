// 12/24 案1（あなたの OK「テロップを、出るたびに声でも読む」）：運転席のアニメ（本免）の声。
// 画面のテロップ（labels と最後の帯）を、出る時刻に読む。新しい文は足さない（「＝」は「つまり」、かっこは区切りとして読む）。
// 声が出ている時間よりテロップの時間が短い場面は、その場面だけゆっくり再生する（scene.a.tmap に書く。cockpit.js が読む）。
// 使い方: node tools/anime-telop-voice.cjs <場面の JSON> … → audio/anime/<ID>.m4a と JSON の a.tmap
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, '..', 'audio', 'anime'), VV = 'http://127.0.0.1:50021', SPEAKER = 8, SPEED = 1.15, GAP = 0.25, KEEP = 0.45, STILL = process.env.STILL ? JSON.parse(fs.readFileSync(process.env.STILL, 'utf8')) : {};
const say = s => s.replace(/^[❶-❿]\s*/, '').replace(/\n/g, '、').replace(/（/g, '、').replace(/）/g, '').replace(/^×\s*/, 'バツ、')
  .replace(/(\d+(?:\.\d+)?)m/g, '$1メートル').replace(/km\/h/g, 'キロ').replace(/＝/g, '、つまり').replace(/幅/g, 'ハバ').replace(/危険物/g, 'キケンブツ').replace(/取り除/g, 'トリノゾ').replace(/はみ出せ/g, 'ハミダセ').replace(/標章/g, 'ヒョウショウ').replace(/側車/g, 'ソクシャ').replace(/フットブレーキ/g, 'フット、ブレーキ').replace(/黄色/g, 'きいろ').replace(/内輪差/g, 'ナイリンサ').replace(/原動機付自転車/g, "原動機つき自転車").replace(/床板/g, 'ゆかいた').replace(/路端/g, 'ロタン').replace(/灯火/g, '灯下').replace(/霧灯/g, 'むとう').replace(/止まれる/g, 'トマレル').replace(/全体が入れる/g, '全体がはいれる').replace(/。$/, '');
(async () => {
  fs.mkdirSync(OUT, { recursive: true }); const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'tv-'));
  const YOMI = process.argv.includes('--yomi'); // 読みだけを出す（hz-check.py が使う。声も JSON も変えない）
  for (const f of process.argv.slice(2).filter(x => x !== '--yomi')) {
    const sc = JSON.parse(fs.readFileSync(f, 'utf8')), A = sc.a, dur = A.dur;
    const items = (A.labels || []).map(l => ({ t: l.t, text: l.text }));
    if (A.band) items.push({ t: A.band.t, text: A.band.text });
    items.sort((a, b) => a.t - b.t);
    const segs = [];
    for (const [i, it] of items.entries()) {
      const text = say(it.text);
      const aq = await (await fetch(VV + '/audio_query?speaker=' + SPEAKER + '&text=' + encodeURIComponent(text), { method: 'POST' })).json();
      if (YOMI) { console.log(JSON.stringify({ id: sc.id, text: it.text, kana: aq.accent_phrases.map(a => a.moras.map(m => m.text).join('')).join('/') })); continue; }
      aq.speedScale = SPEED; aq.outputSamplingRate = 44100; aq.prePhonemeLength = 0.05; aq.postPhonemeLength = 0.1;
      const r = await fetch(VV + '/synthesis?speaker=' + SPEAKER, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(aq) });
      const wav = path.join(tmp, i + '.wav'); const buf = Buffer.from(await r.arrayBuffer()); fs.writeFileSync(wav, buf);
      const len = (buf.length - 44) / (44100 * 2);
      segs.push({ t: it.t, text, wav, len, kana: aq.accent_phrases.map(a => a.moras.map(m => m.text).join('')).join('/') });
    }
    if (YOMI) continue;
    // 対応表：テロップの区切りごとに、場面の長さと声の長さの大きい方を再生の長さにする
    // 12/24 あなたの指摘（1.9.4 HP-25）：最初の約5秒は声がなく、もう一度押して無音になった→最初のテロップが2秒より後なら、その1秒前から始める
    const start = segs.length && segs[0].t > 2 ? +(segs[0].t - 1).toFixed(2) : 0;
    const tmap = [[0, start]]; let T = 0, prev = start;
    segs.forEach((s, i) => {
      T += s.t - prev; prev = s.t; s.T = T; tmap.push([+T.toFixed(3), s.t]);
      const next = i + 1 < segs.length ? segs[i + 1].t : dur, sceneLen = next - s.t, playLen = Math.max(sceneLen, s.len + GAP);
      // 12/28 あなたの指摘（HP-24「間が空きすぎている部分が何箇所かある」）：声が終わって KEEP 秒たった後は、絵も動いていない時間（STILL＝honmen-anime-still.cjs の出力）を飛ばす。動いている所の速さは変えない。最後の帯はそのまま
      if (STILL[sc.id] && i + 1 < segs.length && sceneLen > s.len + KEEP + 0.1) {
        let a = s.t + s.len + KEEP; T += a - s.t; tmap.push([+T.toFixed(3), +a.toFixed(3)]);
        for (let k = Math.ceil(a * 10 - 1e-6); k <= Math.round(next * 10); k++) { // [k/10, (k+1)/10] が静止なら飛ばす
          if (k * 1 < next * 10 - 1e-6 && STILL[sc.id][k]) { if (k / 10 > a) { T += k / 10 - a; tmap.push([+T.toFixed(3), k / 10]); } let e = k; while (e < next * 10 - 1e-6 && STILL[sc.id][e]) e++; a = Math.min(e / 10, next); T += 0.001; tmap.push([+T.toFixed(3), +a.toFixed(3)]); k = e - 1; }
        }
        if (next > a) { T += next - a; tmap.push([+T.toFixed(3), next]); }
        prev = next; return;
      }
      T += playLen; prev = next; tmap.push([+T.toFixed(3), next]);
    });
    const tm = tmap.filter((p, i) => i === 0 || p[0] !== tmap[i - 1][0]);
    A.tmap = tm; fs.writeFileSync(f, JSON.stringify(sc));
    const inputs = [], filt = [];
    segs.forEach((s, i) => { inputs.push('-i', s.wav); filt.push('[' + i + ']adelay=' + Math.round(s.T * 1000) + ':all=1[a' + i + ']'); });
    const mix = filt.join(';') + ';' + segs.map((s, i) => '[a' + i + ']').join('') + 'amix=inputs=' + segs.length + ':normalize=0,apad=whole_dur=' + T.toFixed(2) + '[o]';
    execFileSync('ffmpeg', ['-v', 'error', '-y', ...inputs, '-filter_complex', mix, '-map', '[o]', '-ac', '1', '-c:a', 'aac', '-b:a', '64k', path.join(OUT, sc.id + '.m4a')]);
    console.log(sc.id, '再生', T.toFixed(1), '秒（場面', dur, '秒）');
    segs.forEach(s => console.log('  ', s.T.toFixed(1), '+' + s.len.toFixed(1), s.text, '|', s.kana));
  }
})();
