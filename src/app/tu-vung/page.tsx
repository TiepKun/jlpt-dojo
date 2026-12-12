'use client';

import {useEffect, useMemo, useState} from 'react';
import type {ReactNode} from 'react';
import {HStack} from '@astryxdesign/core/Stack';
import {Spinner} from '@astryxdesign/core/Spinner';
import {Badge} from '@astryxdesign/core/Badge';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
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
import type {Group} from '@/components/Topics';
import {loadN2bIndex, loadN2bSearch, loadN2bSection} from '@/lib/n2-2500';
import type {N2bIndex} from '@/lib/n2-2500';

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
          {v.reading !== v.word && <Text color="secondary">{v.reading}</Text>}
          <Text weight="semibold">{v.meaning}</Text>
          {v.related && (
            <HStack>
              <Badge label="Từ mở rộng" />
            </HStack>
          )}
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

function Loading() {
  return (
    <HStack gap={2} vAlign="center">
      <Spinner />
      <Text color="secondary">Đang tải…</Text>
    </HStack>
  );
}

/** Dữ liệu của một promise, tải lại khi key đổi. */
function useLoad<T>(key: string, fn: () => Promise<T>) {
  const [st, setSt] = useState<{key: string; data?: T; err?: boolean}>({key});
  useEffect(() => {
    let live = true;
    setSt({key});
    fn().then(
      data => live && setSt({key, data}),
      () => live && setSt({key, err: true}),
    );
    return () => {
      live = false;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);
  return st.key === key ? st : {key};
}

function N2bTopic({id}: {id: string}) {
  const st = useLoad(id, () => loadN2bSection(id));
  if (st.err) return <Text color="secondary">Không tải được bài này. Thử tải lại trang.</Text>;
  if (!st.data) return <Loading />;
  return <VocabTopic items={st.data} pool={st.data} />;
}

function N2bSearch({q}: {q: string}) {
  const all = useLoad('search', loadN2bSearch);
  const hits = useMemo(() => (all.data ?? []).filter(h => h.slice(1, 5).join(' ').toLowerCase().includes(q)).slice(0, 60), [all.data, q]);
  const secs = [...new Set(hits.map(h => h[5]))];
  const st = useLoad(`${q}|${secs.join(',')}`, () => Promise.all(secs.map(loadN2bSection)));
  if (all.err || st.err) return <Text color="secondary">Không tải được dữ liệu tìm kiếm.</Text>;
  if (!all.data) return <Loading />;
  if (!hits.length) return <Text color="secondary">Không tìm thấy từ nào.</Text>;
  if (!st.data) return <Loading />;
  const byId = new Map(st.data.flat().map(v => [v.id, v]));
  return <VocabGrid items={hits.map(h => byId.get(h[0])).filter((v): v is Vocab => !!v)} />;
}

/** 2500 từ N2 xếp theo chương và bài; danh sách bài tải trước, từ của bài tải khi mở. */
function N2bPage({header}: {header: ReactNode}) {
  const idx = useLoad<N2bIndex>('index', loadN2bIndex);
  const groups: Group<{id: string}>[] = useMemo(
    () =>
      (idx.data?.chapters ?? []).flatMap((c, ci) =>
        c.sections.map(s => ({
          id: s.id,
          name: `${ci + 1}.${s.id.slice(3)} ${s.name} · ${s.ja}`,
          image: s.image,
          items: s.ids.map(id => ({id})),
        })),
      ),
    [idx.data],
  );
  return (
    <TopicPage
      title="2500 từ vựng N2"
      lead={
        idx.data
          ? `${idx.data.total} từ trong ${idx.data.chapters.length} chương, ${groups.length} bài. Mỗi bài gồm từ chính và từ mở rộng, có hình, ví dụ, flashcard và luyện tập.`
          : 'Đang tải danh sách bài…'
      }
      header={
        <>
          {header}
          {idx.err && <Text color="secondary">Không tải được danh sách bài. Thử tải lại trang.</Text>}
        </>
      }
      groups={groups}
      unit="từ"
      search={q => <N2bSearch q={q} />}
      renderTopic={g => <N2bTopic id={g.id} />}
    />
  );
}

function SetSwitch({value, onChange, oldCount}: {value: string; onChange: (v: string) => void; oldCount: number}) {
  return (
    <SegmentedControl label="Bộ từ N2" value={value} onChange={onChange}>
      <SegmentedControlItem value="2500" label="2500 từ theo bài" />
      <SegmentedControlItem value="old" label={`Bộ ${oldCount} từ theo chủ đề`} />
    </SegmentedControl>
  );
}

export default function VocabPage() {
  const {p} = useProgress();
  const vocab = getContent(p.level).vocab;
  const groups = useMemoGroups(vocab, VOCAB_TOPICS);
  const [set, setSet] = useState('2500');
  const sw = p.level === 'N2' ? <SetSwitch value={set} onChange={setSet} oldCount={vocab.length} /> : null;
  if (p.level === 'N2' && set === '2500') return <N2bPage header={sw} />;
  return (
    <TopicPage
      header={sw}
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
