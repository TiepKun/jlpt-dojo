// Gộp data-src/*.tsv vào src/data/content.json.
// vocab TSV: word<TAB>reading<TAB>meaning<TAB>example<TAB>exampleVi
// Nghĩa và ví dụ do nhóm tự soạn; sách chỉ dùng để chọn danh sách từ.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const file = path.join(root, 'src/data/content.json');
const content = JSON.parse(fs.readFileSync(file, 'utf8'));
const src = path.join(root, 'data-src');

// illust.tsv: word<TAB>/illust/file<TAB>trang nguồn irasutoya (do tools/fetch_illust.py tạo)
const illust = new Map();
const illustFile = path.join(src, 'illust.tsv');
if (fs.existsSync(illustFile))
  for (const l of fs.readFileSync(illustFile, 'utf8').split('\n')) {
    const [w, img] = l.split('\t');
    if (w && img) illust.set(w, img);
  }

for (const level of ['N3', 'N2', 'N1']) {
  const files = fs.readdirSync(src).filter(f => f.startsWith(level.toLowerCase() + '-vocab')).sort();
  if (!files.length) continue;
  const seen = new Set();
  const vocab = [];
  for (const f of files)
    for (const line of fs.readFileSync(path.join(src, f), 'utf8').split('\n')) {
      const [word, reading, meaning, example, exampleVi] = line.split('\t');
      if (!word || !meaning) continue;
      const key = word + '|' + reading;
      if (seen.has(key)) continue;
      seen.add(key);
      vocab.push({id: `${level}-v${vocab.length}`, word, reading, meaning, example, exampleVi, ...(illust.has(word) ? {image: illust.get(word)} : {})});
    }
  content[level].vocab = vocab;
  console.log(level, 'vocab', vocab.length);
}
// grammar TSV: pattern, structure, meaning, example, exampleVi, quizStem, đúng, sai1, sai2, sai3[, giải thích]
// kanji TSV: char, hanViet, on, kun, meaning, words
const readTsv = prefix =>
  fs.readdirSync(src).filter(f => f.startsWith(prefix)).sort()
    .flatMap(f => fs.readFileSync(path.join(src, f), 'utf8').split('\n'))
    .map(l => l.split('\t')).filter(r => r.length > 1 && r[0]);

for (const level of ['N3', 'N2', 'N1']) {
  const lv = level.toLowerCase();
  const g = readTsv(lv + '-grammar');
  if (g.length) {
    const seen = new Set();
    content[level].grammar = g.filter(r => !seen.has(r[0]) && seen.add(r[0])).map((r, i) => ({
      id: `${level}-g${i}`, pattern: r[0], structure: r[1], meaning: r[2], example: r[3], exampleVi: r[4],
      quiz: {stem: r[5], options: r.slice(6, 10), ...(r[10] ? {explanation: r[10]} : {})},
      // Hình minh họa: lấy hình của từ vựng (≥2 ký tự) xuất hiện trong câu ví dụ.
      ...(() => {
        const w = [...illust.keys()].filter(k => k.length >= 2 && r[3]?.includes(k.replace(/な$/, '')))[0];
        return w ? {image: illust.get(w)} : {};
      })(),
    }));
    console.log(level, 'grammar', content[level].grammar.length);
  }
  const k = readTsv(lv + '-kanji');
  if (k.length) {
    const seen = new Set();
    content[level].kanji = k.filter(r => !seen.has(r[0]) && seen.add(r[0])).map((r, i) => ({
      id: `${level}-k${i}`, char: r[0], hanViet: r[1], on: r[2], kun: r[3], meaning: r[4], words: r[5],
    }));
    console.log(level, 'kanji', content[level].kanji.length);
  }
}
fs.writeFileSync(file, JSON.stringify(content, null, 1));
