const fs=require('fs');
const c=JSON.parse(fs.readFileSync('/home/user/jlpt-dojo/src/data/content.json','utf8'));
const STOP=new Set('こと もの ため よう とき 時 人 方 中 前 後 今 日 私 彼 彼女 これ それ あれ ここ そこ する ある いる なる できる 言う 思う いう ない いい よい 行く 来る くる みる おく しまう ん の さん 自分 本当 みんな 皆'.split(' '));
require('/tmp/kz/node_modules/kuromoji').builder({dicPath:'/tmp/kz/node_modules/kuromoji/dict'}).build((e,t)=>{
 const out=[];
 const terms=(s,skip)=>{const r=[];for(const x of t.tokenize(s)){const b=x.basic_form==='*'?x.surface_form:x.basic_form;
  if(!/^(名詞|動詞|形容詞)$/.test(x.pos))continue; if(/代名詞|非自立|数|接尾|副詞可能/.test(x.pos_detail_1))continue;
  if(x.pos==='動詞'&&x.pos_detail_1!=='自立')continue; if(STOP.has(b)||b.length<2&&!/[一-龯]/.test(b)||skip.includes(b))continue; r.push(b);}
  return [...new Set(r)];};
 for(const lv of ['N3','N2','N1']){
  for(const v of c[lv].vocab){const stem=v.word.replace(/(する|的な|的|な)$/,'');
   out.push({id:v.id,kind:'v',word:v.word,reading:v.reading,meaning:v.meaning,example:v.example,head:[...new Set([v.word,stem])].filter(x=>x),ex:terms(v.example,[v.word,stem])});}
  for(const g of c[lv].grammar){out.push({id:g.id,kind:'g',word:g.pattern,meaning:g.meaning,example:g.example,head:[],ex:terms(g.example,[])});}
 }
 fs.writeFileSync('/tmp/kz/terms.json',JSON.stringify(out));
 const all=new Set();out.forEach(o=>[...o.head,...o.ex].forEach(x=>all.add(x)));console.log(out.length,'items',all.size,'terms');
 console.log(out.slice(0,3), out.find(o=>o.word==='各自'));
});
