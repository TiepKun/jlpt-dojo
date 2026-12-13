export type Level = 'N3' | 'N2' | 'N1';
export const LEVELS: Level[] = ['N3', 'N2', 'N1'];

/** In every question the first option is the correct one; the UI shuffles them. */
export type Question = {stem: string; options: string[]; explanation?: string};

export type Vocab = {
  id: string;
  word: string;
  reading: string;
  meaning: string;
  example: string;
  exampleVi: string;
  /** Self-hosted illustration under /public/illust (irasutoya), concrete words only. */
  image?: string;
  /** Âm Hán Việt của phần kanji, viết hoa. */
  hanViet?: string;
  topic: string;
  /** Where the word was seen: "sách", "đề 7/2026"… */
  source?: string;
  /** Bộ 2500 từ N2: từ mở rộng đi kèm một từ chính. */
  related?: boolean;
  /** Bộ từ theo sách N3/N1: từ đồng nghĩa (syn), trái nghĩa (ant), liên quan (rel): [loại, từ, cách đọc, nghĩa]. */
  rel?: [string, string, string, string][];
};

export type Kanji = {
  id: string;
  char: string;
  hanViet: string;
  on: string;
  kun: string;
  meaning: string;
  words: string;
};

export type Grammar = {
  id: string;
  pattern: string;
  structure: string;
  meaning: string;
  example: string;
  exampleVi: string;
  image?: string;
  quiz: Question;
  topic: string;
};

export type Reading = {id: string; topic: string; kind?: string; text: string; questions: Question[]};

export type Listening = {
  id: string;
  topic: string;
  kind?: string;
  lines: {speaker: string; text: string}[];
  question: Question;
};

export type LevelContent = {
  vocab: Vocab[];
  kanji: Kanji[];
  grammar: Grammar[];
  reading: Reading[];
  listening: Listening[];
};

export type Section = 'vocab' | 'kanji' | 'grammar' | 'reading' | 'listen';
export const SECTION_LABEL: Record<Section, string> = {
  vocab: 'Từ vựng',
  kanji: 'Kanji',
  grammar: 'Ngữ pháp',
  reading: 'Đọc hiểu',
  listen: 'Nghe hiểu',
};

export type Topic = {id: string; name: string; image?: string};
