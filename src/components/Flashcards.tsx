'use client';

import {useEffect, useMemo, useRef, useState} from 'react';
import type {MouseEvent as ReactMouseEvent} from 'react';
import Image from 'next/image';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Badge} from '@astryxdesign/core/Badge';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {EmptyState} from '@astryxdesign/core/EmptyState';
import {usePanGesture} from '@astryxdesign/core/hooks';
import {ChevronLeftIcon, ChevronRightIcon} from '@heroicons/react/24/outline';
import {useProgress} from '@/lib/progress';
import {intervalLabel, isDue} from '@/lib/srs';
import type {Grade} from '@/lib/srs';
import {speakJa} from '@/lib/speech';
import type {Grammar, Kanji, Section, Vocab} from '@/lib/types';

type Item = Vocab | Kanji | Grammar;
const isVocab = (x: Item): x is Vocab => 'word' in x;
const isGrammar = (x: Item): x is Grammar => 'pattern' in x;

const GRADES: {g: Grade; label: string}[] = [
  {g: 1, label: 'Quên'},
  {g: 3, label: 'Khó'},
  {g: 4, label: 'Nhớ'},
  {g: 5, label: 'Dễ'},
];

const SWIPE = 110; // px kéo đủ xa thì chấm điểm
const FLICK = 700; // px/s vuốt nhanh cũng tính

const reduceMotion = () =>
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/**
 * Thẻ ghi nhớ.
 * - Bấm phần giữa thẻ: lật. Bấm mép trái / mép phải: thẻ trước / thẻ sau.
 * - Kéo thẻ sang phải: Nhớ. Kéo sang trái: Quên.
 * - Bàn phím: ← → chuyển thẻ, Space lật, 1–4 chấm điểm.
 */
export function Flashcards({items, section}: {items: Item[]; section: Section}) {
  const {p, grade, card} = useProgress();
  const ids = useMemo(() => items.map(i => i.id).join(','), [items]);
  // Thẻ đến hạn lên trước, rồi tới thẻ còn lại; thứ tự giữ nguyên trong cả buổi.
  const [deck, setDeck] = useState<string[]>([]);
  const [idx, setIdx] = useState(0);
  const [flipped, setFlipped] = useState(false);
  useEffect(() => {
    const due = items.filter(i => isDue(p.cards[i.id])).map(i => i.id);
    const rest = items.filter(i => !isDue(p.cards[i.id])).map(i => i.id);
    setDeck([...due, ...rest]);
    setIdx(0);
    setFlipped(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [ids]);

  const byId = useMemo(() => new Map(items.map(i => [i.id, i])), [items]);
  const cur = byId.get(deck[idx] ?? '');

  const moveRef = useRef<HTMLElement | null>(null);
  const dragged = useRef(false);
  const actions = useRef({go: (_d: number) => {}, onGrade: (_g: Grade) => {}});

  const go = (d: number) => {
    setIdx(i => Math.max(0, Math.min(deck.length, i + d)));
    setFlipped(false);
  };
  const onGrade = (g: Grade) => {
    if (!cur) return;
    grade(cur.id, section, g);
    // Quên: thẻ quay lại cuối buổi.
    if (g < 3) setDeck(dk => [...dk, cur.id]);
    setIdx(i => i + 1);
    setFlipped(false);
  };
  actions.current = {go, onGrade};

  const setTransform = (x: number, animate: boolean) => {
    const el = moveRef.current;
    if (!el) return;
    el.style.transition = animate && !reduceMotion() ? 'transform 220ms ease-out, opacity 220ms ease-out' : 'none';
    el.style.transform = x ? `translateX(${x}px) rotate(${x / 25}deg)` : '';
    el.style.opacity = x ? String(Math.max(0.3, 1 - Math.abs(x) / 600)) : '';
  };

  usePanGesture(moveRef, {
    axis: 'x',
    onPan: ({state, translation, velocity}) => {
      if (state === 'began') dragged.current = true;
      if (state === 'changed') setTransform(translation.x, false);
      if (state === 'cancelled') setTransform(0, true);
      if (state === 'ended') {
        const x = translation.x;
        const fast = Math.abs(velocity.x) > FLICK;
        if (x > SWIPE || (fast && velocity.x > 0 && x > 30)) {
          setTransform(window.innerWidth, true);
          setTimeout(() => {
            actions.current.onGrade(4);
            setTransform(0, false);
          }, 200);
        } else if (x < -SWIPE || (fast && velocity.x < 0 && x < -30)) {
          setTransform(-window.innerWidth, true);
          setTimeout(() => {
            actions.current.onGrade(1);
            setTransform(0, false);
          }, 200);
        } else setTransform(0, true);
        // Nhả chuột sau khi kéo cũng phát ra click: bỏ qua click đó.
        setTimeout(() => (dragged.current = false), 50);
      }
    },
  });

  // Bấm mép trái / phải để chuyển thẻ, phần giữa để lật.
  const onSurfaceClick = (e: ReactMouseEvent<HTMLElement>) => {
    if (dragged.current) return;
    if ((e.target as HTMLElement).closest('button, a')) return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width;
    if (x < 0.25) go(-1);
    else if (x > 0.75) go(1);
    else setFlipped(f => !f);
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement;
      if (t.closest('input, textarea, [contenteditable="true"]')) return;
      if (e.key === 'ArrowLeft') actions.current.go(-1);
      else if (e.key === 'ArrowRight') actions.current.go(1);
      else if (e.key === ' ') {
        e.preventDefault();
        setFlipped(f => !f);
      } else if (['1', '2', '3', '4'].includes(e.key)) actions.current.onGrade(GRADES[Number(e.key) - 1].g);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  if (!deck.length) return null;
  if (!cur) {
    return (
      <EmptyState
        title="Đã xem hết thẻ"
        description="Thẻ chọn Quên đã được xếp lại ở cuối. Bạn có thể học lại từ đầu."
        actions={
          <HStack gap={1}>
            <Button label="Quay lại thẻ trước" onClick={() => go(-1)} />
            <Button label="Học lại từ đầu" variant="primary" onClick={() => setIdx(0)} />
          </HStack>
        }
      />
    );
  }

  const c = card(cur.id);
  const due = isDue(p.cards[cur.id]);

  return (
    <VStack gap={3}>
      <VStack ref={moveRef} onClick={onSurfaceClick} style={{touchAction: 'pan-y', userSelect: 'none', cursor: 'grab'}}>
        <Card padding={6} minHeight={340} elevation="low">
          <VStack gap={2} hAlign="center" vAlign="center" minHeight={292}>
            <HStack gap={1} hAlign="center">
              <Badge label={due ? 'Đến hạn' : `Ôn lại sau ${c.interval} ngày`} variant={due ? 'warning' : 'neutral'} />
            </HStack>
            {(isVocab(cur) || isGrammar(cur)) && cur.image && (
              <Image src={cur.image} alt="" width={130} height={130} unoptimized draggable={false} style={{objectFit: 'contain'}} />
            )}
            <Heading level={2} type="display-1" justify="center">
              {isVocab(cur) ? cur.word : isGrammar(cur) ? cur.pattern : cur.char}
            </Heading>
            {flipped ? (
              isGrammar(cur) ? (
                <VStack gap={1} hAlign="center">
                  <Text type="large" color="accent">{cur.structure}</Text>
                  <Text type="large" weight="semibold">{cur.meaning}</Text>
                  <Text color="secondary" justify="center">{cur.example}</Text>
                  <Text color="secondary" justify="center">{cur.exampleVi}</Text>
                </VStack>
              ) : isVocab(cur) ? (
                <VStack gap={1} hAlign="center">
                  {cur.hanViet && <Text weight="semibold" color="secondary">{cur.hanViet}</Text>}
                  <Text type="large" color="accent">{cur.reading}</Text>
                  <Text type="large" weight="semibold">{cur.meaning}</Text>
                  <Text color="secondary" justify="center">{cur.example}</Text>
                  <Text color="secondary" justify="center">{cur.exampleVi}</Text>
                </VStack>
              ) : (
                <VStack gap={1} hAlign="center">
                  <Text type="large" weight="semibold">{cur.hanViet} · {cur.meaning}</Text>
                  <Text type="large" color="accent">音 {cur.on}　訓 {cur.kun}</Text>
                  <Text color="secondary">{cur.words}</Text>
                </VStack>
              )
            ) : (
              <Text color="secondary" justify="center">
                Bấm giữa thẻ để lật. Bấm mép trái / phải để chuyển thẻ.
              </Text>
            )}
            <HStack gap={1} hAlign="center" wrap="wrap">
              {isVocab(cur) && <Button label="Nghe phát âm" variant="ghost" onClick={() => speakJa([cur.reading])} />}
              {(isVocab(cur) || isGrammar(cur)) && flipped && (
                <Button label="Nghe ví dụ" variant="ghost" onClick={() => speakJa([cur.example])} />
              )}
            </HStack>
          </VStack>
        </Card>
      </VStack>
      <HStack gap={1} vAlign="center" hAlign="between">
        <IconButton label="Thẻ trước" tooltip="Thẻ trước (←)" icon={<Icon icon={ChevronLeftIcon} />} onClick={() => go(-1)} isDisabled={idx === 0} />
        <Text type="supporting" hasTabularNumbers>
          Thẻ {idx + 1}/{deck.length} · Kéo phải = Nhớ, kéo trái = Quên
        </Text>
        <IconButton label="Thẻ sau" tooltip="Thẻ sau (→)" icon={<Icon icon={ChevronRightIcon} />} onClick={() => go(1)} />
      </HStack>
      <Grid columns={{minWidth: 140, max: 4}} gap={1}>
        {GRADES.map(({g, label}) => (
          <Button
            key={g}
            label={`${label} · ${intervalLabel(c, g)}`}
            variant={g === 4 ? 'primary' : 'secondary'}
            onClick={() => onGrade(g)}
          />
        ))}
      </Grid>
    </VStack>
  );
}
