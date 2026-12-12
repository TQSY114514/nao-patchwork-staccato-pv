import React from 'react';
import { interpolate } from 'remotion';
import { FONTS, PALETTE } from '../../styles/tokens';

interface CardData {
  en: string;
  jp: string;
  note: string;
}

const DEFAULT_CARDS: CardData[] = [
  { en: 'Promise', jp: '約束 · 约定', note: '帰ってきたら、恋人になる。' },
  { en: 'Remember', jp: '覚えていて', note: '君が僕を忘れてしまっても' },
  { en: 'Wait for me', jp: '待っていて', note: '能力をすべて奪い終えるまで' },
  { en: 'Lover', jp: '恋人', note: '「私が、今のあなたの恋人です」' },
];

interface FlashcardDeckProps {
  localFrame: number;
  flipIntervalFrames?: number;
  cards?: CardData[];
}

export const FlashcardDeck: React.FC<FlashcardDeckProps> = ({
  localFrame,
  flipIntervalFrames = 140,
  cards = DEFAULT_CARDS,
}) => {
  const cardIdx = Math.floor(localFrame / flipIntervalFrames) % cards.length;
  const subFrame = localFrame % flipIntervalFrames;
  const flipProgress = interpolate(subFrame, [0, 20], [0, 1], { extrapolateRight: 'clamp' });
  const active = cards[cardIdx];

  return (
    <div
      style={{
        position: 'absolute',
        right: 88,
        top: 146,
        width: 410,
        height: 248,
        perspective: 1200,
        pointerEvents: 'none',
      }}
    >
      {/* Clean Top Silver Metal Binder Ring */}
      <svg
        width="410"
        height="48"
        viewBox="0 0 410 48"
        style={{ position: 'absolute', top: -28, left: 0, overflow: 'visible' }}
      >
        <circle cx="205" cy="24" r="16" fill="none" stroke="#CBD5E1" strokeWidth="2.5" />
        <circle cx="205" cy="24" r="16" fill="none" stroke="#64748B" strokeWidth="1" />
      </svg>

      {/* Stacked Frayed Dusty-Blue Wordbook Backing */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: 'translate(8px, 10px) rotate(1.8deg)',
          background: PALETTE.wordbookBlue,
          borderRadius: 2,
          border: '1px solid #364E68',
          boxShadow: '0 14px 32px rgba(15, 23, 42, 0.18)',
        }}
      />

      {/* Active Flipping Cream Index Card */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background: '#FCFBF7',
          border: '1px solid #CBD5E1',
          borderRadius: 2,
          padding: '28px 30px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          transformOrigin: 'top center',
          transform: `rotateX(${interpolate(flipProgress, [0, 1], [-55, 0])}deg)`,
          opacity: interpolate(flipProgress, [0, 0.35], [0.25, 1], { extrapolateRight: 'clamp' }),
          boxShadow: '0 10px 24px rgba(15, 23, 42, 0.12)',
        }}
      >
        {/* Top metal-ring grommet eyelet */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            left: '50%',
            width: 10,
            height: 10,
            marginLeft: -5,
            borderRadius: '50%',
            border: '2px solid #94A3B8',
            backgroundColor: '#E2E8F0',
          }}
        />
        <div style={{ fontFamily: FONTS.mono, fontSize: 12, color: '#64748B', letterSpacing: 2 }}>
          CARD #{String(cardIdx + 1).padStart(2, '0')}
        </div>
        <div>
          <div style={{ fontFamily: FONTS.jpSerif, fontSize: 40, fontWeight: 700, color: '#1E293B' }}>
            {active.en}
          </div>
          <div style={{ fontFamily: FONTS.jpSerif, fontSize: 21, color: PALETTE.wordbookBlue, marginTop: 4 }}>
            {active.jp}
          </div>
        </div>
        <div
          style={{
            fontFamily: FONTS.jpSerif,
            fontSize: 16,
            color: '#475569',
            borderTop: '1px dashed #CBD5E1',
            paddingTop: 10,
          }}
        >
          {active.note}
        </div>
      </div>
    </div>
  );
};
