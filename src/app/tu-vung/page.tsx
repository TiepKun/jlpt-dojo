'use client';

import {useState} from 'react';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Text} from '@astryxdesign/core/Text';
import {Flashcards} from '@/components/Flashcards';
import {QuizSet} from '@/components/QuizSet';
import {vocabPractice} from '@/lib/practice';
import {ModeSwitch, SplitCell, TopicPage, useMemoGroups} from '@/components/Topics';
import {useProgress} from '@/lib/progress';
import {getContent, VOCAB_TOPICS} from '@/lib/content';
import type {Vocab} from '@/lib/types';

function VocabCell({v}: {v: Vocab}) {
  return (
    <SplitCell
      image={v.image}
      example={v.example}
      exampleVi={v.exampleVi}
      left={
        <>
          <Heading level={3} type="display-3">
            {v.word}
          </Heading>
          {v.hanViet && (
            <Text weight="semibold" color="accent">
              {v.hanViet}
            </Text>
          )}
          <Text color="secondary">{v.reading}</Text>
          <Text weight="semibold">{v.meaning}</Text>
        </>
      }
    />
  );
}

function VocabGrid({items}: {items: Vocab[]}) {
  return (
    <Grid columns={{minWidth: 420}} gap={3}>
      {items.map(v => (
        <VocabCell key={v.id} v={v} />
      ))}
    </Grid>
  );
}

function VocabTopic({items, pool}: {items: Vocab[]; pool: Vocab[]}) {
  const [mode, setMode] = useState('grid');
  return (
    <>
      <ModeSwitch value={mode} onChange={setMode} modes={[['grid', 'Danh sách ô'], ['cards', 'Flashcard'], ['quiz', 'Luyện tập']]} />
      {mode === 'grid' && <VocabGrid items={items} />}
      {mode === 'cards' && <Flashcards items={items} section="vocab" />}
      {mode === 'quiz' && <QuizSet make={() => vocabPractice(items, pool).map(q => ({q, section: 'vocab' as const}))} />}
    </>
  );
}

export default function VocabPage() {
  const {p} = useProgress();
  const vocab = getContent(p.level).vocab;
  const groups = useMemoGroups(vocab, VOCAB_TOPICS);
  return (
    <TopicPage
      title={`Từ vựng ${p.level}`}
      lead={`${vocab.length} từ chia theo ${groups.length} chủ đề. Mở một chủ đề để xem từng ô hoặc học bằng flashcard.`}
      groups={groups}
      unit="từ"
      search={q => {
        const r = vocab.filter(v => [v.word, v.reading, v.meaning, v.hanViet ?? ''].join(' ').toLowerCase().includes(q));
        return r.length ? <VocabGrid items={r.slice(0, 60)} /> : <Text color="secondary">Không tìm thấy từ nào.</Text>;
      }}
      renderTopic={g => <VocabTopic items={g.items} pool={vocab} />}
    />
  );
}
