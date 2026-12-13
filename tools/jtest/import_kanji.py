# Bổ sung Hán tự N3/N2/N1 theo danh sách chữ của jtest.net (chữ, âm Hán Việt, nghĩa ngắn).
#   python3 -I tools/jtest/import_kanji.py <jtest-data.json> <kanji.json>
# kanji.json: github.com/davidluzgouveia/kanji-data (dựa trên KANJIDIC, CC BY-SA) để lấy âm on/kun.
# Từ ví dụ lấy từ chính kho từ vựng của web. Dòng đã có giữ nguyên; chữ đã có ở cấp khác thì không thêm lại.
# Ghi thêm vào data-src/{lv}-kanji-2.tsv: char, hanViet, on, kun, meaning, words
import json, os, re, sys, glob
ROOT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..')
data = json.load(open(sys.argv[1], encoding='utf8'))
kd = json.load(open(sys.argv[2], encoding='utf8'))
kata = lambda s: ''.join(chr(ord(c) + 0x60) if 'ぁ' <= c <= 'ゖ' else c for c in s)
def kun(r):
    r = r.replace('-', '')
    if '.' in r:
        a, b = r.split('.', 1); return f'{a}({b})'
    return r
have = {}
for f in glob.glob(os.path.join(ROOT, 'data-src', 'n*-kanji*.tsv')):
    for l in open(f, encoding='utf8'):
        if l.strip() and not l.startswith('#'): have[l.split('\t')[0]] = os.path.basename(f)[:2]
# kho từ để chọn từ ví dụ: từ có ví dụ ở bộ cũ + bộ theo sách, ưu tiên cấp thấp và từ ngắn
pool = []
content = json.load(open(os.path.join(ROOT, 'src/data/content.json'), encoding='utf8'))
for L in ['N3', 'N2', 'N1']:
    pool += [(L, v['word']) for v in content[L]['vocab']]
for f in glob.glob(os.path.join(ROOT, 'data-src', '*-[0-9]*', 'words.tsv')):
    L = os.path.basename(os.path.dirname(f))[:2].upper()
    pool += [(L, l.split('\t')[2]) for l in open(f, encoding='utf8') if not l.startswith('#') and l.count('\t') >= 3]
for f in glob.glob(os.path.join(ROOT, 'data-src', 'n2-2500', '*.txt')):
    pool += [('N2', l.split('|')[0]) for l in open(f, encoding='utf8') if '|' in l]
core = lambda w: re.sub(r'な$', '', re.sub(r'（[^）]*）|\([^)]*\)|［[^］]*］|\[[^\]]*\]|[〜～]', '', w).strip())
rank = {'N3': 0, 'N2': 1, 'N1': 2}
pool = sorted({(rank[L], len(core(w)), core(w)) for L, w in pool if 2 <= len(core(w)) <= 4 and re.search(r'\p{Han}' if False else r'[一-鿿]', w)})
extra = {}
for l in open(os.path.join(ROOT, 'data-src', 'kanji-words-extra.txt'), encoding='utf8'):
    if not l.startswith('#'):
        for t in l.split(): extra[t.split(':')[0]] = t.split(':', 1)[1]
def words(c):
    if c in extra: return extra[c]
    out = []
    for _, _, w in pool:
        if c in w and w not in out and re.fullmatch(r'[぀-ヿ一-鿿々]+', w):
            out.append(w)
        if len(out) == 3: break
    return '・'.join(out) or '—'
for lv in ['n3', 'n2', 'n1']:
    rows, skipped = [], 0
    for line in data['kanji'][lv].split('\n'):
        c, hv, mean = (line.split('\t') + ['', ''])[:3]
        if not c or c in have: skipped += 1; continue
        k = kd.get(c, {})
        on = '・'.join(kata(r) for r in (k.get('readings_on') or [])[:3]) or '—'
        ku = '・'.join(kun(r) for r in (k.get('readings_kun') or [])[:3]) or '—'
        rows.append('\t'.join([c, hv.strip().upper(), on, ku, mean.strip(), words(c)]))
        have[c] = lv
    open(os.path.join(ROOT, 'data-src', f'{lv}-kanji-2.tsv'), 'w', encoding='utf8').write('\n'.join(rows) + '\n')
    print(lv, 'added', len(rows), 'already had', skipped)
