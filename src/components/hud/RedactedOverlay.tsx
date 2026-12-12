import React from 'react';
import { interpolate } from 'remotion';
import { seededHash } from '../../data/audioEnvelope';
import { FONTS } from '../../styles/tokens';

interface RedactedOverlayProps {
  progress: number;
  localFrame: number;
  words?: string[];
  showPaperBackdrop?: boolean;
}

const LEFT_COLUMN_TRAITS = [
  '弱音 // WEAKNESS',
  '涙 // UNSHED TEARS',
  '甘え · DEPENDENCE',
  '普通の日常 / ORDINARY',
  '兄との記憶 · KAZUKI',
  '孤独 // ISOLATION',
  '寂しさ · LONELINESS',
  '名前 · TOMORI NAO',
  '本音 [TRUE VOICE]',
  '傷跡 / WAREHOUSE SCARS',
  '約束の言葉 · FLASHCARD',
  '存在認知 · VISIBILITY',
  '生徒会長 · PRESIDENT',
  'ビデオカメラ // ARCHIVE',
  'ツギハギ · PATCHWORK',
  '星ノ海学園 // CLASS 1-A',
  '見返りなし · NO PROMISE',
  '約束 // PROMISE KEEP',
];

const RIGHT_COLUMN_TRAITS = [
  'ALEXANDER_NO.4 // CAM',
  'REMOVE_ALL_ATTACHMENTS',
  'SUBJECT: HOSHINOUMI_01',
  'FILTER_MODE: STRICT',
  'ZHIEND // BLOOD COLOUR',
  'ERR_MEMORY_CORRUPTION',
  'BOREDOM // 退屈でしょ',
  'REDACTED // SIGNAL_DROP',
  'TAPE_REEL // EP_01_13',
  'WORDBOOK // ENGLISH_NOTES',
  'REC_STATE // STAND_BY',
  'MEMORY_TRACE // PRESERVED',
];

export const RedactedOverlay: React.FC<RedactedOverlayProps> = ({
  progress,
  localFrame,
  words = LEFT_COLUMN_TRAITS,
  showPaperBackdrop = true,
}) => {
  const exactProgress = interpolate(progress, [0, 1], [0, words.length], { extrapolateRight: 'clamp' });

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', pointerEvents: 'none' }}>
      {showPaperBackdrop && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 65% 45%, #2B313B 0%, #171B21 68%, #0E1116 100%)',
          }}
        />
      )}

      {/* Drifting dense blurred columns of redacted dossiers across left & right background margins */}
      <div
        style={{
          position: 'absolute',
          left: 72,
          top: 40,
          transform: `translate3d(0, ${(36 - localFrame * 0.24).toFixed(2)}px, 0)`,
          width: 680,
          display: 'flex',
          flexDirection: 'column',
          gap: 14,
          opacity: 0.42,
          filter: 'blur(1px)',
        }}
      >
        {words.map((item, idx) => {
          const triggerFrame = (idx / words.length) * 800;
          const wipeFrac =
            exactProgress >= idx
              ? interpolate(localFrame - triggerFrame * 0.6, [0, 14], [0, 1], {
                  extrapolateLeft: 'clamp',
                  extrapolateRight: 'clamp',
                })
              : 0;
          const barW = Math.min(96, 56 + seededHash(idx, 9) * 34);

          return (
            <div
              key={item}
              style={{
                position: 'relative',
                display: 'inline-flex',
                alignItems: 'center',
                gap: 12,
                fontSize: 20,
                color: '#CBD5E1',
                fontFamily: FONTS.mono,
                letterSpacing: 2,
              }}
            >
              <span style={{ opacity: 0.45 }}>{String(idx + 1).padStart(2, '0')}</span>
              <span>{item}</span>
              {wipeFrac > 0.01 && (
                <div
                  style={{
                    position: 'absolute',
                    left: 34,
                    top: -2,
                    bottom: -2,
                    width: `${(barW * wipeFrac).toFixed(1)}%`,
                    backgroundColor: '#0B0D11',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                />
              )}
            </div>
          );
        })}
      </div>

      {/* Right-edge background archive blur stream */}
      <div
        style={{
          position: 'absolute',
          right: 64,
          top: 48,
          transform: `translate3d(0, ${(-18 + localFrame * 0.14).toFixed(2)}px, 0)`,
          width: 520,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-end',
          gap: 18,
          opacity: 0.28,
          filter: 'blur(1.2px)',
          fontFamily: FONTS.mono,
          fontSize: 16,
          color: '#94A3B8',
          letterSpacing: 3,
        }}
      >
        {RIGHT_COLUMN_TRAITS.map((entry, idx) => (
          <div key={entry} style={{ position: 'relative', padding: '2px 8px' }}>
            <span>{entry}</span>
            {idx % 2 === 0 && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  backgroundColor: 'rgba(11, 13, 17, 0.85)',
                }}
              />
            )}
          </div>
        ))}
      </div>

    </div>
  );
};
