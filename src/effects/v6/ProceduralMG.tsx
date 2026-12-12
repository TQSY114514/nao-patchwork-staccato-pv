import React from 'react';
import { AbsoluteFill, interpolate } from 'remotion';
import { getAudioLow, getAudioRms } from '../../data/audioEnvelope';
import { easeInOutCubic, easeOutExpoSnap, easeOutQuart } from '../camera';

export interface CassetteReelMGProps {
  frame: number;
  startFrame?: number;
  endFrame?: number;
  opacity?: number;
}

const FONT_JP = `'Noto Serif JP', 'Noto Sans JP', 'Yu Gothic UI', sans-serif`;
const FONT_MONO = `'JetBrains Mono', 'Consolas', monospace`;

/**
 * Original Procedural MG #1: Zhiyun / ZHIEND dual-reel cassette player & beat VU deck.
 * Zero static images — rendered cleanly via layered SVG & CSS 3D geometry.
 */
export const CassetteReelMG: React.FC<CassetteReelMGProps> = ({
  frame,
  startFrame = 311,
  endFrame = 551,
  opacity = 1,
}) => {
  const local = Math.max(0, frame - startFrame);
  const dur = Math.max(1, endFrame - startFrame);
  const progress = Math.min(1, local / dur);

  const low = getAudioLow(frame);
  const rms = getAudioRms(frame);

  const entryScale = interpolate(local, [0, 26], [0.88, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });
  const tiltY = interpolate(progress, [0, 0.5, 1], [-8, 3, -4], {
    easing: easeInOutCubic,
  });
  const tiltX = interpolate(progress, [0, 1], [5, -3], {
    easing: easeInOutCubic,
  });

  const reelDeg = -(local * 3.8);
  const leftRadius = interpolate(progress, [0, 1], [62, 46]);
  const rightRadius = interpolate(progress, [0, 1], [44, 62]);

  const sec = (local / 60).toFixed(2).padStart(5, '0');
  const vuBars = Array.from({ length: 14 }, (_, i) => {
    const wave = Math.sin(local * 0.24 + i * 0.72) * 0.5 + 0.5;
    const h = Math.min(1, 0.22 + (low * 0.6 + rms * 0.4) * (0.45 + wave * 0.8));
    return h;
  });

  const renderSpokes = (cx: number, cy: number, deg: number) => (
    <g transform={`translate(${cx}, ${cy}) rotate(${deg.toFixed(1)})`}>
      <circle r={34} fill="#141821" stroke="#EAE1D5" strokeWidth={2.5} />
      <circle r={12} fill="#FAF6F0" />
      {[0, 60, 120, 180, 240, 300].map((a) => (
        <rect
          key={a}
          x={-3}
          y={-31}
          width={6}
          height={15}
          rx={2}
          fill="#EAE1D5"
          transform={`rotate(${a})`}
        />
      ))}
    </g>
  );

  return (
    <AbsoluteFill
      style={{
        opacity,
        background:
          'radial-gradient(circle at 50% 42%, #1C2434 0%, #10141D 68%, #090B11 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {/* Subtle cutting-mat blueprint grid */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundImage:
            'linear-gradient(rgba(255,255,255,0.035) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.035) 1px, transparent 1px)',
          backgroundSize: '48px 48px',
        }}
      />

      {/* Giant typographic track watermark */}
      <div
        style={{
          position: 'absolute',
          top: '10%',
          fontFamily: FONT_MONO,
          fontSize: 150,
          fontWeight: 900,
          letterSpacing: '0.16em',
          color: 'rgba(255, 255, 255, 0.035)',
          whiteSpace: 'nowrap',
          transform: `translate3d(${((0.5 - progress) * 140).toFixed(1)}px, 0, 0)`,
        }}
      >
        ZHIEND // SIDE A
      </div>

      {/* 3D Cassette Deck Shell */}
      <div
        style={{
          position: 'relative',
          width: 920,
          height: 560,
          transform: `perspective(1200px) rotateY(${tiltY.toFixed(2)}deg) rotateX(${tiltX.toFixed(2)}deg) scale(${(entryScale * (1 + low * 0.015)).toFixed(4)})`,
          background: 'linear-gradient(155deg, #272E3D 0%, #191E2A 100%)',
          borderRadius: 24,
          border: '2px solid rgba(255,255,255,0.16)',
          boxShadow: '0 36px 80px rgba(0,0,0,0.58)',
          padding: 36,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
        }}
      >
        {/* Top cream paper sticker label */}
        <div
          style={{
            background: '#F4EDE1',
            borderRadius: 12,
            padding: '18px 28px',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderTop: '8px solid #D94E67',
          }}
        >
          <div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 14,
                fontWeight: 700,
                letterSpacing: '0.2em',
                color: '#D94E67',
              }}
            >
              REC ● TOMORI NAO ARCHIVE // C-60
            </div>
            <div
              style={{
                fontFamily: FONT_JP,
                fontSize: 30,
                fontWeight: 800,
                color: '#192130',
                marginTop: 4,
              }}
            >
              ツギハギスタッカート — TAPE {sec}s
            </div>
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 22,
              fontWeight: 800,
              color: '#192130',
              border: '2px solid #192130',
              padding: '4px 12px',
              borderRadius: 6,
            }}
          >
            A
          </div>
        </div>

        {/* Center smoked cassette window with rotating SVG reels */}
        <div
          style={{
            position: 'relative',
            height: 240,
            background: '#0F131B',
            borderRadius: 14,
            border: '2px solid rgba(255,255,255,0.12)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <svg width={760} height={210} viewBox="0 0 760 210">
            {/* Magnetic tape ribbon spanning between reels */}
            <path
              d={`M ${210 - leftRadius * 0.2} ${105 + leftRadius} Q 380 ${178 + Math.sin(local * 0.28) * 3} ${550 + rightRadius * 0.2} ${105 + rightRadius}`}
              fill="none"
              stroke="#5E3541"
              strokeWidth={4}
            />
            {/* Tape coils */}
            <circle cx={210} cy={105} r={leftRadius} fill="#2A1F26" stroke="#4D3640" strokeWidth={3} />
            <circle cx={550} cy={105} r={rightRadius} fill="#2A1F26" stroke="#4D3640" strokeWidth={3} />
            {renderSpokes(210, 105, reelDeg)}
            {renderSpokes(550, 105, reelDeg)}
            {/* Center tape window ruler */}
            <rect x={315} y={76} width={130} height={58} rx={6} fill="#18202C" stroke="rgba(255,255,255,0.18)" />
            {[0, 1, 2, 3, 4, 5, 6].map((tick) => (
              <line
                key={tick}
                x1={332 + tick * 16}
                y1={96}
                x2={332 + tick * 16}
                y2={114}
                stroke={tick === 3 ? '#D94E67' : 'rgba(255,255,255,0.4)'}
                strokeWidth={tick === 3 ? 2.5 : 1.5}
              />
            ))}
          </svg>
        </div>

        {/* Bottom VU meter & stitching telemetry */}
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'flex-end',
            paddingTop: 6,
          }}
        >
          <div style={{ display: 'flex', gap: 6, alignItems: 'flex-end', height: 42 }}>
            {vuBars.map((h, idx) => (
              <div
                key={idx}
                style={{
                  width: 12,
                  height: `${Math.round(h * 40)}px`,
                  borderRadius: 3,
                  background: idx > 10 ? '#D94E67' : idx > 6 ? '#E89B82' : '#7BC4B6',
                }}
              />
            ))}
          </div>
          <div
            style={{
              fontFamily: FONT_MONO,
              fontSize: 15,
              letterSpacing: '0.18em',
              color: 'rgba(244,237,225,0.68)',
            }}
          >
            HOSHINOUMI ARCHIVE // PLAYBACK 1.00x
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

export interface ScissorsCutMGProps {
  frame: number;
  startFrame?: number;
  endFrame?: number;
  angleDeg?: number;
  splitLabel?: string;
  opacity?: number;
}

/**
 * Original Procedural MG #2: Animated tailor scissors shearing a patchwork card seam
 * along a stitched cutting track.
 */
export const ScissorsCutMG: React.FC<ScissorsCutMGProps> = ({
  frame,
  startFrame = 649,
  endFrame = 726,
  angleDeg = -14,
  splitLabel = 'ツギハギ // STACCATO CUT',
  opacity = 1,
}) => {
  const local = Math.max(0, frame - startFrame);
  const dur = Math.max(1, endFrame - startFrame);
  const progress = Math.min(1, local / dur);

  const cutTravel = interpolate(progress, [0.08, 0.82], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutQuart,
  });
  const shearOffset = interpolate(progress, [0.35, 1], [0, 44], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });
  const bladeSnip = Math.sin(local * 0.55) * 16;
  const scissorX = interpolate(cutTravel, [0, 1], [-180, 1980]);

  return (
    <AbsoluteFill
      style={{
        opacity,
        background: '#171C28',
        overflow: 'hidden',
        justifyContent: 'center',
        alignItems: 'center',
      }}
    >
      {/* Rotated cutting board + split parchment sheets */}
      <div
        style={{
          position: 'absolute',
          width: 2400,
          height: 1500,
          transform: `rotate(${angleDeg}deg)`,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        {/* Top half */}
        <div
          style={{
            width: '100%',
            height: 740,
            background: 'linear-gradient(180deg, #F5EFE6 0%, #EADFD1 100%)',
            transform: `translate3d(${-shearOffset * 0.4}px, ${-shearOffset}px, 0)`,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            paddingBottom: 28,
            boxShadow: '0 14px 36px rgba(0,0,0,0.35)',
          }}
        >
          <span
            style={{
              fontFamily: FONT_MONO,
              fontSize: 34,
              fontWeight: 900,
              letterSpacing: '0.28em',
              color: '#1A202E',
            }}
          >
            {splitLabel}
          </span>
        </div>

        {/* Center gap revealing crimson stitch seam */}
        <div
          style={{
            width: '100%',
            height: 20,
            position: 'relative',
            display: 'flex',
            alignItems: 'center',
          }}
        >
          <div
            style={{
              width: `${(cutTravel * 100).toFixed(1)}%`,
              height: 4,
              borderTop: '4px dashed #D94E67',
            }}
          />
        </div>

        {/* Bottom half */}
        <div
          style={{
            width: '100%',
            height: 740,
            background: 'linear-gradient(0deg, #EDE2D3 0%, #F7F1E8 100%)',
            transform: `translate3d(${shearOffset * 0.4}px, ${shearOffset}px, 0)`,
            display: 'flex',
            alignItems: 'flex-start',
            justifyContent: 'center',
            paddingTop: 28,
            boxShadow: '0 -14px 36px rgba(0,0,0,0.35)',
          }}
        >
          <span
            style={{
              fontFamily: FONT_JP,
              fontSize: 28,
              fontWeight: 800,
              letterSpacing: '0.36em',
              color: '#D94E67',
            }}
          >
            切 り 離 し た 記 憶
          </span>
        </div>
      </div>

      {/* Traveling vector scissors */}
      <svg
        width={260}
        height={220}
        viewBox="0 0 260 220"
        style={{
          position: 'absolute',
          left: 0,
          top: '50%',
          marginTop: -110,
          transform: `translate3d(${(scissorX - 130).toFixed(1)}px, ${(
            Math.tan((angleDeg * Math.PI) / 180) *
            (scissorX - 960)
          ).toFixed(1)}px, 0) rotate(${angleDeg}deg)`,
          filter: 'drop-shadow(0 12px 24px rgba(0,0,0,0.45))',
        }}
      >
        <g transform={`translate(130, 110) rotate(${(-bladeSnip).toFixed(1)})`}>
          <path d="M -20,-6 L 110,-22 L 102,-2 L -18,4 Z" fill="#E6ECF5" stroke="#18202C" strokeWidth={3} />
          <circle cx={-48} cy={-26} r={24} fill="none" stroke="#D94E67" strokeWidth={11} />
        </g>
        <g transform={`translate(130, 110) rotate(${bladeSnip.toFixed(1)})`}>
          <path d="M -20,6 L 110,22 L 102,2 L -18,-4 Z" fill="#C4CEDD" stroke="#18202C" strokeWidth={3} />
          <circle cx={-48} cy={26} r={24} fill="none" stroke="#18202C" strokeWidth={11} />
        </g>
        <circle cx={130} cy={110} r={8} fill="#D94E67" stroke="#FAF6F0" strokeWidth={2.5} />
      </svg>
    </AbsoluteFill>
  );
};

export interface WordbookFlipMGProps {
  frame: number;
  startFrame: number;
  endFrame: number;
  pageIndex: 1 | 2 | 3 | 4;
  opacity?: number;
}

const WORDBOOK_PAGES: Record<
  1 | 2 | 3 | 4,
  { word: string; jp: string; gloss: string; tag: string }
> = {
  1: {
    word: 'patchwork',
    jp: 'つぎはぎ / 拼凑',
    gloss: 'fragments held together only by fragile thread',
    tag: 'WORD 01 // MEMO',
  },
  2: {
    word: 'staccato',
    jp: 'スタッカート / 断音',
    gloss: 'every beat cut short before it can linger',
    tag: 'WORD 02 // RHYTHM',
  },
  3: {
    word: 'promise',
    jp: '約束 / 约定',
    gloss: 'a ZHIEND ticket waiting beyond the fever',
    tag: 'WORD 03 // EP.12',
  },
  4: {
    word: 'homecoming',
    jp: 'ただいま / 我回来了',
    gloss: 'a tattered wordbook finally opened in daylight',
    tag: 'WORD 04 // EP.13',
  },
};

/**
 * Original Procedural MG #3: 3D spiral-bound English vocabulary wordbook
 * with interactive flipping cream card page.
 */
export const WordbookFlipMG: React.FC<WordbookFlipMGProps> = ({
  frame,
  startFrame,
  endFrame,
  pageIndex,
  opacity = 1,
}) => {
  const local = Math.max(0, frame - startFrame);
  const dur = Math.max(1, endFrame - startFrame);
  const progress = Math.min(1, local / dur);

  const page = WORDBOOK_PAGES[pageIndex];
  const nextPage = WORDBOOK_PAGES[((pageIndex % 4) + 1) as 1 | 2 | 3 | 4];

  const flipAngle = interpolate(progress, [0.16, 0.86], [0, -180], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeInOutCubic,
  });

  const midFold = Math.sin((Math.abs(flipAngle) / 180) * Math.PI);
  const bookDrift = Math.sin(local * 0.04) * 3;

  return (
    <AbsoluteFill
      style={{
        opacity,
        background: 'radial-gradient(circle at 50% 48%, #2E282B 0%, #1B181C 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      <div
        style={{
          position: 'relative',
          width: 1120,
          height: 640,
          perspective: '1600px',
          transformStyle: 'preserve-3d',
          transform: `translate3d(0, ${bookDrift.toFixed(2)}px, 0) rotate(-1.5deg)`,
          display: 'flex',
        }}
      >
        {/* Left fixed card page */}
        <div
          style={{
            position: 'relative',
            width: '50%',
            height: '100%',
            background: '#EFE4D4',
            borderRadius: '18px 4px 4px 18px',
            border: '2px solid #D3C3AF',
            padding: '46px 44px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '-12px 24px 50px rgba(0,0,0,0.45)',
            transform: 'translateZ(-1px)',
            backgroundImage:
              'repeating-linear-gradient(transparent, transparent 43px, rgba(55, 86, 128, 0.14) 44px)',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: '#8A525C', letterSpacing: '0.2em' }}>
            {page.tag}
          </div>
          <div>
            <div style={{ fontFamily: FONT_JP, fontSize: 64, fontWeight: 900, color: '#1F2430', lineHeight: 1.05 }}>
              {page.word}
            </div>
            <div style={{ fontFamily: FONT_JP, fontSize: 28, fontWeight: 700, color: '#D94E67', marginTop: 14 }}>
              {page.jp}
            </div>
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: '#4B505E', lineHeight: 1.6 }}>
            “{page.gloss}”
          </div>
          {/* Spine shadow cast during flip */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '18px 4px 4px 18px',
              background: 'linear-gradient(90deg, rgba(0,0,0,0) 60%, rgba(20,14,16,0.34) 100%)',
              opacity: midFold * 0.85,
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Right under-page (revealed as top card flips) */}
        <div
          style={{
            position: 'relative',
            width: '50%',
            height: '100%',
            background: '#F7EFE3',
            borderRadius: '4px 18px 18px 4px',
            border: '2px solid #D3C3AF',
            padding: '46px 44px',
            boxSizing: 'border-box',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            boxShadow: '14px 24px 50px rgba(0,0,0,0.45)',
            transform: 'translateZ(-1px)',
            backgroundImage:
              'repeating-linear-gradient(transparent, transparent 43px, rgba(55, 86, 128, 0.14) 44px)',
          }}
        >
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: '#4B6B8A', letterSpacing: '0.2em' }}>
            {nextPage.tag}
          </div>
          <div>
            <div style={{ fontFamily: FONT_JP, fontSize: 56, fontWeight: 900, color: '#242A36' }}>
              {nextPage.word}
            </div>
            <div style={{ fontFamily: FONT_JP, fontSize: 25, fontWeight: 700, color: '#4B6B8A', marginTop: 12 }}>
              {nextPage.jp}
            </div>
          </div>
          <div style={{ fontFamily: FONT_MONO, fontSize: 15, color: '#58606E' }}>
            NOTE // HOSHINOUMI VOCABULARY CARD
          </div>
          {/* Right spine cast shadow early in turn */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              borderRadius: '4px 18px 18px 4px',
              background: 'linear-gradient(270deg, rgba(0,0,0,0) 58%, rgba(20,14,16,0.34) 100%)',
              opacity: (1 - Math.min(1, Math.abs(flipAngle) / 140)) * midFold * 0.9,
              pointerEvents: 'none',
            }}
          />
        </div>

        {/* Two-sided animated turning page leaf hinged along center spine (0 -> -180deg) */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 0,
            width: '50%',
            height: '100%',
            transformOrigin: 'left center',
            transform: `rotateY(${flipAngle.toFixed(2)}deg)`,
            transformStyle: 'preserve-3d',
            zIndex: 10,
          }}
        >
          {/* Front face (visible from 0deg to -90deg on right side) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              background: '#FBF5EC',
              borderRadius: '4px 18px 18px 4px',
              border: '2px solid #D9C9B6',
              padding: '46px 44px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '6px 18px 34px rgba(0,0,0,0.28)',
              backgroundImage:
                'repeating-linear-gradient(transparent, transparent 43px, rgba(55, 86, 128, 0.14) 44px)',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 14, color: '#D94E67', letterSpacing: '0.2em' }}>
              PAGE 0{pageIndex} / 04
            </div>
            <div style={{ fontFamily: FONT_JP, fontSize: 32, fontWeight: 800, color: '#272D3A', lineHeight: 1.7 }}>
              ただいま、と言えたら。
              <br />
              記憶を繋ぐ単語帳。
            </div>
            <div style={{ height: 4, width: 120, background: '#D94E67' }} />
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '4px 18px 18px 4px',
                background: 'rgba(28, 22, 24, 0.16)',
                opacity: midFold,
                pointerEvents: 'none',
              }}
            />
          </div>

          {/* Back face (visible from -90deg to -180deg landing cleanly onto left side) */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'rotateY(180deg)',
              backfaceVisibility: 'hidden',
              WebkitBackfaceVisibility: 'hidden',
              background: '#EFE4D4',
              borderRadius: '18px 4px 4px 18px',
              border: '2px solid #D3C3AF',
              padding: '46px 44px',
              boxSizing: 'border-box',
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              boxShadow: '-8px 18px 34px rgba(0,0,0,0.32)',
              backgroundImage:
                'repeating-linear-gradient(transparent, transparent 43px, rgba(55, 86, 128, 0.14) 44px)',
            }}
          >
            <div style={{ fontFamily: FONT_MONO, fontSize: 15, fontWeight: 700, color: '#8A525C', letterSpacing: '0.2em' }}>
              {nextPage.tag}
            </div>
            <div>
              <div style={{ fontFamily: FONT_JP, fontSize: 64, fontWeight: 900, color: '#1F2430', lineHeight: 1.05 }}>
                {nextPage.word}
              </div>
              <div style={{ fontFamily: FONT_JP, fontSize: 28, fontWeight: 700, color: '#D94E67', marginTop: 14 }}>
                {nextPage.jp}
              </div>
            </div>
            <div style={{ fontFamily: FONT_MONO, fontSize: 16, color: '#4B505E', lineHeight: 1.6 }}>
              “{nextPage.gloss}”
            </div>
            <div
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: '18px 4px 4px 18px',
                background: 'rgba(28, 22, 24, 0.16)',
                opacity: midFold,
                pointerEvents: 'none',
              }}
            />
          </div>
        </div>

        {/* Center spiral binding rings on top layer */}
        <div
          style={{
            position: 'absolute',
            left: '50%',
            top: 28,
            bottom: 28,
            width: 24,
            marginLeft: -12,
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            pointerEvents: 'none',
            transform: 'translateZ(4px)',
            zIndex: 20,
          }}
        >
          {Array.from({ length: 11 }, (_, i) => (
            <div
              key={i}
              style={{
                width: 24,
                height: 10,
                borderRadius: 6,
                background: 'linear-gradient(90deg, #6E7685 0%, #D8DEE8 55%, #5A6270 100%)',
                boxShadow: '0 2px 5px rgba(0,0,0,0.45)',
              }}
            />
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export interface RotatingTypeCorridorMGProps {
  frame: number;
  startFrame: number;
  endFrame: number;
  variant?: 'crimson' | 'navy';
  opacity?: number;
}

const CORRIDOR_SLOGANS = [
  'DON’T GET USED TO THIS',
  'ツギハギスタッカート',
  'TOMORI NAO // 154',
  '忘れないで、あの約束',
  'ZHIEND ACOUSTIC',
];

/**
 * Original Procedural MG #4: Deep 3D kinetic typography tunnel with counter-rotating
 * geometric registration rings and beat-reactive optical reticle.
 */
export const RotatingTypeCorridorMG: React.FC<RotatingTypeCorridorMGProps> = ({
  frame,
  startFrame,
  endFrame,
  variant = 'crimson',
  opacity = 1,
}) => {
  const local = Math.max(0, frame - startFrame);
  const dur = Math.max(1, endFrame - startFrame);
  const progress = Math.min(1, local / dur);
  const low = getAudioLow(frame);

  const accent = variant === 'crimson' ? '#E44F6B' : '#6BA4E8';
  const ringCount = 5;

  return (
    <AbsoluteFill
      style={{
        opacity,
        background:
          variant === 'crimson'
            ? 'radial-gradient(circle at 50% 50%, #26121C 0%, #100E16 68%, #07080D 100%)'
            : 'radial-gradient(circle at 50% 50%, #142236 0%, #0D1420 68%, #070A10 100%)',
        justifyContent: 'center',
        alignItems: 'center',
        overflow: 'hidden',
      }}
    >
      {Array.from({ length: ringCount }, (_, i) => {
        const cycle = (progress * 1.8 + i / ringCount) % 1;
        const scale = interpolate(cycle, [0, 1], [0.22, 2.25]);
        const rot = (i % 2 === 0 ? 1 : -1) * (local * 0.65 + i * 18);
        const alpha = interpolate(cycle, [0, 0.15, 0.8, 1], [0, 0.9, 0.75, 0]);
        const slogan = CORRIDOR_SLOGANS[i % CORRIDOR_SLOGANS.length];

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              width: 820,
              height: 520,
              border: `2px solid ${i % 2 === 0 ? accent : 'rgba(255,255,255,0.28)'}`,
              opacity: alpha,
              transform: `scale(${(scale * (1 + low * 0.04)).toFixed(4)}) rotate(${rot.toFixed(2)}deg)`,
              display: 'flex',
              flexDirection: 'column',
              justifyContent: 'space-between',
              padding: 18,
              boxSizing: 'border-box',
              pointerEvents: 'none',
            }}
          >
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 22,
                fontWeight: 900,
                letterSpacing: '0.26em',
                color: i % 2 === 0 ? '#FAF6F0' : accent,
                textAlign: 'center',
              }}
            >
              {slogan}
            </div>
            <div
              style={{
                fontFamily: FONT_MONO,
                fontSize: 16,
                fontWeight: 700,
                letterSpacing: '0.32em',
                color: 'rgba(255,255,255,0.65)',
                textAlign: 'center',
              }}
            >
              {slogan}
            </div>
          </div>
        );
      })}

      {/* Center optical reticle crosshair */}
      <svg
        width={340}
        height={340}
        viewBox="0 0 340 340"
        style={{
          transform: `scale(${(1 + low * 0.12).toFixed(4)}) rotate(${(local * 0.8).toFixed(1)}deg)`,
        }}
      >
        <circle cx={170} cy={170} r={116} fill="none" stroke={accent} strokeWidth={2} strokeDasharray="10 8" />
        <circle cx={170} cy={170} r={54} fill="none" stroke="rgba(255,255,255,0.5)" strokeWidth={1.5} />
        <line x1={170} y1={24} x2={170} y2={92} stroke="#FAF6F0" strokeWidth={2} />
        <line x1={170} y1={248} x2={170} y2={316} stroke="#FAF6F0" strokeWidth={2} />
        <line x1={24} y1={170} x2={92} y2={170} stroke="#FAF6F0" strokeWidth={2} />
        <line x1={248} y1={170} x2={316} y2={170} stroke="#FAF6F0" strokeWidth={2} />
      </svg>
    </AbsoluteFill>
  );
};
