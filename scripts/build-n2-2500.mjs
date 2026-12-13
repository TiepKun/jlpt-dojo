// Bộ "2500 từ N2": data-src/n2-2500/NN-S.txt (từ chính) + NN-Sr.txt (từ liên quan)
// mỗi dòng: word|reading|meaningVI|exampleJA|exampleVI|scene (scene vẽ SVG ở tools/svg-illust/build2500.py)
// Danh sách từ theo mục lục sách N2 単語2500; nghĩa và ví dụ do nhóm tự soạn.
// Xuất ra public/data/n2-2500/: index.json (bài, ảnh bìa, id), <bài>.json (từ), search.json (tra nhanh).
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const src = path.join(root, 'data-src/n2-2500');
const out = path.join(root, 'public/data/n2-2500');
fs.mkdirSync(out, {recursive: true});
const hanviet = JSON.parse(fs.readFileSync(path.join(root, 'data-src/hanviet.json'), 'utf8'));
const hv = w => [...w.replace(/（[^）]*）/g, '')].filter(c => /\p{Script=Han}/u.test(c)).map(c => hanviet[c] ?? '').filter(Boolean).join(' ').toUpperCase();

// illust.tsv: id<TAB>/illust/...<TAB>trang irasutoya — hình irasutoya đã xem bằng mắt; không có thì dùng SVG tự vẽ.
const img = new Map();
const imgFile = path.join(src, 'illust.tsv');
if (fs.existsSync(imgFile))
  for (const l of fs.readFileSync(imgFile, 'utf8').split('\n')) {
    const [id, file] = l.split('\t');
    if (id && file && !id.startsWith('#')) img.set(id, file);
  }

const topics = fs.readFileSync(path.join(src, 'topics.tsv'), 'utf8').split('\n')
  .filter(l => l && !l.startsWith('#')).map(l => l.split('\t'));
const read = f => (fs.existsSync(f) ? fs.readFileSync(f, 'utf8').split('\n') : [])
  .map(l => l.split('|')).filter(c => c.length === 6 && c[0]);

const chapters = [];
const search = [];
let total = 0, ira = 0;
for (const [sid, chVi, chJa, secVi, secJa] of topics) {
  const ch = sid.slice(0, 2);
  let chapter = chapters.find(c => c.id === ch);
  if (!chapter) chapters.push((chapter = {id: ch, name: chVi, ja: chJa, sections: []}));
  const words = [];
  for (const [suffix, related] of [['', false], ['r', true]])
    read(path.join(src, `${sid}${suffix}.txt`)).forEach(([word, reading, meaning, example, exampleVi], k) => {
      const id = `N2b-${sid}-${suffix}${k + 1}`;
      const image = img.get(id) ?? `/illust/n2b/${id}.svg`;
      if (img.has(id)) ira++;
      const v = {id, word, reading: reading || word, meaning, example, exampleVi, image, topic: sid};
      const h = hv(word);
      if (h) v.hanViet = h;
      if (related) v.related = true;
      words.push(v);
      search.push([id, word, v.reading, meaning, h, sid]);
    });
  total += words.length;
  fs.writeFileSync(path.join(out, `${sid}.json`), JSON.stringify(words));
  const cover = words.find(w => !w.image.endsWith('.svg')) ?? words[0];
  chapter.sections.push({id: sid, name: secVi, ja: secJa, image: cover?.image, ids: words.map(w => w.id), main: words.filter(w => !w.related).length});
}
fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({total, chapters}));
fs.writeFileSync(path.join(out, 'search.json'), JSON.stringify(search));
console.log('n2-2500', total, 'words,', topics.length, 'sections, irasutoya', ira, 'svg', total - ira);
