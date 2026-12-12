# Lượt 2: với từ chưa có hình (tiêu đề không khớp chính xác), lấy kết quả tìm kiếm toàn văn đầu tiên của irasutoya
# theo từ / gốc từ. Ảnh thu nhỏ 240px, lưu webp vào public/illust/x/. Ghi data-src/illust-loose.tsv.
import io, json, os, re, sys, time, hashlib, urllib.parse, urllib.request, threading
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
root = sys.argv[1]
words = [l.split('\t')[0] for l in open(f'{root}/data-src/illust.tsv', encoding='utf8') if l.split('\t')[1:2] == ['']]
out = f'{root}/data-src/illust-loose.tsv'
done = set(l.split('\t')[0] for l in open(out, encoding='utf8')) if os.path.exists(out) else set()
words = [w for w in words if w and w not in done]
os.makedirs(f'{root}/public/illust/x', exist_ok=True)
UA = {'User-Agent': 'Mozilla/5.0 (study-site illustration fetch)'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
BAD = ('まとめ', 'イラスト集', 'セット', 'ロゴ', '文字', 'タイトル', 'フレーム', '背景')
def queries(w):
    qs = [w]
    s = re.sub(r'(な|する|的な|的)$', '', w)
    if s != w: qs.append(s)
    if re.search(r'[一-龯]', s):
        k = re.sub(r'[ぁ-ん]+$', '', s)
        if k and k != s and len(k) >= 1: qs.append(k)
    return [q for q in dict.fromkeys(qs) if len(q) >= 1]
f = open(out, 'a', encoding='utf8'); lock = threading.Lock(); n = [0]
def work(w):
    row = f'{w}\t\t\t\n'
    for q in queries(w):
        try:
            d = json.loads(get('https://www.irasutoya.com/feeds/posts/summary?alt=json&max-results=12&q=' + urllib.parse.quote(q)))
        except Exception as ex:
            time.sleep(3); continue
        hit = None
        cands = []
        for e in d['feed'].get('entry', []):
            t = e['title']['$t']; th = e.get('media$thumbnail', {}).get('url')
            if th and not any(b in t for b in BAD):
                cands.append((0 if q in t else 1, len(t), t, th, [l['href'] for l in e['link'] if l['rel'] == 'alternate'][0]))
        if cands:
            cands.sort(key=lambda c: (c[0], c[1]))
            hit = cands[0][2:]
        if hit:
            t, th, page = hit
            url = re.sub(r'/s72(-c)?/', '/s320/', th)
            try:
                im = Image.open(io.BytesIO(get(url))).convert('RGBA'); im.thumbnail((240, 240))
                name = 'x/' + hashlib.sha1(w.encode()).hexdigest()[:12] + '.webp'
                im.save(f'{root}/public/illust/{name}', 'WEBP', quality=80)
                row = f'{w}\t/illust/{name}\t{page}\t{t}\n'
            except Exception as ex:
                print('ERRIMG', w, ex, flush=True)
            break
        time.sleep(0.2)
    with lock:
        f.write(row); f.flush(); n[0] += 1
        if n[0] % 200 == 0: print(n[0], len(words), flush=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(work, words))
print('DONE', flush=True)
