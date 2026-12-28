# 開発版の本免の問題 questions/honmen-dev.js を作る。手で直さない。
# 12/14 から：管理 repo の plans/honmen-pilot/pilot-25.md（試しの問題・原本）から作る。
# 旧：python tools/honmen-dev-build.py --old で gpt-tasks/michito-honmen/drafts の196問から作る。
import csv, json, glob, os, re, sys, collections
REPO = os.path.expandvars(r'%LOCALAPPDATA%\AI-Strategy\Commander\repo')

def drop_notes(t):
    # 「照合」「引用」などのメモの（…）を、入れ子ごと取り除く
    out, i = '', 0
    while i < len(t):
        if t[i] == '（':
            d, j = 0, i
            while j < len(t):
                d += (t[j] == '（') - (t[j] == '）')
                if d == 0: break
                j += 1
            inner = t[i:j + 1]
            if re.search(r'照合|「|未照合|→|法令|心得|目安|資料', inner): i = j + 1; continue
            out += inner; i = j + 1; continue
        out += t[i]; i += 1
    return out

def short_ref(line):
    pieces = []
    for p in line.split('／'):
        p = drop_notes(p).split('。')[0].split('→')[0].strip()
        if not p or p.startswith('警察庁'): continue
        if p.startswith('教則'): p = '交通の方法に関する教則' + p[2:]
        pieces.append(p)
    return '／'.join(pieces)

def from_pilot():
    s = open(os.path.join(REPO, 'plans', 'honmen-pilot', 'pilot-25.md'), encoding='utf-8').read()
    out = []
    for b in re.split(r'(?m)^(?=## )', s):
        m = re.match(r'## P(\d\d)｜H(\d+)-[^｜]*｜([^｜]+)｜答え ([○×])', b)
        if not m: continue
        f = dict(re.findall(r'(?m)^(問題|解説|根拠|教則の引用|見せ方)：(.*)$', b))
        for k in ('問題', '解説', '根拠', '教則の引用'):
            if not f.get(k): sys.exit(f'P{m.group(1)} に {k} が無い')
        out.append({'id': 'HP-' + m.group(1), 'reviewStatus': 'honmen-dev', 'stage': 'honmen', 'type': 'truefalse',
                    'chapter': m.group(2), 'question': f['問題'], 'choices': ['○', '×'],
                    'correct': 0 if m.group(4) == '○' else 1,
                    # 12/15 あなたの依頼：見せ方の予定（アニメ／イラスト／文字だけ）を開発版の解説の終わりに出し、確認のときに意見をもらう
                    'explanation': f['解説'] + ('\n【開発版だけ】見せ方の予定：' + f['見せ方'] if f.get('見せ方') else ''),
                    'ref': short_ref(f['根拠']), 'quote': f['教則の引用'], 'kiriguchi': m.group(3).strip(),
                    'media': (f.get('見せ方') or '')[:4].split('（')[0]})
    return out

def from_new():
    # 12/17：新しい下書き134問（draft-ch*.md）。見せ方の印は media-134.csv、枠と問題の対応は slots-180.csv
    P = os.path.join(REPO, 'plans', 'honmen-pilot')
    media = {r['下書きID']: list(r.values())[1] for r in csv.DictReader(open(os.path.join(P, 'media-134.csv'), encoding='utf-8'))}
    out, used = [], {x['id'] for x in slots()}
    for fn in sorted(glob.glob(os.path.join(P, 'draft-ch*.md'))):
        for b in re.split(r'(?m)^(?=## )', open(fn, encoding='utf-8').read()):
            m = re.match(r'## (D\d+-\d+)｜H(\d+)-[^｜]*｜([^｜]+)｜答え ([○×])', b)
            if not m or 'H' + m.group(1) not in used: continue  # 枠から外した問題（第1章の9問、12/17 あなたの OK）は入れない
            f = dict(re.findall(r'(?m)^(問題|解説|根拠)：(.*)$', b)); qt = re.findall(r'(?m)^教則の引用\d*：(.*)$', b)
            for k in ('問題', '解説', '根拠'):
                if not f.get(k): sys.exit(f'{m.group(1)} に {k} が無い')
            if not qt: sys.exit(f'{m.group(1)} に引用が無い')
            # 根拠：画面には章節と条番号だけを出す（かっこの中の説明は下書きに残す）
            parts = [re.sub(r'（.*', '', x).strip() for x in f['根拠'].split('／')]
            ref = '／'.join([parts[0].replace('教則 ', '交通の方法に関する教則 ', 1)] + [x for x in parts[1:] if re.match(r'.*(第\d+条|附則)', x)])
            out.append({'id': 'H' + m.group(1), 'reviewStatus': 'honmen-dev', 'stage': 'honmen', 'type': 'truefalse',
                        'chapter': m.group(2), 'question': f['問題'], 'choices': ['○', '×'], 'correct': 0 if m.group(4) == '○' else 1,
                        'explanation': f['解説'] + '\n【開発版だけ】見せ方の予定：' + media[m.group(1)],
                        'ref': ref, 'quote': '……'.join(qt), 'kiriguchi': m.group(3).strip(), 'media': media[m.group(1)]})
    return out

def slots():
    return [{'slot': r['枠'], 'id': r['問題ID']} for r in csv.DictReader(open(os.path.join(REPO, 'plans', 'honmen-pilot', 'slots-180.csv'), encoding='utf-8'))]

def from_drafts():
    D = os.path.join(REPO, 'gpt-tasks', 'michito-honmen', 'drafts')
    out, seen = [], set()
    for fn in sorted(glob.glob(os.path.join(D, '*.json'))):
        d = json.load(open(fn, encoding='utf-8')); d = d if isinstance(d, list) else d.get('questions', [])
        for x in d:
            st = x.get('status') or ''
            if '合格' not in st or any(w in st for w in ('外す', '不採用', '重複')): continue
            if x['id'] in seen: sys.exit('ID の重複：' + x['id'])
            seen.add(x['id'])
            qs = x.get('quotes') or []
            quote = '……'.join(q['text'] for q in qs) if len(qs) > 1 else (x.get('quote') or '')
            out.append({'id': x['id'], 'reviewStatus': 'honmen-dev', 'stage': 'honmen', 'type': 'truefalse',
                        'chapter': str(x.get('section') or '').split('-')[0], 'question': x['question'], 'choices': ['○', '×'],
                        'correct': x['correct'], 'explanation': x.get('explanation', ''), 'ref': x.get('ref', ''), 'quote': quote})
    return out

out = from_drafts() if '--old' in sys.argv else from_new() + from_pilot()  # 新しい134問を先に（試しの26問は 12/14 に OK 済み）
# 12/21 あなたの依頼：指摘16件の直しの案を開発版で確かめる。案を出し、直す前の文を解説の下に並べる（開発版だけ）。
# 原本（draft-ch*.md）は OK の後に直し、そのとき plans/honmen-pilot/review-overlay.json を old へ移す
FIX = []
_ov = os.path.join(REPO, 'plans', 'honmen-pilot', 'review-overlay.json')
if '--old' not in sys.argv and os.path.exists(_ov):
    byid = {q['id']: q for q in out}
    for x in json.load(open(_ov, encoding='utf-8')):
        q = byid[x['id']]
        if q['question'] != x['q0'] or not q['explanation'].startswith(x['e0']): sys.exit(x['id'] + ' の今の文が案の表と違う')
        tail = q['explanation'][len(x['e0']):]
        before = '\n\n【開発版だけ】直す前も解説の文は同じ' if x['note'] and not x.get('r2') else '\n\n【開発版だけ・直す前】' + ('\n問題：' + x['q0'] if x['q0'] != x['q1'] else '') + '\n解説：' + x['e0']
        q['question'] = x['q1']
        q['explanation'] = (x['e1'] if not x['note'] or x.get('r2') else x['e0']) + tail + ('\n【開発版だけ・直す案】' + x['note'] if x['note'] else '') + before
        # 12/29 1.9.13：根拠の欄の直し（r0→r1）と、直す理由（why）。変わった所だけを「直す前」に出す
        if 'why' in x:
            if q['ref'] != x['r0']: sys.exit(x['id'] + ' の今の根拠が案の表と違う')
            q['ref'] = x['r1']
            q['explanation'] = x['e1'] + tail + '\n\n【開発版だけ・直した理由】' + x['why'] + '\n【開発版だけ・直す前】' + ('\n問題：' + x['q0'] if x['q0'] != x['q1'] else '') + ('\n解説：' + x['e0'] if x['e0'] != x['e1'] else '') + ('\n根拠：' + x['r0'] if x['r0'] != x['r1'] else '')
        FIX.append(x['id'])
    # 12/21 第2版：あなたの指摘で直した問題（r2）があれば、確認の一覧はその問題だけ
    if any(x.get('r2') for x in json.load(open(_ov, encoding='utf-8'))): FIX = [x['id'] for x in json.load(open(_ov, encoding='utf-8')) if x.get('r2')]
    print('直しの案を開発版に', len(FIX), '問')
ids = [q['id'] for q in out]
if len(ids) != len(set(ids)): sys.exit('ID の重複')
if any(q['correct'] not in (0, 1) or not q['ref'] or not q['quote'] for q in out): sys.exit('答え・根拠・引用の抜け')
S = [] if '--old' in sys.argv else slots()
if S and (len(S) != 180 or len({x['id'] for x in S}) != 180 or len({x['slot'] for x in S}) != 180): sys.exit('180枠の抜け・重複')
bad = [x for x in S if not x['id'].startswith('D-') and x['id'] not in ids]
if bad: sys.exit(f'枠の問題が無い：{bad}')
c = collections.Counter(q['chapter'] for q in out)
print('合計', len(out), dict(sorted(c.items(), key=lambda kv: int(kv[0]) if kv[0].isdigit() else 99)),
      '○', sum(q['correct'] == 0 for q in out), '×', sum(q['correct'] == 1 for q in out))
p = os.path.join(os.path.dirname(__file__), '..', 'questions', 'honmen-dev.js')
open(p, 'w', encoding='utf-8', newline='\n').write('// 本免（開発版の確認だけ）。tools/honmen-dev-build.py で作る。手で直さない\nvar HONMEN_DEV = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n// 模試2回分の枠と問題 ID（D- は仮免の問題を ID で使う。コピーしない）\nvar HONMEN_SLOTS = ' + json.dumps(S, ensure_ascii=False) + ';\n// 12/21 直しの案を確かめる問題（あるときは確認の一覧をこの問題だけにする）\nvar HONMEN_FIX_REVIEW = ' + json.dumps(FIX, ensure_ascii=False) + ';\n')
