import React from 'react';
import { Img, interpolate, staticFile } from 'remotion';
import { SECTIONS } from '../data/sections';
import { BackdropLyrics } from '../components/lyrics/BackdropLyrics';
import { cinemaPush, easeOutQuart, entryRackFocus } from '../effects/camera';
import { SmartMedia } from '../effects/v5/SmartMedia';
import { AnimeClipLayer } from '../effects/v6/AnimeClipLayer';
import { WordbookFlipMG } from '../effects/v6/ProceduralMG';
import { StitchedBlindsTransition } from '../effects/v5/PatchworkTransitions';
import { OpticalDepthLayer } from '../effects/v5/OpticalDepthLayer';
import { V3_ASSETS } from '../data/v3Assets';
import { FONTS, PALETTE } from '../styles/tokens';

export const Act3DawnAndEndCard: React.FC<{ frame: number }> = ({ frame }) => {
  // 1. Unraveling (11660..13646): EP12/EP13 dawn clips alternating with 3D WordbookFlipMG pages 1..4
  if (frame < SECTIONS.outro.startFrame) {
    if (frame < 11980) {
      const lf = frame - 11660;
      const cam = cinemaPush(lf, 320, { startScale: 1.0, endScale: 1.06, easing: easeOutQuart });
      return (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#EEF2F6', overflow: 'hidden' }}>
          <AnimeClipLayer
            clipId="unrav_1"
            frame={frame}
            shotStartFrame={11660}
            mood="warm"
            fallbackImageSrc="illustrations/13.jpg"
            style={{ transform: cam.transform, filter: entryRackFocus(lf, 14, 2.4) }}
          />
          <OpticalDepthLayer frame={frame} mood="warm" intensity={0.7} />
        </div>
      );
    }

    if (frame < 12165) {
      return <WordbookFlipMG frame={frame} startFrame={11980} endFrame={12165} pageIndex={1} />;
    }

    if (frame < 12465) {
      const lf = frame - 12165;
      const cam = cinemaPush(lf, 300, { startScale: 1.0, endScale: 1.07, easing: easeOutQuart });
      return (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act3Dawn, overflow: 'hidden' }}>
          <AnimeClipLayer
            clipId="unrav_2"
            frame={frame}
            shotStartFrame={12165}
            mood="warm"
            fallbackImageSrc="illustrations/insert_wordbook.jpg"
            style={{ transform: cam.transform, filter: entryRackFocus(lf, 12, 2.2) }}
          />
          <OpticalDepthLayer frame={frame} mood="warm" intensity={0.68} />
        </div>
      );
    }

    if (frame < 12655) {
      return <WordbookFlipMG frame={frame} startFrame={12465} endFrame={12655} pageIndex={2} />;
    }

    if (frame < 12945) {
      const lf = frame - 12655;
      const cam = cinemaPush(lf, 290, { startScale: 1.02, endScale: 1.09, easing: easeOutQuart });
      return (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: '#EEF2F6', overflow: 'hidden' }}>
          <AnimeClipLayer
            clipId="unrav_3"
            frame={frame}
            shotStartFrame={12655}
            mood="warm"
            fallbackImageSrc="illustrations/13.jpg"
            style={{
              transformOrigin: '48% 52%',
              transform: cam.transform,
              filter: entryRackFocus(lf, 12, 2.4),
            }}
          />
          <OpticalDepthLayer frame={frame} mood="warm" intensity={0.7} />
        </div>
      );
    }

    if (frame < 13135) {
      return <WordbookFlipMG frame={frame} startFrame={12945} endFrame={13135} pageIndex={3} />;
    }

    if (frame < 13420) {
      const lf = frame - 13135;
      const cam = cinemaPush(lf, 285, { startScale: 1.0, endScale: 1.08, easing: easeOutQuart });
      return (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act3Dawn, overflow: 'hidden' }}>
          <AnimeClipLayer
            clipId="unrav_4"
            frame={frame}
            shotStartFrame={13135}
            mood="warm"
            fallbackImageSrc="illustrations/insert_wordbook.jpg"
            style={{
              transformOrigin: '52% 48%',
              transform: cam.transform,
              filter: entryRackFocus(lf, 12, 2.2),
            }}
          />
          <OpticalDepthLayer frame={frame} mood="warm" intensity={0.72} />
        </div>
      );
    }

    return <WordbookFlipMG frame={frame} startFrame={13420} endFrame={SECTIONS.outro.startFrame} pageIndex={4} />;
  }

  // 2. Outro Coda (13646..14553): outro_1 -> outro_2 -> outro_sky + Patchwork Chibi Finale (chibi_nao.png)
  if (frame < SECTIONS.endcard.startFrame) {
    const fadeToEndCard = interpolate(frame, [SECTIONS.endcard.startFrame - 24, SECTIONS.endcard.startFrame], [1, 0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    if (frame >= 14350) {
      const flf = frame - 14350;
      const bounceY = Math.sin(flf * 0.14) * 10;
      const bgScale = interpolate(flf, [0, 203], [1.0, 1.06], { extrapolateRight: 'clamp' });
      const bgDriftX = interpolate(flf, [0, 203], [-14, 14], { extrapolateRight: 'clamp' });
      const hasFullPatchwork = V3_ASSETS.hasChibiNao;

      return (
        <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act3Dawn, opacity: fadeToEndCard, overflow: 'hidden' }}>
          <AnimeClipLayer
            clipId="outro_sky"
            frame={frame}
            shotStartFrame={14350}
            mood="warm"
            fallbackImageSrc={V3_ASSETS.hasPatchworkBg ? 'illustrations/patchwork_bg.jpg' : 'illustrations/14.jpg'}
            style={{
              position: 'absolute',
              inset: 0,
              transform: `translateX(${bgDriftX}px) scale(${bgScale})`,
            }}
          />
          <OpticalDepthLayer frame={frame} mood="warm" intensity={0.75} />
          <BackdropLyrics frame={frame} mode="patchwork" />
          {hasFullPatchwork ? (
            <Img
              src={staticFile('illustrations/chibi_nao.png')}
              style={{
                position: 'absolute',
                left: '50%',
                top: '50%',
                height: '86%',
                width: 'auto',
                transform: `translate(-50%, calc(-48% + ${bounceY.toFixed(1)}px))`,
                filter: 'drop-shadow(0 14px 24px rgba(24, 20, 44, 0.25))',
              }}
            />
          ) : (
            <SmartMedia
              id="14"
              imageSrc="illustrations/14.jpg"
              style={{
                position: 'absolute',
                inset: 0,
                width: '100%',
                height: '100%',
                objectFit: 'cover',
                opacity: 0.28,
                transform: `scale(${bgScale})`,
              }}
            />
          )}
          <StitchedBlindsTransition frame={frame} cutFrame={14350} strips={5} duration={12} />
        </div>
      );
    }

    const showCurtain = frame < 14034;
    const showSmile = frame >= 14006;
    const curtainScale = interpolate(frame, [SECTIONS.outro.startFrame, 14034], [1.0, 1.06], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const smileOpacity = interpolate(frame, [14006, 14034], [0, 1], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });
    const smileScale = interpolate(frame, [14006, 14350], [1.05, 1.0], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return (
      <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act3Dawn, opacity: fadeToEndCard, overflow: 'hidden' }}>
        {showCurtain && (
          <AnimeClipLayer
            clipId="outro_1"
            frame={frame}
            shotStartFrame={SECTIONS.outro.startFrame}
            mood="warm"
            fallbackImageSrc="illustrations/insert_dawn_curtain.jpg"
            style={{
              position: 'absolute',
              inset: 0,
              transform: `scale(${curtainScale})`,
            }}
          />
        )}

        {showSmile && (
          <AnimeClipLayer
            clipId="outro_2"
            frame={frame}
            shotStartFrame={14006}
            mood="warm"
            fallbackImageSrc="illustrations/14.jpg"
            style={{
              position: 'absolute',
              inset: 0,
              opacity: smileOpacity,
              transform: `scale(${smileScale})`,
            }}
          />
        )}
        <OpticalDepthLayer frame={frame} mood="warm" intensity={0.8} />
      </div>
    );
  }

  // 3. End Card (14553..14802): Clean matte gray tribute frame
  const lf = frame - SECTIONS.endcard.startFrame;
  const dur = SECTIONS.endcard.endFrame - SECTIONS.endcard.startFrame;
  const opacity = interpolate(lf, [0, 22, dur - 24, dur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        backgroundColor: PALETTE.endCardGray,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        opacity,
      }}
    >
      <div
        style={{
          width: 1120,
          height: 820,
          border: `3px solid ${PALETTE.endCardInk}`,
          outline: `1.5px solid ${PALETTE.endCardInk}`,
          outlineOffset: 10,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 72,
          fontFamily: FONTS.jpSerif,
          color: PALETTE.endCardInk,
        }}
      >
        <div
          style={{
            writingMode: 'vertical-rl',
            fontSize: 22,
            letterSpacing: 6,
            lineHeight: 2.1,
            opacity: 0.86,
          }}
        >
          <div>作詞・作曲・編曲　とあ</div>
          <div>歌　96猫</div>
          <div>友利奈緒（Charlotte）</div>
        </div>
        <div
          style={{
            writingMode: 'vertical-rl',
            fontSize: 54,
            fontWeight: 700,
            letterSpacing: 14,
          }}
        >
          ツギハギスタッカート
        </div>
      </div>
    </div>
  );
};
