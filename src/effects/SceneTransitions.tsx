import React from 'react';
import { interpolate } from 'remotion';
import { SECTIONS, type SectionId } from '../data/sections';
import { PALETTE } from '../styles/tokens';

const SHUTTER_SECTIONS = new Set<SectionId>(['prechorus1', 'chorus1b', 'chorus2b']);
const EXPOSURE_SECTIONS = new Set<SectionId>(['verse1a', 'verse1b', 'unraveling', 'outro']);
const PAPER_WIPE_SECTIONS = new Set<SectionId>(['verse2', 'bridge']);
const LETTERBOX_SECTIONS = new Set<SectionId>(['intro', 'verse1b', 'chorus2a', 'chorus2b', 'outro']);

interface SceneTransitionsProps {
  frame: number;
}

export const SceneTransitions: React.FC<SceneTransitionsProps> = ({ frame }) => {
  let activeId: SectionId = 'endcard';
  let localFromStart = 9999;

  for (const [id, info] of Object.entries(SECTIONS) as Array<[SectionId, (typeof SECTIONS)[SectionId]]>) {
    if (frame >= info.startFrame && frame < info.endFrame) {
      activeId = id;
      localFromStart = frame - info.startFrame;
      break;
    }
  }

  // Smooth cinema letterbox bars (36px top & bottom) on dramatic full-bleed film acts
  const isLetterbox = LETTERBOX_SECTIONS.has(activeId);
  const barHeight = isLetterbox
    ? interpolate(localFromStart, [0, 12], [0, 36], { extrapolateRight: 'clamp' })
    : activeId === 'endcard'
    ? 0
    : interpolate(localFromStart, [0, 10], [28, 0], { extrapolateRight: 'clamp' });

  // 1. DV Shutter Snap (4 frames)
  const showShutter = SHUTTER_SECTIONS.has(activeId) && localFromStart >= 0 && localFromStart <= 4;
  const shutterAlpha = showShutter ? interpolate(localFromStart, [0, 2, 4], [0.58, 0.25, 0]) : 0;
  const bladeRatio = showShutter ? interpolate(localFromStart, [0, 4], [0.35, 1]) : 1;

  // 2. 35mm Exposure Wash (16 frames)
  const showExposure = EXPOSURE_SECTIONS.has(activeId) && localFromStart >= 0 && localFromStart <= 16;
  const exposureOpacity = showExposure ? interpolate(localFromStart, [0, 2, 16], [0.55, 0.42, 0]) : 0;
  const exposureTint = activeId === 'outro' || activeId === 'unraveling' ? '#FFF8EE' : '#F4F7FA';

  // 3. Editorial Paper Wipe + Crimson Stitch Line (10 frames)
  const showPaperWipe = PAPER_WIPE_SECTIONS.has(activeId) && localFromStart >= 0 && localFromStart <= 10;
  const wipePct = showPaperWipe ? interpolate(localFromStart, [0, 10], [0, 100], { extrapolateRight: 'clamp' }) : 100;

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', overflow: 'hidden' }}>
      {/* DV Shutter Snap */}
      {showShutter && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: `${Math.max(0, (1 - bladeRatio) * 50)}%`,
              backgroundColor: '#0A0D12',
              opacity: 0.9,
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: `${Math.max(0, (1 - bladeRatio) * 50)}%`,
              backgroundColor: '#0A0D12',
              opacity: 0.9,
            }}
          />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundColor: '#F8FAFC',
              opacity: shutterAlpha,
            }}
          />
        </>
      )}

      {/* 35mm Film Exposure Wash */}
      {showExposure && exposureOpacity > 0.01 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: exposureTint,
            opacity: exposureOpacity,
          }}
        />
      )}

      {/* Editorial Paper Razor Wipe + Crimson Thread Edge */}
      {showPaperWipe && (
        <div
          style={{
            position: 'absolute',
            top: 0,
            bottom: 0,
            left: `${wipePct}%`,
            right: 0,
            backgroundColor: PALETTE.act2Paper,
            borderLeft: `2px solid ${PALETTE.naoCrimson}`,
            boxShadow: '-8px 0 24px rgba(15, 23, 42, 0.14)',
          }}
        />
      )}

      {/* Subtle Cinema Letterbox */}
      {barHeight > 0.5 && (
        <>
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              top: 0,
              height: barHeight,
              backgroundColor: '#090B0F',
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              bottom: 0,
              height: barHeight,
              backgroundColor: '#090B0F',
            }}
          />
        </>
      )}
    </div>
  );
};
