// 12/24 案1（あなたの OK「テロップを、出るたびに声でも読む」）：運転席のアニメ（本免）の声。
// 画面のテロップ（labels と最後の帯）を、出る時刻に読む。新しい文は足さない（「＝」は「つまり」、かっこは区切りとして読む）。
// 声が出ている時間よりテロップの時間が短い場面は、その場面だけゆっくり再生する（scene.a.tmap に書く。cockpit.js が読む）。
// 使い方: node tools/anime-telop-voice.cjs <場面の JSON> … → audio/anime/<ID>.m4a と JSON の a.tmap
const fs = require('fs'), path = require('path'), os = require('os'), { execFileSync } = require('child_process');
const OUT = path.join(__dirname, '..', 'audio', 'anime'), VV = 'http://127.0.0.1:50021', SPEAKER = 8, SPEED = 1.15, GAP = 0.25, STILL = process.env.STILL ? JSON.parse(fs.readFileSync(process.env.STILL, 'utf8')) : {};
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
      // 12/28 HP-24「間が空きすぎ」・12/29 HD67-06・HD8-19「途中で無音になる。もう少し詰めて」：声の間は約1.2秒まで（TARGET＝声＋1.05秒）。
      // 止まっている絵（STILL の 1）を先に縮め、足りなければ区切り全体を同じ割合で少し速くする（1.7倍まで。途中で急に速くしない）。合図の点滅中（2）は速めない。最後の帯はそのまま
      const target = s.len + 1.05;
      if (STILL[sc.id] && i + 1 < segs.length && sceneLen > target + 0.1) {
        const Z = STILL[sc.id], c = []; for (let k = Math.round(s.t * 10); k < Math.round(next * 10); k++) c.push(Z[k] || 0);
        const n = [0, 1, 2].map(v => c.filter(x => x === v).length / 10), over = n[0] + n[1] + n[2] - target;
        const st = n[1] ? Math.max(0.05, 1 - over / n[1]) : 1, rest = Math.max(0, over - n[1] * (1 - st)), mv = n[0] ? Math.max(1 / 1.7, 1 - rest / n[0]) : 1;
        c.forEach((v, k) => { T += 0.1 * [mv, st, 1][v]; if (k + 1 === c.length || c[k + 1] !== v) tmap.push([+T.toFixed(3), +(s.t + (k + 1) / 10 > next ? next : k + 1 === c.length ? next : s.t + (k + 1) / 10).toFixed(3)]); });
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
