'use client';

import {useMemo, useState} from 'react';
import Image from 'next/image';
import {Card} from '@astryxdesign/core/Card';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {EmptyState} from '@astryxdesign/core/EmptyState';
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

export function Flashcards({items, section}: {items: Item[]; section: Section}) {
  const {p, grade, card} = useProgress();
  const [all, setAll] = useState(false);
  const [queue, setQueue] = useState<string[] | null>(null);
  const [flipped, setFlipped] = useState(false);

  const due = useMemo(
    () => items.filter(i => all || isDue(p.cards[i.id])).map(i => i.id),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [items, all, p.level],
  );
  const q = queue ?? due;
  const cur = items.find(i => i.id === q[0]);

  if (!cur) {
    return (
      <EmptyState
        title="Xong thẻ đến hạn hôm nay"
        description="Thẻ tiếp theo sẽ quay lại theo lịch ôn."
        actions={
          <Button
            label="Ôn lại toàn bộ"
            onClick={() => {
              setAll(true);
              setQueue(items.map(i => i.id));
            }}
          />
        }
      />
    );
  }

  const c = card(cur.id);
  const onGrade = (g: Grade) => {
    grade(cur.id, section, g);
    const rest = q.slice(1);
    setQueue(g < 3 ? [...rest, cur.id] : rest);
    setFlipped(false);
  };

  return (
    <VStack gap={3}>
      <Card padding={6} minHeight={320}>
        <VStack gap={2} hAlign="center" vAlign="center" minHeight={272}>
          {(isVocab(cur) || isGrammar(cur)) && cur.image && (
            <Image src={cur.image} alt="" width={140} height={140} unoptimized style={{objectFit: 'contain'}} />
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
            <Text color="secondary">
              {isVocab(cur)
                ? 'Nhớ cách đọc và nghĩa, rồi lật thẻ'
                : isGrammar(cur)
                  ? 'Nhớ cấu trúc và nghĩa, rồi lật thẻ'
                  : 'Nhớ âm Hán Việt, âm On/Kun, rồi lật thẻ'}
            </Text>
          )}
          <HStack gap={1} hAlign="center" wrap="wrap">
            {isVocab(cur) && <Button label="Nghe phát âm" variant="ghost" onClick={() => speakJa([cur.reading])} />}
            {isGrammar(cur) && flipped && (
              <Button label="Nghe ví dụ" variant="ghost" onClick={() => speakJa([cur.example])} />
            )}
            {!flipped && <Button label="Lật thẻ" variant="primary" onClick={() => setFlipped(true)} />}
          </HStack>
        </VStack>
      </Card>
      {flipped && (
        <Grid columns={4} gap={1}>
          {GRADES.map(({g, label}) => (
            <Button
              key={g}
              label={`${label} · ${intervalLabel(c, g)}`}
              variant={g === 4 ? 'primary' : 'secondary'}
              onClick={() => onGrade(g)}
            />
          ))}
        </Grid>
      )}
      <Text type="supporting">Còn {q.length} thẻ · {p.level}</Text>
    </VStack>
  );
}
