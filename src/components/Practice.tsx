'use client';

import {useEffect, useState} from 'react';
import {VStack, HStack} from '@astryxdesign/core/Stack';
import {Divider} from '@astryxdesign/core/Divider';
import {Button} from '@astryxdesign/core/Button';
import {Text} from '@astryxdesign/core/Text';
import {Quiz} from './Quiz';
import {useProgress} from '@/lib/progress';
import type {Question, Section} from '@/lib/types';

/** Một lượt luyện trắc nghiệm; tạo câu sau khi trang chạy (câu hỏi là ngẫu nhiên). */
export function Practice({make, section}: {make: () => Question[]; section: Section}) {
  const {record} = useProgress();
  const [qs, setQs] = useState<Question[]>([]);
  const [round, setRound] = useState(0);
  const [score, setScore] = useState<[number, number]>([0, 0]);
  useEffect(() => {
    setQs(make());
    setScore([0, 0]);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [round]);
  return (
    <VStack gap={4}>
      <HStack gap={2} vAlign="center" hAlign="between">
        <Text type="supporting" color="secondary" hasTabularNumbers>
          Đúng {score[0]}/{score[1]} · {qs.length} câu
        </Text>
        <Button label="Đổi bộ câu khác" variant="ghost" onClick={() => setRound(r => r + 1)} />
      </HStack>
      {qs.map((q, i) => (
        <VStack key={`${round}-${i}`} gap={4}>
          {i > 0 && <Divider />}
          <Quiz
            q={{...q, stem: `${i + 1}. ${q.stem}`}}
            onAnswer={ok => {
              record(section, ok);
              setScore(([a, b]) => [a + (ok ? 1 : 0), b + 1]);
            }}
          />
        </VStack>
      ))}
    </VStack>
  );
}
