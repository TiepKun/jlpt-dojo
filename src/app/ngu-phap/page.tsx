'use client';

import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Badge} from '@astryxdesign/core/Badge';
import {Divider} from '@astryxdesign/core/Divider';
import {Page} from '@/components/Page';
import {Quiz} from '@/components/Quiz';
import {useProgress} from '@/lib/progress';
import {getContent} from '@/lib/content';

export default function GrammarPage() {
  const {p, record} = useProgress();
  const g = getContent(p.level).grammar;
  return (
    <Page title={`Ngữ pháp ${p.level}`} lead="Mỗi mẫu có cấu trúc, nghĩa, ví dụ và một câu luyện kiểu đề JLPT.">
      <VStack gap={5}>
        {g.map((x, i) => (
          <VStack key={`${p.level}-${x.id}`} gap={2}>
            {i > 0 && <Divider />}
            <Heading level={2}>{x.pattern}</Heading>
            <Badge label={x.structure} />
            <Text>{x.meaning}</Text>
            <Text color="secondary">{x.example}</Text>
            <Text color="secondary">{x.exampleVi}</Text>
            <Quiz q={x.quiz} onAnswer={ok => record('grammar', ok)} />
          </VStack>
        ))}
      </VStack>
    </Page>
  );
}
