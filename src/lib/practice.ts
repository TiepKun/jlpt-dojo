import {shuffle} from './content';
import type {Kanji, Question, Vocab} from './types';

const desc = (v: Vocab) => `${v.word}（${v.reading}${v.hanViet ? ` · ${v.hanViet}` : ''}）: ${v.meaning}`;
const hasKanji = (v: Vocab) => /\p{Script=Han}/u.test(v.word) && v.word !== v.reading;

function pickOthers<T>(pool: T[], self: T, n: number, key: (x: T) => string): T[] {
  const seen = new Set([key(self)]);
  const out: T[] = [];
  for (const x of shuffle(pool)) {
    if (out.length >= n) break;
    const k = key(x);
    if (!seen.has(k)) {
      seen.add(k);
      out.push(x);
    }
  }
  return out;
}

/** Đọc kanji: chọn cách đọc đúng. Phương án nhiễu có độ dài gần giống. */
export function readingQ(v: Vocab, pool: Vocab[]): Question {
  const near = pool.filter(w => hasKanji(w) && Math.abs(w.reading.length - v.reading.length) <= 1);
  const others = pickOthers(near.length >= 3 ? near : pool, v, 3, w => w.reading);
  return {
    stem: `＿＿の言葉の読み方として最もよいものを選びなさい。\n「${v.word}」`,
    options: [v.reading, ...others.map(w => w.reading)],
    explanation: [
      `${desc(v)}.`,
      `Ví dụ: ${v.example} → ${v.exampleVi}`,
      'Các phương án khác là cách đọc của:',
      ...others.map(w => `• ${w.reading} → ${w.word}: ${w.meaning}`),
      'Mẹo: để ý trường âm (う、い), âm ngắt (っ) và âm đục (゛) — đề hay bẫy ở đây.',
    ].join('\n'),
  };
}

/** Nghĩa → từ. */
export function meaningQ(v: Vocab, pool: Vocab[]): Question {
  const same = pool.filter(w => w.topic === v.topic);
  const others = pickOthers(same.length >= 4 ? same : pool, v, 3, w => w.word);
  return {
    stem: `Từ nào có nghĩa là「${v.meaning}」?`,
    options: [v.word, ...others.map(w => w.word)],
    explanation: [`${desc(v)}.`, `Ví dụ: ${v.example} → ${v.exampleVi}`, 'Các phương án khác:', ...others.map(w => `• ${desc(w)}`)].join('\n'),
  };
}

/** 文脈規定: điền từ vào câu ví dụ. */
export function contextQ(v: Vocab, pool: Vocab[]): Question | null {
  if (!v.example?.includes(v.word)) return null;
  const same = pool.filter(w => w.topic === v.topic && w.word.length >= 2);
  const others = pickOthers(same.length >= 4 ? same : pool, v, 3, w => w.word);
  return {
    stem: `（　　）に入れるのに最もよいものを選びなさい。\n${v.example.replace(v.word, '（　　）')}`,
    options: [v.word, ...others.map(w => w.word)],
    explanation: [
      `Câu đúng: ${v.example} → ${v.exampleVi}`,
      `${desc(v)}.`,
      'Các phương án khác không hợp nghĩa câu:',
      ...others.map(w => `• ${desc(w)}`),
    ].join('\n'),
  };
}

/** Một bộ câu luyện tập từ vựng, trộn ba dạng. */
export function vocabPractice(items: Vocab[], pool: Vocab[], n = 10): Question[] {
  const out: Question[] = [];
  shuffle(items).slice(0, n).forEach((v, i) => {
    const kind = i % 3;
    const q = kind === 0 && hasKanji(v) ? readingQ(v, pool) : kind === 1 ? contextQ(v, pool) : null;
    out.push(q ?? meaningQ(v, pool));
  });
  return out;
}

const kdesc = (k: Kanji) => `${k.char}: ${k.hanViet} · ${k.meaning} · 音 ${k.on || '—'} 訓 ${k.kun || '—'}`;

/** Kanji → âm Hán Việt và nghĩa. */
export function kanjiMeaningQ(k: Kanji, pool: Kanji[]): Question {
  const others = pickOthers(pool, k, 3, x => x.hanViet);
  return {
    stem: `Chữ「${k.char}」có âm Hán Việt và nghĩa là gì?`,
    options: [`${k.hanViet} · ${k.meaning}`, ...others.map(x => `${x.hanViet} · ${x.meaning}`)],
    explanation: [kdesc(k), k.words ? `Từ hay gặp: ${k.words}` : '', 'Các phương án khác là của:', ...others.map(x => `• ${kdesc(x)}`)].filter(Boolean).join('\n'),
  };
}

/** Âm Hán Việt → chữ kanji. */
export function kanjiCharQ(k: Kanji, pool: Kanji[]): Question {
  const others = pickOthers(pool, k, 3, x => x.char);
  return {
    stem: `Chữ nào có âm Hán Việt là「${k.hanViet}」(${k.meaning})?`,
    options: [k.char, ...others.map(x => x.char)],
    explanation: [kdesc(k), k.words ? `Từ hay gặp: ${k.words}` : '', 'Các phương án khác:', ...others.map(x => `• ${kdesc(x)}`)].filter(Boolean).join('\n'),
  };
}

export function kanjiPractice(items: Kanji[], pool: Kanji[] = items, n = 10): Question[] {
  return shuffle(items).slice(0, n).map((k, i) => (i % 2 ? kanjiCharQ(k, pool) : kanjiMeaningQ(k, pool)));
}

/** 表記: chữ hiragana → chọn cách viết kanji đúng. Phương án nhiễu ưu tiên từ có chung chữ kanji. */
export function writingQ(v: Vocab, pool: Vocab[]): Question {
  const chars = [...v.word].filter(c => /\p{Script=Han}/u.test(c));
  const share = pool.filter(w => w !== v && hasKanji(w) && [...w.word].some(c => chars.includes(c)));
  const near = pool.filter(w => hasKanji(w) && Math.abs(w.word.length - v.word.length) <= 1);
  const others = pickOthers([...share, ...(share.length >= 3 ? [] : near)], v, 3, w => w.word);
  return {
    stem: `＿＿の言葉を漢字で書くとき、最もよいものを選びなさい。\n「${v.reading}」`,
    options: [v.word, ...others.map(w => w.word)],
    explanation: [`${desc(v)}.`, `Ví dụ: ${v.example} → ${v.exampleVi}`, 'Các phương án khác:', ...others.map(w => `• ${desc(w)}`)].join('\n'),
  };
}
