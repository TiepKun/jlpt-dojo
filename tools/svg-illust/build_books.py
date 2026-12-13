# Vẽ cột cảnh (mini-DSL, xem scene.py) của data-src/{n3-2000,n1-3000}/ex/*.txt ra public/illust/{n3b,n1b}/<id>.svg
# Dòng có cảnh bắt đầu bằng @ dùng lại hình sẵn có nên bỏ qua. Cảnh trùng nhau thì thêm bảng chữ ghi chính từ đó.
import glob, os, re, sys
sys.path.insert(0, os.path.dirname(__file__))
from scene import render
ROOT = os.path.join(os.path.dirname(__file__), '..', '..')
clean = lambda w: re.sub(r'（[^）]*）|［[^］]*］|\[[^\]]*\]|＜[^＞]*＞', '', w).strip()
for set_, pre in [('n3-2000', 'N3b'), ('n1-3000', 'N1b')]:
    src = os.path.join(ROOT, 'data-src', set_)
    out = os.path.join(ROOT, 'public', 'illust', pre.lower())
    os.makedirs(out, exist_ok=True)
    words = {}
    for l in open(os.path.join(src, 'words.tsv'), encoding='utf8'):
        c = l.rstrip('\n').split('\t')
        if len(c) >= 3 and not l.startswith('#'): words[(c[0], c[1])] = c[2]
    rows = []
    for f in sorted(glob.glob(os.path.join(src, 'ex', '*.txt'))):
        sid = os.path.basename(f)[:-4]
        for line in open(f, encoding='utf8'):
            c = line.rstrip('\n').split('|')
            if len(c) != 4 or c[3].startswith('@') or not c[3].strip(): continue
            rows.append((f'{pre}-{sid}-{c[0]}', words[(sid, c[0])], c[3].strip()))
    count = {}
    for _, _, sp in rows: count[sp] = count.get(sp, 0) + 1
    for name in os.listdir(out):
        if name.endswith('.svg'): os.remove(os.path.join(out, name))
    bad = 0
    for vid, w, sp in rows:
        try:
            svg = render(w, sp, clean(w) if count[sp] > 1 else None)
        except Exception as e:
            bad += 1; print('BAD', vid, w, sp, e); continue
        open(os.path.join(out, vid + '.svg'), 'w', encoding='utf8').write(svg)
    print(set_, 'svg', len(rows) - bad, 'bad', bad)

# Ngữ pháp bổ sung: data-src/{lv}-grammar-2.tsv, cột 12 là cảnh -> public/illust/g2/<lv>-<sha1(mẫu)[:10]>.svg
import hashlib
out = os.path.join(ROOT, 'public', 'illust', 'g2'); os.makedirs(out, exist_ok=True)
n = 0
for lv in ['n3', 'n2', 'n1']:
    f = os.path.join(ROOT, 'data-src', lv + '-grammar-2.tsv')
    if not os.path.exists(f): continue
    for l in open(f, encoding='utf8'):
        c = l.rstrip('\n').split('\t')
        if len(c) < 12 or not c[11].strip(): continue
        name = '%s-%s.svg' % (lv, hashlib.sha1(c[0].encode()).hexdigest()[:10])
        open(os.path.join(out, name), 'w', encoding='utf8').write(render(c[0], c[11].strip()))
        n += 1
print('grammar svg', n)
