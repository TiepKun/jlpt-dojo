'use client';

import type {ReactNode} from 'react';
import {Theme} from '@astryxdesign/core/theme';
import {themes, defaultThemeSlug} from '@/astryx-themes';
import {ProgressProvider} from '@/lib/progress';
import {Shell} from '@/components/Shell';

export function Providers({children}: {children: ReactNode}) {
  return (
    <Theme theme={themes[defaultThemeSlug]}>
      <ProgressProvider>
        <Shell>{children}</Shell>
      </ProgressProvider>
    </Theme>
  );
}
