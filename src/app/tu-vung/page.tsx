'use client';

import {useEffect, useMemo, useState} from 'react';
import type {ReactNode} from 'react';
import {HStack, VStack} from '@astryxdesign/core/Stack';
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
import {BOOK_SETS, loadN2bIndex, loadN2bSearch, loadN2bSection} from '@/lib/n2-2500';
import type {BookLevel, N2bIndex} from '@/lib/n2-2500';

const REL_LABEL: Record<string, string> = {syn: 'Đồng nghĩa', ant: 'Trái nghĩa', rel: 'Liên quan'};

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
          {v.rel?.length ? (
            <VStack gap={0.5}>
              {['syn', 'ant', 'rel'].map(t => {
                const r = v.rel!.filter(x => x[0] === t);
                return r.length ? (
                  <Text key={t} type="supporting" color="secondary">
                    <Text type="supporting" weight="semibold">{REL_LABEL[t]}: </Text>
                    {r.map(x => `${x[1]}${x[2] && x[2] !== x[1] ? `（${x[2]}）` : ''} ${x[3]}`).join('、')}
                  </Text>
                ) : null;
              })}
            </VStack>
          ) : null}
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

function N2bTopic({id, lv}: {id: string; lv: BookLevel}) {
  const st = useLoad(lv + id, () => loadN2bSection(id, lv));
  if (st.err) return <Text color="secondary">Không tải được bài này. Thử tải lại trang.</Text>;
  if (!st.data) return <Loading />;
  return <VocabTopic items={st.data} pool={st.data} />;
}

function N2bSearch({q, lv}: {q: string; lv: BookLevel}) {
  const all = useLoad('search' + lv, () => loadN2bSearch(lv));
  const hits = useMemo(() => (all.data ?? []).filter(h => h.slice(1, 5).join(' ').toLowerCase().includes(q)).slice(0, 60), [all.data, q]);
  const secs = [...new Set(hits.map(h => h[5]))];
  const st = useLoad(`${lv}|${q}|${secs.join(',')}`, () => Promise.all(secs.map(s => loadN2bSection(s, lv))));
  if (all.err || st.err) return <Text color="secondary">Không tải được dữ liệu tìm kiếm.</Text>;
  if (!all.data) return <Loading />;
  if (!hits.length) return <Text color="secondary">Không tìm thấy từ nào.</Text>;
  if (!st.data) return <Loading />;
  const byId = new Map(st.data.flat().map(v => [v.id, v]));
  return <VocabGrid items={hits.map(h => byId.get(h[0])).filter((v): v is Vocab => !!v)} />;
}

/** 2500 từ N2 xếp theo chương và bài; danh sách bài tải trước, từ của bài tải khi mở. */
function N2bPage({header, lv}: {header: ReactNode; lv: BookLevel}) {
  const idx = useLoad<N2bIndex>('index' + lv, () => loadN2bIndex(lv));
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
      title={BOOK_SETS[lv].title}
      lead={
        idx.data
          ? `${idx.data.total} từ trong ${idx.data.chapters.length} chương, ${groups.length} bài. Mỗi bài có hình, ví dụ, từ liên quan, flashcard và luyện tập.`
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
      search={q => <N2bSearch q={q} lv={lv} />}
      renderTopic={g => <N2bTopic id={g.id} lv={lv} />}
    />
  );
}

function SetSwitch({lv, value, onChange, oldCount}: {lv: BookLevel; value: string; onChange: (v: string) => void; oldCount: number}) {
  return (
    <SegmentedControl label={`Bộ từ ${lv}`} value={value} onChange={onChange}>
      <SegmentedControlItem value="book" label={BOOK_SETS[lv].label} />
      <SegmentedControlItem value="old" label={`Bộ ${oldCount} từ theo chủ đề`} />
    </SegmentedControl>
  );
}

export default function VocabPage() {
  const {p} = useProgress();
  const vocab = getContent(p.level).vocab;
  const groups = useMemoGroups(vocab, VOCAB_TOPICS);
  const [set, setSet] = useState('book');
  const sw = <SetSwitch lv={p.level} value={set} onChange={setSet} oldCount={vocab.length} />;
  if (set === 'book') return <N2bPage key={p.level} header={sw} lv={p.level} />;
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
