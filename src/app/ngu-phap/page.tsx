'use client';

import {useState} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Divider} from '@astryxdesign/core/Divider';
import {Flashcards} from '@/components/Flashcards';
import {Quiz} from '@/components/Quiz';
import {ModeSwitch, SplitCell, TopicPage, useMemoGroups} from '@/components/Topics';
import {useProgress} from '@/lib/progress';
import {getContent, GRAMMAR_TOPICS} from '@/lib/content';
import type {Grammar} from '@/lib/types';

function GrammarGrid({items}: {items: Grammar[]}) {
  return (
    <Grid columns={{minWidth: 420}} gap={3}>
      {items.map(x => (
        <SplitCell
          key={x.id}
          image={x.image}
          example={x.example}
          exampleVi={x.exampleVi}
          left={
            <>
              <Heading level={3} type="display-3">
                {x.pattern}
              </Heading>
              <Text color="accent">{x.structure}</Text>
              <Text weight="semibold">{x.meaning}</Text>
            </>
          }
        />
      ))}
    </Grid>
  );
}

function GrammarTopic({items}: {items: Grammar[]}) {
  const {record} = useProgress();
  const [mode, setMode] = useState('grid');
  return (
    <>
      <ModeSwitch
        value={mode}
        onChange={setMode}
        modes={[
          ['grid', 'Danh sách ô'],
          ['cards', 'Flashcard'],
          ['quiz', 'Luyện câu'],
        ]}
      />
      {mode === 'grid' && <GrammarGrid items={items} />}
      {mode === 'cards' && <Flashcards items={items} section="grammar" />}
      {mode === 'quiz' && (
        <VStack gap={4}>
          {items.map((x, i) => (
            <VStack key={x.id} gap={2}>
              {i > 0 && <Divider />}
              <Text type="supporting" color="secondary">
                {x.pattern}
              </Text>
              <Quiz q={x.quiz} onAnswer={ok => record('grammar', ok)} />
            </VStack>
          ))}
        </VStack>
      )}
    </>
  );
}

export default function GrammarPage() {
  const {p} = useProgress();
  const g = getContent(p.level).grammar;
  const groups = useMemoGroups(g, GRAMMAR_TOPICS);
  return (
    <TopicPage
      title={`Ngữ pháp ${p.level}`}
      lead={`${g.length} mẫu chia theo chức năng. Mỗi mẫu có cấu trúc, nghĩa, ví dụ và một câu luyện kiểu đề JLPT.`}
      groups={groups}
      unit="mẫu"
      search={q => {
        const r = g.filter(x => [x.pattern, x.structure, x.meaning].join(' ').toLowerCase().includes(q));
        return r.length ? <GrammarGrid items={r} /> : <Text color="secondary">Không tìm thấy mẫu nào.</Text>;
      }}
      renderTopic={x => <GrammarTopic items={x.items} />}
    />
  );
}
