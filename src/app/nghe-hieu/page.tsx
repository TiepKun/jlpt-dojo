'use client';

import {QuizSet} from '@/components/QuizSet';
import {TopicPage, useGroupBy} from '@/components/Topics';
import {useProgress} from '@/lib/progress';
import {getContent, VOCAB_TOPICS} from '@/lib/content';

export default function ListeningPage() {
  const {p} = useProgress();
  const l = getContent(p.level).listening;
  const {groups, header} = useGroupBy(l, VOCAB_TOPICS);
  return (
    <TopicPage
      title={`Nghe hiểu ${p.level}`}
      lead="Chọn một chủ đề hoặc dạng đề, nghe hội thoại rồi chọn đáp án. Lời thoại hiện trong phần giải thích sau khi trả lời. Âm thanh dùng giọng đọc tiếng Nhật của trình duyệt."
      groups={groups}
      header={header}
      unit="bài"
      showProgress={false}
      renderTopic={g => <QuizSet make={() => g.items.map(x => ({q: x.question, section: 'listen' as const, lines: x.lines.map(z => z.text)}))} />}
    />
  );
}
