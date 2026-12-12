'use client';

import {useEffect, useState} from 'react';
import {Button} from '@astryxdesign/core/Button';
import {Grid} from '@astryxdesign/core/Grid';
import {VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';
import {Banner} from '@astryxdesign/core/Banner';
import {shuffle} from '@/lib/content';
import type {Question} from '@/lib/types';

/** Câu trắc nghiệm: phương án đầu tiên trong dữ liệu là đáp án đúng. */
export function Quiz({q, onAnswer}: {q: Question; onAnswer?: (ok: boolean) => void}) {
  // Shuffle after mount so server and client render the same first frame.
  const [opts, setOpts] = useState(q.options);
  useEffect(() => setOpts(shuffle(q.options)), [q]);
  const [picked, setPicked] = useState<string | null>(null);
  const right = q.options[0];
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
              onAnswer?.(o === right);
            }}
          />
        ))}
      </Grid>
      {picked && (
        <Banner
          status={picked === right ? 'success' : 'error'}
          title={picked === right ? 'Đúng' : `Chưa đúng. Đáp án: ${right}`}
          description={q.explanation}
        />
      )}
    </VStack>
  );
}
