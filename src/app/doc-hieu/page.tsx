'use client';

import {QuizSet} from '@/components/QuizSet';
import {TopicPage, useGroupBy} from '@/components/Topics';
import {useProgress} from '@/lib/progress';
import {getContent, VOCAB_TOPICS} from '@/lib/content';

export default function ReadingPage() {
  const {p} = useProgress();
  const r = getContent(p.level).reading;
  const {groups, header} = useGroupBy(r, VOCAB_TOPICS);
  return (
    <TopicPage
      title={`Đọc hiểu ${p.level}`}
      lead="Chọn một chủ đề hoặc dạng đề, đọc đoạn văn rồi trả lời câu hỏi. Có thể chọn hiện đáp án ngay hoặc làm kiểm tra tính giờ."
      groups={groups}
      header={header}
      unit="bài"
      showProgress={false}
      renderTopic={g => (
        <QuizSet
          make={() => g.items.flatMap(x => x.questions.map((q, i) => ({q: {...q, stem: `問${i + 1}　${q.stem}`}, section: 'reading' as const, passage: x.text})))}
        />
      )}
    />
  );
}
