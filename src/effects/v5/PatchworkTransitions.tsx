import React from 'react';
import { interpolate } from 'remotion';
import { easeOutExpoSnap } from '../camera';
import { PALETTE } from '../../styles/tokens';

export interface DiagonalRazorTransitionProps {
  frame: number;
  cutFrame: number;
  duration?: number;
}

/**
 * Shearing diagonal razor wipe with a glowing 2px crimson + white stitch seam.
 */
export const DiagonalRazorTransition: React.FC<DiagonalRazorTransitionProps> = ({
  frame,
  cutFrame,
  duration = 14,
}) => {
  const dt = frame - cutFrame;
  if (dt < 0 || dt > duration) {
    return null;
  }

  const p = interpolate(dt, [0, duration], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });

  const shift = p * 125;
  const seamOpacity = interpolate(dt, [0, 3, duration], [0.95, 0.85, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Upper-left matte blade sliding out */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(11, 13, 17, 0.92)',
          clipPath: 'polygon(0 0, 100% 0, 42% 100%, 0 100%)',
          transform: `translate3d(${(-shift).toFixed(1)}%, ${(-shift * 0.45).toFixed(1)}%, 0)`,
        }}
      />
      {/* Lower-right matte blade sliding out */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: 'rgba(14, 19, 27, 0.92)',
          clipPath: 'polygon(100% 0, 100% 100%, 42% 100%)',
          transform: `translate3d(${shift.toFixed(1)}%, ${(shift * 0.45).toFixed(1)}%, 0)`,
        }}
      />
      {/* Diagonal stitch slash seam */}
      <svg
        width="1920"
        height="1080"
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, opacity: seamOpacity }}
      >
        <line
          x1="1920"
          y1="0"
          x2="806"
          y2="1080"
          stroke={PALETTE.naoCrimson}
          strokeWidth={Math.max(1.5, 6 * (1 - p))}
          strokeDasharray="16 10"
        />
        <line
          x1="1920"
          y1="0"
          x2="806"
          y2="1080"
          stroke="#F8FAFC"
          strokeWidth={Math.max(0.8, 2.2 * (1 - p))}
        />
      </svg>
    </div>
  );
};

export interface StitchedBlindsTransitionProps {
  frame: number;
  cutFrame: number;
  strips?: number;
  duration?: number;
}

/**
 * Staggered patchwork horizontal dark-paper strips parting with crimson stitch seams.
 */
export const StitchedBlindsTransition: React.FC<StitchedBlindsTransitionProps> = ({
  frame,
  cutFrame,
  strips = 5,
  duration = 14,
}) => {
  const dt = frame - cutFrame;
  if (dt < 0 || dt > duration) {
    return null;
  }

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {Array.from({ length: strips }).map((_, i) => {
        const delay = i * 1.3;
        const p = interpolate(dt - delay, [0, Math.max(1, duration - delay)], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
          easing: easeOutExpoSnap,
        });
        if (p >= 0.99) return null;

        const dir = i % 2 === 0 ? -1 : 1;
        const topPct = (i / strips) * 100;
        const hPct = 100 / strips + 0.5;

        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: `${topPct}%`,
              height: `${hPct}%`,
              backgroundColor: i % 2 === 0 ? '#0E1218' : '#141923',
              borderBottom: '1px dashed rgba(158, 42, 53, 0.72)',
              borderTop: '1px solid rgba(248, 250, 252, 0.14)',
              transform: `translate3d(${(dir * p * 105).toFixed(1)}%, 0, 0)`,
            }}
          />
        );
      })}
    </div>
  );
};

export interface ImpactFlashFrameProps {
  frame: number;
  triggerFrame: number;
  duration?: number;
  text?: string;
}

/**
 * High-contrast 3-4 frame Japanese PV beat-drop impact frame.
 */
export const ImpactFlashFrame: React.FC<ImpactFlashFrameProps> = ({
  frame,
  triggerFrame,
  duration = 4,
  text,
}) => {
  const dt = frame - triggerFrame;
  if (dt < 0 || dt >= duration) {
    return null;
  }

  if (dt === 0) {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#FAF8F4',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
        }}
      >
        {text && (
          <div
            style={{
              fontFamily: 'PVSerif, serif',
              fontSize: 164,
              fontWeight: 900,
              color: '#0B0D11',
              letterSpacing: 16,
            }}
          >
            {text}
          </div>
        )}
      </div>
    );
  }

  if (dt === 1 || dt === 2) {
    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: dt === 1 ? 'rgba(11, 13, 17, 0.9)' : 'rgba(11, 13, 17, 0.55)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          pointerEvents: 'none',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: '-10%',
            right: '-10%',
            height: 4,
            backgroundColor: PALETTE.naoCrimson,
            boxShadow: '0 0 28px rgba(225, 29, 72, 0.9)',
            transform: `rotate(${dt === 1 ? -14 : -12}deg)`,
          }}
        />
        {text && (
          <div
            style={{
              fontFamily: 'PVSerif, serif',
              fontSize: 176,
              fontWeight: 900,
              color: dt === 1 ? PALETTE.naoYellow : '#FFFFFF',
              letterSpacing: 18,
              transform: `scale(${dt === 1 ? 1.08 : 1.0})`,
              textShadow: `6px 0 0 ${PALETTE.naoCrimson}`,
            }}
          >
            {text}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: '#FFFFFF',
        opacity: 0.28,
        pointerEvents: 'none',
      }}
    />
  );
};

export interface AnimatedStitchPathProps {
  frame: number;
  startFrame: number;
  endFrame: number;
  d: string;
  length: number;
  stroke?: string;
  strokeWidth?: number;
  dashArray?: string;
  width?: number;
  height?: number;
  maskId: string;
}

/**
 * Dashed patchwork stitch path that progressively sews itself along an SVG path.
 */
export const AnimatedStitchPath: React.FC<AnimatedStitchPathProps> = ({
  frame,
  startFrame,
  endFrame,
  d,
  length,
  stroke = PALETTE.naoCrimson,
  strokeWidth = 2,
  dashArray = '10 8',
  width = 1920,
  height = 1080,
  maskId,
}) => {
  if (frame < startFrame) {
    return null;
  }

  const p = interpolate(frame, [startFrame, Math.max(startFrame + 1, endFrame)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });

  const offset = length * (1 - p);

  return (
    <svg
      width={width}
      height={height}
      viewBox={`0 0 ${width} ${height}`}
      style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
    >
      <defs>
        <mask id={maskId}>
          <path
            d={d}
            fill="none"
            stroke="#FFFFFF"
            strokeWidth={strokeWidth + 6}
            strokeDasharray={length}
            strokeDashoffset={offset}
            strokeLinecap="round"
          />
        </mask>
      </defs>
      <path
        d={d}
        fill="none"
        stroke={stroke}
        strokeWidth={strokeWidth}
        strokeDasharray={dashArray}
        mask={`url(#${maskId})`}
      />
    </svg>
  );
};
