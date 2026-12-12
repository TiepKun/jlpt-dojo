# python3 tools/svg-illust/build.py N3 n3 n3g  -> ghi public/illust/svg/*.svg và thêm vào data-src/illust-checked.tsv
import sys, os, hashlib, importlib
here = os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0, here)
root = os.path.abspath(os.path.join(here, '..', '..'))
from kit import svg
level, vmod, gmod = sys.argv[1], sys.argv[2], sys.argv[3] if len(sys.argv) > 3 else None
out = os.path.join(root, 'public', 'illust', 'svg'); os.makedirs(out, exist_ok=True)
tsv = os.path.join(root, 'data-src', 'illust-checked.tsv')
rows = [l for l in open(tsv, encoding='utf8').read().splitlines() if l.strip()]
have = {(r.split('\t')[0], r.split('\t')[1], r.split('\t')[2]) for r in rows if r.split('\t')[6] != 'svg'}
rows = [r for r in rows if not (r.split('\t')[0] == level and r.split('\t')[6] == 'svg')]
n = 0
for kind, modname in (('v', vmod), ('g', gmod)):
    if not modname: continue
    for w, parts in importlib.import_module(modname).S.items():
        if (level, kind, w) in have: continue
        f = '%s-%s.svg' % (level.lower(), hashlib.sha1((kind + w).encode()).hexdigest()[:10])
        open(os.path.join(out, f), 'w', encoding='utf8').write(svg(parts))
        rows.append('\t'.join([level, kind, w, '/illust/svg/' + f, 'self-made', 'self-made SVG', 'svg', '']))
        n += 1
open(tsv, 'w', encoding='utf8').write('\n'.join(sorted(rows)) + '\n')
print(level, 'svg written', n)
