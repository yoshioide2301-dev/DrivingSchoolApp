# 本免の下書き（管理 repo の gpt-tasks/michito-honmen/drafts）から、GPT 合格の問題だけを開発版用 questions/honmen-dev.js に書き出す
import json, glob, os, sys, collections
D = os.path.expandvars(r'%LOCALAPPDATA%\AI-Strategy\Commander\repo\gpt-tasks\michito-honmen\drafts')
out, seen = [], set()
for f in sorted(glob.glob(os.path.join(D, '*.json'))):
    d = json.load(open(f, encoding='utf-8')); d = d if isinstance(d, list) else d.get('questions', [])
    for x in d:
        st = x.get('status') or ''
        if '合格' not in st or any(w in st for w in ('外す', '不採用', '重複')): continue
        if x['id'] in seen: sys.exit('ID の重複：' + x['id'])
        if x.get('correct') not in (0, 1): sys.exit('答えの値がおかしい：' + x['id'])
        seen.add(x['id'])
        qs = x.get('quotes') or []
        quote = '……'.join(q['text'] for q in qs) if len(qs) > 1 else (x.get('quote') or '')
        sec = str(x.get('section') or '').split('-')[0]
        out.append({'id': x['id'], 'reviewStatus': 'honmen-dev', 'stage': 'honmen', 'type': 'truefalse',
                    'chapter': sec, 'question': x['question'], 'choices': ['○', '×'], 'correct': x['correct'],
                    'explanation': x.get('explanation', ''), 'ref': x.get('ref', ''), 'quote': quote})
c = collections.Counter(q['chapter'] for q in out)
print('合計', len(out), dict(sorted(c.items(), key=lambda kv: (len(kv[0]), kv[0]))))
p = os.path.join(os.path.dirname(__file__), '..', 'questions', 'honmen-dev.js')
open(p, 'w', encoding='utf-8', newline='\n').write('// 本免（開発版の確認だけ）。tools/honmen-dev-build.py で作る。手で直さない\nvar HONMEN_DEV = ' + json.dumps(out, ensure_ascii=False, indent=0) + ';\n')
