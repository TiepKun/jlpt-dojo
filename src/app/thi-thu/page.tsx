'use client';

import {useEffect, useMemo, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Link} from '@astryxdesign/core/Link';
import {Page} from '@/components/Page';
import {Quiz} from '@/components/Quiz';
import {useProgress} from '@/lib/progress';
import {getContent, shuffle} from '@/lib/content';
import {AudioBar} from '@/components/AudioBar';
import {SECTION_LABEL} from '@/lib/types';
import type {Level, Question, Section} from '@/lib/types';

function OfficialExams({level}: {level: Level}) {
  return (
    <VStack gap={3}>
      <Heading level={2}>Đề JLPT chính thức</Heading>
      <Grid columns={{minWidth: 260}} gap={3}>
        <Card>
          <VStack gap={1}>
            <Heading level={3}>Đề các năm ({level})</Heading>
            <Text color="secondary">5 kỳ thi gần nhất, mở bản PDF và file nghe trong Kho đề. Nên làm đủ giờ như thi thật.</Text>
            <Link href="/kho-de">Mở Kho đề</Link>
          </VStack>
        </Card>
        <Card>
          <VStack gap={1}>
            <Heading level={3}>Câu hỏi mẫu của JLPT</Heading>
            <Text color="secondary">Trang chính thức của JLPT có đề mẫu và file nghe cho từng cấp N1–N5.</Text>
            <Link href="https://www.jlpt.jp/samples/forlearners.html" isExternalLink>jlpt.jp · 問題例</Link>
          </VStack>
        </Card>
        <Card>
          <VStack gap={1}>
            <Heading level={3}>Sách đề chính thức</Heading>
            <Text color="secondary">Bộ 公式問題集 do đơn vị tổ chức JLPT phát hành, có đề đầy đủ và đáp án.</Text>
            <Link href="https://www.jlpt.jp/reference/books.html" isExternalLink>jlpt.jp · 公式問題集</Link>
          </VStack>
        </Card>
      </Grid>
    </VStack>
  );
}

type Item = {section: Section; q: Question; passage?: string; lines?: string[]};

const SIZES: Record<string, {label: string; mins: number; k: number}> = {
  mini: {label: 'Ngắn · 15 phút', mins: 15, k: 1},
  std: {label: 'Vừa · 30 phút', mins: 30, k: 2},
  long: {label: 'Dài · 60 phút', mins: 60, k: 4},
};

/** Đề tổng hợp: lấy ngẫu nhiên từ kho từ vựng, kanji, ngữ pháp, đọc, nghe của web theo cấu trúc đề JLPT. */
function buildExam(level: Level, k: number): Item[] {
  const c = getContent(level);
  const items: Item[] = [];
  const kanjiWords = c.vocab.filter(v => /\p{Script=Han}/u.test(v.word) && v.word !== v.reading);
  // 問題1 漢字読み
  for (const v of shuffle(kanjiWords).slice(0, 3 * k)) {
    const near = shuffle(kanjiWords.filter(w => w !== v && Math.abs(w.reading.length - v.reading.length) <= 1));
    items.push({section: 'vocab', q: {stem: `＿＿の言葉の読み方として最もよいものを選びなさい。\n「${v.word}」`, options: [v.reading, ...near.map(w => w.reading).filter(r => r !== v.reading).slice(0, 3)]}});
  }
  // 問題 文脈規定: câu ví dụ bỏ trống từ cần điền
  const ctx = c.vocab.filter(v => v.example?.includes(v.word));
  for (const v of shuffle(ctx).slice(0, 3 * k)) {
    const others = shuffle(c.vocab.filter(w => w !== v && w.word.length >= 2 && w.topic === v.topic));
    const pool = others.length >= 3 ? others : shuffle(c.vocab.filter(w => w !== v));
    items.push({section: 'vocab', q: {stem: `（　　）に入れるのに最もよいものを選びなさい。\n${v.example.replace(v.word, '（　　）')}`, options: [v.word, ...pool.map(w => w.word).filter(w => w !== v.word).slice(0, 3)]}});
  }
  // Kanji: nghĩa Hán Việt
  for (const x of shuffle(c.kanji).slice(0, 2 * k))
    items.push({section: 'kanji', q: {stem: `Chữ「${x.char}」có âm Hán Việt và nghĩa là gì?`, options: [`${x.hanViet} · ${x.meaning}`, ...shuffle(c.kanji.filter(w => w !== x)).slice(0, 3).map(w => `${w.hanViet} · ${w.meaning}`)]}});
  // 文法
  for (const g of shuffle(c.grammar).slice(0, 5 * k)) items.push({section: 'grammar', q: g.quiz});
  // 読解
  for (const r of shuffle(c.reading).slice(0, k)) for (const q of r.questions) items.push({section: 'reading', q, passage: r.text});
  // 聴解
  for (const l of shuffle(c.listening).slice(0, Math.min(c.listening.length, 2 * k))) items.push({section: 'listen', q: l.question, lines: l.lines.map(x => x.text)});
  return items;
}

const fmt = (s: number) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;

export default function MockExamPage() {
  const {p, record} = useProgress();
  const [size, setSize] = useState('mini');
  const [exam, setExam] = useState<Item[] | null>(null);
  const [i, setI] = useState(0);
  const [ans, setAns] = useState<Record<number, boolean>>({});
  const [left, setLeft] = useState(0);
  const [done, setDone] = useState(false);

  useEffect(() => {
    if (!exam || done) return;
    const t = setInterval(() => setLeft(s => s - 1), 1000);
    return () => clearInterval(t);
  }, [exam, done]);
  useEffect(() => {
    if (exam && !done && left <= 0) finish();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [left]);

  function finish() {
    if (!exam) return;
    exam.forEach((it, k) => record(it.section, !!ans[k]));
    setDone(true);
  }

  const bySection = useMemo(() => {
    const r: Partial<Record<Section, [number, number]>> = {};
    exam?.forEach((it, k) => {
      const [a, b] = r[it.section] ?? [0, 0];
      r[it.section] = [a + (ans[k] ? 1 : 0), b + 1];
    });
    return r;
  }, [exam, ans]);

  if (!exam)
    return (
      <Page title={`Thi thử ${p.level}`} lead="Đề tổng hợp ngẫu nhiên theo cấu trúc JLPT, mỗi lần một đề khác, có tính giờ. Bên dưới là đề chính thức của JLPT để luyện thêm.">
        <HStack gap={2} vAlign="end" wrap="wrap">
          <SegmentedControl label="Độ dài đề" value={size} onChange={setSize}>
            {Object.entries(SIZES).map(([v, x]) => (
              <SegmentedControlItem key={v} value={v} label={x.label} />
            ))}
          </SegmentedControl>
          <Button
            label="Bắt đầu"
            variant="primary"
            onClick={() => {
              setExam(buildExam(p.level, SIZES[size].k));
              setI(0);
              setAns({});
              setDone(false);
              setLeft(SIZES[size].mins * 60);
            }}
          />
        </HStack>
        <OfficialExams level={p.level} />
      </Page>
    );

  if (done) {
    const total = Object.values(ans).filter(Boolean).length;
    return (
      <Page
        title={`Kết quả: ${total}/${exam.length} câu`}
        lead={total / exam.length >= 0.6 ? 'Đạt mức an toàn của bản thi thử.' : 'Chưa đạt 60%. Xem phần yếu nhất bên dưới để ôn tiếp.'}>
        <VStack gap={2}>
          {(Object.keys(bySection) as Section[]).map(s => {
            const [a, b] = bySection[s]!;
            return <ProgressBar key={s} label={SECTION_LABEL[s]} value={a} max={b} hasValueLabel formatValueLabel={(v, m) => `${v}/${m}`} />;
          })}
        </VStack>
        <HStack>
          <Button label="Làm đề khác" variant="primary" onClick={() => setExam(null)} />
        </HStack>
      </Page>
    );
  }

  const it = exam[i];
  return (
    <Page title={`Câu ${i + 1}/${exam.length}`}>
      <HStack hAlign="between" vAlign="center">
        <Badge label={SECTION_LABEL[it.section]} />
        <Text type="display-3" hasTabularNumbers>{fmt(Math.max(0, left))}</Text>
      </HStack>
      {it.passage && (
        <Card variant="muted" padding={5}>
          <Text type="large">{it.passage}</Text>
        </Card>
      )}
      {it.lines && (
        <AudioBar key={i} lines={it.lines} label="Đoạn hội thoại" />
      )}
      <Quiz key={i} q={it.q} onAnswer={ok => setAns(a => ({...a, [i]: ok}))} />
      <HStack gap={1} hAlign="end">
        {i + 1 < exam.length && <Button label="Câu tiếp" onClick={() => setI(i + 1)} />}
        <Button label="Nộp bài" variant="primary" onClick={finish} />
      </HStack>
    </Page>
  );
}
