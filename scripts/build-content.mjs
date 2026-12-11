// Gộp data-src/*.tsv vào src/data/content.json.
// vocab TSV: word<TAB>reading<TAB>meaning<TAB>example<TAB>exampleVi
// Nghĩa và ví dụ do nhóm tự soạn; sách chỉ dùng để chọn danh sách từ.
import fs from 'node:fs';
import path from 'node:path';

const root = path.resolve(import.meta.dirname, '..');
const file = path.join(root, 'src/data/content.json');
const content = JSON.parse(fs.readFileSync(file, 'utf8'));
const src = path.join(root, 'data-src');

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
      vocab.push({id: `${level}-v${vocab.length}`, word, reading, meaning, example, exampleVi});
    }
  content[level].vocab = vocab;
  console.log(level, 'vocab', vocab.length);
}
fs.writeFileSync(file, JSON.stringify(content, null, 1));
