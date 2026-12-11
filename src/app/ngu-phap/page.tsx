'use client';

import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Badge} from '@astryxdesign/core/Badge';
import {Divider} from '@astryxdesign/core/Divider';
import {useState} from 'react';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Page} from '@/components/Page';
import {Flashcards} from '@/components/Flashcards';
import {Quiz} from '@/components/Quiz';
import {useProgress} from '@/lib/progress';
import {getContent} from '@/lib/content';

export default function GrammarPage() {
  const {p, record} = useProgress();
  const g = getContent(p.level).grammar;
  const [mode, setMode] = useState('cards');
  return (
    <Page title={`Ngữ pháp ${p.level}`} lead={`${g.length} mẫu, mỗi mẫu có cấu trúc, nghĩa, ví dụ và một câu luyện kiểu đề JLPT.`}>
      <VStack gap={5}>
        <SegmentedControl
          label="Cách học"
          value={mode}
          onChange={setMode}>
          <SegmentedControlItem value="cards" label="Thẻ ghi nhớ" />
          <SegmentedControlItem value="list" label="Danh sách và luyện câu" />
        </SegmentedControl>
        {mode === 'cards' && <Flashcards items={g} section="grammar" />}
        {mode === 'list' && g.map((x, i) => (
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
