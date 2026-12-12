import React from 'react';
import { seededHash } from '../../data/audioEnvelope';

export type OpticalMood = 'cold' | 'warm' | 'crimson';

export interface OpticalDepthLayerProps {
  frame: number;
  mood: OpticalMood;
  intensity?: number;
}

const MOOD_COLORS: Record<
  OpticalMood,
  { orbA: string; orbB: string; shaft: string; cross: string }
> = {
  cold: {
    orbA: 'rgba(147, 197, 253, 0.16)',
    orbB: 'rgba(226, 232, 240, 0.11)',
    shaft: 'rgba(186, 230, 253, 0.085)',
    cross: 'rgba(148, 163, 184, 0.26)',
  },
  warm: {
    orbA: 'rgba(253, 230, 138, 0.18)',
    orbB: 'rgba(255, 247, 237, 0.13)',
    shaft: 'rgba(254, 243, 199, 0.1)',
    cross: 'rgba(120, 113, 108, 0.22)',
  },
  crimson: {
    orbA: 'rgba(225, 29, 72, 0.15)',
    orbB: 'rgba(253, 164, 175, 0.1)',
    shaft: 'rgba(225, 29, 72, 0.075)',
    cross: 'rgba(248, 250, 252, 0.24)',
  },
};

const BOKEH_ORBS = Array.from({ length: 10 }, (_, idx) => {
  const baseX = seededHash(idx + 3, 101) * 1920;
  const baseY = seededHash(idx + 7, 211) * 1080;
  const size = 90 + seededHash(idx + 11, 307) * 210;
  const speedX = (seededHash(idx + 17, 401) - 0.5) * 0.45;
  const speedY = -0.18 - seededHash(idx + 23, 503) * 0.35;
  const phase = seededHash(idx + 29, 607) * Math.PI * 2;
  return { idx, baseX, baseY, size, speedX, speedY, phase };
});

/**
 * Multi-depth optical parallax layer using pure translucent alpha gradients
 * (zero expensive screen blend passes), diagonal light shafts, and registration crosshairs.
 */
export const OpticalDepthLayer: React.FC<OpticalDepthLayerProps> = ({
  frame,
  mood,
  intensity = 1,
}) => {
  const palette = MOOD_COLORS[mood];
  const shaftOffsetA = Math.sin(frame * 0.008) * 90;
  const shaftOffsetB = Math.cos(frame * 0.0065) * 70;

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        overflow: 'hidden',
        opacity: intensity,
      }}
    >
      {/* Sweeping diagonal translucent light shafts */}
      <div
        style={{
          position: 'absolute',
          left: -240,
          top: -180,
          width: 480,
          height: 1600,
          background: `linear-gradient(90deg, transparent 0%, ${palette.shaft} 50%, transparent 100%)`,
          transform: `translate3d(${(520 + shaftOffsetA).toFixed(1)}px, 0, 0) rotate(24deg)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: -180,
          top: -220,
          width: 320,
          height: 1650,
          background: `linear-gradient(90deg, transparent 0%, ${palette.shaft} 50%, transparent 100%)`,
          transform: `translate3d(${(1280 + shaftOffsetB).toFixed(1)}px, 0, 0) rotate(24deg)`,
        }}
      />

      {/* 10 deterministic radial-gradient bokeh orbs */}
      {BOKEH_ORBS.map((orb) => {
        const px = ((orb.baseX + frame * orb.speedX) % 2100 + 2100) % 2100 - 90;
        const py = ((orb.baseY + frame * orb.speedY) % 1260 + 1260) % 1260 - 90;
        const pulse = 0.65 + 0.35 * Math.sin(frame * 0.028 + orb.phase);
        const col = orb.idx % 2 === 0 ? palette.orbA : palette.orbB;
        return (
          <div
            key={orb.idx}
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              width: orb.size,
              height: orb.size,
              borderRadius: '50%',
              transform: `translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0)`,
              background: `radial-gradient(circle, ${col} 0%, rgba(255,255,255,0.02) 44%, transparent 72%)`,
              opacity: pulse * 0.85,
            }}
          />
        );
      })}

      {/* Editorial corner registration crosshairs */}
      {[
        { left: 32, top: 32 },
        { right: 32, top: 32 },
        { left: 32, bottom: 32 },
        { right: 32, bottom: 32 },
      ].map((pos, idx) => (
        <div
          key={idx}
          style={{
            position: 'absolute',
            ...pos,
            width: 14,
            height: 14,
            opacity: 0.72,
          }}
        >
          <div style={{ position: 'absolute', left: 6, top: 0, width: 1, height: 14, backgroundColor: palette.cross }} />
          <div style={{ position: 'absolute', left: 0, top: 6, width: 14, height: 1, backgroundColor: palette.cross }} />
        </div>
      ))}
    </div>
  );
};
