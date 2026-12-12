import React from 'react';
import { seededHash } from '../data/audioEnvelope';

export interface AtmosphereLayerProps {
  frame: number;
  rainIntensity?: number;
  grainOpacity?: number;
  glitchAmount?: number;
  vignetteOpacity?: number;
  scanlines?: boolean;
}

const FILM_GRAIN_SVG = encodeURIComponent(
  "<svg xmlns='http://www.w3.org/2000/svg' width='180' height='180'>" +
    "<filter id='g' x='0' y='0' width='100%' height='100%'>" +
    "<feTurbulence type='fractalNoise' baseFrequency='0.82' numOctaves='2' stitchTiles='stitch' seed='7'/>" +
    "<feColorMatrix type='saturate' values='0'/>" +
    '</filter>' +
    "<rect width='180' height='180' filter='url(%23g)' opacity='0.75'/>" +
    '</svg>',
);

const FILM_GRAIN_DATA_URI = `url("data:image/svg+xml,${FILM_GRAIN_SVG}")`;

/**
 * Cinema atmosphere layer: monochrome 35mm silver-halide grain, subtle DV scanlines,
 * deterministic peak glitch tears, and edge vignette (no synthetic SVG rain lines or dot grids).
 */
export const AtmosphereLayer: React.FC<AtmosphereLayerProps> = ({
  frame,
  rainIntensity = 0,
  grainOpacity = 0.06,
  glitchAmount = 0,
  vignetteOpacity = 0.45,
  scanlines = false,
}) => {
  const grainOffsetX = Math.round(seededHash(frame, 3) * 180);
  const grainOffsetY = Math.round(seededHash(frame, 7) * 180);

  const glitchBars =
    glitchAmount > 0.05
      ? Array.from({ length: 4 }, (_, i) => {
          const trigger = seededHash(frame, 19 + i * 11);
          if (trigger > Math.min(0.95, 0.22 + glitchAmount * 0.7)) {
            return null;
          }
          const topPct = seededHash(frame, 31 + i * 13) * 92;
          const heightPx = 2 + Math.round(seededHash(frame, 47 + i * 7) * (6 + glitchAmount * 14));
          const shiftPx = (seededHash(frame, 61 + i * 5) - 0.5) * 32 * glitchAmount;
          const isAccent = i % 2 === 0;
          return {
            key: i,
            topPct,
            heightPx,
            shiftPx,
            bg: isAccent ? 'rgba(225, 29, 72, 0.16)' : 'rgba(224, 232, 240, 0.14)',
            border: isAccent ? 'rgba(158, 42, 53, 0.32)' : 'rgba(79, 110, 143, 0.26)',
          };
        }).filter((bar): bar is NonNullable<typeof bar> => bar !== null)
      : [];

  const mistBoost = Math.min(0.18, Math.max(0, rainIntensity) * 0.14);

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {/* Soft misty atmospheric wash when rainIntensity > 0 (replaces harsh SVG rain lines) */}
      {mistBoost > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `linear-gradient(180deg, rgba(16, 24, 34, ${mistBoost.toFixed(3)}) 0%, rgba(16, 24, 34, 0) 42%, rgba(11, 13, 17, ${(mistBoost * 1.15).toFixed(3)}) 100%)`,
          }}
        />
      )}

      {/* Subtle DV / CRT scanlines */}
      {scanlines && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(255,255,255,0.028) 0px, rgba(255,255,255,0.028) 1px, transparent 1px, transparent 3px)',
            opacity: 0.45,
          }}
        />
      )}

      {/* Deterministic audio-peak glitch tear bars */}
      {glitchBars.map((bar) => (
        <div
          key={bar.key}
          style={{
            position: 'absolute',
            left: -24,
            right: -24,
            top: `${bar.topPct.toFixed(2)}%`,
            height: bar.heightPx,
            transform: `translate3d(${bar.shiftPx.toFixed(1)}px, 0, 0)`,
            background: bar.bg,
            borderTop: `1px solid ${bar.border}`,
            mixBlendMode: 'screen',
          }}
        />
      ))}

      {/* Organic 35mm monochrome silver-halide grain */}
      {grainOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundImage: FILM_GRAIN_DATA_URI,
            backgroundRepeat: 'repeat',
            backgroundSize: '180px 180px',
            backgroundPosition: `${grainOffsetX}px ${grainOffsetY}px`,
            opacity: Math.min(0.42, grainOpacity * 2.4),
            mixBlendMode: 'soft-light',
          }}
        />
      )}

      {/* Soft cinema vignette */}
      {vignetteOpacity > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: `radial-gradient(ellipse at 50% 48%, rgba(0,0,0,0) 46%, rgba(8,10,14,${Math.min(0.88, vignetteOpacity).toFixed(3)}) 100%)`,
          }}
        />
      )}
    </div>
  );
};
