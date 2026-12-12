// Gộp data-src/*.tsv vào src/data/content.json.
// vocab TSV: word<TAB>reading<TAB>meaning<TAB>example<TAB>exampleVi
// Nghĩa và ví dụ do nhóm tự soạn; sách chỉ dùng để chọn danh sách từ.
import fs from 'node:fs';
import path from 'node:path';
import {vocabTopic, grammarTopic, VOCAB_TOPICS, VOCAB_FALLBACK, GRAMMAR_TOPICS, GRAMMAR_FALLBACK} from './topics.mjs';

const root = path.resolve(import.meta.dirname, '..');
const file = path.join(root, 'src/data/content.json');
const content = JSON.parse(fs.readFileSync(file, 'utf8'));
const src = path.join(root, 'data-src');

// hanviet.json: kanji -> âm Hán Việt (Unihan kVietnamese + hanviet-pinyin-words + bảng kanji tự soạn, đã sửa tay)
const hanviet = JSON.parse(fs.readFileSync(path.join(src, 'hanviet.json'), 'utf8'));
const hv = w => [...w].filter(c => /\p{Script=Han}/u.test(c)).map(c => hanviet[c] ?? '').filter(Boolean).join(' ').toUpperCase();
// topic-override.tsv: từ hoặc mẫu ngữ pháp<TAB>mã chủ đề
const override = new Map();
const ovFile = path.join(src, 'topic-override.tsv');
if (fs.existsSync(ovFile))
  for (const l of fs.readFileSync(ovFile, 'utf8').split('\n')) {
    const [w, t] = l.split('\t');
    if (w && t) override.set(w, t.trim());
  }

// illust-loose.tsv: hình tìm theo nội dung (tools/fetch_illust_loose.py), dùng khi không có hình khớp chính xác.
const loose = new Map();
const looseFile = path.join(src, 'illust-loose.tsv');
if (fs.existsSync(looseFile))
  for (const l of fs.readFileSync(looseFile, 'utf8').split('\n')) {
    const [w, img, , title = ''] = l.split('\t');
    // Chỉ giữ hình có tên chứa chính từ đó (hoặc gốc từ), tránh hình lạc nghĩa.
    const stem = (w || '').replace(/(する|な|的|に|と|い)$/, '');
    if (w && img && (title.includes(w) || (stem.length >= 2 && title.includes(stem)))) loose.set(w, img);
  }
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
      const v = {id: `${level}-v${vocab.length}`, word, reading, meaning, example, exampleVi, hanViet: hv(word), ...(illust.has(word) ? {image: illust.get(word)} : loose.has(word) ? {image: loose.get(word)} : {})};
      if (!v.hanViet) delete v.hanViet;
      v.topic = override.get(word) ?? vocabTopic(v);
      vocab.push(v);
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
      topic: override.get(r[0]) ?? grammarTopic({meaning: r[2]}),
      // Hình minh họa: lấy hình của từ vựng (≥2 ký tự) xuất hiện trong câu ví dụ.
      ...(() => {
        const all = new Map([...loose, ...illust]);
        const w = [...all.keys()].filter(k => k.length >= 2 && r[3]?.includes(k.replace(/(な|する)$/, ''))).sort((a, b) => b.length - a.length)[0];
        return w ? {image: all.get(w)} : {};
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
// {lv}-reading.json / {lv}-listening.json: bài tự soạn, mỗi bài có topic (mã chủ đề từ vựng).
for (const level of ['N3', 'N2', 'N1']) {
  const lv = level.toLowerCase();
  for (const [kind, key, tag] of [['reading', 'reading', 'r'], ['listening', 'listening', 'l']]) {
    const f = path.join(src, `${lv}-${kind}.json`);
    if (!fs.existsSync(f)) continue;
    content[level][key] = JSON.parse(fs.readFileSync(f, 'utf8')).map((x, i) => {
      const item = {id: `${level}-${tag}${i}`, ...x};
      // Nghe hiểu: thêm lời thoại vào cuối phần giải thích.
      if (kind === 'listening' && item.question) {
        const script = item.lines.map(l => `${l.speaker}：${l.text}`).join('\n');
        item.question = {...item.question, explanation: `${item.question.explanation ?? ''}\nLời thoại:\n${script}`.trim()};
      }
      return item;
    });
    console.log(level, kind, content[level][key].length);
  }
}
// Lời giải cho câu luyện ngữ pháp: nghĩa mẫu đúng + nghĩa của các phương án sai (nếu là mẫu có trong kho).
const allGrammar = ['N3', 'N2', 'N1'].flatMap(l => content[l].grammar);
const bare = s => s.replace(/[〜～]/g, '').replace(/[（(].*?[)）]/g, '').trim();
const findPattern = opt => allGrammar.find(g => bare(g.pattern) === bare(opt)) ?? allGrammar.find(g => bare(opt).length >= 2 && bare(g.pattern).startsWith(bare(opt)));
for (const level of ['N3', 'N2', 'N1'])
  for (const g of content[level].grammar) {
    if (g.quiz.explanation) continue;
    const [right, ...wrong] = g.quiz.options;
    const lines = [
      `Câu đúng: ${g.quiz.stem.replace(/（\s*）|（　）|\(\s*\)/, right)}`,
      `Mẫu ${g.pattern} (${g.structure}): ${g.meaning}.`,
      `Ví dụ: ${g.example} → ${g.exampleVi}`,
      'Các phương án khác:',
      ...wrong.map(o => {
        const m = findPattern(o);
        return m && m.id !== g.id ? `• ${o}: ${m.pattern} = ${m.meaning}, không hợp với câu này.` : `• ${o}: không hợp nghĩa hoặc cách nối ở câu này.`;
      }),
    ];
    g.quiz.explanation = lines.join('\n');
  }
// topic-illust.tsv: mã chủ đề<TAB>/illust/topic/x.webp (tools/fetch_topic_illust.py)
const topicImg = new Map();
const tiFile = path.join(src, 'topic-illust.tsv');
if (fs.existsSync(tiFile))
  for (const l of fs.readFileSync(tiFile, 'utf8').split('\n')) {
    const [id, img] = l.split('\t');
    if (id && img) topicImg.set(id, img);
  }
const withImg = ({id, name}) => ({id, name, ...(topicImg.has(id) ? {image: topicImg.get(id)} : {})});
content.topics = {
  vocab: [...VOCAB_TOPICS, ...VOCAB_FALLBACK].map(withImg),
  grammar: [...GRAMMAR_TOPICS, ...GRAMMAR_FALLBACK].map(withImg),
};
// Mục chưa có hình riêng: dùng hình của chủ đề.
for (const level of ['N3', 'N2', 'N1']) {
  for (const v of content[level].vocab) if (!v.image && topicImg.has(v.topic)) v.image = topicImg.get(v.topic);
  for (const g of content[level].grammar) if (!g.image && topicImg.has(g.topic)) g.image = topicImg.get(g.topic);
}
fs.writeFileSync(file, JSON.stringify(content, null, 1));
