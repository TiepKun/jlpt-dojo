import type {Metadata, Viewport} from 'next';
import './globals.css';
import {Providers} from './providers';
import {THEME_BOOT} from '@/lib/theme-boot';

export const metadata: Metadata = {
  title: 'JLPT Dōjō',
  description: 'Học JLPT N3, N2, N1: từ vựng, kanji, ngữ pháp, đọc hiểu, nghe hiểu và thi thử.',
  applicationName: 'JLPT Dōjō',
  appleWebApp: {capable: true, title: 'JLPT Dōjō', statusBarStyle: 'default'},
  icons: {icon: '/icon-192.png', apple: '/apple-touch-icon.png'},
};

// Điện thoại: vừa khung màn hình, dùng được vùng tai thỏ (safe-area) cho thanh dưới.
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
  themeColor: [
    {media: '(prefers-color-scheme: light)', color: '#ffffff'},
    {media: '(prefers-color-scheme: dark)', color: '#121212'},
  ],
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
