import React from 'react';
import { interpolate, spring, useVideoConfig } from 'remotion';
import { LYRICS, type LyricLine } from '../../data/lyrics';
import {
  ClipRevealText,
  PatchworkTagText,
  SlamImpactText,
  TearSplitWord,
} from '../../effects/v5/KineticPrimitives';
import { FONTS, PALETTE } from '../../styles/tokens';

interface KineticLyricsProps {
  frame: number;
}

const STACCATO_ACCENT_TOKENS = new Set([
  'tick',
  'tack',
  'ding',
  'dong',
  'flick',
  'tap',
  'swipe',
  'ちぎる',
  '「A.R→T」',
]);

function hasAccentToken(syl: string): boolean {
  const clean = syl.trim();
  for (const tok of STACCATO_ACCENT_TOKENS) {
    if (clean.includes(tok)) {
      return true;
    }
  }
  return false;
}

export const KineticLyrics: React.FC<KineticLyricsProps> = ({ frame }) => {
  const { fps } = useVideoConfig();
  const activeIdx = LYRICS.findIndex((l) => frame >= l.startFrame && frame < l.endFrame);

  if (activeIdx < 0) {
    return null;
  }

  const active: LyricLine = LYRICS[activeIdx];
  const localFrame = frame - active.startFrame;
  const fadeIn = interpolate(localFrame, [0, 7], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(active.endFrame - frame, [0, 7], [0, 1], { extrapolateRight: 'clamp' });
  const opacity = Math.min(fadeIn, fadeOut);

  const isOutroDawnWall = active.section === 'outro' && frame < 14020;
  const isPatchworkFinale = active.section === 'outro' && frame >= 14350;
  const isScissorsPaper = (frame >= 649 && frame < 726) || (frame >= 1475 && frame < 1510);

  // Light paper backdrops (V6 bridge & unraveling use rich BDrip / dark charcoal MG backdrops)
  const isLightBackdrop =
    active.section === 'verse1a' ||
    isOutroDawnWall ||
    isScissorsPaper;

  // Suppress foreground Japanese lyrics wherever 3-layer BackdropLyrics or integrated V5 stage renders typography
  const handledByBackdropStage =
    active.section === 'prechorus1' ||
    active.section === 'chorus1a' ||
    active.section === 'verse2' ||
    (active.section === 'climax' && frame < 11023) ||
    isPatchworkFinale;

  const lineIndex = activeIdx + 1;

  const getSyllablePop = (idx: number, stiffness = 240, damping = 18) => {
    const sf = active.syllableFrames[idx] ?? active.startFrame;
    if (frame < sf) return 0;
    return spring({
      frame: frame - sf,
      fps,
      config: { damping, stiffness },
    });
  };

  const renderEditorialLayout = () => {
    if (handledByBackdropStage) {
      return null;
    }

    // 1. Intro Editorial (left-aligned asymmetric block leaving Nao right-side silhouette open)
    if (active.section === 'intro') {
      const ruleW = interpolate(localFrame, [0, 26], [0, 100], { extrapolateRight: 'clamp' });
      return (
        <div
          style={{
            position: 'absolute',
            left: 96,
            top: 248,
            maxWidth: 720,
            display: 'flex',
            flexDirection: 'column',
            gap: 16,
          }}
        >
          <div
            style={{
              fontFamily: FONTS.mono,
              fontSize: 13,
              letterSpacing: 3.5,
              color: isScissorsPaper ? 'rgba(30, 36, 43, 0.68)' : 'rgba(248, 250, 252, 0.58)',
            }}
          >
            {String(lineIndex).padStart(2, '0')} // {String(LYRICS.length).padStart(2, '0')} · EPILOGUE_OF_MEMORY
          </div>
          <div
            style={{
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'baseline',
              columnGap: 16,
              rowGap: 10,
            }}
          >
            {active.syllables.map((s, i) => {
              const sf = active.syllableFrames[i] ?? active.startFrame;
              const pop = getSyllablePop(i, 240, 18);
              const isPrimary = i === 0 || i === active.syllables.length - 1;
              const isFinal = i === active.syllables.length - 1;
              const text = s.trim();
              const spanNode = (
                <span
                  style={{
                    fontFamily: FONTS.jpSerif,
                    fontSize: isPrimary ? 56 : 40,
                    fontWeight: isPrimary ? 700 : 500,
                    letterSpacing: isPrimary ? 3 : 5,
                    color: isScissorsPaper
                      ? isFinal
                        ? '#B91C1C'
                        : '#191D24'
                      : isFinal
                      ? '#FDE68A'
                      : '#F8FAFC',
                    textShadow: isScissorsPaper
                      ? '0 2px 12px rgba(255, 250, 240, 0.85)'
                      : '0 4px 20px rgba(0, 0, 0, 0.88)',
                  }}
                >
                  {text}
                </span>
              );

              if (text.includes('ちぎる')) {
                return (
                  <TearSplitWord key={i} frame={frame} onsetFrame={sf} tearDelay={6}>
                    {spanNode}
                  </TearSplitWord>
                );
              }
              if (isPrimary) {
                return (
                  <ClipRevealText key={i} frame={frame} onsetFrame={sf} direction="left" duration={12}>
                    {spanNode}
                  </ClipRevealText>
                );
              }
              return (
                <span key={i} style={{ opacity: pop, transform: `translateY(${(1 - pop) * 14}px)` }}>
                  {spanNode}
                </span>
              );
            })}
          </div>
          <div
            style={{
              width: `${ruleW}%`,
              maxWidth: 420,
              height: 1.5,
              backgroundColor: PALETTE.naoCrimson,
              opacity: 0.9,
            }}
          />
        </div>
      );
    }

    // 2. Outro Part 1: Sunlit Left Hospital Wall Vertical Coda (13646..14020)
    if (isOutroDawnWall) {
      return (
        <div
          style={{
            position: 'absolute',
            left: 166,
            top: 148,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 22,
          }}
        >
          <div
            style={{
              writingMode: 'vertical-rl',
              maxHeight: 680,
              lineHeight: 1.55,
              fontFamily: FONTS.jpSerif,
              fontSize: 46,
              fontWeight: 600,
              letterSpacing: 7,
              color: PALETTE.act3WarmText,
              textShadow: '0 1px 10px rgba(255, 251, 242, 0.72)',
            }}
          >
            {active.syllables.map((s, i) => {
              const appear = getSyllablePop(i, 190, 18);
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    opacity: appear,
                    transform: `translateY(${(1 - appear) * 12}px)`,
                  }}
                >
                  {s}
                </span>
              );
            })}
          </div>
          <div
            style={{
              width: 1,
              height: interpolate(localFrame, [0, 32], [0, 260], { extrapolateRight: 'clamp' }),
              backgroundColor: 'rgba(42, 37, 32, 0.32)',
              marginTop: 10,
            }}
          />
        </div>
      );
    }

    // 3. Outro Part 2: Reunion Smile Bottom-Left Gentle Horizontal Serif (14020..14350)
    if (active.section === 'outro') {
      return (
        <div
          style={{
            position: 'absolute',
            left: 96,
            bottom: 138,
            maxWidth: 960,
            display: 'flex',
            alignItems: 'baseline',
            gap: 16,
            flexWrap: 'wrap',
          }}
        >
          {active.syllables.map((s, i) => {
            const appear = getSyllablePop(i, 195, 18);
            return (
              <span
                key={i}
                style={{
                  fontFamily: FONTS.jpSerif,
                  fontSize: 48,
                  fontWeight: 600,
                  letterSpacing: 4,
                  color: '#FFFDF8',
                  textShadow: '0 3px 22px rgba(10, 12, 18, 0.92), 0 1px 6px rgba(10, 12, 18, 0.85)',
                  opacity: appear,
                  transform: `translateY(${(1 - appear) * 10}px)`,
                }}
              >
                {s.trim()}
              </span>
            );
          })}
        </div>
      );
    }

    // 4. Vertical Poetry (Verse 1A on right paper margin, or Chorus 1B/2B emotional vertical)
    if (active.style === 'vertical') {
      const darkInk = isLightBackdrop;
      return (
        <div
          style={{
            position: 'absolute',
            right: 88,
            top: 152,
            display: 'flex',
            alignItems: 'flex-start',
            gap: 18,
          }}
        >
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 10,
              marginTop: 8,
            }}
          >
            <div
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                backgroundColor: PALETTE.naoCrimson,
              }}
            />
            <div
              style={{
                width: 1,
                height: interpolate(localFrame, [0, 26], [0, 220], { extrapolateRight: 'clamp' }),
                backgroundColor: darkInk ? 'rgba(30,30,34,0.35)' : 'rgba(248,250,252,0.4)',
              }}
            />
          </div>
          <div
            style={{
              maxHeight: 700,
              writingMode: 'vertical-rl',
              lineHeight: 1.5,
              fontFamily: FONTS.jpSerif,
              fontSize: 48,
              fontWeight: 700,
              letterSpacing: 7,
              color: darkInk ? PALETTE.act2Ink : '#F8FAFC',
              textShadow: darkInk ? 'none' : '0 4px 18px rgba(0,0,0,0.88)',
            }}
          >
            {active.syllables.map((s, i) => {
              const appear = getSyllablePop(i, 200, 16);
              return (
                <span
                  key={i}
                  style={{
                    display: 'inline-block',
                    opacity: appear,
                    transform: `translateY(${(1 - appear) * 14}px)`,
                  }}
                >
                  {s}
                </span>
              );
            })}
          </div>
        </div>
      );
    }

    // 5. Split Tension (Chorus 1B/2A/2B & late Climax montage): bold 68px focal contrast synced to syllableFrames
    if (active.style === 'split') {
      const isUpperGrid = active.section === 'chorus1b';
      const emphColor = active.section === 'climax' ? PALETTE.recRed : PALETTE.naoYellow;
      return (
        <div
          style={{
            position: 'absolute',
            left: 72,
            right: 72,
            ...(isUpperGrid ? { top: 82 } : { bottom: 132 }),
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'baseline',
            gap: 20,
            flexWrap: 'wrap',
          }}
        >
          {active.syllables.map((s, i) => {
            const sf = active.syllableFrames[i] ?? active.startFrame;
            const pop = getSyllablePop(i, 260, 14);
            const isEmphasis = i === active.syllables.length - 1;
            const text = s.trim();
            const isTear = text.includes('捨てちゃえば') || text.includes('捨てちゃうよ');
            const tracking = isEmphasis
              ? interpolate(Math.max(0, frame - sf), [0, 14], [16, 4], { extrapolateRight: 'clamp' })
              : 3;
            const wordNode = (
              <span
                style={{
                  fontFamily: FONTS.jpSerif,
                  fontSize: isEmphasis ? 68 : 44,
                  fontWeight: isEmphasis ? 800 : 600,
                  letterSpacing: tracking,
                  color: isEmphasis ? emphColor : '#F8FAFC',
                  textShadow: '0 4px 24px rgba(0, 0, 0, 0.94)',
                }}
              >
                {text}
              </span>
            );

            if (isTear) {
              return (
                <TearSplitWord key={i} frame={frame} onsetFrame={sf} tearDelay={6}>
                  {wordNode}
                </TearSplitWord>
              );
            }
            if (isEmphasis) {
              return (
                <SlamImpactText key={i} frame={frame} onsetFrame={sf} duration={8} echoColor={emphColor}>
                  {wordNode}
                </SlamImpactText>
              );
            }
            return (
              <span
                key={i}
                style={{
                  opacity: pop,
                  transform: `scale(${0.86 + pop * 0.14}) translateY(${(1 - pop) * 12}px)`,
                }}
              >
                {wordNode}
              </span>
            );
          })}
        </div>
      );
    }

    // 6. Whisper Minimal
    if (active.style === 'whisper') {
      const inkColor = isLightBackdrop ? '#1E242B' : '#F1F5F9';
      const haloShadow = isLightBackdrop
        ? '0 0 18px rgba(255, 252, 245, 0.95), 0 1px 4px rgba(255, 252, 245, 0.98)'
        : '0 4px 18px rgba(0, 0, 0, 0.9)';
      return (
        <div
          style={{
            position: 'absolute',
            left: 110,
            right: 110,
            bottom: 136,
            display: 'flex',
            justifyContent: 'center',
            flexWrap: 'wrap',
            gap: 18,
          }}
        >
          {active.syllables.map((s, i) => {
            const pop = getSyllablePop(i, 180, 19);
            return (
              <span
                key={i}
                style={{
                  fontFamily: FONTS.jpSerif,
                  fontSize: 36,
                  fontWeight: 500,
                  letterSpacing: 8,
                  color: inkColor,
                  textShadow: haloShadow,
                  opacity: pop,
                  transform: `translateY(${(1 - pop) * 8}px)`,
                }}
              >
                {s.trim()}
              </span>
            );
          })}
        </div>
      );
    }

    // 7. Staccato Beat-Step synced word-by-word via syllableFrames
    const inkColor = isLightBackdrop ? '#18181B' : '#F8FAFC';
    const haloShadow = isLightBackdrop
      ? '0 0 18px rgba(255, 252, 245, 0.96), 0 1px 4px rgba(255, 252, 245, 0.98)'
      : '0 4px 18px rgba(0, 0, 0, 0.9)';

    return (
      <div
        style={{
          position: 'absolute',
          left: 88,
          right: 88,
          bottom: 122,
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: 18,
        }}
      >
        {active.syllables.map((s, i) => {
          const sf = active.syllableFrames[i] ?? active.startFrame;
          const snap = getSyllablePop(i, 290, 19);
          const stepY = (i % 2 === 0 ? -1 : 1) * (active.style === 'uneven' ? 14 : 9);
          const text = s.trim();
          const accented = hasAccentToken(s);
          const isTear = text.includes('ちぎる');
          const accentFill = accented ? PALETTE.naoYellow : inkColor;

          const renderedToken = isTear ? (
            <TearSplitWord frame={frame} onsetFrame={sf} tearDelay={6}>
              <span
                style={{
                  fontFamily: active.style === 'staccato' ? FONTS.jpGothic : FONTS.jpSerif,
                  fontSize: 48,
                  fontWeight: 800,
                  letterSpacing: 3,
                  color: inkColor,
                  textShadow: haloShadow,
                }}
              >
                {text}
              </span>
            </TearSplitWord>
          ) : accented && !isLightBackdrop ? (
            <PatchworkTagText
              frame={frame}
              onsetFrame={sf}
              bgColor={i % 2 === 0 ? '#1E2532' : PALETTE.naoCrimson}
              textColor="#F8FAFC"
              skewDeg={i % 2 === 0 ? -2 : 2}
            >
              <span style={{ fontFamily: FONTS.jpGothic, fontSize: 40, fontWeight: 800, letterSpacing: 3 }}>
                {text}
              </span>
            </PatchworkTagText>
          ) : (
            <span
              style={{
                fontFamily: active.style === 'staccato' ? FONTS.jpGothic : FONTS.jpSerif,
                fontSize: accented ? 48 : 44,
                fontWeight: 700,
                letterSpacing: 3,
                color: accented ? accentFill : inkColor,
                textShadow: haloShadow,
                opacity: snap,
                transform: `translateY(${(1 - snap) * 14 + stepY}px)`,
              }}
            >
              {text}
            </span>
          );

          return (
            <React.Fragment key={i}>
              {i > 0 && (
                <span
                  style={{
                    width: 14,
                    height: 1,
                    borderTop: `1px dashed ${isLightBackdrop ? 'rgba(30,36,43,0.45)' : 'rgba(248,250,252,0.45)'}`,
                    opacity: snap,
                    transform: `translateY(${stepY * 0.35}px)`,
                  }}
                />
              )}
              {renderedToken}
            </React.Fragment>
          );
        })}
      </div>
    );
  };

  const bottomDarkSub = !isLightBackdrop || isOutroDawnWall || isPatchworkFinale || active.section === 'outro';

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity }}>
      {bottomDarkSub && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            height: isOutroDawnWall ? 115 : 145,
            background: 'linear-gradient(180deg, rgba(8,10,14,0) 0%, rgba(8,10,14,0.58) 100%)',
          }}
        />
      )}

      {renderEditorialLayout()}

      {/* Clean Cinema Bilingual Chinese Subtitle (no pill/box) */}
      <div
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: isOutroDawnWall ? 48 : 42,
          display: 'flex',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            color: bottomDarkSub ? 'rgba(248, 250, 252, 0.95)' : '#18181B',
            fontFamily: FONTS.cnSans,
            fontSize: 23,
            fontWeight: bottomDarkSub ? 400 : 500,
            letterSpacing: 2.5,
            textShadow: bottomDarkSub
              ? '0 2px 10px rgba(0, 0, 0, 0.92)'
              : '0 0 16px rgba(255, 252, 245, 0.98), 0 1px 4px rgba(255, 252, 245, 0.98)',
          }}
        >
          {active.zh}
        </div>
      </div>
    </div>
  );
};
