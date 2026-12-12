import type {Metadata} from 'next';
import './globals.css';
import {Providers} from './providers';
import {THEME_BOOT} from '@/lib/theme-boot';

export const metadata: Metadata = {
  title: 'JLPT Dōjō',
  description: 'Học JLPT N3, N2, N1: từ vựng, kanji, ngữ pháp, đọc hiểu, nghe hiểu và thi thử.',
};

export default function RootLayout({children}: Readonly<{children: React.ReactNode}>) {
  return (
    <html lang="vi" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{__html: THEME_BOOT}} />
      </head>
      <body>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
