import json, re, collections
items=json.load(open('/tmp/kz/terms.json')); cache=json.load(open('/tmp/kz/search.json'))
exact={l.split('\t')[0]:l.rstrip('\n').split('\t')[1] for l in open('/home/user/jlpt-dojo/data-src/illust.tsv') if l.split('\t')[1:2]!=['']}
BAD=('まとめ','イラスト集','セット','ロゴ','文字','タイトル','フレーム','背景','マーク','アイコン','似顔絵','キャラクター')
def keys(t):
    k=[t]
    s=re.sub(r'[ぁ-ん]$','',t) if re.search(r'[一-龯]',t) and re.search(r'[うくぐすつぬぶむるい]$',t) else t
    if s!=t and (len(s)>=2 or re.search(r'[一-龯]',s)): k.append(s)
    return k
GEN=set('日本 会社 仕事 強い 使う 体 多い 大きい 小さい 新しい 毎日 問題 時間 社員 学生 先生 友達 家族 子供 子ども 世界 社会 今日 明日 昨日 去年 今年 来年 気持ち 意見 部長 課長 生活 必要 大切 大事 少ない 長い 短い 高い 安い 早い 遅い 結果 情報 状況 計画 説明 話 声 目 手 心 頭 顔 所 場所 店 町 国'.split())
def hits(t,strict=False):
    out=[]
    for title,th,page in cache.get(t,[]) or []:
        if any(b in title for b in BAD): continue
        core=re.sub(r'のイラスト.*$','',title)
        if strict and (t in GEN or not any(core==k or ((core.startswith(k) or core.endswith(k)) and len(core)<=len(k)+3) for k in keys(t))): continue
        if any(k in core for k in keys(t)):
            out.append((len(core),title,th,page))
    out.sort(); return out
use=collections.Counter(); res={}
order=sorted(items,key=lambda o:(o['kind']!='v'))
for o in order:
    if o['kind']=='v' and o['word'] in exact: res[o['id']]={'src':'exact','img':exact[o['word']]}; continue
    pick=None
    for via,ts in (('head',o['head']),('ex',o['ex'])):
        for t in ts:
            for h in hits(t,via=='ex'):
                if use[h[3]]<(3 if via=='head' else 2):
                    pick={'src':via,'term':t,'title':h[1],'thumb':h[2],'page':h[3]}; break
            if pick: break
        if pick: break
    if pick: use[pick['page']]+=1; res[o['id']]=pick
json.dump(res,open('/tmp/kz/match.json','w'),ensure_ascii=False)
c=collections.Counter((o['id'].split('-')[0],o['kind'],res.get(o['id'],{}).get('src','none')) for o in items)
for k in sorted(c): print(k,c[k])
