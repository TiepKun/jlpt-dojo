// Bộ từ theo sách cho N3 (2000 từ) và N1 (3000 từ): data-src/{n3-2000,n1-3000}/
//   topics.tsv (chương-bài), words.tsv (bài, số, từ, cách đọc, nghĩa), related.tsv (đồng/trái nghĩa, liên quan)
//   ex/<bài>.txt: số|câu ví dụ|dịch|cảnh  — cảnh là mini-DSL vẽ SVG (tools/svg-illust/build_books.py)
//                 hoặc @/illust/... khi dùng lại hình của bộ từ cũ.
// Danh sách từ theo mục lục sách (tra qua jtest.net, tools/jtest/import_vocab.py); câu ví dụ do nhóm tự viết.
// Xuất public/data/<bộ>/: index.json, <bài>.json, search.json — cùng dạng với bộ 2500 từ N2.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const hanviet = JSON.parse(fs.readFileSync(path.join(root, 'data-src/hanviet.json'), 'utf8'));
const hv = w => [...w.replace(/（[^）]*）/g, '')].filter(c => /\p{Script=Han}/u.test(c)).map(c => hanviet[c] ?? '').filter(Boolean).join(' ').toUpperCase();
const tsv = f => fs.readFileSync(f, 'utf8').split('\n').filter(l => l && !l.startsWith('#')).map(l => l.split('\t'));

for (const [set, prefix] of [['n3-2000', 'N3b'], ['n1-3000', 'N1b']]) {
  const src = path.join(root, 'data-src', set);
  const out = path.join(root, 'public/data', set);
  fs.mkdirSync(out, {recursive: true});
  const words = new Map();
  for (const [sid, k, word, reading, meaning] of tsv(path.join(src, 'words.tsv')))
    words.set(`${sid}-${k}`, {word, reading, meaning, rel: []});
  for (const [sid, k, type, word, reading, meaning] of tsv(path.join(src, 'related.tsv')))
    words.get(`${sid}-${k}`)?.rel.push([type, word, reading, meaning]);
  const chapters = [];
  const search = [];
  let total = 0, withEx = 0;
  for (const [sid, chVi, chJa, secVi, secJa] of tsv(path.join(src, 'topics.tsv'))) {
    const ch = sid.slice(0, 2);
    let chapter = chapters.find(c => c.id === ch);
    if (!chapter) chapters.push((chapter = {id: ch, name: chVi, ja: chJa, sections: []}));
    const ex = new Map();
    const exFile = path.join(src, 'ex', `${sid}.txt`);
    if (fs.existsSync(exFile))
      for (const l of fs.readFileSync(exFile, 'utf8').split('\n')) {
        const c = l.split('|');
        if (c.length === 4 && c[0]) ex.set(c[0], c);
      }
    const list = [];
    for (let k = 1; words.has(`${sid}-${k}`); k++) {
      const w = words.get(`${sid}-${k}`);
      const id = `${prefix}-${sid}-${k}`;
      const [, example = '', exampleVi = '', scene = ''] = ex.get(String(k)) ?? [];
      const image = scene.startsWith('@') ? scene.slice(1) || undefined : scene ? `/illust/${prefix.toLowerCase()}/${id}.svg` : undefined;
      const v = {id, word: w.word, reading: w.reading || w.word, meaning: w.meaning, example, exampleVi, topic: sid};
      if (image) v.image = image;
      const h = hv(w.word);
      if (h) v.hanViet = h;
      if (w.rel.length) v.rel = w.rel;
      if (example) withEx++;
      list.push(v);
      search.push([id, w.word, v.reading, w.meaning, h, sid]);
    }
    total += list.length;
    fs.writeFileSync(path.join(out, `${sid}.json`), JSON.stringify(list));
    const cover = list.find(w => w.image && !w.image.endsWith('.svg')) ?? list.find(w => w.image) ?? list[0];
    chapter.sections.push({id: sid, name: secVi, ja: secJa, image: cover?.image, ids: list.map(w => w.id), main: list.length});
  }
  fs.writeFileSync(path.join(out, 'index.json'), JSON.stringify({total, chapters}));
  fs.writeFileSync(path.join(out, 'search.json'), JSON.stringify(search));
  console.log(set, total, 'words,', withEx, 'with example');
}
