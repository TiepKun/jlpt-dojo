'use client';

import {useIsPhone} from '@/lib/use-phone';
import {useEffect, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Divider} from '@astryxdesign/core/Divider';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {Card} from '@astryxdesign/core/Card';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Quiz} from './Quiz';
import {BearSummary, BearToast, Choice, ItemContext, ReviewList, fmtTime, useCountdown} from './ExamKit';
import type {ExamItem} from './ExamKit';
import {useProgress} from '@/lib/progress';

const MINS = ['5', '10', '20', '30'];

/**
 * Bộ câu trắc nghiệm, hai kiểu:
 * - Hiện đáp án ngay: trả lời câu nào, gấu chấm và giải thích câu đó.
 * - Tính giờ: làm hết rồi nộp (hoặc hết giờ), gấu tổng kết và giải thích từng câu.
 */
export function QuizSet({make, deps = []}: {make: () => ExamItem[]; deps?: unknown[]}) {
  const isPhone = useIsPhone();
  const {record} = useProgress();
  const [items, setItems] = useState<ExamItem[]>([]);
  const [round, setRound] = useState(0);
  const [mode, setMode] = useState('instant');
  const [mins, setMins] = useState('10');
  const [phase, setPhase] = useState<'ready' | 'running' | 'done'>('ready');
  const [answers, setAnswers] = useState<Record<number, string>>({});
  const [score, setScore] = useState<[number, number]>([0, 0]);

  useEffect(() => {
    setItems(make());
    setAnswers({});
    setScore([0, 0]);
    setPhase('ready');
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round, ...deps]);

  const finish = () => {
    items.forEach((it, i) => record(it.section, answers[i] === it.q.options[0]));
    setPhase('done');
  };
  const {left, warn} = useCountdown(Number(mins) * 60, mode === 'timed' && phase === 'running', finish);

  const showCtx = (i: number) => {
    const it = items[i];
    return (it.passage || it.lines) && (i === 0 || items[i - 1].passage !== it.passage || items[i - 1].lines !== it.lines);
  };

  const header = (
    <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
      <SegmentedControl
        label="Kiểu làm bài"
        value={mode}
        onChange={v => {
          setMode(v);
          setRound(r => r + 1);
        }}>
        <SegmentedControlItem value="instant" label={isPhone ? 'Đáp án ngay' : 'Hiện đáp án ngay'} />
        <SegmentedControlItem value="timed" label={isPhone ? 'Tính giờ' : 'Kiểm tra tính giờ'} />
      </SegmentedControl>
      <Button label="Đổi bộ câu khác" variant="ghost" onClick={() => setRound(r => r + 1)} />
    </HStack>
  );

  if (mode === 'instant')
    return (
      <VStack gap={4}>
        {header}
        <Text type="supporting" color="secondary" hasTabularNumbers>
          Đúng {score[0]}/{score[1]} · {items.length} câu
        </Text>
        {items.map((it, i) => (
          <VStack key={`${round}-${i}`} gap={4}>
            {i > 0 && <Divider />}
            {showCtx(i) && <ItemContext it={it} />}
            <Quiz
              q={{...it.q, stem: `${i + 1}. ${it.q.stem}`}}
              onAnswer={ok => {
                record(it.section, ok);
                setScore(([a, b]) => [a + (ok ? 1 : 0), b + 1]);
              }}
            />
          </VStack>
        ))}
      </VStack>
    );

  if (phase === 'ready')
    return (
      <VStack gap={4}>
        {header}
        <Card variant="muted">
          <VStack gap={2}>
            <Text>
              {items.length} câu. Đáp án chỉ hiện khi bạn nộp bài hoặc hết giờ. Còn 10 phút thì gấu sẽ nhắc.
            </Text>
            <HStack gap={2} vAlign="center" wrap="wrap">
              <SegmentedControl label="Thời gian (phút)" value={mins} onChange={setMins} layout={isPhone ? 'fill' : undefined}>
                {MINS.map(m => (
                  <SegmentedControlItem key={m} value={m} label={isPhone ? `${m}′` : `${m} phút`} />
                ))}
              </SegmentedControl>
              <Button label="Bắt đầu" variant="primary" onClick={() => setPhase('running')} />
            </HStack>
          </VStack>
        </Card>
      </VStack>
    );

  if (phase === 'running')
    return (
      <VStack gap={4}>
        <HStack gap={2} vAlign="center" hAlign="between">
          <Text type="display-3" hasTabularNumbers>
            {fmtTime(left)}
          </Text>
          <Text type="supporting" color="secondary">
            Đã làm {Object.keys(answers).length}/{items.length}
          </Text>
          <Button label="Nộp bài" variant="primary" onClick={finish} />
        </HStack>
        {items.map((it, i) => (
          <VStack key={`${round}-${i}`} gap={3}>
            {i > 0 && <Divider />}
            {showCtx(i) && <ItemContext it={it} />}
            <Choice q={it.q} n={i + 1} value={answers[i]} onChange={v => setAnswers(a => ({...a, [i]: v}))} />
          </VStack>
        ))}
        <HStack hAlign="end">
          <Button label="Nộp bài" variant="primary" onClick={finish} />
        </HStack>
        <BearToast show={warn} ja="あと10分だよ！" text="Còn 10 phút làm bài. Kiểm tra lại các câu chưa làm nhé." />
      </VStack>
    );

  const right = items.filter((it, i) => answers[i] === it.q.options[0]).length;
  const blank = items.filter((_, i) => !answers[i]).length;
  return (
    <VStack gap={5}>
      <BearSummary right={right} wrong={items.length - right - blank} blank={blank} />
      <HStack>
        <Button label="Làm bộ câu khác" variant="primary" onClick={() => setRound(r => r + 1)} />
      </HStack>
      <ReviewList items={items} answers={answers} />
    </VStack>
  );
}
