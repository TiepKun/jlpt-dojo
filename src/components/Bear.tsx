import type {ReactNode} from 'react';
import {Card} from '@astryxdesign/core/Card';
import {HStack, VStack} from '@astryxdesign/core/Stack';
import {Text} from '@astryxdesign/core/Text';

export type BearMood = 'talk' | 'happy' | 'sad';

const INK = 'var(--color-text-primary)';
const FUR = 'var(--color-data-categorical-brown)';
const MUZZLE = 'var(--color-background-orange)';
const BAND = 'var(--color-background-card)';
const DOT = 'var(--color-data-categorical-red)';
const BLUSH = 'var(--color-data-categorical-pink)';

/** Gấu Dōjō: linh vật của web, đeo băng đô luyện tập. Vẽ bằng SVG, màu theo theme. */
export function Bear({mood = 'talk', size = 72}: {mood?: BearMood; size?: number}) {
  return (
    <svg width={size} height={size} viewBox="0 0 120 120" role="img" aria-label="Gấu Dōjō" style={{flexShrink: 0}}>
      {/* tai */}
      <circle cx="28" cy="30" r="16" fill={FUR} stroke={INK} strokeWidth="3" />
      <circle cx="92" cy="30" r="16" fill={FUR} stroke={INK} strokeWidth="3" />
      <circle cx="28" cy="30" r="7" fill={MUZZLE} />
      <circle cx="92" cy="30" r="7" fill={MUZZLE} />
      {/* đầu */}
      <ellipse cx="60" cy="66" rx="44" ry="40" fill={FUR} stroke={INK} strokeWidth="3" />
      {/* băng đô */}
      <path d="M17 52 Q60 36 103 52 L101 62 Q60 47 19 62 Z" fill={BAND} stroke={INK} strokeWidth="2.5" />
      <circle cx="60" cy="49" r="5" fill={DOT} />
      <path d="M101 56 l12 -6 M101 58 l13 2" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      {/* mắt */}
      {mood === 'happy' ? (
        <>
          <path d="M38 74 q6 -8 12 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M70 74 q6 -8 12 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
        </>
      ) : mood === 'sad' ? (
        <>
          <path d="M38 70 l12 -4" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <path d="M82 70 l-12 -4" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
          <circle cx="44" cy="78" r="3.5" fill={INK} />
          <circle cx="76" cy="78" r="3.5" fill={INK} />
          <path d="M84 82 q3 6 0 9 q-3 -3 0 -9" fill="var(--color-data-categorical-blue)" />
        </>
      ) : (
        <>
          <circle cx="44" cy="74" r="5" fill={INK} />
          <circle cx="76" cy="74" r="5" fill={INK} />
          <circle cx="45.5" cy="72.5" r="1.6" fill={BAND} />
          <circle cx="77.5" cy="72.5" r="1.6" fill={BAND} />
        </>
      )}
      {/* má hồng */}
      <ellipse cx="33" cy="86" rx="6" ry="4" fill={BLUSH} opacity="0.6" />
      <ellipse cx="87" cy="86" rx="6" ry="4" fill={BLUSH} opacity="0.6" />
      {/* mõm */}
      <ellipse cx="60" cy="88" rx="16" ry="12" fill={MUZZLE} stroke={INK} strokeWidth="2.5" />
      <ellipse cx="60" cy="83" rx="5" ry="3.5" fill={INK} />
      {mood === 'sad' ? (
        <path d="M53 95 q7 -5 14 0" fill="none" stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
      ) : (
        <path d="M52 90 q8 8 16 0" fill={mood === 'happy' ? DOT : 'none'} stroke={INK} strokeWidth="2.5" strokeLinecap="round" />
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
