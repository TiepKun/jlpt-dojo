import json, urllib.parse, urllib.request, time, threading, os
from concurrent.futures import ThreadPoolExecutor
items=json.load(open('/tmp/kz/terms.json'))
terms=sorted({t for o in items for t in o['head']+o['ex']})
cp='/tmp/kz/search.json'
cache=json.load(open(cp)) if os.path.exists(cp) else {}
terms=[t for t in terms if t not in cache]
UA={'User-Agent':'Mozilla/5.0 (study-site illustration fetch)'}
lock=threading.Lock(); n=[0]
def work(t):
    for a in range(3):
        try:
            d=json.loads(urllib.request.urlopen(urllib.request.Request('https://www.irasutoya.com/feeds/posts/summary?alt=json&max-results=20&q='+urllib.parse.quote(t),headers=UA),timeout=30).read())
            r=[]
            for e in d['feed'].get('entry',[]):
                th=e.get('media$thumbnail',{}).get('url')
                if th: r.append([e['title']['$t'],th,[l['href'] for l in e['link'] if l['rel']=='alternate'][0]])
            break
        except Exception as ex: r=None; time.sleep(3)
    with lock:
        if r is not None: cache[t]=r
        n[0]+=1
        if n[0]%200==0:
            json.dump(cache,open(cp,'w'),ensure_ascii=False); print(n[0],len(terms),flush=True)
with ThreadPoolExecutor(5) as ex: list(ex.map(work,terms))
json.dump(cache,open(cp,'w'),ensure_ascii=False); print('DONE',len(cache),flush=True)
