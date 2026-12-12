'use client';

import {useState} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Divider} from '@astryxdesign/core/Divider';
import {Quiz} from '@/components/Quiz';
import {AudioBar} from '@/components/AudioBar';
import {TopicPage, useMemoGroups} from '@/components/Topics';
import {useProgress} from '@/lib/progress';
import {getContent, VOCAB_TOPICS} from '@/lib/content';
import type {Listening} from '@/lib/types';

function Item({x}: {x: Listening}) {
  const {p, record} = useProgress();
  const [shown, setShown] = useState(false);
  return (
    <Grid columns={{minWidth: 340}} gap={6}>
      <VStack gap={2}>
        <AudioBar lines={x.lines.map(z => z.text)} />
        <HStack gap={1} wrap="wrap">
          <Button label={shown ? 'Ẩn lời thoại' : 'Hiện lời thoại'} onClick={() => setShown(s => !s)} />
        </HStack>
        {shown && (
          <Card variant="muted">
            <VStack gap={1}>
              {x.lines.map((z, i) => (
                <Text key={i}>
                  {z.speaker}：{z.text}
                </Text>
              ))}
            </VStack>
          </Card>
        )}
      </VStack>
      <Quiz
        key={`${p.level}-${x.id}`}
        q={x.question}
        onAnswer={ok => {
          record('listen', ok);
          setShown(true);
        }}
      />
    </Grid>
  );
}

export default function ListeningPage() {
  const {p} = useProgress();
  const l = getContent(p.level).listening;
  const groups = useMemoGroups(l, VOCAB_TOPICS);
  return (
    <TopicPage
      title={`Nghe hiểu ${p.level}`}
      lead="Chọn một chủ đề, nghe hội thoại, chọn đáp án rồi mới xem lời thoại. Âm thanh dùng giọng đọc tiếng Nhật của trình duyệt."
      groups={groups}
      unit="bài"
      showProgress={false}
      renderTopic={g => (
        <VStack gap={6}>
          {g.items.map((x, n) => (
            <VStack key={x.id} gap={6}>
              {n > 0 && <Divider />}
              <Item x={x} />
            </VStack>
          ))}
        </VStack>
      )}
    />
  );
}
