import json,re,io,hashlib,os,urllib.request
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
m=json.load(open('/tmp/kz/match.json'))
os.makedirs('/tmp/kz/img',exist_ok=True)
UA={'User-Agent':'Mozilla/5.0 (study-site illustration fetch)'}
todo={}
for k,v in m.items():
    if 'thumb' in v:
        h=hashlib.sha1(v['page'].encode()).hexdigest()[:12]; v['file']=h+'.webp'; todo[h]=v['thumb']
def get(a):
    h,th=a; p=f'/tmp/kz/img/{h}.webp'
    if os.path.exists(p): return
    url=re.sub(r'/s72(-c)?/','/s320/',th)
    for i in range(3):
        try:
            im=Image.open(io.BytesIO(urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=30).read())).convert('RGBA'); im.thumbnail((240,240)); im.save(p,'WEBP',quality=80); return
        except Exception as e: err=e
    print('ERR',h,err)
with ThreadPoolExecutor(6) as ex: list(ex.map(get,todo.items()))
json.dump(m,open('/tmp/kz/match.json','w'),ensure_ascii=False)
print(len(todo),len(os.listdir('/tmp/kz/img')))
