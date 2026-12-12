'use client';

import {useState} from 'react';
import type {ReactNode} from 'react';
import {useMediaQuery} from '@astryxdesign/core/hooks';
import {BottomNav, BOTTOM_NAV_HEIGHT} from './BottomNav';
import Link from 'next/link';
import {usePathname} from 'next/navigation';
import {AppShell} from '@astryxdesign/core/AppShell';
import {Divider} from '@astryxdesign/core/Divider';
import {SideNav, SideNavHeading, SideNavItem, SideNavSection} from '@astryxdesign/core/SideNav';
import {NavIcon} from '@astryxdesign/core/NavIcon';
import {Icon} from '@astryxdesign/core/Icon';
import {LinkProvider} from '@astryxdesign/core/Link';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {VStack} from '@astryxdesign/core/Stack';
import {
  HomeIcon,
  LanguageIcon,
  PencilSquareIcon,
  PuzzlePieceIcon,
  BookOpenIcon,
  SpeakerWaveIcon,
  ClockIcon,
  ArchiveBoxIcon,
  UserCircleIcon,
  AcademicCapIcon,
  ChartBarIcon,
  LightBulbIcon,
  QuestionMarkCircleIcon,
} from '@heroicons/react/24/outline';
import {useProgress} from '@/lib/progress';
import {useThemeMode} from '@/lib/theme-mode';
import {Tour} from './Tour';
import type {ThemeMode} from '@/lib/theme-mode';
import {LEVELS} from '@/lib/types';
import type {Level} from '@/lib/types';

const NAV = [
  {href: '/', label: 'Tổng quan', icon: HomeIcon},
  {href: '/tu-vung', label: 'Từ vựng', icon: LanguageIcon},
  {href: '/kanji', label: 'Kanji', icon: PencilSquareIcon},
  {href: '/ngu-phap', label: 'Ngữ pháp', icon: PuzzlePieceIcon},
  {href: '/doc-hieu', label: 'Đọc hiểu', icon: BookOpenIcon},
  {href: '/nghe-hieu', label: 'Nghe hiểu', icon: SpeakerWaveIcon},
];

export function Shell({children}: {children: ReactNode}) {
  const path = usePathname();
  const {p, setLevel, user} = useProgress();
  const {mode, setMode} = useThemeMode();
  // Hợp đồng responsive: >=768px giữ nguyên thanh bên; <768px thanh bên vào menu trượt (MobileNav)
  // và thêm thanh điều hướng dưới cùng (BottomNav), nút "Thêm" mở menu trượt.
  const isPhone = useMediaQuery('(max-width: 767px)');
  const [isDrawerOpen, setDrawerOpen] = useState(false);
  return (
    <LinkProvider component={Link}>
      <AppShell
        mobileNav={{isOpen: isDrawerOpen, onOpenChange: setDrawerOpen}}
        sideNav={
          <SideNav
            collapsible
            header={
              <SideNavHeading
                heading="JLPT Dōjō"
                icon={<NavIcon icon={<Icon icon={AcademicCapIcon} size="sm" />} />}
                headingHref="/"
              />
            }
            footer={
              <SideNavSection title="Kho đề" isHeaderHidden>
                <SegmentedControl label="Giao diện" layout="fill" size="sm" value={mode} onChange={v => setMode(v as ThemeMode)}>
                  <SegmentedControlItem value="light" label="Sáng" />
                  <SegmentedControlItem value="dark" label="Tối" />
                  <SegmentedControlItem value="system" label="Hệ thống" />
                </SegmentedControl>
                <SideNavItem
                  label="Kho đề"
                  icon={ArchiveBoxIcon}
                  href="/kho-de"
                  isSelected={path === '/kho-de'}
                />
                <SideNavItem
                  label="Hướng dẫn"
                  icon={QuestionMarkCircleIcon}
                  onClick={() => window.dispatchEvent(new Event('jlpt-tour'))}
                />
                <SideNavItem
                  label={user ? 'Tài khoản' : 'Đăng nhập'}
                  icon={UserCircleIcon}
                  href="/tai-khoan"
                  isSelected={path === '/tai-khoan'}
                />
              </SideNavSection>
            }>
            <VStack gap={2}>
              <SegmentedControl
                label="Cấp độ"
                layout="fill"
                value={p.level}
                onChange={v => setLevel(v as Level)}>
                {LEVELS.map(l => (
                  <SegmentedControlItem key={l} value={l} label={l} />
                ))}
              </SegmentedControl>
              <SideNavSection title="Học" isHeaderHidden>
                {NAV.map(n => (
                  <SideNavItem
                    key={n.href}
                    label={n.label}
                    icon={n.icon}
                    href={n.href}
                    isSelected={path === n.href}
                  />
                ))}
              </SideNavSection>
              <Divider />
              <SideNavSection title="Luyện thi" isHeaderHidden>
                <SideNavItem label="Thi thử" icon={ClockIcon} href="/thi-thu" isSelected={path === '/thi-thu'} />
                <SideNavItem label="Thống kê" icon={ChartBarIcon} href="/thong-ke" isSelected={path === '/thong-ke'} />
                <SideNavItem label="Tips học và thi" icon={LightBulbIcon} href="/tips" isSelected={path === '/tips'} />
              </SideNavSection>
            </VStack>
          </SideNav>
        }>
        {children}
        {isPhone && <VStack aria-hidden style={{height: `calc(${BOTTOM_NAV_HEIGHT} + var(--spacing-4) + env(safe-area-inset-bottom))`}} />}
        {isPhone && <BottomNav onMore={() => setDrawerOpen(true)} />}
        <Tour />
      </AppShell>
    </LinkProvider>
  );
}
