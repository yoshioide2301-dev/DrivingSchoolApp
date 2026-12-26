# 本免の危険予測（開発版）questions/honmen-hazard.js と images/hazard/ を作る。手で直さない。
# 12/25 あなたの OK：合格した確認ページ（管理 repo plans/hazard-proto-20261212/HZ-0xx/page.html）の文を一字も変えずに取り込む。
# -page.json がある場面は、取り出した文と一字ずつ照らし、違えば止める。
import json, os, re, shutil, sys, html
REPO = os.path.expandvars(r'%LOCALAPPDATA%\AI-Strategy\Commander\repo')
P = os.path.join(REPO, 'plans', 'hazard-proto-20261212')
IDS = ['HZ-001', 'HZ-002', 'HZ-003', 'HZ-004', 'HZ-005', 'HZ-006', 'HZ-007', 'HZ-008', 'HZ-009', 'HZ-010']
ROOT = os.path.join(os.path.dirname(__file__), '..')
os.makedirs(os.path.join(ROOT, 'images', 'hazard'), exist_ok=True)
txt = lambda s: html.unescape(re.sub(r'<[^>]+>', '', s)).strip()
out = []
for i in IDS:
    s = open(os.path.join(P, i, 'page.html'), encoding='utf-8').read()
    qpart, apart = s.split('<span>答え合わせ</span>', 1)
    st = txt(re.search(r'<p class="st">(.*?)</p>', qpart, re.S).group(1))
    qs = [txt(x) for x in re.findall(r'<b>\(\d\)</b>(.*?)<div class="c">', qpart, re.S)]
    exm = re.search(r'color:#B45309[^>]*>(.*?)</div>', apart, re.S); ex = txt(exm.group(1)) if exm else ''   # HZ-001・003〜005 の確認ページには絵の上の注記がない
    im = re.search(r'<div class="im">(.*?)</div>\s*<div class="p">', apart, re.S).group(1)
    pbody = apart.split('<div class="p">', 1)[1]
    blocks = re.findall(r'<div class="q">(.*?)</div>(?=\s*<div class="q">|\s*<div class="t">)', pbody, re.S)
    ans = []
    for b in blocks:
        n = re.search(r'<span class="n">([^<]*)</span>', b)
        ok = re.search(r'<span class="a( x)?">', b)
        r = re.search(r'<div class="r">(.*?)$', b, re.S)
        body = re.sub(r'<span class="n">[^<]*</span>|<span class="a[^"]*">[^<]*</span>', '', b)
        body = body.split('<div class="r">')[0]
        ans.append({'n': n.group(1) if n else '', 'ok': ok.group(1) is None, 't': txt(body), 'r': txt(r.group(1)) if r else ''})
    top_t = txt(re.search(r'<div class="t">(.*?)</div>', apart, re.S).group(1))
    svg = re.search(r'<svg.*?</svg>', apart, re.S).group(0)
    if len(qs) != 3 or len(ans) != 3: sys.exit(f'{i}：問い {len(qs)}・答え {len(ans)}')
    pj = os.path.join(REPO, 'tools', 'anime', 'scenes', i + '-page.json')
    if os.path.exists(pj):
        j = json.load(open(pj, encoding='utf-8'))
        if j['st'] != st or j['q'] != qs or j['ex'] != ex: sys.exit(f'{i}：-page.json と文が違う')
        for a, b in zip(j['a'], ans):
            if a['t'] != b['t'] or a['ok'] != b['ok'] or a['r'] != b['r'] or a.get('n', '') != b['n']: sys.exit(f'{i}：-page.json と答えが違う {a} {b}')
    for k in ('q', 'a', 'z'):
        src = os.path.join(P, i, k, '0000.jpg')
        if os.path.exists(src): shutil.copyfile(src, os.path.join(ROOT, 'images', 'hazard', f'{i}-{k}.jpg'))
    im = im.replace('src="a/0000.jpg"', f'src="images/hazard/{i}-a.jpg"').replace('url(z/0000.jpg)', f'url(images/hazard/{i}-z.jpg)')
    if re.search(r'["(][qaz]/0000', im): sys.exit(f'{i}：書き換えていない絵の参照')
    out.append({'id': i, 'st': st, 'q': qs, 'ex': ex, 'a': ans, 'qImg': f'images/hazard/{i}-q.jpg', 'aIm': im, 'topTitle': top_t, 'topSvg': svg,
                'checked': os.path.exists(pj)})
open(os.path.join(ROOT, 'questions', 'honmen-hazard.js'), 'w', encoding='utf-8', newline='\n').write(
    '// 本免の危険予測（開発版だけ）。tools/honmen-hazard-build.py で作る。手で直さない\nvar HONMEN_HAZARD = ' + json.dumps(out, ensure_ascii=False, indent=1) + ';\n')
for o in out: print(o['id'], '照合' if o['checked'] else '（page.json なし）', o['st'][:20], [a['ok'] for a in o['a']], [a['n'] for a in o['a']])
