'use client';

import {useEffect, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {BearSays} from './Bear';
import {shuffle} from '@/lib/content';
import type {Question} from '@/lib/types';

const RIGHT = ['正解！よくできました。', 'すごい！その調子！', '正解です！完璧！', 'やったね！大正解！'];
const WRONG = ['残念…もう一度確認しよう。', '惜しい！次はきっとできるよ。', '不正解です。ゆっくり見直そう。', 'ドンマイ！解説を読んでみよう。'];

/** Câu trắc nghiệm: phương án đầu tiên trong dữ liệu là đáp án đúng. Trả lời xong, gấu Dōjō hiện ra và giải thích. */
export function Quiz({q, onAnswer}: {q: Question; onAnswer?: (ok: boolean) => void}) {
  // Trộn sau khi trang chạy để lần vẽ đầu trên máy chủ và trình duyệt giống nhau.
  const [opts, setOpts] = useState(q.options);
  useEffect(() => setOpts(shuffle(q.options)), [q]);
  const [picked, setPicked] = useState<string | null>(null);
  const [say, setSay] = useState('');
  const right = q.options[0];
  const ok = picked === right;
  return (
    <VStack gap={2}>
      {q.stem.split('\n').map((line, i) => (
        <Text key={i} type="large">
          {line}
        </Text>
      ))}
      <Grid columns={{minWidth: 200}} gap={1.5}>
        {opts.map(o => (
          <Button
            key={o}
            label={o}
            variant={picked && o === right ? 'primary' : picked === o ? 'destructive' : 'secondary'}
            isDisabled={picked !== null && o !== right && o !== picked}
            onClick={() => {
              if (picked) return;
              setPicked(o);
              const list = o === right ? RIGHT : WRONG;
              setSay(list[Math.floor(Math.random() * list.length)]);
              onAnswer?.(o === right);
            }}
          />
        ))}
      </Grid>
      {picked && (
        <BearSays mood={ok ? 'happy' : 'sad'} ja={say}>
          <Text weight="semibold">{ok ? `Đúng rồi: ${right}` : `Bạn chọn: ${picked}. Đáp án đúng: ${right}`}</Text>
          {(q.explanation ?? '').split('\n').filter(Boolean).map((line, i) => (
            <Text key={i}>{line}</Text>
          ))}
        </BearSays>
      )}
    </VStack>
  );
}
