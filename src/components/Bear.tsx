import type {ReactNode} from 'react';
import {Card} from '@astryxdesign/core/Card';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';

export type BearMood = 'talk' | 'happy' | 'sad';

// Màu cố định (gấu luôn trắng ở cả giao diện sáng lẫn tối).
const LINE = 'dimgray';
const FUR = 'white';
const INNER = 'lightpink';
const EYE = 'black';
const BAND = 'crimson';
const BLUSH = 'hotpink';

/** Gấu Dōjō: gấu trắng tròn, đeo băng đô đỏ luyện tập. Vẽ bằng SVG. */
export function Bear({mood = 'talk', size = 72}: {mood?: BearMood; size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Gấu Dōjō" style={{flexShrink: 0}}>
      {/* tai */}
      <circle cx="27" cy="34" r="15" fill={FUR} stroke={LINE} strokeWidth="2.5" />
      <circle cx="93" cy="34" r="15" fill={FUR} stroke={LINE} strokeWidth="2.5" />
      <circle cx="27" cy="34" r="8" fill={INNER} />
      <circle cx="93" cy="34" r="8" fill={INNER} />
      {/* đầu tròn, to */}
      <ellipse cx="60" cy="68" rx="46" ry="42" fill={FUR} stroke={LINE} strokeWidth="2.5" />
      {/* băng đô đỏ, nơ bay bên phải */}
      <path d="M16 54 Q60 36 104 54 L103 62 Q60 45 17 62 Z" fill={BAND} />
      <path d="M102 56 q10 -10 14 -4 q-4 6 -14 4 M102 58 q8 10 13 5 q-3 -7 -13 -5" fill={BAND} />
      <circle cx="60" cy="47" r="4.5" fill={FUR} />
      {/* mắt */}
      {mood === 'happy' ? (
        <>
          <path d="M36 76 q7 -9 14 0" fill="none" stroke={EYE} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M70 76 q7 -9 14 0" fill="none" stroke={EYE} strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : mood === 'sad' ? (
        <>
          <path d="M35 69 l11 -4" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <path d="M85 69 l-11 -4" stroke={LINE} strokeWidth="2.5" strokeLinecap="round" />
          <ellipse cx="43" cy="77" rx="5" ry="6" fill={EYE} />
          <ellipse cx="77" cy="77" rx="5" ry="6" fill={EYE} />
          <circle cx="44.5" cy="75" r="1.8" fill={FUR} />
          <circle cx="78.5" cy="75" r="1.8" fill={FUR} />
          <path d="M84 84 q3.5 6 0 9.5 q-3.5 -3.5 0 -9.5" fill="deepskyblue" />
        </>
      ) : (
        <>
          <ellipse cx="43" cy="75" rx="6" ry="7" fill={EYE} />
          <ellipse cx="77" cy="75" rx="6" ry="7" fill={EYE} />
          <circle cx="45" cy="72.5" r="2.4" fill={FUR} />
          <circle cx="79" cy="72.5" r="2.4" fill={FUR} />
          <circle cx="41.5" cy="78" r="1" fill={FUR} />
          <circle cx="75.5" cy="78" r="1" fill={FUR} />
        </>
      )}
      {/* má hồng */}
      <ellipse cx="30" cy="88" rx="7" ry="4.5" fill={BLUSH} opacity="0.45" />
      <ellipse cx="90" cy="88" rx="7" ry="4.5" fill={BLUSH} opacity="0.45" />
      {/* mũi và miệng nhỏ */}
      <ellipse cx="60" cy="84" rx="4.5" ry="3.2" fill={EYE} />
      {mood === 'sad' ? (
        <path d="M54 95 q6 -4 12 0" fill="none" stroke={EYE} strokeWidth="2.2" strokeLinecap="round" />
      ) : mood === 'happy' ? (
        <path d="M52 89 q8 10 16 0 Z" fill={INNER} stroke={EYE} strokeWidth="2.2" strokeLinejoin="round" />
      ) : (
        <path d="M53 89 q3.5 4 7 0 q3.5 4 7 0" fill="none" stroke={EYE} strokeWidth="2.2" strokeLinecap="round" />
      )}
    </svg>
  );
}

/** Gấu nói một câu: lời tiếng Nhật in đậm, phần giải thích tiếng Việt bên dưới. */
export function BearSays({mood = 'talk', ja, children, size = 64}: {mood?: BearMood; ja?: string; children?: ReactNode; size?: number}) {
  return (
    <HStack gap={2} vAlign="start">
      <Bear mood={mood} size={size} />
      <Card variant={mood === 'happy' ? 'green' : mood === 'sad' ? 'red' : 'blue'} padding={3}>
        <VStack gap={1}>
          {ja && (
            <Text type="large" weight="semibold">
              {ja}
            </Text>
          )}
          {children}
        </VStack>
      </Card>
    </HStack>
  );
}
