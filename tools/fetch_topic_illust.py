# Hình minh họa cho từng chủ đề (irasutoya), lưu public/illust/topic/<id>.webp
import io, json, os, re, sys, urllib.parse, urllib.request
from PIL import Image
root = sys.argv[1]
Q = {'con-nguoi':'仲の良い家族','co-the':'健康診断','an-uong':'料理','nha-cua':'部屋の掃除','hoc-tap':'勉強する学生','cong-viec':'ビジネスマン','giao-thong':'電車に乗る',
'tien-mua-sam':'買い物','thien-nhien':'自然','xa-hoi':'選挙','thong-tin':'スマートフォンを使う','giai-tri':'サッカー','cam-xuc':'喜怒哀楽',
'thoi-gian':'カレンダー','dong-tu':'ラジオ体操','tinh-tu':'比較','pho-tu':'話し合い','khai-niem':'考える人',
'thoi-diem':'目覚まし時計','nguyen-nhan':'疑問','dieu-kien':'分かれ道','nhuong-bo':'迷う','muc-do':'グラフ','phong-doan':'探偵','y-chi':'ガッツポーズ',
'danh-gia':'評価','pham-vi':'地図','so-sanh':'天秤','khac':'ノートと鉛筆'}
UA = {'User-Agent': 'Mozilla/5.0 (study-site illustration fetch)'}
get = lambda u: urllib.request.urlopen(urllib.request.Request(u, headers=UA), timeout=30).read()
os.makedirs(f'{root}/public/illust/topic', exist_ok=True)
out = open(f'{root}/data-src/topic-illust.tsv', 'w', encoding='utf8')
for tid, q in Q.items():
    d = json.loads(get('https://www.irasutoya.com/feeds/posts/summary?alt=json&max-results=15&q=' + urllib.parse.quote(q)))
    c = []
    for e in d['feed'].get('entry', []):
        t = e['title']['$t']; th = e.get('media$thumbnail', {}).get('url')
        if th and 'まとめ' not in t and 'ロゴ' not in t and '文字' not in t:
            c.append((0 if q in t else 1, len(t), t, th, [l['href'] for l in e['link'] if l['rel'] == 'alternate'][0]))
    if not c: print('none', tid); continue
    c.sort(key=lambda x: (x[0], x[1])); _, _, t, th, page = c[0]
    im = Image.open(io.BytesIO(get(re.sub(r'/s72(-c)?/', '/s400/', th)))).convert('RGBA'); im.thumbnail((320, 320))
    im.save(f'{root}/public/illust/topic/{tid}.webp', 'WEBP', quality=82)
    out.write(f'{tid}\t/illust/topic/{tid}.webp\t{page}\t{t}\n'); print(tid, t, flush=True)
