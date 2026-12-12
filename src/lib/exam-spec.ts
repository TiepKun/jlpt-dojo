import {getContent, shuffle} from './content';
import {contextQ, meaningQ, readingQ, writingQ} from './practice';
import type {ExamItem} from '@/components/ExamKit';
import type {Level} from './types';

/** Phần điểm của JLPT (N1–N3 đều có 3 phần, mỗi phần 0–60, tổng 180). */
export type ScoreKey = 'gengo' | 'dokkai' | 'chokai';
export const SCORE_LABEL: Record<ScoreKey, string> = {
  gengo: '言語知識（文字・語彙・文法）',
  dokkai: '読解',
  chokai: '聴解',
};

/**
 * Thời gian và thang điểm theo JLPT (kiểm tra 12/2026):
 * N1: 言語知識・読解 110 phút, 聴解 55 phút. N2: 105 / 50 phút. N3: 文字・語彙 30, 文法・読解 70, 聴解 40 phút.
 * Đỗ: N1 ≥ 100, N2 ≥ 90, N3 ≥ 95 trên 180, và mỗi phần ≥ 19/60.
 */
export const PASS: Record<Level, number> = {N1: 100, N2: 90, N3: 95};
export const SECTION_MIN = 19;

export type Part = {id: string; name: string; minutes: number; items: ExamItem[]};

type Counts = {yomi: number; hyoki: number; bunmyaku: number; iikae: number; bunpo: number; dokkaiQ: number; chokaiQ: number};
const COUNTS: Record<Level, Counts> = {
  // Số câu gần với đề thật; phần nào kho dữ liệu chưa đủ thì lấy hết những gì có.
  N3: {yomi: 8, hyoki: 6, bunmyaku: 11, iikae: 10, bunpo: 23, dokkaiQ: 16, chokaiQ: 28},
  N2: {yomi: 5, hyoki: 5, bunmyaku: 12, iikae: 10, bunpo: 22, dokkaiQ: 21, chokaiQ: 32},
  N1: {yomi: 6, hyoki: 0, bunmyaku: 9, iikae: 10, bunpo: 20, dokkaiQ: 24, chokaiQ: 30},
};

export const scoreKeyOf = (it: ExamItem): ScoreKey => (it.section === 'reading' ? 'dokkai' : it.section === 'listen' ? 'chokai' : 'gengo');

export function buildJlpt(level: Level): Part[] {
  const c = getContent(level);
  const n = COUNTS[level];
  const kw = c.vocab.filter(v => /\p{Script=Han}/u.test(v.word) && v.word !== v.reading);
  const vocab: ExamItem[] = [];
  const used = new Set<string>();
  const take = (list: typeof c.vocab, k: number) => {
    const r = shuffle(list.filter(v => !used.has(v.id))).slice(0, k);
    r.forEach(v => used.add(v.id));
    return r;
  };
  for (const v of take(kw, n.yomi)) vocab.push({q: readingQ(v, c.vocab), section: 'vocab', kind: '漢字読み'});
  for (const v of take(kw, n.hyoki)) vocab.push({q: writingQ(v, c.vocab), section: 'vocab', kind: '表記'});
  for (const v of take(c.vocab.filter(v => v.example?.includes(v.word)), n.bunmyaku)) {
    const q = contextQ(v, c.vocab);
    if (q) vocab.push({q, section: 'vocab', kind: '文脈規定'});
  }
  for (const v of take(c.vocab, n.iikae)) vocab.push({q: meaningQ(v, c.vocab), section: 'vocab', kind: '意味'});
  const grammar: ExamItem[] = shuffle(c.grammar)
    .slice(0, n.bunpo)
    .map(g => ({q: g.quiz, section: 'grammar' as const, kind: '文法形式の判断'}));
  const reading: ExamItem[] = [];
  for (const r of shuffle(c.reading)) {
    if (reading.length >= n.dokkaiQ) break;
    r.questions.forEach((q, i) => reading.push({q: {...q, stem: `問${i + 1}　${q.stem}`}, section: 'reading', passage: r.text, kind: '読解'}));
  }
  const listening: ExamItem[] = shuffle(c.listening)
    .slice(0, n.chokaiQ)
    .map(l => ({q: l.question, section: 'listen' as const, lines: l.lines.map(x => x.text), kind: '聴解'}));

  if (level === 'N3')
    return [
      {id: 'p1', name: '言語知識（文字・語彙）', minutes: 30, items: vocab},
      {id: 'p2', name: '言語知識（文法）・読解', minutes: 70, items: [...grammar, ...reading]},
      {id: 'p3', name: '聴解', minutes: 40, items: listening},
    ];
  const mins = level === 'N1' ? [110, 55] : [105, 50];
  return [
    {id: 'p1', name: '言語知識（文字・語彙・文法）・読解', minutes: mins[0], items: [...vocab, ...grammar, ...reading]},
    {id: 'p2', name: '聴解', minutes: mins[1], items: listening},
  ];
}

/** Điểm ước tính mỗi phần = tỉ lệ đúng × 60 (JLPT thật dùng điểm quy đổi theo độ khó). */
export function scoreParts(parts: Part[], answers: Record<string, string>) {
  const acc: Record<ScoreKey, [number, number]> = {gengo: [0, 0], dokkai: [0, 0], chokai: [0, 0]};
  parts.forEach(p =>
    p.items.forEach((it, i) => {
      const k = scoreKeyOf(it);
      acc[k][1]++;
      if (answers[`${p.id}:${i}`] === it.q.options[0]) acc[k][0]++;
    }),
  );
  const scores = Object.fromEntries(
    (Object.keys(acc) as ScoreKey[]).map(k => [k, acc[k][1] ? Math.round((acc[k][0] / acc[k][1]) * 60) : null]),
  ) as Record<ScoreKey, number | null>;
  return {acc, scores};
}
