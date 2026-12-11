'use client';

import {useState} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Page} from '@/components/Page';
import {Quiz} from '@/components/Quiz';
import {useProgress} from '@/lib/progress';
import {getContent} from '@/lib/content';
import {speakJa} from '@/lib/speech';

export default function ListeningPage() {
  const {p, record} = useProgress();
  const [shown, setShown] = useState<Record<string, boolean>>({});
  const l = getContent(p.level).listening;
  return (
    <Page title={`Nghe hiểu ${p.level}`} lead="Nghe hội thoại, chọn đáp án, sau đó mới xem lời thoại.">
      {l.map(x => (
        <Grid key={x.id} columns={{minWidth: 340}} gap={6}>
          <VStack gap={2}>
            <HStack gap={1} wrap="wrap">
              <Button label="Phát hội thoại" variant="primary" onClick={() => speakJa(x.lines.map(z => z.text))} />
              <Button
                label={shown[x.id] ? 'Ẩn lời thoại' : 'Hiện lời thoại'}
                onClick={() => setShown(s => ({...s, [x.id]: !s[x.id]}))}
              />
            </HStack>
            {shown[x.id] && (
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
            <Text type="supporting">Âm thanh hiện dùng giọng đọc của trình duyệt. Bản chính thức sẽ phát file MP3.</Text>
          </VStack>
          <Quiz
            key={`${p.level}-${x.id}`}
            q={x.question}
            onAnswer={ok => {
              record('listen', ok);
              setShown(s => ({...s, [x.id]: true}));
            }}
          />
        </Grid>
      ))}
    </Page>
  );
}
