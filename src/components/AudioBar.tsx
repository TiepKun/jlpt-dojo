'use client';

import {useState} from 'react';
import {Card} from '@astryxdesign/core/Card';
import {HStack, VStack, StackItem} from '@astryxdesign/core/Layout';
import {IconButton} from '@astryxdesign/core/IconButton';
import {Icon} from '@astryxdesign/core/Icon';
import {Slider} from '@astryxdesign/core/Slider';
import {Text} from '@astryxdesign/core/Text';
import {SegmentedControl, SegmentedControlItem} from '@astryxdesign/core/SegmentedControl';
import {PlayIcon, PauseIcon, StopIcon} from '@heroicons/react/24/solid';
import {useSpeechPlayer} from '@/lib/speech';

const RATES = ['0.8', '1', '1.2'];

/** Thanh phát hội thoại: Phát / Tạm dừng, Dừng, kéo tới câu bất kỳ, chọn tốc độ. */
export function AudioBar({lines, label = 'Hội thoại'}: {lines: string[]; label?: string}) {
  const [rate, setRate] = useState('1');
  const pl = useSpeechPlayer(lines, Number(rate));
  const playing = pl.state === 'playing';
  return (
    <Card variant="muted" padding={3}>
      <VStack gap={2}>
        <HStack gap={2} vAlign="center">
          <IconButton
            label={playing ? 'Tạm dừng' : pl.state === 'paused' ? 'Tiếp tục' : 'Phát'}
            tooltip={playing ? 'Tạm dừng' : pl.state === 'paused' ? 'Tiếp tục' : 'Phát'}
            variant="primary"
            icon={<Icon icon={playing ? PauseIcon : PlayIcon} />}
            onClick={playing ? pl.pause : pl.play}
            isDisabled={!pl.supported}
          />
          <IconButton
            label="Dừng"
            tooltip="Dừng và về đầu"
            icon={<Icon icon={StopIcon} />}
            onClick={pl.stop}
            isDisabled={pl.state === 'idle'}
          />
          <StackItem size="fill">
            <Slider
              label={`Vị trí trong ${label.toLowerCase()}`}
              isLabelHidden
              valueDisplay="none"
              min={0}
              max={Math.max(1, pl.total - 1)}
              step={1}
              value={pl.index}
              onChange={(v: number) => pl.seek(v)}
              isDisabled={pl.total < 2}
            />
          </StackItem>
          <Text type="supporting" hasTabularNumbers>
            {pl.state === 'idle' ? `${pl.total} câu` : `Câu ${pl.index + 1}/${pl.total}`}
          </Text>
        </HStack>
        <HStack gap={2} vAlign="center" hAlign="between">
          <Text type="supporting">
            {playing ? 'Đang phát' : pl.state === 'paused' ? 'Đã tạm dừng' : label}
          </Text>
          <SegmentedControl label="Tốc độ đọc" size="sm" value={rate} onChange={setRate}>
            {RATES.map(r => (
              <SegmentedControlItem key={r} value={r} label={`${r}×`} />
            ))}
          </SegmentedControl>
        </HStack>
        {!pl.supported && <Text type="supporting">Trình duyệt này không có giọng đọc tiếng Nhật.</Text>}
      </VStack>
    </Card>
  );
}
