import React from 'react';
import { interpolate } from 'remotion';
import { SECTIONS } from '../data/sections';
import { cinemaPush, easeInOutCubic, easeOutQuart, entryRackFocus } from '../effects/camera';
import { AnimeClipLayer } from '../effects/v6/AnimeClipLayer';
import { CassetteReelMG, ScissorsCutMG } from '../effects/v6/ProceduralMG';
import { ChromaticImpactWrap, Stage3D, computeBeatShake } from '../effects/v5/Stage3D';
import {
  AnimatedStitchPath,
  DiagonalRazorTransition,
  StitchedBlindsTransition,
} from '../effects/v5/PatchworkTransitions';
import { OpticalDepthLayer } from '../effects/v5/OpticalDepthLayer';
import { PreChorus1Showcase } from './v5/PreChorus1Showcase';
import { FONTS, PALETTE } from '../styles/tokens';

/** Clean 1px crimson light-slash flash for verse suture accent. */
const LightSlashFlash: React.FC<{ frame: number; startFrame: number; endFrame: number; top?: string }> = ({
  frame,
  startFrame,
  endFrame,
  top = '54%',
}) => {
  if (frame < startFrame || frame > endFrame) {
    return null;
  }
  const mid = (startFrame + endFrame) / 2;
  const opacity = interpolate(frame, [startFrame, startFrame + 3, mid, endFrame], [0, 0.95, 0.72, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const scaleX = interpolate(frame, [startFrame, endFrame], [0.25, 1.05], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
    easing: easeOutQuart,
  });

  return (
    <div
      style={{
        position: 'absolute',
        left: 0,
        right: 0,
        top,
        height: 1,
        background: `linear-gradient(90deg, transparent 0%, ${PALETTE.naoCrimson} 22%, #FCA5A5 50%, ${PALETTE.naoCrimson} 78%, transparent 100%)`,
        boxShadow: '0 0 14px rgba(158, 42, 53, 0.85)',
        opacity,
        transform: `scaleX(${scaleX.toFixed(3)})`,
        pointerEvents: 'none',
      }}
    />
  );
};

export const Act1IntroAndMemory: React.FC<{ frame: number }> = ({ frame }) => {
  // 1. Intro (0..912): V6 BDrip night overlook + CassetteReelMG + BDrip rooftop + ScissorsCutMG + station
  if (frame < SECTIONS.verse1a.startFrame) {
    // Shot 1A (0..311): Starlit lookout over twilight city + DV boot aperture
    if (frame < 311) {
      const cam = cinemaPush(frame, 311, { startScale: 1.0, endScale: 1.07, easing: easeOutQuart });
      const bootReveal = interpolate(frame, [0, 14, 34], [0, 0.85, 1], { extrapolateRight: 'clamp' });
      const titleOp = interpolate(frame, [38, 72, 275, 311], [0, 1, 1, 0], { extrapolateRight: 'clamp' });
      const rotY = interpolate(frame, [0, 311], [-1.5, 1.2], { extrapolateRight: 'clamp', easing: easeInOutCubic });

      return (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act1Bg, opacity: bootReveal, overflow: 'hidden' }}>
          <Stage3D scale={cam.scale} rotateY={rotY} baseOverscan={1.06}>
            <AnimeClipLayer
              clipId="intro_1a"
              frame={frame}
              shotStartFrame={0}
              mood="cold"
              fallbackImageSrc="illustrations/01.jpg"
            />
            <OpticalDepthLayer frame={frame} mood="cold" intensity={0.75} />
          </Stage3D>
          <div
            style={{
              position: 'absolute',
              right: 96,
              top: 152,
              display: 'flex',
              alignItems: 'flex-start',
              gap: 18,
              opacity: titleOp,
            }}
          >
            <div style={{ width: 1.5, height: 220, backgroundColor: PALETTE.naoCrimson, marginTop: 12 }} />
            <div
              style={{
                writingMode: 'vertical-rl',
                fontFamily: FONTS.jpSerif,
                color: 'rgba(248, 250, 252, 0.92)',
                letterSpacing: 8,
                textShadow: '0 4px 16px rgba(0,0,0,0.85)',
              }}
            >
              <div style={{ fontSize: 38, fontWeight: 700 }}>ツギハギスタッカート</div>
              <div style={{ fontSize: 18, marginRight: 16, opacity: 0.76, letterSpacing: 4 }}>
                友利奈緒 // Charlotte
              </div>
            </div>
          </div>
        </div>
      );
    }

    // Shot 1B (311..551): Original Procedural MG #1 — Zhiyun Cassette Deck
    if (frame < 551) {
      return (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act1Bg, overflow: 'hidden' }}>
          <CassetteReelMG frame={frame} startFrame={311} endFrame={551} />
          <DiagonalRazorTransition frame={frame} cutFrame={311} duration={10} />
        </div>
      );
    }

    // Shot 1C (551..726): EP01 Nao with camcorder -> 649..726 ScissorsCutMG shear on "ちぎるの"
    if (frame < 726) {
      if (frame >= 649) {
        return (
          <ChromaticImpactWrap splitPx={3.5}>
            <ScissorsCutMG
              frame={frame}
              startFrame={649}
              endFrame={726}
              angleDeg={-14}
              splitLabel="ツギハギ // STACCATO CUT"
            />
            <LightSlashFlash frame={frame} startFrame={649} endFrame={664} top="50%" />
          </ChromaticImpactWrap>
        );
      }

      const lf = frame - 551;
      const cam = cinemaPush(lf, 98, { startScale: 1.04, endScale: 1.12, easing: easeOutQuart });

      return (
        <Stage3D scale={cam.scale} origin="52% 35%" baseOverscan={1.06}>
          <AnimeClipLayer
            clipId="intro_1c"
            frame={frame}
            shotStartFrame={551}
            mood="crimson"
            fallbackImageSrc="illustrations/01.jpg"
            style={{ filter: entryRackFocus(lf, 10, 2.2) }}
          />
          <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.65} />
        </Stage3D>
      );
    }

    // Shot 1D (726..912): SP_NCED1 urban neon dusk + DiagonalRazor entry
    const lf = frame - 726;
    const cam = cinemaPush(lf, 186, {
      startScale: 1.04,
      endScale: 1.11,
      startX: 14,
      endX: -10,
      easing: easeOutQuart,
    });

    return (
      <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act1Bg, overflow: 'hidden' }}>
        <Stage3D x={cam.x} scale={cam.scale} rotateY={1.5} baseOverscan={1.06}>
          <AnimeClipLayer
            clipId="intro_1d"
            frame={frame}
            shotStartFrame={726}
            mood="cold"
            fallbackImageSrc="illustrations/06c.jpg"
            style={{ filter: entryRackFocus(lf, 12, 2.8) }}
          />
          <OpticalDepthLayer frame={frame} mood="cold" intensity={0.7} />
        </Stage3D>
        <DiagonalRazorTransition frame={frame} cutFrame={726} duration={12} />
      </div>
    );
  }

  // 2. Verse 1A (912..1352): Live EP02 Kazuki memory clip framed in 3D tilted archival paper card
  if (frame < SECTIONS.verse1b.startFrame) {
    const lf = frame - SECTIONS.verse1a.startFrame;
    const isCloseBeat = frame >= 1180;
    const cam = isCloseBeat
      ? cinemaPush(frame - 1180, 172, { startScale: 1.08, endScale: 1.15, easing: easeOutQuart })
      : cinemaPush(lf, 268, { startScale: 1.02, endScale: 1.07, easing: easeInOutCubic });
    const cardRotY = interpolate(lf, [0, 440], [-3.5, 1.5], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: easeInOutCubic,
    });

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: '#E6E2DA',
          backgroundImage: 'radial-gradient(ellipse at 65% 42%, #EFECE5 0%, #DFDAD0 100%)',
          perspective: '1400px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            position: 'absolute',
            left: 96,
            top: 132,
            width: 1340,
            height: 754,
            padding: 16,
            backgroundColor: '#FAF8F4',
            boxShadow: '0 24px 56px rgba(15, 23, 42, 0.22)',
            transform: `rotateY(${cardRotY.toFixed(2)}deg)`,
            transformStyle: 'preserve-3d',
            display: 'flex',
            flexDirection: 'column',
          }}
        >
          <div style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            <AnimeClipLayer
              clipId="v1a_card"
              frame={frame}
              shotStartFrame={912}
              mood="warm"
              fallbackImageSrc="illustrations/02.jpg"
              style={{
                transformOrigin: isCloseBeat ? '48% 58%' : '50% 50%',
                transform: cam.transform,
                filter: 'sepia(0.14) contrast(1.04)',
              }}
            />
          </div>
          <div
            style={{
              height: 36,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingTop: 10,
              fontFamily: FONTS.mono,
              fontSize: 13,
              letterSpacing: 3,
              color: PALETTE.act2Muted,
            }}
          >
            <span>ARCHIVE 01 // KAZUKI</span>
            <span style={{ color: PALETTE.naoCrimson }}>TAPE SIDE A · 00:15</span>
          </div>
        </div>

        <AnimatedStitchPath
          frame={frame}
          startFrame={932}
          endFrame={1060}
          d="M 88,124 L 1444,124 L 1444,894 L 88,894 Z"
          length={4252}
          stroke={PALETTE.naoCrimson}
          strokeWidth={1.6}
          dashArray="10 10"
          maskId="verse1aCardStitch"
        />
        <OpticalDepthLayer frame={frame} mood="warm" intensity={0.55} />
        <LightSlashFlash frame={lf} startFrame={150} endFrame={165} top="58%" />
        <StitchedBlindsTransition frame={frame} cutFrame={SECTIONS.verse1a.startFrame} strips={5} duration={13} />
      </div>
    );
  }

  // 3. Verse 1B (1352..1763): 3 unique EP02 hospital corridor/room clips + ScissorsCutMG beat cut-in at 1475
  if (frame < SECTIONS.prechorus1.startFrame) {
    if (frame >= 1475 && frame < 1510) {
      return (
        <ChromaticImpactWrap splitPx={4}>
          <ScissorsCutMG
            frame={frame}
            startFrame={1475}
            endFrame={1510}
            angleDeg={12}
            splitLabel="CUT // STACCATO"
          />
          <LightSlashFlash frame={frame} startFrame={1475} endFrame={1488} top="50%" />
        </ChromaticImpactWrap>
      );
    }

    let clipId = 'v1b_1';
    let shotStartFrame = 1352;
    let origin = '50% 50%';
    let cam = cinemaPush(frame - 1352, 123, {
      startScale: 1.03,
      endScale: 1.08,
      startX: 0,
      endX: -18,
      easing: easeOutQuart,
    });
    let rack = 'none';

    if (frame >= 1510 && frame < 1635) {
      const blf = frame - 1510;
      clipId = 'v1b_2';
      shotStartFrame = 1510;
      cam = cinemaPush(blf, 125, {
        startScale: 1.03,
        endScale: 1.09,
        startX: 12,
        endX: -8,
        easing: easeOutQuart,
      });
      rack = entryRackFocus(blf, 10, 2.4);
    } else if (frame >= 1635) {
      const blf = frame - 1635;
      clipId = 'v1b_3';
      shotStartFrame = 1635;
      origin = '42% 38%';
      cam = cinemaPush(blf, 128, { startScale: 1.06, endScale: 1.14, easing: easeOutQuart });
      rack = entryRackFocus(blf, 10, 2.2);
    }

    const shake = computeBeatShake(frame, [1688], 9, 7);

    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 5}>
        <Stage3D
          x={cam.x + shake.x}
          y={shake.y}
          rotateZ={shake.rot}
          scale={cam.scale}
          origin={origin}
          baseOverscan={1.06}
        >
          <AnimeClipLayer
            clipId={clipId}
            frame={frame}
            shotStartFrame={shotStartFrame}
            mood={frame >= 1635 ? 'crimson' : 'cold'}
            fallbackImageSrc="illustrations/03.jpg"
            style={{
              filter:
                rack === 'none'
                  ? 'saturate(0.84) contrast(1.06)'
                  : `saturate(0.84) contrast(1.06) ${rack}`,
            }}
          />
          <OpticalDepthLayer frame={frame} mood="cold" intensity={0.65} />
          <div
            style={{
              position: 'absolute',
              inset: 0,
              backgroundImage:
                'repeating-linear-gradient(112deg, transparent 0px, transparent 170px, rgba(10,16,26,0.22) 170px, rgba(10,16,26,0.22) 186px)',
              maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.8) 0%, rgba(0,0,0,0.15) 100%)',
            }}
          />
        </Stage3D>
        <DiagonalRazorTransition frame={frame} cutFrame={1510} duration={12} />
      </ChromaticImpactWrap>
    );
  }

  // 4. Pre-Chorus 1 (1763..2905): V5/V6 Motion Graphics Showcase
  return <PreChorus1Showcase frame={frame} />;
};
