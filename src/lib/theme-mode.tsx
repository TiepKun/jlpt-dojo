'use client';

import {createContext, useContext, useEffect, useState} from 'react';
import type {ReactNode} from 'react';

export type ThemeMode = 'system' | 'light' | 'dark';
import {THEME_KEY} from './theme-boot';
export {THEME_KEY};

const Ctx = createContext<{mode: ThemeMode; setMode: (m: ThemeMode) => void}>({mode: 'system', setMode: () => {}});

/** Lưu lựa chọn giao diện Sáng / Tối / Theo hệ thống trên máy. */
export function useThemeModeState() {
  const [mode, setModeState] = useState<ThemeMode>('system');
  useEffect(() => {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'light' || saved === 'dark') setModeState(saved);
  }, []);
  const setMode = (m: ThemeMode) => {
    setModeState(m);
    try {
      if (m === 'system') {
        localStorage.removeItem(THEME_KEY);
        delete document.documentElement.dataset.theme;
      } else {
        localStorage.setItem(THEME_KEY, m);
        document.documentElement.dataset.theme = m;
      }
    } catch {}
  };
  return {mode, setMode};
}

export function ThemeModeProvider({value, children}: {value: {mode: ThemeMode; setMode: (m: ThemeMode) => void}; children: ReactNode}) {
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export const useThemeMode = () => useContext(Ctx);

