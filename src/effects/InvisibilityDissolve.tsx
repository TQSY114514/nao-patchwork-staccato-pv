import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { seededHash } from '../data/audioEnvelope';
import { SmartMedia } from './v5/SmartMedia';
import { AnimeClipLayer } from './v6/AnimeClipLayer';
import { OpticalDepthLayer } from './v5/OpticalDepthLayer';
import { PALETTE } from '../styles/tokens';

interface InvisibilityDissolveProps {
  mode: 'hallway' | 'split';
  primarySrc: string;
  secondarySrc?: string;
  bgSrc?: string;
  edgeSrc: string;
  progress: number;
  frame: number;
  lowEnergy?: number;
  backdropSlot?: React.ReactNode;
  useDarkSplit?: boolean;
  stageRotateY?: number;
  stageRotateZ?: number;
  splitDiptychProgress?: number;
  memorySrc?: string;
  edgeGlowBoost?: number;
  bgClipId?: string;
  bgShotStartFrame?: number;
  memoryClipId?: string;
  memoryShotStartFrame?: number;
}

export const InvisibilityDissolve: React.FC<InvisibilityDissolveProps> = ({
  mode,
  primarySrc,
  secondarySrc,
  bgSrc = 'illustrations/05_bg.jpg',
  edgeSrc,
  progress,
  frame,
  lowEnergy = 0,
  backdropSlot,
  useDarkSplit = false,
  stageRotateY = 0,
  stageRotateZ = 0,
  splitDiptychProgress = 0,
  memorySrc = 'illustrations/01.jpg',
  edgeGlowBoost = 0,
  bgClipId,
  bgShotStartFrame = 0,
  memoryClipId,
  memoryShotStartFrame = 0,
}) => {
  if (mode === 'hallway') {
    const bgScale = interpolate(progress, [0, 1], [1.0, 1.09], { extrapolateRight: 'clamp' });
    const fgScale = interpolate(progress, [0, 1], [1.03, 1.15], { extrapolateRight: 'clamp' });
    const fgY = interpolate(progress, [0, 1], [8, 0], { extrapolateRight: 'clamp' });
    const bodyAlpha = interpolate(progress, [0.08, 0.82], [0.96, 0.22], {
      extrapolateRight: 'clamp',
      extrapolateLeft: 'clamp',
    });
    const edgeAlpha = Math.min(
      1,
      interpolate(progress, [0.12, 0.7], [0.14, 0.78], {
        extrapolateRight: 'clamp',
        extrapolateLeft: 'clamp',
      }) + edgeGlowBoost,
    );
    const scanY = (frame * 5.5) % 1080;
    const hasRot = Math.abs(stageRotateY) > 0.05 || Math.abs(stageRotateZ) > 0.05;
    const planeOverscan = hasRot ? 1.09 : 1.0;
    const leftStripPct = Math.max(0, Math.min(38, splitDiptychProgress * 36));
    const rightLeftPct = leftStripPct;

    return (
      <div style={{ position: 'absolute', inset: 0, overflow: 'hidden', backgroundColor: '#11161F' }}>
        {/* Right/Full Stage: Real corridor + Optical Depth + Backdrop + 2.5D Nao */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${rightLeftPct.toFixed(2)}%`,
            right: 0,
            overflow: 'hidden',
            perspective: '1400px',
          }}
        >
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `rotateY(${stageRotateY.toFixed(2)}deg) rotateZ(${stageRotateZ.toFixed(2)}deg) scale(${planeOverscan.toFixed(3)})`,
            }}
          >
            {/* Layer 1: Live BDrip corridor clip or PixAI corridor */}
            {bgClipId ? (
              <AnimeClipLayer
                clipId={bgClipId}
                frame={frame}
                shotStartFrame={bgShotStartFrame}
                mood="cold"
                fallbackImageSrc={bgSrc}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${bgScale})`,
                  filter: 'contrast(1.03) saturate(0.9)',
                }}
              />
            ) : (
              <SmartMedia
                id="05_bg"
                imageSrc={bgSrc}
                style={{
                  position: 'absolute',
                  inset: 0,
                  width: '100%',
                  height: '100%',
                  objectFit: 'cover',
                  transform: `scale(${bgScale})`,
                  filter: 'contrast(1.03) saturate(0.9)',
                }}
              />
            )}

            {/* Layer 1.5: Optical Depth bokeh & sweeping light shafts behind character */}
            <OpticalDepthLayer frame={frame} mood="cold" intensity={0.95} />
          </div>

          {/* Layer 2: Giant horizontal mirrored typography cleanly unclipped inside stage */}
          {backdropSlot}

          {/* Layer 3: Foreground 2.5D parallax Nao fading into single-target invisibility */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: `rotateY(${(stageRotateY * 0.65).toFixed(2)}deg) rotateZ(${(stageRotateZ * 0.5).toFixed(2)}deg) translateY(${fgY}px) scale(${fgScale})`,
              transformOrigin: '50% 42%',
            }}
          >
            <SmartMedia
              id="05"
              imageSrc={primarySrc}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: bodyAlpha,
                filter: `saturate(${1 - progress * 0.65})`,
              }}
            />
            <Img
              src={staticFile(edgeSrc)}
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: edgeAlpha,
                mixBlendMode: 'screen',
              }}
            />
          </div>
        </div>

        {/* Left Film-Strip Memory Diptych when active (l15: 3139..3360) */}
        {leftStripPct > 0.5 && (
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: `${leftStripPct.toFixed(2)}%`,
              backgroundColor: '#0A0D12',
              borderRight: `2.5px solid ${PALETTE.naoCrimson}`,
              boxShadow: '12px 0 36px rgba(0, 0, 0, 0.72)',
              overflow: 'hidden',
              padding: '44px 48px',
            }}
          >
            <div style={{ width: '100%', height: '100%', overflow: 'hidden', border: '1px solid rgba(248, 250, 252, 0.25)' }}>
              {memoryClipId ? (
                <AnimeClipLayer
                  clipId={memoryClipId}
                  frame={frame}
                  shotStartFrame={memoryShotStartFrame}
                  mood="warm"
                  fallbackImageSrc={memorySrc}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'sepia(0.18) saturate(0.75) contrast(1.08)',
                    transform: `scale(${(1.04 + Math.sin(frame * 0.03) * 0.02).toFixed(3)})`,
                  }}
                />
              ) : (
                <Img
                  src={staticFile(memorySrc)}
                  style={{
                    width: '100%',
                    height: '100%',
                    objectFit: 'cover',
                    filter: 'sepia(0.18) saturate(0.75) contrast(1.08)',
                    transform: `scale(${(1.04 + Math.sin(frame * 0.03) * 0.02).toFixed(3)})`,
                  }}
                />
              )}
            </div>
            {/* Film sprocket perforations left & right edges */}
            {[16, 864].map((xPx) => (
              <div key={xPx} />
            ))}
            <div
              style={{
                position: 'absolute',
                left: 14,
                top: 24,
                bottom: 24,
                width: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                pointerEvents: 'none',
              }}
            >
              {Array.from({ length: 14 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 12,
                    height: 18,
                    backgroundColor: 'rgba(248, 250, 252, 0.28)',
                    borderRadius: 1,
                  }}
                />
              ))}
            </div>
            <div
              style={{
                position: 'absolute',
                right: 14,
                top: 24,
                bottom: 24,
                width: 14,
                display: 'flex',
                flexDirection: 'column',
                justifyContent: 'space-between',
                pointerEvents: 'none',
              }}
            >
              {Array.from({ length: 14 }).map((_, i) => (
                <div
                  key={i}
                  style={{
                    width: 12,
                    height: 18,
                    backgroundColor: 'rgba(248, 250, 252, 0.28)',
                    borderRadius: 1,
                  }}
                />
              ))}
            </div>
          </div>
        )}

        {/* Ultra-thin optical shimmer scanline */}
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            top: scanY,
            height: 1.5,
            background: 'rgba(186, 230, 253, 0.42)',
            boxShadow: '0 0 10px rgba(147, 197, 253, 0.45)',
          }}
        />
      </div>
    );
  }

  // mode === 'split' (Climax vertical seam split of 12a & 12b / 12b_dark)
  const slowShear = interpolate(progress, [0, 0.5, 1], [0, 7, 10], { extrapolateRight: 'clamp' });
  const peakGlitch = lowEnergy > 0.72 && seededHash(frame, 19) > 0.65 ? (seededHash(frame, 37) - 0.5) * 14 : 0;
  const splitShift = slowShear + peakGlitch;
  const rightDissolve = interpolate(progress, [0.1, 0.85], [0.92, 0.62], {
    extrapolateRight: 'clamp',
    extrapolateLeft: 'clamp',
  });
  const rightSrc = useDarkSplit ? 'illustrations/12b_dark.png' : secondarySrc;

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act3Dark }}>
      {/* Left Half: Real tearful Nao (12a) */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'inset(0 50% 0 0)',
          transform: `translateY(${(-splitShift * 0.45).toFixed(2)}px)`,
        }}
      >
        <Img
          src={staticFile(primarySrc)}
          style={{ width: '100%', height: '100%', objectFit: 'cover', opacity: 0.92 }}
        />
      </div>

      {/* Right Half: Dark shadow / Ghosted vanishing Nao */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'inset(0 0 0 50%)',
          transform: `translateY(${splitShift.toFixed(2)}px)`,
        }}
      >
        {rightSrc && (
          <Img
            src={staticFile(rightSrc)}
            style={{
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: useDarkSplit ? 0.96 : rightDissolve,
            }}
          />
        )}
        {!useDarkSplit && (
          <Img
            src={staticFile(edgeSrc)}
            style={{
              position: 'absolute',
              inset: 0,
              width: '100%',
              height: '100%',
              objectFit: 'cover',
              opacity: 0.88,
              mixBlendMode: 'screen',
            }}
          />
        )}
      </div>

      {/* Crisp 2px crimson-to-ice vertical seam + delicate stitched hash marks */}
      <div
        style={{
          position: 'absolute',
          left: '50%',
          top: 0,
          bottom: 0,
          width: 2,
          marginLeft: -1,
          background: 'linear-gradient(180deg, #E11D48 0%, #93C5FD 50%, #E11D48 100%)',
          boxShadow: '0 0 14px rgba(225, 29, 72, 0.55)',
        }}
      />
      <svg
        width="40"
        height="1080"
        viewBox="0 0 40 1080"
        style={{ position: 'absolute', left: '50%', top: 0, marginLeft: -20, pointerEvents: 'none' }}
      >
        {Array.from({ length: 16 }).map((_, i) => {
          const y = 70 + i * 62;
          return (
            <line
              key={i}
              x1="12"
              y1={y + (i % 2 === 0 ? -3 : 3)}
              x2="28"
              y2={y + (i % 2 === 0 ? 3 : -3)}
              stroke={i % 3 === 0 ? '#E11D48' : 'rgba(186, 230, 253, 0.72)'}
              strokeWidth="1.4"
            />
          );
        })}
      </svg>

      {/* Poster typography slot alongside split portrait */}
      {backdropSlot}
    </div>
  );
};
