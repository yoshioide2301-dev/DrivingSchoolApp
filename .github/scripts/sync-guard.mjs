// 12/26 あなたの依頼：仮免（michito/v1.*.*）の一番新しい枝の中身が、いま組み立てる枝に全部入っているかを確かめる。
// 入っていなければ組み立てを止める（本免・Android で、仮免で直した所が元に戻るのを防ぐ。ルールブック 27）。
// GitHub の中では API、手元では git で比べる。確かめられないときも止める（安全側）。
// 作業の途中の仮免を先に出さないときは、枝の名前を michito/v1.2.21-wip のように後ろに印を付ける（この点検の対象外）。
import { execFileSync } from 'node:child_process';
const { GITHUB_TOKEN: token, GITHUB_REPOSITORY: repo, GITHUB_SHA: sha } = process.env;
const re = /michito\/v(1)\.(\d+)\.(\d+)$/;
const stop = m => { console.log('× ' + m + '。組み立てを止めます。'); process.exit(1); };
const newest = names => names.filter(n => re.test(n)).map(n => ({ n, v: n.match(re).slice(1).map(Number) }))
  .sort((a, b) => b.v[0] - a.v[0] || b.v[1] - a.v[1] || b.v[2] - a.v[2])[0]?.n;
try {
  let base, missing, list;
  if (token && repo && sha) {
    const api = async p => { const r = await fetch(`https://api.github.com/repos/${repo}/${p}`, { headers: { authorization: `Bearer ${token}`, accept: 'application/vnd.github+json' } }); if (!r.ok) throw new Error(`GitHub の返事 ${r.status}`); return r.json(); };
    base = newest((await api('git/matching-refs/heads/michito/v1.?per_page=100')).map(x => x.ref.replace('refs/heads/', '')));
    if (!base) stop('仮免の枝が見つからない');
    const c = await api(`compare/${sha}...${encodeURIComponent(base)}`);
    missing = c.ahead_by; list = c.commits.map(x => x.sha.slice(0, 7) + ' ' + x.commit.message.split('\n')[0]);
  } else {
    const git = (...a) => execFileSync('git', a, { encoding: 'utf8' }).trim();
    base = newest(git('for-each-ref', '--format=%(refname:short)', 'refs/remotes/origin/michito').split('\n'));
    if (!base) stop('仮免の枝が見つからない');
    list = git('log', '--format=%h %s', `HEAD..${base}`).split('\n').filter(Boolean); missing = list.length;
  }
  console.log(`仮免の一番新しい枝：${base}`);
  if (missing !== 0) { list.slice(0, 20).forEach(x => console.log('  入っていない：' + x)); stop(`仮免の変更が ${missing} 件、この枝に入っていない（先に ${base} を取り込む）`); }
  console.log('取り込みの点検 OK（仮免の変更は全部入っている）');
} catch (e) { stop('取り込みの点検ができなかった（' + e.message + '）'); }
