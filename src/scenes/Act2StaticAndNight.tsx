import React from 'react';
import { interpolate } from 'remotion';
import { SECTIONS } from '../data/sections';
import { getAudioRms, seededHash } from '../data/audioEnvelope';
import { RedactedOverlay } from '../components/hud/RedactedOverlay';
import { BackdropLyrics } from '../components/lyrics/BackdropLyrics';
import {
  cinemaPush,
  easeInOutCubic,
  easeOutQuart,
  entryRackFocus,
  swipeProgress,
} from '../effects/camera';
import { SmartMedia } from '../effects/v5/SmartMedia';
import { AnimeClipLayer, type AnimeClipMood } from '../effects/v6/AnimeClipLayer';
import { RotatingTypeCorridorMG } from '../effects/v6/ProceduralMG';
import { ChromaticImpactWrap, Stage3D, computeBeatShake } from '../effects/v5/Stage3D';
import {
  DiagonalRazorTransition,
  ImpactFlashFrame,
  StitchedBlindsTransition,
} from '../effects/v5/PatchworkTransitions';
import { OpticalDepthLayer } from '../effects/v5/OpticalDepthLayer';
import { PALETTE } from '../styles/tokens';

interface CarouselShotSpec {
  clipId?: string;
  mg?: 'corridor';
  src: string;
  mood: AnimeClipMood;
  startFrame: number;
  endFrame: number;
  dirX: number;
  dirY: number;
  origin: string;
  startScale: number;
  endScale: number;
  startX?: number;
  endX?: number;
  filter?: string;
}

const PRECHORUS2_SHOTS: CarouselShotSpec[] = [
  { clipId: 'pc2_1', src: 'illustrations/08.jpg', mood: 'warm', startFrame: 5580, endFrame: 5796, dirX: 1, dirY: 0, origin: '50% 50%', startScale: 1.0, endScale: 1.06 },
  { clipId: 'pc2_2', src: 'illustrations/insert_walkman.jpg', mood: 'cold', startFrame: 5796, endFrame: 6008, dirX: 1, dirY: 0, origin: '50% 50%', startScale: 1.04, endScale: 1.11, startX: 14, endX: -14, filter: 'brightness(0.92) contrast(1.06)' },
  { mg: 'corridor', src: 'illustrations/06c.jpg', mood: 'crimson', startFrame: 6008, endFrame: 6229, dirX: -1, dirY: 0, origin: '50% 50%', startScale: 1.0, endScale: 1.0 },
  { clipId: 'pc2_4', src: 'illustrations/insert_eye_rec.jpg', mood: 'crimson', startFrame: 6229, endFrame: 6427, dirX: 0, dirY: 1, origin: '50% 48%', startScale: 1.02, endScale: 1.11, filter: 'contrast(1.06)' },
  { clipId: 'pc2_5', src: 'illustrations/08.jpg', mood: 'cold', startFrame: 6427, endFrame: 6682, dirX: 1, dirY: 0, origin: '50% 48%', startScale: 1.04, endScale: 1.12 },
];

const VERSE2_BEATS = [4745, 5183, 5270, 5380];
const PRECHORUS2_BEATS = [5580, 5664, 5796, 5866, 6008, 6076, 6229, 6277];
const CHORUS2A_BEATS = [6682, 6748, 6785, 6836, 7154];
const CHORUS2B_BEATS = [7512, 7570, 7618, 7663, 7763, 8040, 8172];

const renderCarouselShot = (shot: CarouselShotSpec, frame: number) => {
  if (shot.mg === 'corridor') {
    return (
      <RotatingTypeCorridorMG
        frame={frame}
        startFrame={shot.startFrame}
        endFrame={shot.endFrame}
        variant="crimson"
      />
    );
  }
  const lf = Math.max(0, frame - shot.startFrame);
  const dur = Math.max(1, shot.endFrame - shot.startFrame);
  const cam = cinemaPush(lf, dur, {
    startScale: shot.startScale,
    endScale: shot.endScale,
    startX: shot.startX ?? 0,
    endX: shot.endX ?? 0,
    easing: easeOutQuart,
  });
  return (
    <AnimeClipLayer
      clipId={shot.clipId ?? 'pc2_1'}
      frame={frame}
      shotStartFrame={shot.startFrame}
      mood={shot.mood}
      fallbackImageSrc={shot.src}
      style={{
        transformOrigin: shot.origin,
        transform: cam.transform,
        filter: shot.filter,
      }}
    />
  );
};

export const Act2StaticAndNight: React.FC<{ frame: number }> = ({ frame }) => {
  // 1. Verse 2 (4745..5580): Stage3D redacted wall + RotatingTypeCorridor beat + BackdropLyrics + 07.png cutout
  if (frame < SECTIONS.prechorus2.startFrame) {
    const lf = frame - SECTIONS.verse2.startFrame;
    const dur = SECTIONS.verse2.endFrame - SECTIONS.verse2.startFrame;
    const progress = interpolate(lf, [0, dur], [0, 1], { extrapolateRight: 'clamp' });
    const shake = computeBeatShake(frame, VERSE2_BEATS, 8, 6);
    const rotY = interpolate(lf, [0, dur], [-1.8, 1.8], { extrapolateRight: 'clamp', easing: easeInOutCubic });

    const isZoomBeat = frame >= 5183;
    const cam = isZoomBeat
      ? cinemaPush(frame - 5183, 397, { startScale: 1.09, endScale: 1.16, easing: easeOutQuart })
      : cinemaPush(lf, 438, { startScale: 1.0, endScale: 1.045, easing: easeInOutCubic });
    const breath = Math.sin(lf * 0.024) * 0.006;
    const rack = isZoomBeat ? entryRackFocus(frame - 5183, 12, 2.2) : entryRackFocus(lf, 12, 2.0);
    const fgFilter =
      rack === 'none' ? 'contrast(1.04) saturate(0.88)' : `contrast(1.04) saturate(0.88) ${rack}`;

    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 5}>
        <Stage3D x={shake.x} y={shake.y} rotateY={rotY} rotateZ={shake.rot} baseOverscan={1.06}>
          <div style={{ position: 'absolute', inset: 0, backgroundColor: '#151920' }}>
            <RedactedOverlay progress={progress} localFrame={lf} showPaperBackdrop />
            {isZoomBeat && (
              <RotatingTypeCorridorMG
                frame={frame}
                startFrame={5183}
                endFrame={5580}
                variant="navy"
                opacity={0.72}
              />
            )}
            <OpticalDepthLayer frame={frame} mood="cold" intensity={0.7} />
            <BackdropLyrics frame={frame} mode="verse2" />
            <SmartMedia
              id="07"
              imageSrc="illustrations/07.png"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.92,
                transformOrigin: isZoomBeat ? '68% 42%' : '75% 50%',
                transform: `scale(${(cam.scale + breath).toFixed(4)})`,
                filter: fgFilter,
              }}
            />
          </div>
        </Stage3D>
        <StitchedBlindsTransition frame={frame} cutFrame={4745} strips={5} duration={13} />
        <DiagonalRazorTransition frame={frame} cutFrame={5183} duration={10} />
      </ChromaticImpactWrap>
    );
  }

  // 2. Pre-Chorus 2 (5580..6682): 3D Perspective 5-shot physical swipe carousel (pc2_1, pc2_2, RotatingTypeCorridorMG, pc2_4, pc2_5)
  if (frame < SECTIONS.chorus2a.startFrame) {
    let activeIdx = PRECHORUS2_SHOTS.length - 1;
    for (let i = 0; i < PRECHORUS2_SHOTS.length; i++) {
      if (frame < PRECHORUS2_SHOTS[i].endFrame) {
        activeIdx = i;
        break;
      }
    }
    const activeShot = PRECHORUS2_SHOTS[activeIdx];
    const prevShot = activeIdx > 0 ? PRECHORUS2_SHOTS[activeIdx - 1] : null;
    const SWIPE_DUR = 14;
    const p = prevShot !== null ? swipeProgress(frame, activeShot.startFrame, SWIPE_DUR) : 1;
    const inTransition = prevShot !== null && p < 1;

    const inTx = activeShot.dirX * (1 - p) * 1920;
    const inTy = activeShot.dirY * (1 - p) * 1080;
    const outTx = -activeShot.dirX * p * 1920;
    const outTy = -activeShot.dirY * p * 1080;
    const outRotY = -p * 10 * (activeShot.dirX || 1);
    const outScale = 1 - p * 0.05;
    const shake = computeBeatShake(frame, PRECHORUS2_BEATS, 8, 6);

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#0E1218',
          overflow: 'hidden',
          perspective: '1400px',
        }}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0) rotate(${shake.rot.toFixed(2)}deg) scale(${shake.intensity > 0.05 ? 1.04 : 1.0})`,
          }}
        >
          {inTransition && prevShot && (
            <div
              style={{
                position: 'absolute',
                inset: 0,
                overflow: 'hidden',
                transform: `translate3d(${outTx.toFixed(1)}px, ${outTy.toFixed(1)}px, -60px) rotateY(${outRotY.toFixed(2)}deg) scale(${outScale.toFixed(3)})`,
                opacity: 1 - p * 0.28,
              }}
            >
              {renderCarouselShot(prevShot, frame)}
            </div>
          )}

          <div
            style={{
              position: 'absolute',
              inset: 0,
              overflow: 'hidden',
              transform: inTransition
                ? `translate3d(${inTx.toFixed(1)}px, ${inTy.toFixed(1)}px, 0) rotateY(${((1 - p) * 6 * (activeShot.dirX || 1)).toFixed(2)}deg)`
                : 'none',
              borderLeft: inTransition && activeShot.dirX === 1 ? `2px solid ${PALETTE.naoCrimson}` : 'none',
              borderRight: inTransition && activeShot.dirX === -1 ? `2px solid ${PALETTE.naoCrimson}` : 'none',
              borderTop: inTransition && activeShot.dirY === 1 ? `2px solid ${PALETTE.naoCrimson}` : 'none',
              boxShadow: inTransition ? '0 0 42px rgba(0, 0, 0, 0.72)' : 'none',
            }}
          >
            {renderCarouselShot(activeShot, frame)}
          </div>
          <OpticalDepthLayer frame={frame} mood="cold" intensity={0.55} />
        </div>
      </div>
    );
  }

  // 3. Chorus 2A (6682..7512): EP07 Nao's Omurice Kitchen Healing (c2a_1 -> c2a_2 -> c2a_3)
  if (frame < SECTIONS.chorus2b.startFrame) {
    const rms = getAudioRms(frame);
    const shake = computeBeatShake(frame, CHORUS2A_BEATS, 10, 7);
    let clipId = 'c2a_1';
    let shotStartFrame = 6682;
    let origin = '50% 50%';
    let cam = cinemaPush(frame - 6682, 338, { startScale: 1.0, endScale: 1.06, easing: easeOutQuart });
    let filter: string | undefined;

    if (frame >= 7020 && frame < 7260) {
      const slf = frame - 7020;
      clipId = 'c2a_2';
      shotStartFrame = 7020;
      cam = cinemaPush(slf, 240, { startScale: 1.02, endScale: 1.09, startX: -12, endX: 12, easing: easeInOutCubic });
      const rack = entryRackFocus(slf, 12, 2.5);
      filter = rack === 'none' ? 'contrast(1.06)' : `contrast(1.06) ${rack}`;
    } else if (frame >= 7260) {
      const slf = frame - 7260;
      clipId = 'c2a_3';
      shotStartFrame = 7260;
      origin = '52% 40%';
      cam = cinemaPush(slf, 252, { startScale: 1.03, endScale: 1.11, easing: easeOutQuart });
      const rack = entryRackFocus(slf, 10, 2.2);
      filter = rack === 'none' ? undefined : rack;
    }

    const rotY = interpolate(frame, [6682, 7512], [-1.8, 1.8], { extrapolateRight: 'clamp', easing: easeInOutCubic });

    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 6}>
        <Stage3D
          x={cam.x + shake.x}
          y={shake.y}
          rotateY={rotY}
          rotateZ={shake.rot}
          scale={cam.scale}
          origin={origin}
          baseOverscan={1.06}
        >
          <AnimeClipLayer
            clipId={clipId}
            frame={frame}
            shotStartFrame={shotStartFrame}
            mood="warm"
            fallbackImageSrc="illustrations/09.jpg"
            style={filter ? { filter } : undefined}
          />
          <OpticalDepthLayer frame={frame} mood="warm" intensity={0.75} />
        </Stage3D>

        <div
          style={{
            position: 'absolute',
            left: 160,
            right: 160,
            bottom: 108,
            height: 22,
            display: 'flex',
            alignItems: 'flex-end',
            justifyContent: 'center',
            gap: 10,
            opacity: 0.72,
          }}
        >
          {Array.from({ length: 48 }).map((_, i) => {
            const h = 2 + Math.abs(Math.sin(i * 0.42 + frame * 0.14)) * (8 + rms * 22);
            return (
              <div
                key={i}
                style={{
                  width: 2,
                  height: h,
                  backgroundColor: i % 6 === 0 ? PALETTE.naoCrimson : 'rgba(248, 250, 252, 0.52)',
                }}
              />
            );
          })}
        </div>

        <DiagonalRazorTransition frame={frame} cutFrame={7020} duration={12} />
        <DiagonalRazorTransition frame={frame} cutFrame={7260} duration={12} />
        <ImpactFlashFrame frame={frame} triggerFrame={6682} duration={4} text="君よ" />
      </ChromaticImpactWrap>
    );
  }

  // 4. Chorus 2B (7512..8345): EP07 night park -> EP11 scarred sacrifice (c2b_1 -> c2b_2 -> c2b_3 -> c2b_4)
  const lf = frame - SECTIONS.chorus2b.startFrame;
  const dur = SECTIONS.chorus2b.endFrame - SECTIONS.chorus2b.startFrame;
  const whiteOut = interpolate(lf, [dur - 20, dur], [0, 1], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const shake = computeBeatShake(frame, CHORUS2B_BEATS, 10, 7);

  if (frame >= 7763 && frame < 8040) {
    const slf = frame - 7763;
    const cam = cinemaPush(slf, 277, { startScale: 1.04, endScale: 1.13, easing: easeOutQuart });
    const rack = entryRackFocus(slf, 12, 2.5);
    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 6}>
        <Stage3D x={shake.x} y={shake.y} rotateZ={shake.rot} scale={cam.scale} baseOverscan={1.06}>
          <AnimeClipLayer
            clipId="c2b_2"
            frame={frame}
            shotStartFrame={7763}
            mood="crimson"
            fallbackImageSrc="illustrations/06e.jpg"
            style={{ filter: rack === 'none' ? 'contrast(1.06)' : `contrast(1.06) ${rack}` }}
          />
          <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.8} />
        </Stage3D>
        <DiagonalRazorTransition frame={frame} cutFrame={7763} duration={12} />
      </ChromaticImpactWrap>
    );
  }

  if (frame >= 8040 && frame < 8172) {
    const slf = frame - 8040;
    const cam = cinemaPush(slf, 132, { startScale: 1.04, endScale: 1.12, easing: easeOutQuart });
    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 6}>
        <Stage3D x={shake.x} y={shake.y} rotateZ={shake.rot} scale={cam.scale} baseOverscan={1.06}>
          <AnimeClipLayer
            clipId="c2b_3"
            frame={frame}
            shotStartFrame={8040}
            mood="crimson"
            fallbackImageSrc="illustrations/insert_eye_rec.jpg"
            style={{ filter: entryRackFocus(slf, 10, 2.2) }}
          />
          <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.75} />
        </Stage3D>
        <DiagonalRazorTransition frame={frame} cutFrame={8040} duration={10} />
      </ChromaticImpactWrap>
    );
  }

  const isTightEnd = frame >= 8172;
  const clipId = isTightEnd ? 'c2b_4' : 'c2b_1';
  const shotStartFrame = isTightEnd ? 8172 : 7512;
  const tremorX = isTightEnd ? (seededHash(frame, 83) - 0.5) * 4 : 0;
  const tremorY = isTightEnd ? (seededHash(frame, 89) - 0.5) * 4 : 0;
  const cam = isTightEnd
    ? cinemaPush(frame - 8172, 173, { startScale: 1.05, endScale: 1.14, easing: easeOutQuart })
    : cinemaPush(frame - 7512, 251, { startScale: 1.02, endScale: 1.08, easing: easeOutQuart });
  const rack = isTightEnd ? entryRackFocus(frame - 8172, 10, 2.0) : entryRackFocus(frame - 7512, 12, 2.4);

  return (
    <ChromaticImpactWrap splitPx={shake.intensity * 6}>
      <Stage3D
        x={shake.x + tremorX}
        y={shake.y + tremorY}
        rotateZ={shake.rot}
        scale={cam.scale}
        origin={isTightEnd ? '50% 38%' : '50% 50%'}
        baseOverscan={1.06}
      >
        <AnimeClipLayer
          clipId={clipId}
          frame={frame}
          shotStartFrame={shotStartFrame}
          mood={isTightEnd ? 'crimson' : 'cold'}
          fallbackImageSrc="illustrations/10.jpg"
          style={{
            filter: rack === 'none' ? 'contrast(1.08) saturate(0.86)' : `contrast(1.08) saturate(0.86) ${rack}`,
          }}
        />
        <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.8} />
      </Stage3D>
      {whiteOut > 0 && <div style={{ position: 'absolute', inset: 0, backgroundColor: '#E8E4DC', opacity: whiteOut }} />}
    </ChromaticImpactWrap>
  );
};
