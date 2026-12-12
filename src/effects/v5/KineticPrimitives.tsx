import React from 'react';
import { interpolate } from 'remotion';
import { easeOutExpoSnap } from '../camera';
import { PALETTE } from '../../styles/tokens';

export interface ClipRevealTextProps {
  children: React.ReactNode;
  frame: number;
  onsetFrame: number;
  direction?: 'left' | 'top' | 'right';
  duration?: number;
  accentColor?: string;
  style?: React.CSSProperties;
}

/**
 * Slices typography into view with an exponential clip-path wipe and leading 2px razor bar.
 */
export const ClipRevealText: React.FC<ClipRevealTextProps> = ({
  children,
  frame,
  onsetFrame,
  direction = 'left',
  duration = 12,
  accentColor = PALETTE.naoCrimson,
  style,
}) => {
  const dt = frame - onsetFrame;
  if (dt < 0) {
    return null;
  }

  const p = interpolate(dt, [0, Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });

  const pct = (1 - p) * 100;
  const clipPath =
    direction === 'top'
      ? `inset(${pct.toFixed(1)}% 0 0 0)`
      : direction === 'right'
      ? `inset(0 0 0 ${pct.toFixed(1)}%)`
      : `inset(0 ${pct.toFixed(1)}% 0 0)`;

  const showBar = p > 0.02 && p < 0.97;

  return (
    <div style={{ position: 'relative', display: 'inline-block', ...style }}>
      <div style={{ clipPath }}>{children}</div>
      {showBar && (
        <div
          style={{
            position: 'absolute',
            backgroundColor: accentColor,
            boxShadow: `0 0 10px ${accentColor}`,
            pointerEvents: 'none',
            ...(direction === 'top'
              ? { left: 0, right: 0, top: `${pct.toFixed(1)}%`, height: 2 }
              : direction === 'right'
              ? { top: 0, bottom: 0, left: `${pct.toFixed(1)}%`, width: 2 }
              : { top: 0, bottom: 0, left: `${(p * 100).toFixed(1)}%`, width: 2 }),
          }}
        />
      )}
    </div>
  );
};

export interface SlamImpactTextProps {
  children: React.ReactNode;
  frame: number;
  onsetFrame: number;
  duration?: number;
  echoColor?: string;
  style?: React.CSSProperties;
}

/**
 * Drops typography in from large scale onto the beat with a 3-frame micro-blur and crimson echo.
 */
export const SlamImpactText: React.FC<SlamImpactTextProps> = ({
  children,
  frame,
  onsetFrame,
  duration = 8,
  echoColor = PALETTE.naoCrimson,
  style,
}) => {
  const dt = frame - onsetFrame;
  if (dt < 0) {
    return null;
  }

  const p = interpolate(dt, [0, Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });

  const scale = 1.55 - p * 0.55;
  const opacity = Math.min(1, p * 2.2);
  const blurPx = dt < 4 ? (1 - dt / 4) * 3.8 : 0;
  const echoOp = dt < 6 ? (1 - dt / 6) * 0.65 : 0;

  return (
    <div
      style={{
        position: 'relative',
        display: 'inline-block',
        opacity,
        transform: `scale(${scale.toFixed(4)})`,
        filter: blurPx > 0.2 ? `blur(${blurPx.toFixed(1)}px)` : 'none',
        ...style,
      }}
    >
      {echoOp > 0.02 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            color: echoColor,
            WebkitTextStroke: '0px',
            transform: `translate3d(${(echoOp * 12).toFixed(1)}px, ${(echoOp * 6).toFixed(1)}px, 0)`,
            opacity: echoOp,
            pointerEvents: 'none',
          }}
        >
          {children}
        </div>
      )}
      <div style={{ position: 'relative' }}>{children}</div>
    </div>
  );
};

export interface TearSplitWordProps {
  children: React.ReactNode;
  frame: number;
  onsetFrame: number;
  tearDelay?: number;
  style?: React.CSSProperties;
}

/**
 * Renders a word in two diagonal polygon halves that physically tear apart after tearDelay.
 */
export const TearSplitWord: React.FC<TearSplitWordProps> = ({
  children,
  frame,
  onsetFrame,
  tearDelay = 6,
  style,
}) => {
  const dt = frame - onsetFrame;
  if (dt < 0) {
    return null;
  }

  const pop = interpolate(dt, [0, 7], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });

  const tear = interpolate(dt - tearDelay, [0, 16], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });

  const dx = tear * 18;
  const dy = tear * 5;
  const rot = tear * 1.5;

  return (
    <div style={{ position: 'relative', display: 'inline-block', opacity: pop, ...style }}>
      {/* Upper diagonal half */}
      <div
        style={{
          clipPath: 'polygon(0 0, 100% 0, 100% 48%, 0 54%)',
          transform: `translate3d(${(-dx).toFixed(1)}px, ${(-dy).toFixed(1)}px, 0) rotate(${(-rot).toFixed(2)}deg)`,
        }}
      >
        {children}
      </div>
      {/* Lower diagonal half overlaid cleanly at exact box bounds */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          clipPath: 'polygon(0 54%, 100% 48%, 100% 100%, 0 100%)',
          transform: `translate3d(${dx.toFixed(1)}px, ${dy.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`,
        }}
      >
        {children}
      </div>
      {/* Razor crimson tear spark */}
      {tear > 0.05 && tear < 0.85 && (
        <div
          style={{
            position: 'absolute',
            left: '-6%',
            right: '-6%',
            top: '51%',
            height: 1.5,
            backgroundColor: PALETTE.naoCrimson,
            opacity: (1 - tear) * 0.85,
            transform: 'rotate(-2deg)',
            pointerEvents: 'none',
          }}
        />
      )}
    </div>
  );
};

export interface PatchworkTagTextProps {
  children: React.ReactNode;
  frame: number;
  onsetFrame: number;
  bgColor?: string;
  textColor?: string;
  skewDeg?: number;
  style?: React.CSSProperties;
}

/**
 * Skewed magazine/collage highlight backing block that snaps horizontally via clip-path.
 */
export const PatchworkTagText: React.FC<PatchworkTagTextProps> = ({
  children,
  frame,
  onsetFrame,
  bgColor = PALETTE.naoCrimson,
  textColor = '#F8FAFC',
  skewDeg = -2,
  style,
}) => {
  const dt = frame - onsetFrame;
  if (dt < 0) {
    return null;
  }

  const p = interpolate(dt, [0, 10], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutExpoSnap,
  });

  const clipPct = (1 - p) * 100;

  return (
    <div
      style={{
        display: 'inline-block',
        padding: '6px 20px',
        backgroundColor: bgColor,
        color: textColor,
        borderLeft: '3px solid #FDE68A',
        transform: `rotate(${skewDeg}deg) scale(${(0.92 + p * 0.08).toFixed(3)})`,
        clipPath: `inset(0 ${clipPct.toFixed(1)}% 0 0)`,
        boxShadow: '0 8px 24px rgba(0, 0, 0, 0.45)',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
