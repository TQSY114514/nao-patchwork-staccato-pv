import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { SECTIONS } from '../data/sections';
import { getAudioLow } from '../data/audioEnvelope';
import { InvisibilityDissolve } from '../effects/InvisibilityDissolve';
import { BackdropLyrics } from '../components/lyrics/BackdropLyrics';
import { cinemaPush, easeInOutCubic, easeOutExpoSnap, easeOutQuart, entryRackFocus } from '../effects/camera';
import { SmartMedia } from '../effects/v5/SmartMedia';
import { AnimeClipLayer } from '../effects/v6/AnimeClipLayer';
import { ChromaticImpactWrap, Stage3D, computeBeatShake } from '../effects/v5/Stage3D';
import {
  DiagonalRazorTransition,
  ImpactFlashFrame,
  StitchedBlindsTransition,
} from '../effects/v5/PatchworkTransitions';
import { OpticalDepthLayer } from '../effects/v5/OpticalDepthLayer';
import { FONTS, PALETTE } from '../styles/tokens';

const CHORUS1A_BEAT_HITS = [2905, 2966, 3004, 3053, 3360, 3416];
const CHORUS1B_BEAT_HITS = [3732, 3800, 3834, 3881, 3980, 4069];

const GRID_PANELS = [
  { id: '06a', clipId: 'c1b_01', src: 'illustrations/06a.jpg', code: '01', label: 'GUARD // DV' },
  { id: '06b', clipId: 'c1b_02', src: 'illustrations/06b.jpg', code: '02', label: 'ZHIEND // EAR' },
  { id: '06c', clipId: 'c1b_03', src: 'illustrations/06c.jpg', code: '03', label: 'SMILE // CAM' },
  { id: '06d', clipId: 'c1b_04', src: 'illustrations/06d.jpg', code: '04', label: 'COAST // WALK' },
  { id: '06e', clipId: 'c1b_05', src: 'illustrations/06e.jpg', code: '05', label: 'STAR // NIGHT' },
  { id: '06f', clipId: 'c1b_06', src: 'illustrations/06f.jpg', code: '06', label: 'EYES // UNSAID' },
];

const TRIPTYCH_CLIPS = [
  { clipId: 'c1b_trip1', src: 'illustrations/06a.jpg', code: '07', label: 'RAIN // STAND', startY: -18, endY: 14 },
  { clipId: 'c1b_trip2', src: 'illustrations/06b.jpg', code: '08', label: 'CORRIDOR // ECHO', startY: 18, endY: -16 },
  { clipId: 'c1b_trip3', src: 'illustrations/06d.jpg', code: '09', label: 'BENCH // DUSK', startY: -14, endY: 18 },
];

const SPOTLIGHT_STRIP_CLIPS = [
  { clipId: 'c1b_strip1', src: 'illustrations/06c.jpg', code: '10' },
  { clipId: 'c1b_strip2', src: 'illustrations/06d.jpg', code: '11' },
  { clipId: 'c1b_strip3', src: 'illustrations/06e.jpg', code: '12' },
];

export const Act1ChorusGrid: React.FC<{ frame: number }> = ({ frame }) => {
  const { fps } = useVideoConfig();

  // Chorus 1A (2905..3732): V5 Impact Drop -> 3D Hallway -> Film-Strip Memory Diptych -> Razor Sweep -> Dissolve
  if (frame < SECTIONS.chorus1b.startFrame) {
    const lf = frame - SECTIONS.chorus1a.startFrame;
    const dur = SECTIONS.chorus1a.endFrame - SECTIONS.chorus1a.startFrame;
    const progress = interpolate(lf, [0, dur], [0, 1], { extrapolateRight: 'clamp' });
    const low = getAudioLow(frame);
    const shake = computeBeatShake(frame, CHORUS1A_BEAT_HITS, 11, 8);

    // Subtle micro-bounce on いっそ (2966, 3004)
    const issoBounceA =
      frame >= 2966 && frame < 2980
        ? interpolate(frame, [2966, 2970, 2980], [0, 0.032, 0], { extrapolateRight: 'clamp' })
        : 0;
    const issoBounceB =
      frame >= 3004 && frame < 3018
        ? interpolate(frame, [3004, 3008, 3018], [0, 0.032, 0], { extrapolateRight: 'clamp' })
        : 0;

    // Luminous edge glow spike on いなくなれ (3053..3139)
    const edgeGlowBoost =
      frame >= 3053 && frame < 3139
        ? interpolate(frame, [3053, 3068, 3139], [0, 0.28, 0.14], { extrapolateRight: 'clamp' })
        : 0;

    // 3D hallway camera rotation sweep
    const stageRotateY =
      frame < 3139
        ? interpolate(frame, [2905, 3139], [-3.2, 2.8], { extrapolateRight: 'clamp' })
        : 0;
    const stageRotateZ =
      frame >= 3360 && frame < 3553
        ? interpolate(frame, [3360, 3553], [2.6, 0], { extrapolateRight: 'clamp', easing: easeOutQuart })
        : 0;

    // Film-strip diptych open/close across l15 (3139..3360)
    const splitDiptychProgress =
      frame >= 3139 && frame < 3360
        ? interpolate(frame, [3139, 3153], [0, 1], {
            extrapolateLeft: 'clamp',
            extrapolateRight: 'clamp',
            easing: easeOutExpoSnap,
          })
        : 0;
    const memorySrc = frame >= 3242 ? 'illustrations/03.jpg' : 'illustrations/01.jpg';
    const memoryClipId = frame >= 3242 ? 'c1a_mem2' : 'c1a_mem1';
    const memoryShotStartFrame = frame >= 3242 ? 3242 : 3139;

    // Final whispered weightless float on l17 (3562..3732)
    const isClose = frame >= 3562;
    const closeCam = isClose
      ? cinemaPush(frame - 3562, 170, { startScale: 1.03, endScale: 1.11, startY: 6, endY: -14, easing: easeOutQuart })
      : null;

    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 7}>
        <Stage3D
          x={shake.x + (closeCam ? closeCam.x : 0)}
          y={shake.y + (closeCam ? closeCam.y : 0)}
          rotateZ={shake.rot}
          scale={(closeCam ? closeCam.scale : 1.0) + issoBounceA + issoBounceB}
          baseOverscan={shake.intensity > 0.05 ? 1.04 : 1.0}
          origin="50% 38%"
        >
          <InvisibilityDissolve
            mode="hallway"
            primarySrc="illustrations/05.png"
            bgSrc="illustrations/05_bg.jpg"
            edgeSrc="illustrations/05_edge.png"
            progress={progress}
            frame={frame}
            lowEnergy={low}
            stageRotateY={stageRotateY}
            stageRotateZ={stageRotateZ}
            splitDiptychProgress={splitDiptychProgress}
            memorySrc={memorySrc}
            bgClipId="c1a_bg"
            bgShotStartFrame={2905}
            memoryClipId={memoryClipId}
            memoryShotStartFrame={memoryShotStartFrame}
            edgeGlowBoost={edgeGlowBoost}
            backdropSlot={<BackdropLyrics frame={frame} mode="hallway" />}
          />
        </Stage3D>

        <DiagonalRazorTransition frame={frame} cutFrame={3360} duration={14} />
        <ImpactFlashFrame frame={frame} triggerFrame={2905} duration={4} text="君よ" />
      </ChromaticImpactWrap>
    );
  }

  // Chorus 1B (3732..4745): Choreographed 6-panel contact sheet -> Asymmetric tearful spotlight at 4166
  const lf = frame - SECTIONS.chorus1b.startFrame;
  const low = getAudioLow(frame);

  // Asymmetric Diptych Spotlight (4166..4562: tearful 06f hero + angled 3D right contact strip)
  if (frame >= 4166 && frame < 4562) {
    const slf = frame - 4166;
    const heroCam = cinemaPush(slf, 396, { startScale: 1.0, endScale: 1.08, easing: easeOutQuart });
    const reveal = spring({ frame: slf, fps, config: { damping: 18, stiffness: 200 } });
    const stripPanels = SPOTLIGHT_STRIP_CLIPS;

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#0E131B',
          display: 'flex',
          gap: 24,
          padding: '96px 76px 118px',
          perspective: '1000px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            flex: '0 0 70%',
            position: 'relative',
            overflow: 'hidden',
            border: '1px solid rgba(248, 250, 252, 0.25)',
            opacity: reveal,
          }}
        >
          <AnimeClipLayer
            clipId="c1b_hero"
            frame={frame}
            shotStartFrame={4166}
            mood="cold"
            fallbackImageSrc="illustrations/06f.jpg"
            style={{
              transform: heroCam.transform,
              filter: entryRackFocus(slf, 12, 2.4),
            }}
          />
          <div
            style={{
              position: 'absolute',
              left: 18,
              top: 16,
              fontFamily: FONTS.mono,
              fontSize: 13,
              letterSpacing: 3,
              color: 'rgba(248, 250, 252, 0.78)',
              background: 'rgba(11, 13, 17, 0.52)',
              padding: '3px 10px',
            }}
          >
            06 // UNSAID
          </div>
        </div>

        <div
          style={{
            flex: 1,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
            transform: 'rotateY(-8deg)',
            transformStyle: 'preserve-3d',
          }}
        >
          {stripPanels.map((p, i) => {
            const tilePop = spring({ frame: slf - (i + 1) * 4, fps, config: { damping: 20, stiffness: 240 } });
            return (
              <div
                key={p.code}
                style={{
                  flex: 1,
                  position: 'relative',
                  overflow: 'hidden',
                  border: '1px solid rgba(148, 163, 184, 0.28)',
                  opacity: tilePop * 0.82,
                  transform: `translateY(${(1 - tilePop) * 14}px)`,
                }}
              >
                <AnimeClipLayer
                  clipId={p.clipId}
                  frame={frame}
                  shotStartFrame={4166}
                  mood="cold"
                  fallbackImageSrc={p.src}
                  style={{
                    filter: 'saturate(0.45) brightness(0.68)',
                  }}
                />
                <div
                  style={{
                    position: 'absolute',
                    right: 10,
                    bottom: 8,
                    fontFamily: FONTS.mono,
                    fontSize: 12,
                    letterSpacing: 2,
                    color: 'rgba(248,250,252,0.7)',
                  }}
                >
                  {p.code}
                </div>
              </div>
            );
          })}
        </div>

        <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.55} />
        <DiagonalRazorTransition frame={frame} cutFrame={4166} duration={12} />
      </div>
    );
  }

  // Closing 3-column Vertical Triptych (4562..4745: c1b_trip1 | c1b_trip2 | c1b_trip3)
  if (frame >= 4562) {
    const tlf = frame - 4562;
    const rack = entryRackFocus(tlf, 10, 2.2);
    const zPush = interpolate(tlf, [0, 183], [1.0, 1.04], { extrapolateRight: 'clamp', easing: easeOutQuart });

    return (
      <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0B0D11', overflow: 'hidden' }}>
        <Stage3D scale={zPush} baseOverscan={1.0}>
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              gap: 3,
              padding: '64px 0 92px',
              overflow: 'hidden',
            }}
          >
            {TRIPTYCH_CLIPS.map((col, idx) => {
              const cam = cinemaPush(tlf, 183, {
                startScale: 1.08,
                endScale: 1.15,
                startY: col.startY,
                endY: col.endY,
                easing: easeOutQuart,
              });
              const colOp = spring({ frame: tlf - idx * 3, fps, config: { damping: 20, stiffness: 260 } });
              return (
                <div
                  key={col.code}
                  style={{
                    flex: 1,
                    position: 'relative',
                    overflow: 'hidden',
                    opacity: colOp,
                  }}
                >
                  <AnimeClipLayer
                    clipId={col.clipId}
                    frame={frame}
                    shotStartFrame={4562}
                    mood="cold"
                    fallbackImageSrc={col.src}
                    style={{
                      transform: cam.transform,
                      filter: rack === 'none' ? 'contrast(1.06) brightness(0.92)' : `contrast(1.06) brightness(0.92) ${rack}`,
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 16,
                      bottom: 14,
                      fontFamily: FONTS.mono,
                      fontSize: 12,
                      letterSpacing: 3,
                      color: 'rgba(248, 250, 252, 0.85)',
                      background: 'rgba(11, 13, 17, 0.62)',
                      padding: '3px 9px',
                    }}
                  >
                    {col.code} // {col.label}
                  </div>
                </div>
              );
            })}
          </div>
        </Stage3D>
        <DiagonalRazorTransition frame={frame} cutFrame={4562} duration={10} />
      </div>
    );
  }

  // Full 2x3 Contact Sheet (3732..4166) in Stage3D gentle sway + beat shake + StitchedBlinds entry
  const activeIdx = Math.floor(lf / 38) % GRID_PANELS.length;
  const gridRotY = interpolate(lf, [0, 434], [-2, 2], { extrapolateRight: 'clamp', easing: easeInOutCubic });
  const gridShake = computeBeatShake(frame, CHORUS1B_BEAT_HITS, 8, 6);

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: '#10151E', overflow: 'hidden' }}>
      <Stage3D
        x={gridShake.x}
        y={gridShake.y}
        rotateY={gridRotY}
        rotateZ={gridShake.rot}
        baseOverscan={1.06}
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '184px 72px 114px',
          }}
        >
          <div
            style={{
              display: 'grid',
              gridTemplateColumns: 'repeat(3, 1fr)',
              gridTemplateRows: 'repeat(2, 1fr)',
              gap: 18,
              width: '100%',
              height: '100%',
            }}
          >
            {GRID_PANELS.map((panel, idx) => {
              const stagger = spring({
                frame: lf - idx * 4,
                fps,
                config: { damping: 20, stiffness: 280 },
              });
              const isFocus = idx === activeIdx;
              const cardScale = (0.94 + stagger * 0.06) * (isFocus ? 1.015 + low * 0.015 : 0.995);

              return (
                <div
                  key={panel.code}
                  style={{
                    position: 'relative',
                    overflow: 'hidden',
                    borderRadius: 0,
                    border: isFocus ? `1.5px solid ${PALETTE.naoYellow}` : '1px solid rgba(148, 163, 184, 0.28)',
                    opacity: stagger,
                    transform: `scale(${cardScale.toFixed(4)})`,
                  }}
                >
                  <AnimeClipLayer
                    clipId={panel.clipId}
                    frame={frame}
                    shotStartFrame={3732}
                    mood="cold"
                    fallbackImageSrc={panel.src}
                    style={{
                      filter: isFocus ? 'brightness(1.04) contrast(1.04)' : 'saturate(0.38) brightness(0.58)',
                    }}
                  />
                  <div
                    style={{
                      position: 'absolute',
                      left: 10,
                      top: 10,
                      fontFamily: FONTS.mono,
                      fontSize: 12,
                      letterSpacing: 2,
                      color: isFocus ? PALETTE.naoYellow : 'rgba(248, 250, 252, 0.65)',
                      background: 'rgba(11, 13, 17, 0.55)',
                      padding: '2px 7px',
                    }}
                  >
                    {panel.code}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
        <OpticalDepthLayer frame={frame} mood="cold" intensity={0.6} />
      </Stage3D>
      <StitchedBlindsTransition frame={frame} cutFrame={3732} strips={5} duration={13} />
    </div>
  );
};
