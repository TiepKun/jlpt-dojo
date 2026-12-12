import raw from '@/data/content.json';
import type {Level, LevelContent, Topic} from './types';

const content = raw as unknown as Record<Level, LevelContent> & {topics: {vocab: Topic[]; grammar: Topic[]}};

export const VOCAB_TOPICS: Topic[] = content.topics.vocab;
export const GRAMMAR_TOPICS: Topic[] = content.topics.grammar;
export const topicName = (list: Topic[], id: string) => list.find(t => t.id === id)?.name ?? id;

export function getContent(level: Level): LevelContent {
  return content[level];
}

export function shuffle<T>(a: readonly T[]): T[] {
  const r = a.slice();
  for (let i = r.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [r[i], r[j]] = [r[j], r[i]];
  }
  return r;
}

/** JLPT tháng 7/2027: Chủ nhật đầu tiên của tháng 7. */
export const NEXT_EXAM = new Date(2027, 6, 4);
