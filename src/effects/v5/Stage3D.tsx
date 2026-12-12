import React from 'react';
import { seededHash } from '../../data/audioEnvelope';

export interface BeatShakeResult {
  x: number;
  y: number;
  rot: number;
  intensity: number;
}

/**
 * Computes damped deterministic camera impact shake on musical beat onsets.
 */
export function computeBeatShake(
  frame: number,
  beatFrames: number[],
  amplitude = 10,
  decayFrames = 8,
): BeatShakeResult {
  let maxIntensity = 0;
  let activeBeatSeed = 0;
  let activeDt = 0;

  for (let i = 0; i < beatFrames.length; i++) {
    const dt = frame - beatFrames[i];
    if (dt >= 0 && dt < decayFrames) {
      const intensity = Math.exp(-dt * 0.45);
      if (intensity > maxIntensity) {
        maxIntensity = intensity;
        activeBeatSeed = beatFrames[i] + i * 31;
        activeDt = dt;
      }
    }
  }

  if (maxIntensity <= 0.02) {
    return { x: 0, y: 0, rot: 0, intensity: 0 };
  }

  const hX = seededHash(activeBeatSeed + activeDt, 11) - 0.5;
  const hY = seededHash(activeBeatSeed + activeDt, 23) - 0.5;
  const hR = seededHash(activeBeatSeed + activeDt, 41) - 0.5;

  return {
    x: hX * 2 * amplitude * maxIntensity,
    y: hY * 1.6 * amplitude * maxIntensity,
    rot: hR * 0.45 * (amplitude / 10) * maxIntensity,
    intensity: maxIntensity,
  };
}

export interface Stage3DProps {
  x?: number;
  y?: number;
  z?: number;
  rotateX?: number;
  rotateY?: number;
  rotateZ?: number;
  scale?: number;
  perspective?: number;
  baseOverscan?: number;
  origin?: string;
  children: React.ReactNode;
}

/**
 * Full-bleed 3D perspective camera wrapper with automatic overscan protection
 * so rotated planes never expose clipped dark viewport corners.
 */
export const Stage3D: React.FC<Stage3DProps> = ({
  x = 0,
  y = 0,
  z = 0,
  rotateX = 0,
  rotateY = 0,
  rotateZ = 0,
  scale = 1,
  perspective = 1400,
  baseOverscan = 1.04,
  origin = '50% 50%',
  children,
}) => {
  const hasRotation =
    Math.abs(rotateX) > 0.05 || Math.abs(rotateY) > 0.05 || Math.abs(rotateZ) > 0.05;
  const effectiveOverscan = hasRotation ? Math.max(baseOverscan, 1.08) : 1.0;
  const finalScale = scale * effectiveOverscan;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        overflow: 'hidden',
        perspective: `${perspective}px`,
      }}
    >
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transformOrigin: origin,
          transformStyle: 'preserve-3d',
          transform: `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, ${z.toFixed(2)}px) rotateX(${rotateX.toFixed(3)}deg) rotateY(${rotateY.toFixed(3)}deg) rotateZ(${rotateZ.toFixed(3)}deg) scale(${finalScale.toFixed(4)})`,
        }}
      >
        {children}
      </div>
    </div>
  );
};

export interface ChromaticImpactWrapProps {
  splitPx: number;
  children: React.ReactNode;
}

/**
 * Single-mount chromatic edge-aberration impact overlay active only on beat hits (splitPx > 0.3).
 */
export const ChromaticImpactWrap: React.FC<ChromaticImpactWrapProps> = ({ splitPx, children }) => {
  if (splitPx <= 0.3) {
    return <>{children}</>;
  }

  const px = Math.min(18, splitPx).toFixed(1);
  const flashOp = Math.min(0.45, splitPx * 0.05).toFixed(2);

  return (
    <div style={{ position: 'absolute', inset: 0, overflow: 'hidden' }}>
      {children}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          boxShadow: `inset ${px}px 0 38px rgba(225, 29, 72, 0.42), inset -${px}px 0 38px rgba(56, 189, 248, 0.38)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          top: '34%',
          height: 1,
          backgroundColor: `rgba(56, 189, 248, ${flashOp})`,
          pointerEvents: 'none',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: '32%',
          height: 1,
          backgroundColor: `rgba(225, 29, 72, ${flashOp})`,
          pointerEvents: 'none',
        }}
      />
    </div>
  );
};
