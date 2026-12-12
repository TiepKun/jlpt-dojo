'use client';

import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {Divider} from '@astryxdesign/core/Divider';
import {Quiz} from '@/components/Quiz';
import {TopicPage, useMemoGroups} from '@/components/Topics';
import {useProgress} from '@/lib/progress';
import {getContent, VOCAB_TOPICS} from '@/lib/content';

export default function ReadingPage() {
  const {p, record} = useProgress();
  const r = getContent(p.level).reading;
  const groups = useMemoGroups(r, VOCAB_TOPICS);
  return (
    <TopicPage
      title={`Đọc hiểu ${p.level}`}
      lead="Chọn một chủ đề, đọc đoạn văn rồi trả lời câu hỏi."
      groups={groups}
      unit="bài"
      showProgress={false}
      renderTopic={g => (
        <VStack gap={6}>
          {g.items.map((x, n) => (
            <VStack key={x.id} gap={6}>
              {n > 0 && <Divider />}
              <Grid columns={{minWidth: 340}} gap={6}>
                <Card variant="muted" padding={5}>
                  <Text type="large">{x.text}</Text>
                </Card>
                <VStack gap={5}>
                  {x.questions.map((q, i) => (
                    <Quiz key={`${x.id}-${i}`} q={{...q, stem: `問${i + 1}　${q.stem}`}} onAnswer={ok => record('reading', ok)} />
                  ))}
                </VStack>
              </Grid>
            </VStack>
          ))}
        </VStack>
      )}
    />
  );
}
