'use client';

import {createContext, useCallback, useContext, useEffect, useState} from 'react';
import type {ReactNode} from 'react';
import {localDate, newCard, review} from './srs';
import type {Card, Grade} from './srs';
import type {Level, Section} from './types';

/**
 * Tiến độ của một người học. Hiện lưu trong localStorage;
 * khi nối Supabase, `load`/`persist` đọc ghi bảng `progress` theo user id.
 */
export type Progress = {
  level: Level;
  cards: Record<string, Card>;
  /** "N3:vocab" -> [đúng, tổng] */
  score: Record<string, [number, number]>;
  streak: number;
  lastDay: string;
};

const KEY = 'jlpt-dojo:v1';
const EMPTY: Progress = {level: 'N3', cards: {}, score: {}, streak: 0, lastDay: ''};

type Ctx = {
  p: Progress;
  setLevel: (l: Level) => void;
  grade: (id: string, section: Section, g: Grade) => void;
  record: (section: Section, ok: boolean) => void;
  card: (id: string) => Card;
};

const ProgressContext = createContext<Ctx | null>(null);

function touch(p: Progress): Progress {
  const today = localDate();
  if (p.lastDay === today) return p;
  const streak = p.lastDay === localDate(-1) ? p.streak + 1 : 1;
  return {...p, streak, lastDay: today};
}

function addScore(p: Progress, section: Section, ok: boolean): Progress {
  const k = `${p.level}:${section}`;
  const [a, b] = p.score[k] ?? [0, 0];
  return touch({...p, score: {...p.score, [k]: [a + (ok ? 1 : 0), b + 1]}});
}

export function ProgressProvider({children}: {children: ReactNode}) {
  const [p, setP] = useState<Progress>(EMPTY);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setP({...EMPTY, ...JSON.parse(saved)});
    } catch {}
  }, []);

  const update = useCallback((f: (p: Progress) => Progress) => {
    setP(prev => {
      const next = f(prev);
      try {
        localStorage.setItem(KEY, JSON.stringify(next));
      } catch {}
      return next;
    });
  }, []);

  const value: Ctx = {
    p,
    setLevel: level => update(x => ({...x, level})),
    grade: (id, section, g) =>
      update(x =>
        addScore({...x, cards: {...x.cards, [id]: review(x.cards[id] ?? newCard(), g)}}, section, g >= 3),
      ),
    record: (section, ok) => update(x => addScore(x, section, ok)),
    card: id => p.cards[id] ?? newCard(),
  };

  return <ProgressContext.Provider value={value}>{children}</ProgressContext.Provider>;
}

export function useProgress(): Ctx {
  const c = useContext(ProgressContext);
  if (!c) throw new Error('useProgress outside ProgressProvider');
  return c;
}

export function pct(p: Progress, section: Section): number {
  const r = p.score[`${p.level}:${section}`];
  return r && r[1] ? Math.round((r[0] / r[1]) * 100) : 0;
}
