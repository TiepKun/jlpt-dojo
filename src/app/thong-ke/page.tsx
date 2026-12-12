'use client';

import {useEffect, useState} from 'react';
import type {CSSProperties} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Icon} from '@astryxdesign/core/Icon';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Table, proportional} from '@astryxdesign/core/Table';
import type {TableColumn} from '@astryxdesign/core/Table';
import {StopIcon} from '@heroicons/react/24/solid';
import {Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis} from 'recharts';
import {Page} from '@/components/Page';
import {BadgeShelf, LoginCalendar} from '@/components/LoginCalendar';
import {useProgress} from '@/lib/progress';
import type {Progress} from '@/lib/progress';
import {getContent} from '@/lib/content';
import {isDue, localDate} from '@/lib/srs';
import {LEVELS, SECTION_LABEL} from '@/lib/types';
import type {Level, Section} from '@/lib/types';

const CHART_GRID = 'var(--color-border, rgba(5, 54, 89, 0.1))';
const CHART_LABEL = 'var(--color-text-secondary, #445564)';
const OK_COLOR = 'var(--color-data-categorical-blue, #0171E3)';
const WRONG_COLOR = 'var(--color-data-neutral, #8494A3)';
const AXIS_TICK = {fontSize: 'var(--font-size-sm, 12px)', fill: CHART_LABEL};
const DAYS = 30;
const MASTERED = 21; // khoảng ôn ≥ 21 ngày = đã thuộc

type Deck = 'vocab' | 'kanji' | 'grammar';
const DECKS: Deck[] = ['vocab', 'kanji', 'grammar'];

function deckStats(p: Progress, level: Level, deck: Deck) {
  const items = getContent(level)[deck];
  let seen = 0;
  let mastered = 0;
  let due = 0;
  for (const it of items) {
    const c = p.cards[it.id];
    if (c) {
      seen++;
      if (c.interval >= MASTERED) mastered++;
      if (isDue(c)) due++;
    }
  }
  return {total: items.length, seen, mastered, due};
}

function accuracy(p: Progress, level: Level, s?: Section): [number, number] {
  const keys = s ? [`${level}:${s}`] : (Object.keys(SECTION_LABEL) as Section[]).map(x => `${level}:${x}`);
  return keys.reduce<[number, number]>((acc, k) => {
    const v = p.score[k];
    return v ? [acc[0] + v[0], acc[1] + v[1]] : acc;
  }, [0, 0]);
}

const percent = ([a, b]: [number, number]) => (b ? Math.round((a / b) * 100) : 0);

function LegendDot({color, label}: {color: string; label: string}) {
  const dotStyle: CSSProperties = {color};
  return (
    <HStack gap={2} vAlign="center">
      <Icon icon={StopIcon} size="xsm" style={dotStyle} />
      <Text type="supporting" color="secondary">
        {label}
      </Text>
    </HStack>
  );
}

function Tile({value, label}: {value: string | number; label: string}) {
  return (
    <Card variant="muted">
      <VStack gap={0.5}>
        <Text type="display-2" hasTabularNumbers>
          {value}
        </Text>
        <Text type="supporting">{label}</Text>
      </VStack>
    </Card>
  );
}

type DayRow = {day: string; label: string; ok: number; wrong: number};

function ActivityChart({data}: {data: DayRow[]}) {
  return (
    <VStack gap={3}>
      <ResponsiveContainer width="100%" height={220} dir="ltr">
        <BarChart data={data} margin={{top: 8, right: 4, left: 4, bottom: 4}}>
          <CartesianGrid horizontal vertical={false} stroke={CHART_GRID} />
          <XAxis dataKey="label" tick={AXIS_TICK} axisLine={false} tickLine={false} interval={4} />
          <YAxis tick={AXIS_TICK} axisLine={false} tickLine={false} width={32} allowDecimals={false} />
          <Tooltip
            cursor={{fill: CHART_GRID}}
            formatter={(v, name) => [v, name === 'ok' ? 'Đúng / nhớ' : 'Sai / quên']}
            labelFormatter={l => `Ngày ${l}`}
          />
          <Bar dataKey="ok" stackId="a" fill={OK_COLOR} isAnimationActive={false} />
          <Bar dataKey="wrong" stackId="a" fill={WRONG_COLOR} isAnimationActive={false} />
        </BarChart>
      </ResponsiveContainer>
      <HStack gap={4} vAlign="center" wrap="wrap">
        <LegendDot color={OK_COLOR} label="Đúng / nhớ" />
        <LegendDot color={WRONG_COLOR} label="Sai / quên" />
      </HStack>
    </VStack>
  );
}

interface LevelRow extends Record<string, unknown> {
  level: Level;
  vocab: string;
  kanji: string;
  grammar: string;
  due: number;
  acc: string;
}

const LEVEL_COLUMNS: TableColumn<LevelRow>[] = [
  {key: 'level', header: 'Cấp', width: proportional(1, {minWidth: 60})},
  {key: 'vocab', header: 'Từ vựng', width: proportional(1, {minWidth: 100})},
  {key: 'kanji', header: 'Kanji', width: proportional(1, {minWidth: 90})},
  {key: 'grammar', header: 'Ngữ pháp', width: proportional(1, {minWidth: 90})},
  {key: 'due', header: 'Đến hạn', width: proportional(1, {minWidth: 80})},
  {key: 'acc', header: 'Tỉ lệ đúng', width: proportional(1, {minWidth: 90})},
];

export default function StatsPage() {
  const {p} = useProgress();
  // Ngày tháng tính theo giờ máy người học, chỉ sau khi trang đã chạy trên trình duyệt.
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const days: DayRow[] = Array.from({length: DAYS}, (_, i) => {
    const day = ready ? localDate(i - DAYS + 1) : '0000-00-00';
    const [a, b] = p.days?.[day] ?? [0, 0];
    return {day, label: `${Number(day.slice(8))}/${Number(day.slice(5, 7))}`, ok: a, wrong: b - a};
  });
  const month = days.reduce<[number, number]>((s, d) => [s[0] + d.ok, s[1] + d.ok + d.wrong], [0, 0]);
  const activeDays = days.filter(d => d.ok + d.wrong > 0).length;
  const totalSeen = Object.keys(p.cards).length;
  const totalMastered = Object.values(p.cards).filter(c => c.interval >= MASTERED).length;

  const rows: LevelRow[] = LEVELS.map(l => {
    const s = DECKS.map(d => deckStats(p, l, d));
    const fmt = (x: (typeof s)[number]) => `${x.seen}/${x.total}`;
    const acc = accuracy(p, l);
    return {
      level: l,
      vocab: fmt(s[0]),
      kanji: fmt(s[1]),
      grammar: fmt(s[2]),
      due: s.reduce((n, x) => n + x.due, 0),
      acc: acc[1] ? `${percent(acc)}% (${acc[1]} câu)` : '–',
    };
  });

  return (
    <Page title="Thống kê học tập" lead="Số liệu lấy từ tiến độ trên máy này, và từ tài khoản nếu bạn đã đăng nhập.">
      <Grid columns={{minWidth: 360, max: 2}} gap={6}>
        <VStack gap={6}>
          <Grid columns={{minWidth: 160}} gap={2}>
            <Tile value={p.streak} label={`ngày học liên tiếp (dài nhất ${Math.max(p.bestStreak ?? 0, p.streak)})`} />
            <Tile value={totalSeen} label={`thẻ đã học, ${totalMastered} thẻ đã thuộc`} />
            <Tile value={month[1]} label={`lượt trả lời trong ${DAYS} ngày, ${activeDays} ngày có học`} />
            <Tile value={month[1] ? `${percent(month)}%` : '–'} label={`tỉ lệ đúng trong ${DAYS} ngày`} />
          </Grid>

          <VStack gap={3}>
            <HStack hAlign="between" vAlign="center" gap={3} wrap="wrap">
              <Heading level={2}>Hoạt động {DAYS} ngày qua</Heading>
              <Text type="supporting" color="secondary">
                Mỗi lần chấm thẻ hoặc trả lời một câu là một lượt
              </Text>
            </HStack>
            <ActivityChart data={days} />
          </VStack>
        </VStack>
        <LoginCalendar />
      </Grid>

      <Grid columns={{minWidth: 320}} gap={6}>
        <VStack gap={3}>
          <Heading level={2}>Thẻ ghi nhớ {p.level}</Heading>
          {DECKS.map(d => {
            const s = deckStats(p, p.level, d);
            return (
              <VStack key={d} gap={1}>
                <ProgressBar
                  label={SECTION_LABEL[d]}
                  value={s.seen}
                  max={Math.max(1, s.total)}
                  hasValueLabel
                  formatValueLabel={() => `${s.seen}/${s.total}`}
                />
                <Text type="supporting" color="secondary">
                  {s.mastered} đã thuộc · {s.due} đến hạn hôm nay · {s.total - s.seen} chưa học
                </Text>
              </VStack>
            );
          })}
        </VStack>
        <VStack gap={3}>
          <Heading level={2}>Tỉ lệ đúng {p.level} theo phần</Heading>
          {(Object.keys(SECTION_LABEL) as Section[]).map(s => {
            const a = accuracy(p, p.level, s);
            return (
              <ProgressBar
                key={s}
                label={SECTION_LABEL[s]}
                value={percent(a)}
                hasValueLabel
                variant={!a[1] ? 'neutral' : percent(a) >= 70 ? 'success' : percent(a) >= 50 ? 'warning' : 'error'}
                formatValueLabel={v => (a[1] ? `${v}% (${a[0]}/${a[1]})` : 'chưa làm')}
              />
            );
          })}
        </VStack>
      </Grid>

      <BadgeShelf />

      <VStack gap={3}>
        <Heading level={2}>So sánh các cấp độ</Heading>
        <Table<LevelRow> data={rows} columns={LEVEL_COLUMNS} idKey="level" density="balanced" dividers="rows" />
      </VStack>
    </Page>
  );
}
