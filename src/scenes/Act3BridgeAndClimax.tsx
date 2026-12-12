import React from 'react';
import { interpolate } from 'remotion';
import { SECTIONS } from '../data/sections';
import { getAudioLow, getAudioRms, seededHash } from '../data/audioEnvelope';
import { HeadphoneStaff } from '../components/hud/HeadphoneStaff';
import { InvisibilityDissolve } from '../effects/InvisibilityDissolve';
import { BackdropLyrics } from '../components/lyrics/BackdropLyrics';
import { cinemaPush, easeInOutCubic, easeOutExpoSnap, easeOutQuart, entryRackFocus } from '../effects/camera';
import { AnimeClipLayer } from '../effects/v6/AnimeClipLayer';
import { ChromaticImpactWrap, Stage3D, computeBeatShake } from '../effects/v5/Stage3D';
import { DiagonalRazorTransition, ImpactFlashFrame } from '../effects/v5/PatchworkTransitions';
import { OpticalDepthLayer } from '../effects/v5/OpticalDepthLayer';
import { V3_ASSETS } from '../data/v3Assets';
import { FONTS, PALETTE } from '../styles/tokens';

interface MemoryStageSpec {
  startFrame: number;
  endFrame: number;
  clipId: string;
  fallbackSrc: string;
  tag: string;
  caption: string;
}

const MEMORY_STAGES: MemoryStageSpec[] = [
  { startFrame: 8345, endFrame: 8815, clipId: 'bridge_m1', fallbackSrc: 'illustrations/02.jpg', tag: 'MEMORY // 01', caption: 'EP.13 · DESERT PROMISE' },
  { startFrame: 8815, endFrame: 9285, clipId: 'bridge_m2', fallbackSrc: 'illustrations/01.jpg', tag: 'MEMORY // 02', caption: 'EP.13 · FALLING SKY' },
  { startFrame: 9285, endFrame: 9755, clipId: 'bridge_m3', fallbackSrc: 'illustrations/09.jpg', tag: 'MEMORY // 03', caption: 'EP.13 · QUIET COMPANION' },
  { startFrame: 9755, endFrame: 10220, clipId: 'bridge_m4', fallbackSrc: 'illustrations/10.jpg', tag: 'MEMORY // 04', caption: 'EP.08 · ZHIEND HALL' },
];

interface ClimaxShotSpec {
  clipId: string;
  startFrame: number;
  endFrame: number;
  src: string;
}

const CLIMAX_SHOTS: ClimaxShotSpec[] = [
  { clipId: 'climax_m1', startFrame: 11023, endFrame: 11108, src: 'illustrations/12c.jpg' },
  { clipId: 'climax_m2', startFrame: 11108, endFrame: 11195, src: 'illustrations/06e.jpg' },
  { clipId: 'climax_m3', startFrame: 11195, endFrame: 11264, src: 'illustrations/06f.jpg' },
  { clipId: 'climax_m4', startFrame: 11264, endFrame: 11312, src: 'illustrations/insert_eye_rec.jpg' },
  { clipId: 'climax_m5', startFrame: 11312, endFrame: 11348, src: 'illustrations/12c.jpg' },
  { clipId: 'climax_m6', startFrame: 11348, endFrame: 11390, src: 'illustrations/insert_eye_rec.jpg' },
  { clipId: 'climax_m7', startFrame: 11390, endFrame: 11430, src: 'illustrations/06e.jpg' },
  { clipId: 'climax_m8', startFrame: 11430, endFrame: 11480, src: 'illustrations/06f.jpg' },
  { clipId: 'climax_m9', startFrame: 11480, endFrame: 11528, src: 'illustrations/06e.jpg' },
  { clipId: 'climax_m10', startFrame: 11528, endFrame: 11567, src: 'illustrations/12c.jpg' },
  { clipId: 'climax_m11', startFrame: 11567, endFrame: 11614, src: 'illustrations/insert_eye_rec.jpg' },
  { clipId: 'climax_m12', startFrame: 11614, endFrame: 11660, src: 'illustrations/06f.jpg' },
];

const CLIMAX_BEATS = [10355, 10408, 10513, 10819, 11023, 11264, 11312, 11348, 11430, 11528];

export const Act3BridgeAndClimax: React.FC<{ frame: number }> = ({ frame }) => {
  const low = getAudioLow(frame);

  // 1. Bridge (8345..10367): EP13 3D Memory-Fade Reel + warm optical depth + HeadphoneStaff flatten -> NO SIGNAL
  if (frame < SECTIONS.climax.startFrame) {
    if (frame >= 10265) {
      const ringRadius = interpolate(frame, [10265, 10354], [200, 22], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
        easing: easeOutExpoSnap,
      });
      const tearY = 260 + seededHash(frame, 43) * 560;
      const showTear = seededHash(frame, 71) > 0.35;

      return (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: PALETTE.act3Dark,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            fontFamily: FONTS.mono,
            color: PALETTE.recRed,
            overflow: 'hidden',
          }}
        >
          <svg width="560" height="560" viewBox="0 0 560 560" style={{ position: 'absolute', opacity: 0.48 }}>
            <circle cx="280" cy="280" r={ringRadius} fill="none" stroke={PALETTE.recRed} strokeWidth="1.5" strokeDasharray="6 8" />
          </svg>
          {showTear && (
            <div
              style={{
                position: 'absolute',
                left: 0,
                right: 0,
                top: tearY,
                height: 1,
                backgroundColor: 'rgba(248, 250, 252, 0.38)',
              }}
            />
          )}
          <div style={{ fontSize: 52, fontWeight: 700, letterSpacing: 10 }}>NO SIGNAL</div>
          <div style={{ fontSize: 16, color: '#94A3B8', marginTop: 14, letterSpacing: 4 }}>
            CONNECTION LOST // 02:51
          </div>
        </div>
      );
    }

    if (frame >= 10220) {
      const clf = frame - 10220;
      const cam = cinemaPush(clf, 45, { startScale: 1.08, endScale: 1.18, easing: easeOutQuart });
      return (
        <Stage3D scale={cam.scale} baseOverscan={1.0}>
          <AnimeClipLayer
            clipId="bridge_m4"
            frame={frame}
            shotStartFrame={9755}
            mood="crimson"
            fallbackImageSrc="illustrations/insert_eye_rec.jpg"
            style={{ filter: entryRackFocus(clf, 6, 2.0) }}
          />
          <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.75} />
        </Stage3D>
      );
    }

    const lf = frame - SECTIONS.bridge.startFrame;
    const bridgeDur = 10220 - SECTIONS.bridge.startFrame;
    const amp = getAudioRms(frame);
    const cam = cinemaPush(lf, bridgeDur, {
      startScale: 1.0,
      endScale: 1.07,
      startX: -14,
      endX: 16,
      easing: easeInOutCubic,
    });
    const flatten = interpolate(frame, [9850, 10220], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: easeInOutCubic,
    });

    const activeStage = MEMORY_STAGES.find((s) => frame >= s.startFrame && frame < s.endFrame) ?? MEMORY_STAGES[0];
    const slf = frame - activeStage.startFrame;
    const sdur = activeStage.endFrame - activeStage.startFrame;
    const stageProg = slf / Math.max(1, sdur);

    const cardOpacity = interpolate(slf, [0, 26, sdur - 34, sdur], [0, 0.78, 0.46, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const desaturate = interpolate(stageProg, [0, 0.85], [0.84, 0.08], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const memCam = cinemaPush(slf, sdur, { startScale: 1.02, endScale: 1.09, easing: easeOutQuart });
    const isBridgeSecondHalf = frame >= 9285;
    const bridgeBgClip = isBridgeSecondHalf ? 'bridge_bg2' : 'bridge_bg1';
    const bridgeBgStart = isBridgeSecondHalf ? 9285 : 8345;

    return (
      <div style={{ position: 'absolute', inset: 0, backgroundColor: '#12151C', overflow: 'hidden' }}>
        <AnimeClipLayer
          clipId={bridgeBgClip}
          frame={frame}
          shotStartFrame={bridgeBgStart}
          mood={isBridgeSecondHalf ? 'warm' : 'cold'}
          fallbackImageSrc="illustrations/11.jpg"
          style={{
            position: 'absolute',
            inset: 0,
            transform: cam.transform,
            filter: 'brightness(0.76) saturate(0.88)',
          }}
        />
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: 'radial-gradient(circle at 50% 45%, rgba(16,14,18,0.14) 0%, rgba(12,12,18,0.38) 100%)',
            pointerEvents: 'none',
          }}
        />
        <OpticalDepthLayer frame={frame} mood="warm" intensity={0.6} />

        {/* EP13/EP08 4-Stage 3D Tilted Memory-Fade Reel */}
        {cardOpacity > 0.01 && (
          <div
            style={{
              position: 'absolute',
              left: 96,
              top: 112,
              width: 560,
              padding: 12,
              backgroundColor: 'rgba(250, 248, 244, 0.9)',
              border: '1px solid rgba(30, 30, 34, 0.16)',
              boxShadow: '0 18px 42px rgba(15, 23, 42, 0.14)',
              opacity: cardOpacity,
              transform: `perspective(1000px) rotateY(8deg) rotateZ(-1.2deg) translateY(${((stageProg - 0.5) * -14).toFixed(1)}px)`,
            }}
          >
            <div style={{ width: '100%', height: 315, overflow: 'hidden', position: 'relative' }}>
              <AnimeClipLayer
                clipId={activeStage.clipId}
                frame={frame}
                shotStartFrame={activeStage.startFrame}
                mood="warm"
                fallbackImageSrc={activeStage.fallbackSrc}
                style={{
                  transform: memCam.transform,
                  filter: `saturate(${desaturate.toFixed(2)}) brightness(1.04) contrast(0.96)`,
                }}
              />
            </div>
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                paddingTop: 8,
                fontFamily: FONTS.mono,
                fontSize: 12,
                letterSpacing: 2.5,
                color: PALETTE.act2Muted,
              }}
            >
              <span>{activeStage.tag}</span>
              <span>{activeStage.caption}</span>
            </div>
          </div>
        )}

        <HeadphoneStaff frame={frame} amplitude={amp} lowEnergy={low} showFragments={false} flatten={flatten} />
      </div>
    );
  }

  // 2. Climax (10355..11660): ImpactFlash drop + Stage3D beat shake + 12-shot zero-repeat montage
  const lf = frame - SECTIONS.climax.startFrame;
  const shake = computeBeatShake(frame, CLIMAX_BEATS, 11, 8);

  if (frame < 11023) {
    if (frame >= 10819 && frame < 10843) {
      const clf = frame - 10819;
      const cam = cinemaPush(clf, 24, { startScale: 1.06, endScale: 1.13, easing: easeOutQuart });
      return (
        <ChromaticImpactWrap splitPx={shake.intensity * 6.5}>
          <Stage3D x={shake.x} y={shake.y} rotateZ={shake.rot} scale={cam.scale} baseOverscan={1.04}>
            <AnimeClipLayer
              clipId="climax_flash"
              frame={frame}
              shotStartFrame={10819}
              mood="crimson"
              fallbackImageSrc="illustrations/insert_eye_rec.jpg"
            />
            <BackdropLyrics frame={frame} mode="climax" />
            <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.8} />
          </Stage3D>
        </ChromaticImpactWrap>
      );
    }

    const splitProg = interpolate(lf, [0, 11023 - SECTIONS.climax.startFrame], [0, 1], { extrapolateRight: 'clamp' });
    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 7}>
        <Stage3D x={shake.x} y={shake.y} rotateZ={shake.rot} baseOverscan={shake.intensity > 0.05 ? 1.04 : 1.0}>
          <InvisibilityDissolve
            mode="split"
            primarySrc="illustrations/12a.png"
            secondarySrc="illustrations/12b.png"
            edgeSrc="illustrations/12b_edge.png"
            progress={splitProg}
            frame={frame}
            lowEnergy={low}
            useDarkSplit={V3_ASSETS.hasDarkSplit12b}
            backdropSlot={<BackdropLyrics frame={frame} mode="climax" />}
          />
          <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.78} />
        </Stage3D>
        <DiagonalRazorTransition frame={frame} cutFrame={10843} duration={10} />
        <ImpactFlashFrame frame={frame} triggerFrame={10355} duration={4} text="いなくなれ" />
      </ChromaticImpactWrap>
    );
  }

  // Second half (11023..11660): 12-shot ZERO-REPETITION beat-synced montage with ±1.5° Dutch angles & chroma bursts
  const activeIdxRaw = CLIMAX_SHOTS.findIndex((s) => frame >= s.startFrame && frame < s.endFrame);
  const activeIdx = activeIdxRaw >= 0 ? activeIdxRaw : CLIMAX_SHOTS.length - 1;
  const activeShot = CLIMAX_SHOTS[activeIdx];
  const withinStep = Math.max(0, frame - activeShot.startFrame);
  const stepDur = Math.max(1, activeShot.endFrame - activeShot.startFrame);
  const cam = cinemaPush(withinStep, stepDur, { startScale: 1.03, endScale: 1.12, easing: easeOutQuart });
  const dutchDeg = activeIdx % 2 === 0 ? -1.5 : 1.5;
  const spliceFlash = withinStep < 2 ? (withinStep === 0 ? 0.68 : 0.3) : 0;
  const chromaSplit = withinStep < 3 ? (3 - withinStep) * 4.5 : shake.intensity * 5;

  return (
    <ChromaticImpactWrap splitPx={chromaSplit}>
      <Stage3D
        x={shake.x}
        y={shake.y}
        rotateZ={dutchDeg + shake.rot}
        scale={cam.scale}
        baseOverscan={1.06}
      >
        <AnimeClipLayer
          clipId={activeShot.clipId}
          frame={frame}
          shotStartFrame={activeShot.startFrame}
          mood="crimson"
          fallbackImageSrc={activeShot.src}
          style={{
            filter: activeIdx === 0 ? 'contrast(1.18) saturate(0.72)' : 'contrast(1.1) saturate(0.84)',
          }}
        />
        <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.72} />
      </Stage3D>
      {spliceFlash > 0 && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            backgroundColor: '#FAF8F4',
            opacity: spliceFlash,
            pointerEvents: 'none',
          }}
        />
      )}
    </ChromaticImpactWrap>
  );
};
