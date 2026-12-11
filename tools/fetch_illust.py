# Tìm hình irasutoya cho từ vựng (chỉ nhận khi tiêu đề bài chứa đúng từ), lưu vào public/illust.
import json, os, re, sys, time, hashlib, urllib.parse, urllib.request
root = sys.argv[1]
content = json.load(open(f'{root}/src/data/content.json'))
out_tsv = f'{root}/data-src/illust.tsv'
os.makedirs(f'{root}/public/illust', exist_ok=True)
done = {}
if os.path.exists(out_tsv):
    for l in open(out_tsv, encoding='utf8'):
        p = l.rstrip('\n').split('\t')
        if p[0]: done[p[0]] = p
UA = {'User-Agent': 'Mozilla/5.0 (study-site illustration fetch)'}
def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=30).read()
words = []
for lv in ['N3', 'N2', 'N1']:
    for v in content[lv]['vocab']:
        if v['word'] not in done and v['word'] not in words: words.append(v['word'])
import threading
from concurrent.futures import ThreadPoolExecutor
f = open(out_tsv, 'a', encoding='utf8'); lock = threading.Lock(); n = [0]
def work(w):
    stem = re.sub(r'(な|する)$', '', w)
    row = f'{w}\t\t\n'
    if len(stem) >= 2:
        try:
            d = json.loads(get('https://www.irasutoya.com/feeds/posts/summary?alt=json&max-results=5&q=' + urllib.parse.quote(stem)))
        except Exception as ex:
            print('ERR', w, ex, flush=True); time.sleep(5); return
        for e in d['feed'].get('entry', []):
            t = e['title']['$t']; th = e.get('media$thumbnail', {}).get('url')
            if th and (re.match('[おご]?' + re.escape(stem) + r'(の|を|が|する|して|した|な|イラスト|）|\))', t) or re.search('[（(「・、]' + re.escape(stem) + r'[）)」・、のをがに]', t) or re.search(r'[ぁ-んァ-ヶ一-龯]' + re.escape(stem) + r'(の|をする|する人)', t) is None and re.search(re.escape(stem) + r'(する人|している人|の人|のイラスト)', t)) and 'まとめ' not in t:
                url = th.replace('/s72-c/', '/s320/')
                ext = os.path.splitext(urllib.parse.urlparse(url).path)[1].lower()
                ext = ext if ext in ('.png', '.jpg', '.jpeg', '.gif') else '.png'
                name = hashlib.sha1(w.encode()).hexdigest()[:12] + ext
                try:
                    open(f'{root}/public/illust/{name}', 'wb').write(get(url))
                except Exception as ex:
                    print('ERRIMG', w, ex, flush=True); return
                row = f'{w}\t/illust/{name}\t' + [l['href'] for l in e['link'] if l['rel'] == 'alternate'][0] + '\n'
                break
        time.sleep(0.3)
    with lock:
        f.write(row); f.flush(); n[0] += 1
        if n[0] % 100 == 0: print(n[0], len(words), flush=True)
with ThreadPoolExecutor(4) as ex:
    list(ex.map(work, words))
print('DONE', flush=True)
