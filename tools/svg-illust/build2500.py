# Render the scene column of data-src/n2-2500/*.txt to public/illust/n2b/<id>.svg
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from scene import render
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
SRC = os.path.join(ROOT, 'data-src', 'n2-2500')
OUT = os.path.join(ROOT, 'public', 'illust', 'n2b')
os.makedirs(OUT, exist_ok=True)
# Ảnh irasutoya đã chọn (illust.tsv) thì không cần SVG; cảnh trùng với từ khác thì thêm bảng chữ cho riêng từ đó.
have = {l.split('\t')[0] for l in open(os.path.join(SRC, 'illust.tsv'), encoding='utf8') if l.strip() and not l.startswith('#')}
rows = []
for f in sorted(glob.glob(os.path.join(SRC, '[0-9][0-9]-[0-9]*.txt'))):
    sec = re.match(r'(\d\d-\d)(r?)\.txt', os.path.basename(f))
    k = 0
    for line in open(f, encoding='utf8'):
        c = line.rstrip('\n').split('|')
        if len(c) != 6: continue
        k += 1
        rows.append((f'N2b-{sec.group(1)}-{sec.group(2)}{k}', c[0], c[5].strip()))
count = {}
for vid, w, sp in rows:
    if vid not in have: count[sp] = count.get(sp, 0) + 1
clean = lambda w: re.sub(r'（[^）]*）|\[[^\]]*\]|＜[^＞]*＞', '', w).strip()
for name in os.listdir(OUT):
    if name.endswith('.svg'): os.remove(os.path.join(OUT, name))
n = lab = 0
for vid, w, sp in rows:
    if vid in have: continue
    label = clean(w) if count[sp] > 1 else None
    lab += bool(label)
    open(os.path.join(OUT, vid + '.svg'), 'w', encoding='utf8').write(render(w, sp, label))
    n += 1
print('svg', n, 'with label', lab)
