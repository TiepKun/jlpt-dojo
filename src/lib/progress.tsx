'use client';

import {createContext, useCallback, useContext, useEffect, useRef, useState} from 'react';
import type {User} from '@supabase/supabase-js';
import {supabase} from './supabase';
import type {ReactNode} from 'react';
import {localDate, newCard, review} from './srs';
import type {Card, Grade} from './srs';
import type {Level, Section} from './types';

/**
 * Tiến độ của một người học. Luôn lưu trong localStorage; khi đăng nhập,
 * đồng bộ thêm với bảng `progress` của Supabase (gộp hai bên khi đăng nhập).
 */
export type Progress = {
  level: Level;
  cards: Record<string, Card>;
  /** "N3:vocab" -> [đúng, tổng] */
  score: Record<string, [number, number]>;
  streak: number;
  lastDay: string;
  /** Nhật ký theo ngày: "2026-12-12" -> [đúng, tổng] (mọi cấp độ). */
  days: Record<string, [number, number]>;
  /** Chuỗi ngày học dài nhất. */
  bestStreak: number;
  /** Các phần hướng dẫn đã xem (đồng bộ theo tài khoản). */
  tours: Record<string, true>;
  /** Những ngày đã mở web (theo giờ máy người học). */
  visits: Record<string, true>;
};

const KEY = 'jlpt-dojo:v1';
const EMPTY: Progress = {level: 'N3', cards: {}, score: {}, streak: 0, lastDay: '', days: {}, bestStreak: 0, tours: {}, visits: {}};

type Ctx = {
  p: Progress;
  setLevel: (l: Level) => void;
  grade: (id: string, section: Section, g: Grade) => void;
  record: (section: Section, ok: boolean) => void;
  card: (id: string) => Card;
  user: User | null;
  isOwner: boolean;
  syncState: 'local' | 'syncing' | 'synced' | 'error';
  /** Đã đọc xong tiến độ trên máy và (nếu đăng nhập) trên tài khoản. */
  ready: boolean;
  markTour: (key: string) => void;
  resetTours: () => void;
};

const ProgressContext = createContext<Ctx | null>(null);

function touch(p: Progress): Progress {
  const today = localDate();
  if (p.lastDay === today) return p;
  const streak = p.lastDay === localDate(-1) ? p.streak + 1 : 1;
  return {...p, streak, lastDay: today, bestStreak: Math.max(p.bestStreak ?? 0, streak)};
}

function addScore(p: Progress, section: Section, ok: boolean): Progress {
  const k = `${p.level}:${section}`;
  const [a, b] = p.score[k] ?? [0, 0];
  const today = localDate();
  const [da, db] = p.days?.[today] ?? [0, 0];
  return touch({
    ...p,
    score: {...p.score, [k]: [a + (ok ? 1 : 0), b + 1]},
    days: {...p.days, [today]: [da + (ok ? 1 : 0), db + 1]},
  });
}

/** Gộp tiến độ trên máy và trên tài khoản: mỗi thẻ lấy bản đã ôn nhiều hơn / xa hơn. */
export function merge(a: Progress, b: Progress): Progress {
  const cards = {...a.cards};
  for (const [id, c] of Object.entries(b.cards)) {
    const x = cards[id];
    if (!x || c.due > x.due || (c.due === x.due && c.reps > x.reps)) cards[id] = c;
  }
  const score = {...a.score};
  for (const [k, v] of Object.entries(b.score)) {
    const x = score[k];
    if (!x || v[1] > x[1]) score[k] = v;
  }
  const days = {...(a.days ?? {})};
  for (const [k, v] of Object.entries(b.days ?? {})) {
    const x = days[k];
    if (!x || v[1] > x[1]) days[k] = v;
  }
  const newer = a.lastDay >= b.lastDay ? a : b;
  const tours = {...(a.tours ?? {}), ...(b.tours ?? {})};
  const visits = {...(a.visits ?? {}), ...(b.visits ?? {})};
  return {...newer, cards, score, days, tours, visits, bestStreak: Math.max(a.bestStreak ?? 0, b.bestStreak ?? 0, a.streak, b.streak), streak: Math.max(a.lastDay === newer.lastDay ? a.streak : 0, b.lastDay === newer.lastDay ? b.streak : 0)};
}

export function ProgressProvider({children}: {children: ReactNode}) {
  const [p, setP] = useState<Progress>(EMPTY);
  const [user, setUser] = useState<User | null>(null);
  const [isOwner, setIsOwner] = useState(false);
  const [syncState, setSyncState] = useState<Ctx['syncState']>('local');
  const [ready, setReady] = useState(false);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const userRef = useRef<User | null>(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(KEY);
      if (saved) setP({...EMPTY, ...JSON.parse(saved)});
    } catch {}
    if (!supabase) setReady(true);
  }, []);

  const push = useCallback((next: Progress) => {
    const u = userRef.current;
    if (!supabase || !u) return;
    if (timer.current) clearTimeout(timer.current);
    setSyncState('syncing');
    timer.current = setTimeout(async () => {
      const {error} = await supabase!
        .from('progress')
        .upsert({user_id: u.id, data: next, updated_at: new Date().toISOString()});
      setSyncState(error ? 'error' : 'synced');
    }, 1500);
  }, []);

  // Đăng nhập: tải tiến độ trên tài khoản, gộp với máy này, rồi ghi lại.
  useEffect(() => {
    if (!supabase) return;
    const onUser = async (u: User | null) => {
      userRef.current = u;
      setUser(u);
      setIsOwner(false);
      if (!u) {
        setReady(true);
        return setSyncState('local');
      }
      setSyncState('syncing');
      const [{data, error}, owner] = await Promise.all([
        supabase!.from('progress').select('data').eq('user_id', u.id).maybeSingle(),
        supabase!.from('owners').select('user_id').eq('user_id', u.id).maybeSingle(),
      ]);
      setIsOwner(!!owner.data);
      setReady(true);
      if (error) return setSyncState('error');
      setP(prev => {
        const merged = data?.data ? merge(prev, {...EMPTY, ...(data.data as Progress)}) : prev;
        try {
          localStorage.setItem(KEY, JSON.stringify(merged));
        } catch {}
        push(merged);
        return merged;
      });
    };
    supabase.auth.getSession().then(({data}) => onUser(data.session?.user ?? null));
    const {data: sub} = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'SIGNED_OUT') onUser(session?.user ?? null);
    });
    return () => sub.subscription.unsubscribe();
  }, [push]);

  const update = useCallback(
    (f: (p: Progress) => Progress) => {
      setP(prev => {
        const next = f(prev);
        try {
          localStorage.setItem(KEY, JSON.stringify(next));
        } catch {}
        push(next);
        return next;
      });
    },
    [push],
  );

  // Ghi nhận ngày mở web (sau khi đã gộp tiến độ từ tài khoản).
  useEffect(() => {
    if (!ready) return;
    const today = localDate();
    if (!p.visits?.[today]) update(x => ({...x, visits: {...(x.visits ?? {}), [today]: true}}));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ready, user]);

  const value: Ctx = {
    p,
    setLevel: level => update(x => ({...x, level})),
    grade: (id, section, g) =>
      update(x =>
        addScore({...x, cards: {...x.cards, [id]: review(x.cards[id] ?? newCard(), g)}}, section, g >= 3),
      ),
    record: (section, ok) => update(x => addScore(x, section, ok)),
    card: id => p.cards[id] ?? newCard(),
    user,
    isOwner,
    syncState,
    ready,
    markTour: key => update(x => ({...x, tours: {...(x.tours ?? {}), [key]: true}})),
    resetTours: () => update(x => ({...x, tours: {}})),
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
