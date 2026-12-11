'use client';

import {useEffect, useMemo, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Page} from '@/components/Page';
import {Quiz} from '@/components/Quiz';
import {useProgress} from '@/lib/progress';
import {getContent, shuffle} from '@/lib/content';
import {speakJa} from '@/lib/speech';
import {SECTION_LABEL} from '@/lib/types';
import type {Level, Question, Section} from '@/lib/types';

type Item = {section: Section; q: Question; passage?: string; lines?: string[]};

function buildExam(level: Level): Item[] {
  const c = getContent(level);
  const items: Item[] = [];
  for (const v of shuffle(c.vocab).slice(0, 4))
    items.push({
      section: 'vocab',
      q: {stem: `「${v.word}」の読み方は？`, options: [v.reading, ...shuffle(c.vocab.filter(w => w !== v).map(w => w.reading)).slice(0, 3)]},
    });
  for (const k of shuffle(c.kanji).slice(0, 2))
    items.push({
      section: 'kanji',
      q: {stem: `「${k.char}」の意味は？`, options: [k.meaning, ...shuffle(c.kanji.filter(w => w !== k).map(w => w.meaning)).slice(0, 3)]},
    });
  for (const g of c.grammar) items.push({section: 'grammar', q: g.quiz});
  for (const r of c.reading) for (const q of r.questions) items.push({section: 'reading', q, passage: r.text});
  for (const l of c.listening) items.push({section: 'listen', q: l.question, lines: l.lines.map(x => x.text)});
  return items;
}

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function MockExamPage() {
  const {p, record} = useProgress();
  const [mins, setMins] = useState('10');
  const [exam, setExam] = useState<Item[] | null>(null);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!exam || done) return;
    const t = setInterval(() => setLeft(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [exam, done]);
  useEffect(() => {
    if (exam && !done && left <= 0) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  function finish() {
    if (!exam) return;
    exam.forEach((it, k) => record(it.section, !!ans[k]));
    setDone(true);
  }

  const bySection = useMemo(() => {
    const r: Partial<Record<Section, [number, number]>> = {};
    exam?.forEach((it, k) => {
      const [a, b] = r[it.section] ?? [0, 0];
      r[it.section] = [a + (ans[k] ? 1 : 0), b + 1];
    });
    return r;
  }, [exam, ans]);

  if (!exam)
    return (
      <Page title={`Thi thử ${p.level}`} lead="Đề trộn từ cả 5 phần, có tính giờ. Đây là bản rút gọn; đề thật N3 dài khoảng 140 phút.">
        <HStack gap={2} vAlign="end" wrap="wrap">
          <SegmentedControl label="Thời gian" value={mins} onChange={setMins}>
            {['5', '10', '20'].map(m => (
              <SegmentedControlItem key={m} value={m} label={`${m} phút`} />
            ))}
          </SegmentedControl>
          <Button
            label="Bắt đầu"
            variant="primary"
            onClick={() => {
              setExam(buildExam(p.level));
              setI(0);
              setAns({});
              setDone(false);
              setLeft(Number(mins) * 60);
            }}
          />
        </HStack>
      </Page>
    );

  if (done) {
    const total = Object.values(ans).filter(Boolean).length;
    return (
      <Page
        title={`Kết quả: ${total}/${exam.length} câu`}
        lead={total / exam.length >= 0.6 ? 'Đạt mức an toàn của bản thi thử.' : 'Chưa đạt 60%. Xem phần yếu nhất bên dưới để ôn tiếp.'}>
        <VStack gap={2}>
          {(Object.keys(bySection) as Section[]).map(s => {
            const [a, b] = bySection[s]!;
            return <ProgressBar key={s} label={SECTION_LABEL[s]} value={a} max={b} hasValueLabel formatValueLabel={(v, m) => `${v}/${m}`} />;
          })}
        </VStack>
        <HStack>
          <Button label="Làm đề khác" variant="primary" onClick={() => setExam(null)} />
        </HStack>
      </Page>
    );
  }

  const it = exam[i];
  return (
    <Page title={`Câu ${i + 1}/${exam.length}`}>
      <HStack hAlign="between" vAlign="center">
        <Badge label={SECTION_LABEL[it.section]} />
        <Text type="display-3" hasTabularNumbers>{fmt(Math.max(0, left))}</Text>
      </HStack>
      {it.passage && (
        <Card variant="muted" padding={5}>
          <Text type="large">{it.passage}</Text>
        </Card>
      )}
      {it.lines && (
        <HStack>
          <Button label="Nghe đoạn hội thoại" onClick={() => speakJa(it.lines!)} />
        </HStack>
      )}
      <Quiz key={i} q={it.q} onAnswer={ok => setAns(a => ({...a, [i]: ok}))} />
      <HStack gap={1} hAlign="end">
        {i + 1 < exam.length && <Button label="Câu tiếp" onClick={() => setI(i + 1)} />}
        <Button label="Nộp bài" variant="primary" onClick={finish} />
      </HStack>
    </Page>
  );
}
