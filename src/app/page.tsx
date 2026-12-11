'use client';

import {useEffect, useState} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {Card} from '@astryxdesign/core/Card';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Button} from '@astryxdesign/core/Button';
import {Page} from '@/components/Page';
import {Flashcards} from '@/components/Flashcards';
import {useProgress, pct} from '@/lib/progress';
import {getContent, NEXT_EXAM} from '@/lib/content';
import {isDue} from '@/lib/srs';
import {SECTION_LABEL} from '@/lib/types';
import type {Section} from '@/lib/types';

export default function Home() {
  const {p} = useProgress();
  const c = getContent(p.level);
  const due = [...c.vocab, ...c.kanji].filter(i => isDue(p.cards[i.id])).length;
  const [days, setDays] = useState<number | null>(null);
  useEffect(() => setDays(Math.max(0, Math.ceil((NEXT_EXAM.getTime() - Date.now()) / 864e5))), []);
  return (
    <Page title={`Ôn ${p.level} hôm nay`} lead={`${due} thẻ đến hạn. Ôn thẻ trước, rồi làm một câu ngữ pháp và một bài nghe.`}>
      <Grid columns={{minWidth: 340}} gap={6}>
        <VStack gap={2}>
          <Heading level={2}>Flashcard từ vựng</Heading>
          <Flashcards items={c.vocab} section="vocab" />
        </VStack>
        <VStack gap={4}>
          <Grid columns={2} gap={2}>
            <Card variant="muted">
              <VStack gap={0.5}>
                <Text type="display-2" hasTabularNumbers>{days ?? '–'}</Text>
                <Text type="supporting">ngày đến kỳ thi 4/7/2027</Text>
              </VStack>
            </Card>
            <Card variant="muted">
              <VStack gap={0.5}>
                <Text type="display-2" hasTabularNumbers>{p.streak}</Text>
                <Text type="supporting">ngày học liên tiếp</Text>
              </VStack>
            </Card>
          </Grid>
          <Heading level={2}>Tỉ lệ đúng theo phần</Heading>
          <VStack gap={2}>
            {(Object.keys(SECTION_LABEL) as Section[]).map(s => (
              <ProgressBar key={s} label={SECTION_LABEL[s]} value={pct(p, s)} hasValueLabel />
            ))}
          </VStack>
          <HStack>
            <Button label={`Thi thử ${p.level}`} variant="primary" href="/thi-thu" />
          </HStack>
        </VStack>
      </Grid>
    </Page>
  );
}
