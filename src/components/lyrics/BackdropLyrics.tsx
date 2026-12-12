import React from 'react';
import { interpolate } from 'remotion';
import { LYRICS, type LyricLine } from '../../data/lyrics';
import {
  ClipRevealText,
  PatchworkTagText,
  SlamImpactText,
  TearSplitWord,
} from '../../effects/v5/KineticPrimitives';
import { FONTS, PALETTE } from '../../styles/tokens';

export type BackdropMode = 'prechorus1' | 'hallway' | 'verse2' | 'climax' | 'patchwork';

interface BackdropLyricsProps {
  frame: number;
  mode: BackdropMode;
}

export const BackdropLyrics: React.FC<BackdropLyricsProps> = ({ frame, mode }) => {
  const activeIdx = LYRICS.findIndex((l) => frame >= l.startFrame && frame < l.endFrame);
  if (activeIdx < 0) return null;
  const active: LyricLine = LYRICS[activeIdx];

  const fadeIn = interpolate(frame - active.startFrame, [0, 7], [0, 1], { extrapolateRight: 'clamp' });
  const fadeOut = interpolate(active.endFrame - frame, [0, 7], [0, 1], { extrapolateRight: 'clamp' });
  const lineOpacity = Math.min(fadeIn, fadeOut);

  // 1. Pre-Chorus 1 (behind 04.png): 128px beat-slammed alternating hollow/solid + physical reveal phrases
  if (mode === 'prechorus1') {
    const leftTokens = active.syllables.filter((_, i) => i % 2 === 0);
    const rightTokens = active.syllables.filter((_, i) => i % 2 === 1);
    const isPatchTagLine = active.id === 'l10';

    return (
      <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: lineOpacity }}>
        <div
          style={{
            position: 'absolute',
            left: 118,
            top: 246,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            gap: 24,
          }}
        >
          {leftTokens.map((tok, k) => {
            const origIdx = k * 2;
            const sf = active.syllableFrames[origIdx] ?? active.startFrame;
            const isBeatWord = tok === 'tick' || tok === 'ding';
            const isHollow = k % 2 === 1;

            if (isBeatWord) {
              return (
                <SlamImpactText key={origIdx} frame={frame} onsetFrame={sf} duration={8}>
                  <div
                    style={{
                      fontFamily: FONTS.jpGothic,
                      fontSize: 128,
                      fontWeight: 900,
                      letterSpacing: 4,
                      lineHeight: 0.96,
                      color: isHollow ? 'transparent' : '#F8FAFC',
                      WebkitTextStroke: isHollow ? '2.5px rgba(248, 250, 252, 0.56)' : 'none',
                      textShadow: isHollow ? 'none' : '0 10px 30px rgba(0, 0, 0, 0.55)',
                    }}
                  >
                    {tok}
                  </div>
                </SlamImpactText>
              );
            }

            if (isPatchTagLine) {
              return (
                <PatchworkTagText
                  key={origIdx}
                  frame={frame}
                  onsetFrame={sf}
                  bgColor={PALETTE.naoCrimson}
                  textColor="#FAF8F4"
                  skewDeg={-2}
                >
                  <div
                    style={{
                      fontFamily: FONTS.jpGothic,
                      fontSize: 60,
                      fontWeight: 800,
                      letterSpacing: 4,
                    }}
                  >
                    {tok}
                  </div>
                </PatchworkTagText>
              );
            }

            return (
              <ClipRevealText
                key={origIdx}
                frame={frame}
                onsetFrame={sf}
                direction="left"
                duration={12}
                accentColor={PALETTE.naoCrimson}
              >
                <div
                  style={{
                    fontFamily: FONTS.jpSerif,
                    fontSize: 68,
                    fontWeight: 800,
                    letterSpacing: 5,
                    color: '#F8FAFC',
                    textShadow: '0 6px 22px rgba(0, 0, 0, 0.65)',
                  }}
                >
                  {tok}
                </div>
              </ClipRevealText>
            );
          })}
        </div>

        <div
          style={{
            position: 'absolute',
            right: 118,
            top: 300,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 26,
          }}
        >
          {rightTokens.map((tok, k) => {
            const origIdx = k * 2 + 1;
            const sf = active.syllableFrames[origIdx] ?? active.startFrame;
            const isAccent = tok === 'tack' || tok === 'dong';
            return (
              <SlamImpactText
                key={origIdx}
                frame={frame}
                onsetFrame={sf}
                duration={8}
                echoColor={PALETTE.naoYellow}
              >
                <div
                  style={{
                    fontFamily: FONTS.jpGothic,
                    fontSize: tok.length > 4 ? 72 : 124,
                    fontWeight: 900,
                    letterSpacing: 4,
                    lineHeight: 0.96,
                    color: isAccent ? 'rgba(232, 197, 91, 0.86)' : 'rgba(248, 250, 252, 0.72)',
                    textShadow: '0 10px 28px rgba(0, 0, 0, 0.55)',
                  }}
                >
                  {tok}
                </div>
              </SlamImpactText>
            );
          })}
        </div>
      </div>
    );
  }

  // 2. Chorus 1A Hallway (sandwiched behind 05.png!): Kinetic primitives + floor mirror reflection
  if (mode === 'hallway') {
    // l15 (3139..3360): Right-aligned stacked editorial column to pair cleanly with left-side film-strip diptych
    if (active.id === 'l15') {
      return (
        <div
          style={{
            position: 'absolute',
            right: 76,
            top: 256,
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-end',
            gap: 22,
            pointerEvents: 'none',
            opacity: lineOpacity,
          }}
        >
          {active.syllables.map((s, idx) => {
            const sf = active.syllableFrames[idx] ?? active.startFrame;
            const isEnd = idx === active.syllables.length - 1;
            return (
              <ClipRevealText
                key={idx}
                frame={frame}
                onsetFrame={sf}
                direction="right"
                duration={12}
                accentColor={isEnd ? PALETTE.naoYellow : PALETTE.naoCrimson}
              >
                <div
                  style={{
                    fontFamily: FONTS.jpSerif,
                    fontSize: isEnd ? 84 : 70,
                    fontWeight: 700,
                    letterSpacing: 4,
                    color: isEnd ? '#FDE68A' : 'rgba(248, 250, 252, 0.94)',
                    textShadow: '0 6px 26px rgba(10, 14, 22, 0.72)',
                  }}
                >
                  {s}
                </div>
              </ClipRevealText>
            );
          })}
        </div>
      );
    }

    const splitMid = Math.ceil(active.syllables.length / 2);
    const leftSyls = active.syllables.slice(0, splitMid);
    const rightSyls = active.syllables.slice(splitMid);
    const isWhisperFloat = active.id === 'l17';
    const floatLift = isWhisperFloat
      ? interpolate(frame, [active.startFrame, active.endFrame], [10, -14], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      : 0;

    const renderGroup = (list: string[], offset: number) =>
      list.map((s, k) => {
        const idx = offset + k;
        const sf = active.syllableFrames[idx] ?? active.startFrame;
        const isLast = idx === active.syllables.length - 1;
        const isFirst = idx === 0;
        const color = isLast ? '#FDE68A' : 'rgba(248, 250, 252, 0.94)';
        const textStyle: React.CSSProperties = {
          fontFamily: FONTS.jpSerif,
          fontSize: isFirst || isLast ? 88 : 66,
          fontWeight: 700,
          letterSpacing: 3,
          whiteSpace: 'nowrap',
          color,
          textShadow: '0 6px 26px rgba(10, 14, 22, 0.68)',
        };

        // l14 ending: tear physically in half behind Nao's dissolving silhouette
        if (active.id === 'l14' && isLast) {
          return (
            <TearSplitWord key={idx} frame={frame} onsetFrame={sf} tearDelay={6}>
              <span style={textStyle}>{s}</span>
            </TearSplitWord>
          );
        }

        // First beat word slams into frame on chorus drop / snare hit
        if ((active.id === 'l14' || active.id === 'l16') && isFirst) {
          return (
            <SlamImpactText key={idx} frame={frame} onsetFrame={sf} duration={8}>
              <span style={textStyle}>{s}</span>
            </SlamImpactText>
          );
        }

        // Middle emphasis punch tag
        if ((active.id === 'l14' || active.id === 'l16') && !isLast) {
          return (
            <PatchworkTagText
              key={idx}
              frame={frame}
              onsetFrame={sf}
              bgColor={idx === 1 ? '#1E2532' : PALETTE.naoCrimson}
              textColor="#F8FAFC"
              skewDeg={idx % 2 === 1 ? -2 : 2}
            >
              <span style={{ ...textStyle, fontSize: 58 }}>{s}</span>
            </PatchworkTagText>
          );
        }

        return (
          <ClipRevealText
            key={idx}
            frame={frame}
            onsetFrame={sf}
            direction="left"
            duration={11}
            accentColor={isLast ? PALETTE.naoYellow : '#93C5FD'}
          >
            <span style={textStyle}>{s}</span>
          </ClipRevealText>
        );
      });

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          opacity: lineOpacity,
          transform: isWhisperFloat ? `translateY(${floatLift.toFixed(1)}px)` : 'none',
        }}
      >
        {/* Left Horizon Giant Type */}
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 390,
            display: 'flex',
            flexWrap: 'nowrap',
            alignItems: 'center',
            gap: 18,
          }}
        >
          {renderGroup(leftSyls, 0)}
        </div>

        {/* Left Floor Reflection */}
        <div
          style={{
            position: 'absolute',
            left: 72,
            top: 494,
            display: 'flex',
            flexWrap: 'nowrap',
            alignItems: 'center',
            gap: 18,
            transform: 'scaleY(-1)',
            opacity: 0.22,
            filter: 'blur(1.4px)',
            maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.0) 10%, rgba(0,0,0,0.9) 100%)',
            WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.0) 10%, rgba(0,0,0,0.9) 100%)',
          }}
        >
          {renderGroup(leftSyls, 0)}
        </div>

        {/* Right Horizon Giant Type */}
        {rightSyls.length > 0 && (
          <>
            <div
              style={{
                position: 'absolute',
                right: 72,
                top: 400,
                display: 'flex',
                flexWrap: 'nowrap',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 18,
              }}
            >
              {renderGroup(rightSyls, splitMid)}
            </div>

            <div
              style={{
                position: 'absolute',
                right: 72,
                top: 504,
                display: 'flex',
                flexWrap: 'nowrap',
                justifyContent: 'flex-end',
                alignItems: 'center',
                gap: 18,
                transform: 'scaleY(-1)',
                opacity: 0.22,
                filter: 'blur(1.4px)',
                maskImage: 'linear-gradient(180deg, rgba(0,0,0,0.0) 10%, rgba(0,0,0,0.9) 100%)',
                WebkitMaskImage: 'linear-gradient(180deg, rgba(0,0,0,0.0) 10%, rgba(0,0,0,0.9) 100%)',
              }}
            >
              {renderGroup(rightSyls, splitMid)}
            </div>
          </>
        )}
      </div>
    );
  }

  // 3. Verse 2 (behind 07.png over noisy redacted wall): Physical ClipReveal & skewed Patchwork punch
  if (mode === 'verse2') {
    return (
      <div
        style={{
          position: 'absolute',
          left: 86,
          top: 296,
          maxWidth: 1020,
          display: 'flex',
          flexDirection: 'column',
          gap: 20,
          pointerEvents: 'none',
          opacity: lineOpacity,
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 13,
            letterSpacing: 4,
            color: 'rgba(203, 213, 225, 0.56)',
          }}
        >
          ARCHIVE // SIGNAL_NOISE · {String(activeIdx + 1).padStart(2, '0')}
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 14 }}>
          {active.syllables.map((s, i) => {
            const sf = active.syllableFrames[i] ?? active.startFrame;
            const isLast = i === active.syllables.length - 1;
            const tilt = i % 2 === 0 ? -0.8 : 0.6;
            const textStyle: React.CSSProperties = {
              fontFamily: i % 2 === 0 ? FONTS.jpGothic : FONTS.jpSerif,
              fontSize: isLast ? 76 : 66,
              fontWeight: 800,
              letterSpacing: 3,
              color: isLast ? '#F8FAFC' : 'rgba(226, 232, 240, 0.88)',
              textShadow: '0 4px 24px rgba(0, 0, 0, 0.85)',
            };

            if (isLast) {
              return (
                <PatchworkTagText
                  key={i}
                  frame={frame}
                  onsetFrame={sf}
                  bgColor="#1E2532"
                  textColor="#F8FAFC"
                  skewDeg={-1.5}
                >
                  <div style={textStyle}>{s}</div>
                </PatchworkTagText>
              );
            }

            return (
              <ClipRevealText
                key={i}
                frame={frame}
                onsetFrame={sf}
                direction="left"
                duration={12}
                accentColor={PALETTE.naoCrimson}
              >
                <div style={{ ...textStyle, transform: `rotate(${tilt}deg)` }}>{s}</div>
              </ClipRevealText>
            );
          })}
        </div>
      </div>
    );
  }

  // 4. Climax Poster Stage (paired with 12a/12b split): Slammed opener + skewed tag + Torn ending
  if (mode === 'climax') {
    const ruleW = interpolate(frame - active.startFrame, [0, 18], [0, 340], { extrapolateRight: 'clamp' });
    return (
      <div
        style={{
          position: 'absolute',
          left: 64,
          top: 205,
          maxWidth: 540,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
          gap: 14,
          pointerEvents: 'none',
          opacity: lineOpacity,
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <span
            style={{
              fontFamily: FONTS.mono,
              fontSize: 14,
              fontWeight: 700,
              letterSpacing: 2,
              color: PALETTE.recRed,
            }}
          >
            No.{String(activeIdx + 1).padStart(2, '0')}
          </span>
          <div style={{ width: ruleW, height: 1.5, backgroundColor: 'rgba(225, 29, 72, 0.72)' }} />
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 10 }}>
          {active.syllables.map((s, i) => {
            const sf = active.syllableFrames[i] ?? active.startFrame;
            const isEmph = i === active.syllables.length - 1;
            const isTear = s.includes('いなくなれ') || s.includes('居なくなれ') || s.includes('捨てちゃ');
            const textStyle: React.CSSProperties = {
              fontFamily: FONTS.jpGothic,
              fontSize: s.length > 5 ? 60 : 72,
              fontWeight: 900,
              lineHeight: 1.1,
              letterSpacing: 1,
              color: isEmph ? PALETTE.naoYellow : '#FFFFFF',
              textShadow: '0 6px 28px rgba(0, 0, 0, 0.92)',
            };

            if (isTear) {
              return (
                <TearSplitWord key={i} frame={frame} onsetFrame={sf} tearDelay={6}>
                  <div style={textStyle}>{s}</div>
                </TearSplitWord>
              );
            }
            if (s.includes('いっそ') || (i === 1 && active.syllables.length > 2)) {
              return (
                <PatchworkTagText
                  key={i}
                  frame={frame}
                  onsetFrame={sf}
                  bgColor={PALETTE.naoCrimson}
                  textColor="#FAF8F4"
                  skewDeg={-2}
                >
                  <div style={{ ...textStyle, fontSize: 56 }}>{s}</div>
                </PatchworkTagText>
              );
            }
            return (
              <SlamImpactText key={i} frame={frame} onsetFrame={sf} duration={8}>
                <div style={textStyle}>{s}</div>
              </SlamImpactText>
            );
          })}
        </div>
      </div>
    );
  }

  // 5. Patchwork Finale Split (14350..14553): Slammed 118px outlined pop behind Chibi Nao
  const leftWord = active.syllables[0] ?? active.jp;
  const rightWord = active.syllables.slice(1).join('') || '';
  const leftSf = active.syllableFrames[0] ?? active.startFrame;
  const rightSf = active.syllableFrames[Math.min(1, active.syllables.length - 1)] ?? active.startFrame;

  const outlinedStyle: React.CSSProperties = {
    fontFamily: FONTS.jpGothic,
    fontSize: 118,
    fontWeight: 900,
    color: '#FFFFFF',
    WebkitTextStroke: '7px #2E2A4A',
    paintOrder: 'stroke fill',
    filter: 'drop-shadow(0 8px 18px rgba(24, 20, 44, 0.35))',
    letterSpacing: 4,
  };

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none', opacity: lineOpacity }}>
      <div style={{ position: 'absolute', left: 92, top: 412 }}>
        <SlamImpactText frame={frame} onsetFrame={leftSf} duration={9} echoColor="#2E2A4A">
          <div style={outlinedStyle}>{leftWord}</div>
        </SlamImpactText>
      </div>
      {rightWord && (
        <div style={{ position: 'absolute', right: 92, top: 412 }}>
          <SlamImpactText frame={frame} onsetFrame={rightSf} duration={9} echoColor="#2E2A4A">
            <div style={outlinedStyle}>{rightWord}</div>
          </SlamImpactText>
        </div>
      )}
    </div>
  );
};
