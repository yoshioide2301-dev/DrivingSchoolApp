# 本免の危険予測の解説アニメ questions/honmen-hazard-anime.js を作る。手で直さない。
# 管理 repo の点検表（tools/anime/hz-check.py）を通った場面のうち、あなたの OK が出た場面（IDS）だけを入れる。
# 使い方: py -3 -X utf8 tools/honmen-hazard-anime-build.py
import json, os, subprocess, sys
REPO = os.path.expandvars(r'%LOCALAPPDATA%\AI-Strategy\Commander\repo'); A = os.path.join(REPO, 'tools', 'anime')
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..')
IDS = ['002', '003', '004', '005', '006', '007', '008', '009', '010']   # HZ-001 は直した版の返事待ち（12/27）
if subprocess.run([sys.executable, '-X', 'utf8', os.path.join(A, 'hz-check.py')] + IDS).returncode: sys.exit('点検表が不合格。直してから')
out = {}
for i in IDS:
    d = json.load(open(os.path.join(A, 'scenes', f'HZ-{i}-anime.json'), encoding='utf-8')); d.pop('q', None)
    if not d['a'].get('tmap') or not os.path.exists(os.path.join(ROOT, 'audio', 'anime', f'HZ-{i}.m4a')): sys.exit(f'HZ-{i}：声がない')
    out['HZ-' + i] = d
open(os.path.join(ROOT, 'questions', 'cockpit.js'), 'w', encoding='utf-8', newline='\n').write(open(os.path.join(A, 'cockpit.js'), encoding='utf-8').read())
open(os.path.join(ROOT, 'questions', 'honmen-hazard-anime.js'), 'w', encoding='utf-8', newline='\n').write(
    '// 本免の危険予測の解説アニメ（開発版だけ）。tools/honmen-hazard-anime-build.py で作る。手で直さない\n(function () {\n  var S = ' + json.dumps(out, ensure_ascii=False, separators=(',', ':')) + ';\n  if (typeof ANIME_SCENES !== "undefined") Object.keys(S).forEach(function (k) { ANIME_SCENES[k] = S[k]; });\n})();\n')
print('入れた', len(out), '場面', os.path.getsize(os.path.join(ROOT, 'questions', 'honmen-hazard-anime.js')) // 1024, 'KB')
