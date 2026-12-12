'use client';

import {useIsPhone} from '@/lib/use-phone';
import {BOTTOM_NAV_HEIGHT} from './BottomNav';
import {useEffect, useRef, useState} from 'react';
import type {ReactNode} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Badge} from '@astryxdesign/core/Badge';
import {Divider} from '@astryxdesign/core/Divider';
import {Bear, BearSays} from './Bear';
import {AudioBar} from './AudioBar';
import {shuffle} from '@/lib/content';
import type {Question, Section} from '@/lib/types';

/** Một câu trong đề có tính giờ. */
export type ExamItem = {
  q: Question;
  section: Section;
  /** Đoạn văn đọc hiểu (hiện ở câu đầu của bài). */
  passage?: string;
  /** Lời thoại nghe hiểu. */
  lines?: string[];
  /** Nhãn dạng câu, ví dụ 漢字読み. */
  kind?: string;
};

export const fmtTime = (s: number) => {
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, '0');
  return h ? `${h}:${String(m).padStart(2, '0')}:${ss}` : `${String(m).padStart(2, '0')}:${ss}`;
};

/** Đếm ngược; gọi onEnd đúng một lần khi hết giờ; báo khi còn 10 phút. */
export function useCountdown(seconds: number, running: boolean, onEnd: () => void) {
  const [left, setLeft] = useState(seconds);
  const [warn, setWarn] = useState(false);
  const endRef = useRef(onEnd);
  endRef.current = onEnd;
  const deadline = useRef(0);
  useEffect(() => {
    setLeft(seconds);
    setWarn(false);
  }, [seconds]);
  useEffect(() => {
    if (!running) return;
    deadline.current = Date.now() + left * 1000;
    let warned = left <= 600;
    let ended = false;
    const t = setInterval(() => {
      const l = Math.max(0, Math.round((deadline.current - Date.now()) / 1000));
      setLeft(l);
      if (!warned && l <= 600) {
        warned = true;
        setWarn(true);
        setTimeout(() => setWarn(false), 12000);
      }
      if (l <= 0 && !ended) {
        ended = true;
        clearInterval(t);
        endRef.current();
      }
    }, 500);
    return () => clearInterval(t);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, seconds]);
  return {left, warn};
}

/** Gấu nhắc giờ, nổi ở góc dưới màn hình. */
export function BearToast({show, ja, text}: {show: boolean; ja: string; text: string}) {
  const isPhone = useIsPhone();
  if (!show) return null;
  return (
    <VStack role="status" aria-live="assertive" style={{position: 'fixed', right: isPhone ? 'var(--spacing-3)' : 'var(--spacing-6)', bottom: isPhone ? `calc(${BOTTOM_NAV_HEIGHT} + var(--spacing-4) + env(safe-area-inset-bottom))` : 'var(--spacing-6)', zIndex: 900, maxWidth: 'min(90vw, 22rem)'}}>
      <Card elevation="high" padding={3}>
        <BearSays mood="talk" ja={ja} size={56}>
          <Text>{text}</Text>
        </BearSays>
      </Card>
    </VStack>
  );
}

/** Phương án khi làm bài có tính giờ: chỉ đánh dấu lựa chọn, chưa cho biết đúng sai. Có thể đổi đáp án. */
export function Choice({q, value, onChange, n}: {q: Question; value?: string; onChange: (v: string) => void; n?: number}) {
  const [opts, setOpts] = useState(q.options);
  useEffect(() => setOpts(shuffle(q.options)), [q]);
  return (
    <VStack gap={2}>
      {q.stem.split('\n').map((line, i) => (
        <Text key={i} type="large">
          {i === 0 && n ? `${n}. ` : ''}
          {line}
        </Text>
      ))}
      <Grid columns={{minWidth: 200}} gap={1.5}>
        {opts.map((o, i) => (
          <Button key={o} label={`${i + 1}　${o}`} variant={value === o ? 'primary' : 'secondary'} onClick={() => onChange(o)} />
        ))}
      </Grid>
    </VStack>
  );
}

/** Phần đi kèm câu hỏi: đoạn văn hoặc thanh phát hội thoại. */
export function ItemContext({it}: {it: ExamItem}) {
  return (
    <>
      {it.passage && (
        <Card variant="muted" padding={5}>
          <Text type="large">{it.passage}</Text>
        </Card>
      )}
      {it.lines && <AudioBar lines={it.lines} label="Đoạn hội thoại" />}
    </>
  );
}

/** Xem lại một câu sau khi hết giờ: đáp án của bạn, đáp án đúng, gấu giải thích. */
export function ReviewItem({it, picked, n}: {it: ExamItem; picked?: string; n: number}) {
  const right = it.q.options[0];
  const ok = picked === right;
  return (
    <VStack gap={2}>
      {it.kind && (
        <HStack>
          <Badge label={it.kind} />
        </HStack>
      )}
      {it.q.stem.split('\n').map((line, i) => (
        <Text key={i} type="large">
          {i === 0 ? `${n}. ` : ''}
          {line}
        </Text>
      ))}
      <BearSays mood={ok ? 'happy' : 'sad'} ja={ok ? '正解！' : picked ? '不正解…' : '未回答…'} size={52}>
        <Text weight="semibold">
          {ok ? `Bạn chọn đúng: ${right}` : `${picked ? `Bạn chọn: ${picked}` : 'Bạn chưa trả lời'}. Đáp án đúng: ${right}`}
        </Text>
        {(it.q.explanation ?? '')
          .split('\n')
          .filter(Boolean)
          .map((line, i) => (
            <Text key={i}>{line}</Text>
          ))}
      </BearSays>
    </VStack>
  );
}

/** Danh sách câu xem lại, có thể lọc chỉ câu sai. */
export function ReviewList({items, answers}: {items: ExamItem[]; answers: Record<number, string>}) {
  const [onlyWrong, setOnlyWrong] = useState(false);
  const shown = items.map((it, i) => ({it, i})).filter(({it, i}) => !onlyWrong || answers[i] !== it.q.options[0]);
  return (
    <VStack gap={4}>
      <HStack gap={1}>
        <Button label="Tất cả câu" variant={onlyWrong ? 'secondary' : 'primary'} size="sm" onClick={() => setOnlyWrong(false)} />
        <Button label="Chỉ câu sai" variant={onlyWrong ? 'primary' : 'secondary'} size="sm" onClick={() => setOnlyWrong(true)} />
      </HStack>
      {shown.map(({it, i}, k) => (
        <VStack key={i} gap={3}>
          {k > 0 && <Divider />}
          {(it.passage || it.lines) && (i === 0 || items[i - 1].passage !== it.passage || items[i - 1].lines !== it.lines) && <ItemContext it={it} />}
          <ReviewItem it={it} picked={answers[i]} n={i + 1} />
        </VStack>
      ))}
    </VStack>
  );
}

/** Gấu tổng kết: số câu đúng, sai, chưa làm. */
export function BearSummary({right, wrong, blank, children}: {right: number; wrong: number; blank: number; children?: ReactNode}) {
  const total = right + wrong + blank;
  const good = total > 0 && right / total >= 0.6;
  return (
    <HStack gap={3} vAlign="start">
      <Bear mood={good ? 'happy' : 'sad'} size={88} />
      <Card variant={good ? 'green' : 'orange'} padding={4}>
        <VStack gap={1}>
          <Text type="large" weight="semibold">
            {good ? 'お疲れさま！よくがんばったね！' : 'お疲れさま！一緒に復習しよう！'}
          </Text>
          <Text>
            Đúng {right} câu · Sai {wrong} câu{blank ? ` · Bỏ trống ${blank} câu` : ''} · Tổng {total} câu
          </Text>
          {children}
          <Text color="secondary">Bên dưới mình giải thích từng câu, đúng và sai.</Text>
        </VStack>
      </Card>
    </HStack>
  );
}
