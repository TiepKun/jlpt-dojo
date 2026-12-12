import json,os
from PIL import Image,ImageDraw,ImageFont
items={o['id']:o for o in json.load(open('/tmp/kz/terms.json'))}
m=json.load(open('/tmp/kz/match.json'))
F=ImageFont.truetype('/usr/share/fonts/truetype/wqy/wqy-zenhei.ttc',15)
rows=[(k,v) for k,v in m.items() if v.get('file')]
os.makedirs('/tmp/kz/sheets',exist_ok=True)
C,R,W,H=8,6,200,190
idx=[]
for s in range(0,len(rows),C*R):
    im=Image.new('RGB',(C*W,R*H),'white'); d=ImageDraw.Draw(im)
    for i,(k,v) in enumerate(rows[s:s+C*R]):
        x,y=(i%C)*W,(i//C)*H; n=s+i
        p=Image.open('/tmp/kz/img/'+v['file']).convert('RGBA'); p.thumbnail((120,120))
        im.paste(p,(x+40,y+2),p)
        o=items[k]
        d.text((x+3,y+2),str(n),fill='red',font=F)
        d.text((x+3,y+125),o['word'][:11],fill='black',font=F)
        d.text((x+3,y+143),o['meaning'][:22],fill='blue',font=F)
        d.text((x+3,y+161),('★' if v['src']=='head' else '例:')+v['term'][:10],fill='green',font=F)
        idx.append(k)
        d.rectangle([x,y,x+W-1,y+H-1],outline='#ccc')
    im.save(f'/tmp/kz/sheets/s{s//(C*R):02d}.png')
json.dump(idx,open('/tmp/kz/sheets/idx.json','w'))
print(len(rows), len(os.listdir('/tmp/kz/sheets')))
