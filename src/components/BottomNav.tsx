'use client';

import {usePathname} from 'next/navigation';
import {Link} from '@astryxdesign/core/Link';
import {Icon} from '@astryxdesign/core/Icon';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {
  HomeIcon,
  LanguageIcon,
  PuzzlePieceIcon,
  ClockIcon,
  Bars3Icon,
} from '@heroicons/react/24/outline';

/** Thanh điều hướng dưới cùng, chỉ hiện trên điện thoại (dưới 768px). */
const ITEMS = [
  {href: '/', label: 'Tổng quan', icon: HomeIcon},
  {href: '/tu-vung', label: 'Từ vựng', icon: LanguageIcon},
  {href: '/ngu-phap', label: 'Ngữ pháp', icon: PuzzlePieceIcon},
  {href: '/thi-thu', label: 'Thi thử', icon: ClockIcon},
];

/** Chiều cao thanh (token): 12 + 4 bước spacing. */
export const BOTTOM_NAV_HEIGHT = 'calc(var(--spacing-12) + var(--spacing-4))';

function Item({label, icon, isActive}: {label: string; icon: typeof HomeIcon; isActive: boolean}) {
  return (
    <VStack gap={0.5} hAlign="center" style={{minHeight: 'var(--spacing-12)', justifyContent: 'center'}}>
      <Icon icon={icon} size="md" color={isActive ? 'accent' : 'secondary'} />
      <Text size="2xs" weight={isActive ? 'semibold' : 'normal'} color={isActive ? 'accent' : 'secondary'}>
        {label}
      </Text>
    </VStack>
  );
}

export function BottomNav({onMore}: {onMore: () => void}) {
  const path = usePathname();
  return (
    <HStack
      role="navigation"
      aria-label="Điều hướng nhanh"
      gap={0}
      style={{
        position: 'fixed',
        left: 0,
        right: 0,
        bottom: 0,
        zIndex: 800,
        height: `calc(${BOTTOM_NAV_HEIGHT} + env(safe-area-inset-bottom))`,
        paddingBottom: 'env(safe-area-inset-bottom)',
        background: 'var(--color-background-card)',
        borderTop: 'var(--border-width) solid var(--color-border)',
        justifyContent: 'space-around',
        alignItems: 'center',
      }}>
      {ITEMS.map(it => (
        <Link key={it.href} href={it.href} color="inherit" display="block" label={it.label}>
          <Item label={it.label} icon={it.icon} isActive={path === it.href} />
        </Link>
      ))}
      <Link onClick={onMore} color="inherit" display="block" label="Mở menu: Kanji, Đọc hiểu, Nghe hiểu, Thống kê…">
        <Item label="Thêm" icon={Bars3Icon} isActive={false} />
      </Link>
    </HStack>
  );
}
