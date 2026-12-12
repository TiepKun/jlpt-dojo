'use client';

import {useEffect, useState} from 'react';
import {Card} from '@astryxdesign/core/Card';
import {Grid} from '@astryxdesign/core/Grid';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {ChevronLeftIcon, ChevronRightIcon} from '@heroicons/react/24/outline';
import {useProgress} from '@/lib/progress';

/** Huy hiệu 12 tháng: mỗi tháng một biểu tượng mùa của Nhật và một màu riêng. */
export const MONTH_BADGES = [
  {emoji: '🎍', name: 'Năm mới', fill: 'crimson'},
  {emoji: '👹', name: 'Setsubun', fill: 'darkorange'},
  {emoji: '🎎', name: 'Hinamatsuri', fill: 'hotpink'},
  {emoji: '🌸', name: 'Hoa anh đào', fill: 'pink'},
  {emoji: '🎏', name: 'Cá chép', fill: 'deepskyblue'},
  {emoji: '☔', name: 'Mùa mưa', fill: 'mediumpurple'},
  {emoji: '🎋', name: 'Tanabata', fill: 'seagreen'},
  {emoji: '🎆', name: 'Pháo hoa', fill: 'navy'},
  {emoji: '🎑', name: 'Ngắm trăng', fill: 'goldenrod'},
  {emoji: '🍁', name: 'Lá đỏ', fill: 'orangered'},
  {emoji: '🍂', name: 'Lá vàng', fill: 'peru'},
  {emoji: '⛄', name: 'Mùa đông', fill: 'steelblue'},
];

const pad = (n: number) => String(n).padStart(2, '0');
const key = (y: number, m: number, d: number) => `${y}-${pad(m + 1)}-${pad(d)}`;
const daysIn = (y: number, m: number) => new Date(y, m + 1, 0).getDate();

/** Huy hiệu tháng (SVG). Chưa đạt thì hiện mờ. */
export function MonthBadge({month, year, earned, size = 64}: {month: number; year: number; earned: boolean; size?: number}) {
  const b = MONTH_BADGES[month];
  return (
    <svg width={size} height={size} viewBox="0 0 100 100" role="img" aria-label={`Huy hiệu tháng ${month + 1}/${year}${earned ? '' : ' (chưa đạt)'}`} style={{flexShrink: 0, filter: earned ? undefined : 'grayscale(1)', opacity: earned ? 1 : 0.35}}>
      <path d="M30 70 L22 98 L36 90 L44 100 L50 74 Z" fill={b.fill} opacity="0.85" />
      <path d="M70 70 L78 98 L64 90 L56 100 L50 74 Z" fill={b.fill} opacity="0.85" />
      <circle cx="50" cy="44" r="38" fill={b.fill} />
      <circle cx="50" cy="44" r="31" fill="white" />
      <circle cx="50" cy="44" r="31" fill="none" stroke={b.fill} strokeWidth="2" strokeDasharray="3 3" />
      <text x="50" y="47" textAnchor="middle" dominantBaseline="middle" fontSize="30">
        {b.emoji}
      </text>
      <text x="50" y="71" textAnchor="middle" fontSize="11" fontWeight="700" fill={b.fill}>
        {month + 1}月
      </text>
    </svg>
  );
}

/** Lịch đánh dấu những ngày đã vào web, và huy hiệu khi đủ cả tháng. */
export function LoginCalendar() {
  const {p} = useProgress();
  const [ym, setYm] = useState<[number, number] | null>(null);
  useEffect(() => {
    const d = new Date();
    setYm([d.getFullYear(), d.getMonth()]);
  }, []);
  if (!ym) return null;
  const [y, m] = ym;
  const visits = p.visits ?? {};
  const n = daysIn(y, m);
  const first = (new Date(y, m, 1).getDay() + 6) % 7; // tuần bắt đầu từ thứ Hai
  const visited = Array.from({length: n}, (_, i) => !!visits[key(y, m, i + 1)]);
  const count = visited.filter(Boolean).length;
  const earned = count === n;
  const now = new Date();
  const isFuture = (d: number) => new Date(y, m, d) > now;
  const move = (dm: number) => {
    const d = new Date(y, m + dm, 1);
    setYm([d.getFullYear(), d.getMonth()]);
  };
  const totalDays = Object.keys(visits).length;

  return (
    <Card>
      <VStack gap={3}>
        <HStack gap={1} vAlign="center" hAlign="between">
          <IconButton label="Tháng trước" icon={<Icon icon={ChevronLeftIcon} />} variant="ghost" size="sm" onClick={() => move(-1)} />
          <Heading level={3}>
            Tháng {m + 1}/{y}
          </Heading>
          <IconButton label="Tháng sau" icon={<Icon icon={ChevronRightIcon} />} variant="ghost" size="sm" onClick={() => move(1)} />
        </HStack>
        <Grid columns={7} gap={0.5}>
          {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map(d => (
            <Text key={d} type="supporting" color="secondary" justify="center">
              {d}
            </Text>
          ))}
          {Array.from({length: first}, (_, i) => (
            <Text key={`e${i}`} type="supporting">
              {' '}
            </Text>
          ))}
          {visited.map((v, i) => (
            <Card key={i} variant={v ? 'green' : isFuture(i + 1) ? 'transparent' : 'muted'} padding={1}>
              <VStack gap={0} hAlign="center">
                <Text type="supporting" color={isFuture(i + 1) ? 'disabled' : 'primary'} justify="center">
                  {i + 1}
                </Text>
                <Text type="supporting" weight="semibold" justify="center">
                  {v ? '✓' : ' '}
                </Text>
              </VStack>
            </Card>
          ))}
        </Grid>
        <HStack gap={3} vAlign="center">
          <MonthBadge month={m} year={y} earned={earned} />
          <VStack gap={0.5}>
            <Text weight="semibold">
              Huy hiệu {MONTH_BADGES[m].name} {y}
            </Text>
            <Text type="supporting" color="secondary">
              {earned ? 'Đã nhận! Bạn vào học đủ cả tháng.' : `Đã vào ${count}/${n} ngày. Vào đủ cả tháng để nhận huy hiệu.`}
            </Text>
          </VStack>
        </HStack>
        <Text type="supporting" color="secondary">
          Tổng cộng {totalDays} ngày đã vào học.
        </Text>
      </VStack>
    </Card>
  );
}

/** Bộ sưu tập huy hiệu của một năm. */
export function BadgeShelf() {
  const {p} = useProgress();
  const [year, setYear] = useState<number | null>(null);
  useEffect(() => setYear(new Date().getFullYear()), []);
  if (!year) return null;
  const visits = p.visits ?? {};
  return (
    <VStack gap={3}>
      <HStack gap={1} vAlign="center">
        <IconButton label="Năm trước" icon={<Icon icon={ChevronLeftIcon} />} variant="ghost" size="sm" onClick={() => setYear(year - 1)} />
        <Heading level={2}>Huy hiệu năm {year}</Heading>
        <IconButton label="Năm sau" icon={<Icon icon={ChevronRightIcon} />} variant="ghost" size="sm" onClick={() => setYear(year + 1)} />
      </HStack>
      <Grid columns={{minWidth: 110}} gap={2}>
        {MONTH_BADGES.map((b, m) => {
          const n = daysIn(year, m);
          const c = Array.from({length: n}, (_, i) => visits[key(year, m, i + 1)]).filter(Boolean).length;
          return (
            <VStack key={m} gap={0.5} hAlign="center">
              <MonthBadge month={m} year={year} earned={c === n} size={72} />
              <Text type="supporting" justify="center">
                {b.name}
              </Text>
              <Text type="supporting" color="secondary" justify="center" hasTabularNumbers>
                {c}/{n} ngày
              </Text>
            </VStack>
          );
        })}
      </Grid>
    </VStack>
  );
}
