'use client';

import {useIsPhone} from '@/lib/use-phone';
import {useEffect, useMemo, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Card} from '@astryxdesign/core/Card';
import {Grid} from '@astryxdesign/core/Grid';
import {Heading} from '@astryxdesign/core/Heading';
import {Link} from '@astryxdesign/core/Link';
import {Text} from '@astryxdesign/core/Text';
import {Button} from '@astryxdesign/core/Button';
import {Badge} from '@astryxdesign/core/Badge';
import {Divider} from '@astryxdesign/core/Divider';
import {ProgressBar} from '@astryxdesign/core/ProgressBar';
import {Table, TableBody, TableCell, TableHeader, TableHeaderCell, TableRow} from '@astryxdesign/core/Table';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {Page} from '@/components/Page';
import {BearSays} from '@/components/Bear';
import {BearSummary, BearToast, Choice, ItemContext, ReviewList, fmtTime, useCountdown} from '@/components/ExamKit';
import type {ExamItem} from '@/components/ExamKit';
import {useProgress} from '@/lib/progress';
import {PASS, SCORE_LABEL, SECTION_MIN, buildJlpt, scoreParts} from '@/lib/exam-spec';
import type {Part, ScoreKey} from '@/lib/exam-spec';
import type {Level} from '@/lib/types';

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

const sameCtx = (items: ExamItem[], i: number) =>
  i > 0 && items[i - 1].passage === items[i].passage && items[i - 1].lines === items[i].lines;

/** Một phần thi có đồng hồ riêng. */
function PartRunner({part, index, total, answers, setAnswer, onDone}: {
  part: Part;
  index: number;
  total: number;
  answers: Record<string, string>;
  setAnswer: (k: string, v: string) => void;
  onDone: () => void;
}) {
  const {left, warn} = useCountdown(part.minutes * 60, true, onDone);
  const doneCount = part.items.filter((_, i) => answers[`${part.id}:${i}`]).length;
  return (
    <Page title={part.name} lead={`Phần ${index + 1}/${total} · ${part.items.length} câu · ${part.minutes} phút. Đáp án chỉ hiện khi đã thi xong tất cả các phần.`}>
      <VStack gap={1} style={{position: 'sticky', top: 0, zIndex: 5}}>
        <Card elevation="low" padding={3}>
          <HStack gap={2} vAlign="center" hAlign="between" wrap="wrap">
            <Text type="display-3" hasTabularNumbers>{fmtTime(left)}</Text>
            <Text type="supporting" color="secondary" hasTabularNumbers>Đã làm {doneCount}/{part.items.length}</Text>
            <Button label={index + 1 < total ? 'Nộp phần này, sang phần sau' : 'Nộp bài'} variant="primary" onClick={onDone} />
          </HStack>
          <ProgressBar label="Thời gian còn lại" isLabelHidden value={left} max={part.minutes * 60} variant={left <= 600 ? 'warning' : 'accent'} />
        </Card>
      </VStack>
      <VStack gap={5}>
        {part.items.map((it, i) => (
          <VStack key={i} gap={3}>
            {i > 0 && <Divider />}
            {it.kind && (!i || part.items[i - 1].kind !== it.kind) && (
              <HStack>
                <Badge label={`問題 · ${it.kind}`} variant="info" />
              </HStack>
            )}
            {(it.passage || it.lines) && !sameCtx(part.items, i) && <ItemContext it={it} />}
            <Choice q={it.q} n={i + 1} value={answers[`${part.id}:${i}`]} onChange={v => setAnswer(`${part.id}:${i}`, v)} />
          </VStack>
        ))}
      </VStack>
      <BearToast show={warn} ja="残り10分です！" text={`Phần ${part.name} còn 10 phút. Xem lại các câu chưa làm nhé.`} />
    </Page>
  );
}

function Results({level, parts, answers, onAgain}: {level: Level; parts: Part[]; answers: Record<string, string>; onAgain: () => void}) {
  const {scores} = useMemo(() => scoreParts(parts, answers), [parts, answers]);
  const keys = (Object.keys(SCORE_LABEL) as ScoreKey[]).filter(k => scores[k] !== null);
  const total = keys.reduce((s, k) => s + (scores[k] ?? 0), 0);
  const allMin = keys.every(k => (scores[k] ?? 0) >= SECTION_MIN);
  const full = keys.length === 3;
  const pass = full && total >= PASS[level] && allMin;
  const flat = parts.flatMap(p => p.items.map((it, i) => ({it, a: answers[`${p.id}:${i}`]})));
  const right = flat.filter(x => x.a === x.it.q.options[0]).length;
  const blank = flat.filter(x => !x.a).length;
  return (
    <Page title={`Kết quả thi thử ${level}`} lead="Điểm là ước tính: mỗi phần = tỉ lệ đúng × 60. JLPT thật dùng điểm quy đổi theo độ khó của đề.">
      <BearSummary right={right} wrong={flat.length - right - blank} blank={blank}>
        {full ? (
          <Text weight="semibold">
            {pass ? `合格ライン突破！ Tổng ${total}/180 (cần ${PASS[level]}), không phần nào dưới ${SECTION_MIN}.` : `まだ不合格… Tổng ${total}/180 (cần ${PASS[level]}${allMin ? '' : `, và phần nào cũng phải ≥ ${SECTION_MIN}`}).`}
          </Text>
        ) : (
          <Text>Bạn thi một phần nên chỉ có điểm phần đó.</Text>
        )}
      </BearSummary>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Phần điểm</TableHeaderCell>
            <TableHeaderCell>Điểm</TableHeaderCell>
            <TableHeaderCell>Điểm liệt</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {keys.map(k => (
            <TableRow key={k}>
              <TableCell>{SCORE_LABEL[k]}</TableCell>
              <TableCell>{scores[k]}/60</TableCell>
              <TableCell>{(scores[k] ?? 0) >= SECTION_MIN ? `Qua (≥ ${SECTION_MIN})` : `Dưới ${SECTION_MIN}`}</TableCell>
            </TableRow>
          ))}
          {full && (
            <TableRow>
              <TableCell>Tổng</TableCell>
              <TableCell>{total}/180</TableCell>
              <TableCell>Cần {PASS[level]} để đỗ</TableCell>
            </TableRow>
          )}
        </TableBody>
      </Table>
      <HStack>
        <Button label="Thi đề khác" variant="primary" onClick={onAgain} />
      </HStack>
      {parts.map(p => (
        <VStack key={p.id} gap={3}>
          <Heading level={2}>{p.name}</Heading>
          <ReviewList items={p.items} answers={Object.fromEntries(p.items.map((_, i) => [i, answers[`${p.id}:${i}`]]).filter(([, v]) => v)) as Record<number, string>} />
        </VStack>
      ))}
    </Page>
  );
}

export default function MockExamPage() {
  const isPhone = useIsPhone();
  const {p, record} = useProgress();
  const [parts, setParts] = useState<Part[] | null>(null);
  const [only, setOnly] = useState('all');
  const [k, setK] = useState(0);
  const [phase, setPhase] = useState<'setup' | 'run' | 'break' | 'done'>('setup');
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const preview = useMemo(() => buildJlpt(p.level), [p.level]);
  useEffect(() => setPhase('setup'), [p.level]);

  const start = () => {
    const all = buildJlpt(p.level);
    setParts(only === 'all' ? all : all.filter(x => x.id === only));
    setAnswers({});
    setK(0);
    setPhase('run');
    window.scrollTo(0, 0);
  };
  const endPart = () => {
    if (!parts) return;
    if (k + 1 < parts.length) {
      setPhase('break');
    } else {
      parts.forEach(pt => pt.items.forEach((it, i) => record(it.section, answers[`${pt.id}:${i}`] === it.q.options[0])));
      setPhase('done');
    }
    window.scrollTo(0, 0);
  };

  if (phase === 'run' && parts)
    return (
      <PartRunner key={parts[k].id} part={parts[k]} index={k} total={parts.length} answers={answers} setAnswer={(key, v) => setAnswers(a => ({...a, [key]: v}))} onDone={endPart} />
    );

  if (phase === 'break' && parts)
    return (
      <Page title="Nghỉ giữa giờ" lead={`Đã xong phần ${k + 1}/${parts.length}.`}>
        <BearSays mood="happy" ja="お疲れさま！少し休憩しよう。">
          <Text>Phần tiếp theo: {parts[k + 1].name}, {parts[k + 1].minutes} phút, {parts[k + 1].items.length} câu. Sẵn sàng thì bấm Bắt đầu.</Text>
        </BearSays>
        <HStack>
          <Button label="Bắt đầu phần tiếp theo" variant="primary" onClick={() => { setK(k + 1); setPhase('run'); }} />
        </HStack>
      </Page>
    );

  if (phase === 'done' && parts) return <Results level={p.level} parts={parts} answers={answers} onAgain={() => setPhase('setup')} />;

  return (
    <Page title={`Thi thử ${p.level}`} lead="Thi giống JLPT thật: chia phần, mỗi phần có giờ riêng, chỉ xem đáp án sau khi thi xong. Mỗi lần là một đề mới lấy từ kho câu của web.">
      <BearSays mood="talk" ja="模試を始めよう！">
        <Text>
          {p.level === 'N3' ? 'N3 gồm 3 phần: 文字・語彙 30 phút, 文法・読解 70 phút, 聴解 40 phút.' : `${p.level} gồm 2 phần: 言語知識・読解 ${p.level === 'N1' ? 110 : 105} phút, 聴解 ${p.level === 'N1' ? 55 : 50} phút.`}{' '}
          Còn 10 phút ở mỗi phần, mình sẽ nhắc bạn. Điểm tính theo thang JLPT: 3 phần điểm, mỗi phần 60, đỗ khi tổng ≥ {PASS[p.level]} và mỗi phần ≥ {SECTION_MIN}.
        </Text>
      </BearSays>
      <Table>
        <TableHeader>
          <TableRow>
            <TableHeaderCell>Phần thi</TableHeaderCell>
            <TableHeaderCell>Thời gian</TableHeaderCell>
            <TableHeaderCell>Số câu</TableHeaderCell>
          </TableRow>
        </TableHeader>
        <TableBody>
          {preview.map(x => (
            <TableRow key={x.id}>
              <TableCell>{x.name}</TableCell>
              <TableCell>{x.minutes} phút</TableCell>
              <TableCell>{x.items.length}</TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
      <HStack gap={2} vAlign="end" wrap="wrap">
        <SegmentedControl label="Phạm vi thi" value={only} onChange={setOnly} layout={isPhone ? 'fill' : undefined}>
          <SegmentedControlItem value="all" label={isPhone ? 'Cả đề' : 'Đề đầy đủ'} />
          {preview.map((x, i) => (
            <SegmentedControlItem key={x.id} value={x.id} label={isPhone ? `Phần ${i + 1}` : `Chỉ phần ${i + 1}`} />
          ))}
        </SegmentedControl>
        <Button label="Bắt đầu" variant="primary" onClick={start} />
      </HStack>
      <OfficialExams level={p.level} />
    </Page>
  );
}
