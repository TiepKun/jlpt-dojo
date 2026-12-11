'use client';

import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {Page} from '@/components/Page';
import {Quiz} from '@/components/Quiz';
import {useProgress} from '@/lib/progress';
import {getContent} from '@/lib/content';

export default function ReadingPage() {
  const {p, record} = useProgress();
  const r = getContent(p.level).reading;
  return (
    <Page title={`Đọc hiểu ${p.level}`} lead="Đọc đoạn văn rồi trả lời câu hỏi.">
      {r.map(x => (
        <Grid key={x.id} columns={{minWidth: 340}} gap={6}>
          <Card variant="muted" padding={5}>
            <Text type="large">{x.text}</Text>
          </Card>
          <VStack gap={5}>
            {x.questions.map((q, i) => (
              <Quiz key={`${x.id}-${i}`} q={{...q, stem: `問${i + 1}　${q.stem}`}} onAnswer={ok => record('reading', ok)} />
            ))}
          </VStack>
        </Grid>
      ))}
    </Page>
  );
}
