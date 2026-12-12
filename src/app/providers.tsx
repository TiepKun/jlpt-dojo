'use client';

import type {ReactNode} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {themes, defaultThemeSlug} from '@/astryx-themes';
import {ProgressProvider} from '@/lib/progress';
import {ThemeModeProvider, useThemeModeState} from '@/lib/theme-mode';
import {Shell} from '@/components/Shell';

export function Providers({children}: {children: ReactNode}) {
  const tm = useThemeModeState();
  return (
    <ThemeModeProvider value={tm}>
      <Theme theme={themes[defaultThemeSlug]} mode={tm.mode}>
        <ProgressProvider>
          <Shell>{children}</Shell>
        </ProgressProvider>
      </Theme>
    </ThemeModeProvider>
  );
}
