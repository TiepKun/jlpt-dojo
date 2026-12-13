'use client';

import {useEffect, useMemo, useState} from 'react';
import type {ReactNode} from 'react';
import Image from 'next/image';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {ClickableCard} from '@astryxdesign/core/ClickableCard';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {StackItem} from '@astryxdesign/core/Layout';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {TextInput} from '@astryxdesign/core/TextInput';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Page} from './Page';
import {useProgress} from '@/lib/progress';
import {speakJa} from '@/lib/speech';
import type {Topic} from '@/lib/types';

export type Group<T> = {id: string; name: string; image?: string; items: T[]};

const FALLBACK = new Set(['dong-tu', 'tinh-tu', 'pho-tu', 'khai-niem', 'khac']);
const CHUNK = 50;

/** Gom mục theo chủ đề; nhóm "theo loại từ" quá dài thì chia thành phần 1, 2, 3… */
export function groupByTopic<T extends {topic: string}>(items: T[], topics: Topic[]): Group<T>[] {
  const out: Group<T>[] = [];
  for (const t of topics) {
    const list = items.filter(i => i.topic === t.id);
    if (!list.length) continue;
    if (FALLBACK.has(t.id) && list.length > CHUNK * 1.4) {
      const n = Math.ceil(list.length / CHUNK);
      for (let k = 0; k < n; k++) {
        const part = list.slice(Math.floor((k * list.length) / n), Math.floor(((k + 1) * list.length) / n));
        out.push({id: `${t.id}~${k + 1}`, name: `${t.name} ${k + 1}`, image: t.image, items: part});
      }
    } else out.push({id: t.id, name: t.name, image: t.image, items: list});
  }
  return out;
}

/** Lưới thẻ chủ đề; bấm một thẻ để mở. */
export function TopicGrid<T extends {id: string}>({
  groups,
  onOpen,
  unit,
  showProgress = true,
}: {
  groups: Group<T>[];
  onOpen: (id: string) => void;
  unit: string;
  showProgress?: boolean;
}) {
  const {p} = useProgress();
  return (
    <VStack gap={3}>
      {groups.map((g, n) => {
        const seen = g.items.filter(i => p.cards[i.id]).length;
        return (
          <ClickableCard key={g.id} label={`Mở chủ đề ${g.name}`} onClick={() => onOpen(g.id)} elevation="low" padding={3}>
            <HStack gap={4} vAlign="center">
              {g.image ? (
                <Image src={g.image} alt="" width={88} height={88} unoptimized style={{objectFit: 'contain', flexShrink: 0}} />
              ) : (
                <Text type="display-2" color="secondary">
                  {n + 1}
                </Text>
              )}
              <StackItem size="fill">
              <VStack gap={1.5}>
                <Heading level={3}>{g.name}</Heading>
                <Text type="supporting" color="secondary">
                  {g.items.length} {unit}
                  {showProgress ? ` · đã học ${seen}/${g.items.length}` : ''}
                </Text>
                {showProgress && (
                  <ProgressBar label={`Tiến độ ${g.name}`} isLabelHidden value={seen} max={Math.max(1, g.items.length)} />
                )}
              </VStack>
              </StackItem>
            </HStack>
          </ClickableCard>
        );
      })}
    </VStack>
  );
}

/** Trang có danh sách chủ đề và phần chi tiết của chủ đề đang mở. */
export function TopicPage<T extends {id: string}>({
  title,
  lead,
  groups,
  unit,
  showProgress,
  search,
  renderTopic,
  header,
}: {
  /** Phần đặt trên ô tìm kiếm của trang danh sách, ví dụ nút chọn bộ từ. */
  header?: ReactNode;
  title: string;
  lead: string;
  groups: Group<T>[];
  unit: string;
  showProgress?: boolean;
  /** Ô tìm kiếm trên trang danh sách: trả về phần kết quả, hoặc null khi ô trống. */
  search?: (q: string) => ReactNode | null;
  renderTopic: (g: Group<T>) => ReactNode;
}) {
  const {p} = useProgress();
  const [open, setOpen] = useState<string | null>(null);
  const [q, setQ] = useState('');
  useEffect(() => setOpen(null), [p.level]);
  const g = groups.find(x => x.id === open);
  if (g) {
    return (
      <Page title={g.name} lead={`${title} · ${g.items.length} ${unit}`}>
        <HStack>
          <Button label="← Tất cả chủ đề" variant="ghost" onClick={() => setOpen(null)} />
        </HStack>
        {renderTopic(g)}
      </Page>
    );
  }
  const found = search && q.trim() ? search(q.trim().toLowerCase()) : null;
  return (
    <Page title={title} lead={lead}>
      {header}
      {search && (
        <TextInput
          type="search"
          label="Tìm nhanh"
          placeholder="Gõ chữ Nhật, cách đọc, âm Hán Việt hoặc nghĩa"
          value={q}
          onChange={setQ}
          hasClear
          startIcon="search"
        />
      )}
      {found ?? <TopicGrid groups={groups} onOpen={setOpen} unit={unit} showProgress={showProgress} />}
    </Page>
  );
}

/** Chọn giữa xem dạng ô và học bằng thẻ. */
export function ModeSwitch({value, onChange, modes}: {value: string; onChange: (v: string) => void; modes: [string, string][]}) {
  return (
    <SegmentedControl label="Cách học" value={value} onChange={onChange}>
      {modes.map(([v, l]) => (
        <SegmentedControlItem key={v} value={v} label={l} />
      ))}
    </SegmentedControl>
  );
}

/** Một ô: bên trái là ảnh và phần chính, bên phải là ví dụ. */
export function SplitCell({
  image,
  left,
  example,
  exampleVi,
}: {
  image?: string;
  left: ReactNode;
  example: string;
  exampleVi: string;
}) {
  return (
    <Card padding={4}>
      <Grid columns={{minWidth: 180}} gap={4}>
        <HStack gap={3} vAlign="start">
          {image && <Image src={image} alt="" width={72} height={72} unoptimized style={{objectFit: 'contain', flexShrink: 0}} />}
          <VStack gap={0.5}>{left}</VStack>
        </HStack>
        <VStack gap={1}>
          <Text type="supporting" color="secondary">
            Ví dụ
          </Text>
          <Text>{example}</Text>
          <Text color="secondary">{exampleVi}</Text>
          <HStack>
            <Button label="Nghe ví dụ" variant="ghost" size="sm" onClick={() => speakJa([example])} />
          </HStack>
        </VStack>
      </Grid>
    </Card>
  );
}

export function useMemoGroups<T extends {topic: string}>(items: T[], topics: Topic[]) {
  return useMemo(() => groupByTopic(items, topics), [items, topics]);
}

/** Tên tiếng Việt của các dạng bài đọc / nghe trong đề JLPT. */
export const KIND_VI: Record<string, string> = {
  '内容理解（短文）': 'Hiểu nội dung – đoạn ngắn',
  '内容理解（中文）': 'Hiểu nội dung – đoạn vừa',
  '内容理解（長文）': 'Hiểu nội dung – đoạn dài',
  '内容理解（長文の一部）': 'Hiểu nội dung – đoạn dài',
  '統合理解': 'Hiểu tổng hợp (so sánh 2 bài/ý kiến)',
  '主張理解（長文）': 'Hiểu quan điểm – đoạn dài',
  '主張理解（長文の一部）': 'Hiểu quan điểm – đoạn dài',
  '情報検索': 'Tìm thông tin',
  '課題理解': 'Hiểu vấn đề (việc phải làm)',
  'ポイント理解': 'Hiểu điểm chính (lý do, chi tiết)',
  '概要理解': 'Hiểu khái quát (ý chính)',
  '発話表現': 'Diễn đạt bằng lời (chọn câu nói)',
  '即時応答': 'Phản xạ tức thì (đáp lại một câu)',
};

/** Gom bài theo dạng đề (kind), theo thứ tự xuất hiện trong KIND_VI. */
export function groupByKind<T extends {kind?: string}>(items: T[]): Group<T>[] {
  const norm = (k?: string) => (k ?? '').replace('（長文の一部）', '（長文）');
  const order = [...new Set(Object.keys(KIND_VI).map(norm))];
  return order
    .map(k => ({id: `kind:${k}`, name: `${k} · ${KIND_VI[k]}`, items: items.filter(i => norm(i.kind) === k)}))
    .filter(g => g.items.length);
}

/** Chọn xem bài theo chủ đề hay theo dạng đề. */
export function useGroupBy<T extends {topic: string; kind?: string}>(items: T[], topics: Topic[]) {
  const [by, setBy] = useState('topic');
  const groups = useMemo(() => (by === 'kind' ? groupByKind(items) : groupByTopic(items, topics)), [by, items, topics]);
  const header = (
    <SegmentedControl label="Xếp bài" value={by} onChange={setBy}>
      <SegmentedControlItem value="topic" label="Theo chủ đề" />
      <SegmentedControlItem value="kind" label="Theo dạng đề" />
    </SegmentedControl>
  );
  return {groups, header};
}
