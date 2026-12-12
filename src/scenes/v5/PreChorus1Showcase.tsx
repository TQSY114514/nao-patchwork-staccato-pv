import React from 'react';
import { interpolate } from 'remotion';
import { SECTIONS } from '../../data/sections';
import { getAudioLow } from '../../data/audioEnvelope';
import { BackdropLyrics } from '../../components/lyrics/BackdropLyrics';
import { cinemaPush, easeInOutCubic, easeOutExpoSnap, easeOutQuart, entryRackFocus } from '../../effects/camera';
import { SmartMedia } from '../../effects/v5/SmartMedia';
import { AnimeClipLayer } from '../../effects/v6/AnimeClipLayer';
import { Stage3D, ChromaticImpactWrap, computeBeatShake } from '../../effects/v5/Stage3D';
import {
  AnimatedStitchPath,
  DiagonalRazorTransition,
  StitchedBlindsTransition,
} from '../../effects/v5/PatchworkTransitions';
import { OpticalDepthLayer } from '../../effects/v5/OpticalDepthLayer';
import { ClipRevealText, SlamImpactText, TearSplitWord } from '../../effects/v5/KineticPrimitives';
import { FONTS, PALETTE } from '../../styles/tokens';

const CLOCKWORK_BEATS = [1763, 1802, 1822, 1850, 1885, 1969, 1998, 2028, 2050, 2089];
const PRECHORUS_SHAKES = [
  1763, 1802, 1822, 1850, 1969, 1998, 2028, 2050, 2180, 2213, 2236, 2263, 2377, 2412, 2444, 2465,
];

export const PreChorus1Showcase: React.FC<{ frame: number }> = ({ frame }) => {
  // Dead Silence Drop (2785..2905): Contracting crimson tension ring + breathing REC dot
  if (frame >= 2785) {
    const slf = frame - 2785;
    const blink = Math.floor(frame / 10) % 2 === 0;
    const ringRadius = interpolate(frame, [2785, 2904], [220, 16], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: easeOutExpoSnap,
    });
    const ringOp = interpolate(slf, [0, 20, 100, 119], [0, 0.55, 0.72, 0.15], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
    });

    return (
      <div
        style={{
          position: 'absolute',
          inset: 0,
          backgroundColor: PALETTE.act3Dark,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        <svg width="600" height="600" viewBox="0 0 600 600" style={{ position: 'absolute', opacity: ringOp }}>
          <circle cx="300" cy="300" r={ringRadius} fill="none" stroke={PALETTE.recRed} strokeWidth="1.5" strokeDasharray="6 8" />
        </svg>
        <div
          style={{
            width: 18,
            height: 18,
            borderRadius: '50%',
            backgroundColor: PALETTE.recRed,
            opacity: blink ? 1 : 0.22,
            boxShadow: '0 0 24px rgba(225, 29, 72, 0.85)',
          }}
        />
      </div>
    );
  }

  const low = getAudioLow(frame);
  const shake = computeBeatShake(frame, PRECHORUS_SHAKES, 9, 7);

  // Shot 4B (2180..2377): Eye REC + opening cinema aperture + dual stitch threads
  if (frame >= 2180 && frame < 2377) {
    const lf = frame - 2180;
    const cam = cinemaPush(lf, 197, { startScale: 1.0, endScale: 1.12, easing: easeOutQuart });
    const apertureBarH = interpolate(frame, [2180, 2287, 2345], [208, 208, 36], {
      extrapolateLeft: 'clamp',
      extrapolateRight: 'clamp',
      easing: easeOutExpoSnap,
    });

    return (
      <ChromaticImpactWrap splitPx={shake.intensity * 5.5}>
        <Stage3D x={shake.x} y={shake.y} rotateZ={shake.rot} scale={cam.scale + low * 0.014} baseOverscan={1.06}>
          <AnimeClipLayer
            clipId="pc1_eye"
            frame={frame}
            shotStartFrame={2180}
            mood="crimson"
            fallbackImageSrc="illustrations/insert_eye_rec.jpg"
            style={{ filter: entryRackFocus(lf, 10, 2.4) }}
          />
          <OpticalDepthLayer frame={frame} mood="crimson" intensity={0.65} />
        </Stage3D>

        <AnimatedStitchPath
          frame={frame}
          startFrame={2185}
          endFrame={2325}
          d="M 0,250 Q 960,295 1920,250"
          length={1940}
          stroke={PALETTE.naoCrimson}
          strokeWidth={2}
          maskId="eyeStitchTop"
        />
        <AnimatedStitchPath
          frame={frame}
          startFrame={2195}
          endFrame={2325}
          d="M 1920,830 Q 960,785 0,830"
          length={1940}
          stroke="rgba(248, 250, 252, 0.72)"
          strokeWidth={1.6}
          maskId="eyeStitchBottom"
        />

        {[
          { top: 0, borderBottom: '1px solid rgba(225, 29, 72, 0.35)' },
          { bottom: 0, borderTop: '1px solid rgba(225, 29, 72, 0.35)' },
        ].map((barStyle, idx) => (
          <div
            key={idx}
            style={{
              position: 'absolute',
              left: 0,
              right: 0,
              height: apertureBarH,
              backgroundColor: '#090B0F',
              pointerEvents: 'none',
              ...barStyle,
            }}
          />
        ))}

        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[
            { pos: { left: 86, top: 240, alignItems: 'flex-start' as const }, items: [{ t: 'tick', f: 2180, hollow: false }, { t: 'tick', f: 2236, hollow: true }] },
            { pos: { right: 86, top: 252, alignItems: 'flex-end' as const }, items: [{ t: 'tack', f: 2213, yellow: true }, { t: 'tack', f: 2263, yellow: true }] },
          ].map((col, ci) => (
            <div key={ci} style={{ position: 'absolute', display: 'flex', flexDirection: 'column', gap: 14, ...col.pos }}>
              {col.items.map((it) => (
                <SlamImpactText key={it.f} frame={frame} onsetFrame={it.f} echoColor={'yellow' in it ? PALETTE.naoYellow : PALETTE.naoCrimson}>
                  <span
                    style={{
                      fontFamily: FONTS.jpGothic,
                      fontSize: 106,
                      fontWeight: 900,
                      color: 'yellow' in it ? PALETTE.naoYellow : 'hollow' in it && it.hollow ? 'transparent' : '#F8FAFC',
                      WebkitTextStroke: 'hollow' in it && it.hollow ? '2px rgba(248,250,252,0.72)' : 'none',
                    }}
                  >
                    {it.t}
                  </span>
                </SlamImpactText>
              ))}
            </div>
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 138, display: 'flex', justifyContent: 'center' }}>
            <ClipRevealText frame={frame} onsetFrame={2287} direction="left" duration={14}>
              <span style={{ fontFamily: FONTS.jpSerif, fontSize: 64, fontWeight: 700, letterSpacing: 8, color: '#FAF8F4', textShadow: '0 6px 24px rgba(0,0,0,0.9)' }}>
                結んで開いて
              </span>
            </ClipRevealText>
          </div>
        </div>

        <DiagonalRazorTransition frame={frame} cutFrame={2180} duration={14} />
      </ChromaticImpactWrap>
    );
  }

  // Shot 4C (2377..2592): 3D Perspective Scrapbook Gallery (06c left + 06a hero center + 06f right)
  if (frame >= 2377 && frame < 2592) {
    const lf = frame - 2377;
    const camY = interpolate(lf, [0, 215], [-3.2, 2.6], { extrapolateRight: 'clamp', easing: easeInOutCubic });
    const heroZ = interpolate(lf, [0, 215], [20, 95], { extrapolateRight: 'clamp', easing: easeOutQuart });

    return (
      <div style={{ position: 'absolute', inset: 0, backgroundColor: '#0A0D12', overflow: 'hidden' }}>
        <div style={{ position: 'absolute', inset: 0, background: 'radial-gradient(circle at 50% 48%, #202836 0%, #0A0D12 82%)' }} />
        <OpticalDepthLayer frame={frame} mood="cold" intensity={0.8} />

        <div
          style={{
            position: 'absolute',
            inset: 0,
            perspective: '1400px',
            transform: `translate3d(${shake.x.toFixed(1)}px, ${shake.y.toFixed(1)}px, 0) rotate(${shake.rot.toFixed(2)}deg)`,
          }}
        >
          {[
            { clipId: 'pc1_gal_l', src: 'illustrations/06c.jpg', pos: { left: '6%' }, rotY: 22 + camY, rotZ: -3 },
            { clipId: 'pc1_gal_r', src: 'illustrations/06f.jpg', pos: { right: '6%' }, rotY: -22 + camY, rotZ: 3 },
          ].map((wing) => (
            <div
              key={wing.clipId}
              style={{
                position: 'absolute',
                top: '22%',
                width: '30%',
                height: '52%',
                padding: 8,
                backgroundColor: 'rgba(248, 250, 252, 0.08)',
                border: '1px solid rgba(148, 163, 184, 0.35)',
                transform: `rotateY(${wing.rotY.toFixed(2)}deg) rotateZ(${wing.rotZ}deg) translateZ(-40px)`,
                boxShadow: '0 24px 50px rgba(0,0,0,0.65)',
                overflow: 'hidden',
                ...wing.pos,
              }}
            >
              <AnimeClipLayer
                clipId={wing.clipId}
                frame={frame}
                shotStartFrame={2377}
                mood="cold"
                fallbackImageSrc={wing.src}
                style={{ filter: 'saturate(0.76) brightness(0.8)' }}
              />
            </div>
          ))}

          <div
            style={{
              position: 'absolute',
              left: '27%',
              top: '17%',
              width: '46%',
              height: '62%',
              padding: 10,
              backgroundColor: '#111620',
              border: '1.5px solid rgba(248, 250, 252, 0.65)',
              transform: `translateZ(${heroZ.toFixed(1)}px) rotateY(${(camY * 0.65).toFixed(2)}deg)`,
              boxShadow: '0 32px 72px rgba(0,0,0,0.85)',
              overflow: 'hidden',
            }}
          >
            <AnimeClipLayer
              clipId="pc1_gal_c"
              frame={frame}
              shotStartFrame={2377}
              mood="cold"
              fallbackImageSrc="illustrations/06a.jpg"
              style={{ filter: entryRackFocus(lf, 10, 2.4) }}
            />
            <div style={{ position: 'absolute', left: 18, top: 16, width: 24, height: 4, backgroundColor: PALETTE.naoCrimson }} />
          </div>
        </div>

        <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
          {[
            { pos: { left: 82, top: 86 }, pairs: [{ t: 'ding', f: 2377, y: false }, { t: 'dong', f: 2412, y: true }] },
            { pos: { right: 82, top: 86 }, pairs: [{ t: 'ding', f: 2444, y: false }, { t: 'dong', f: 2465, y: true }] },
          ].map((grp, gi) => (
            <div key={gi} style={{ position: 'absolute', display: 'flex', gap: 20, ...grp.pos }}>
              {grp.pairs.map((p) => (
                <SlamImpactText key={p.f} frame={frame} onsetFrame={p.f} echoColor={p.y ? PALETTE.naoYellow : PALETTE.naoCrimson}>
                  <span style={{ fontFamily: FONTS.jpGothic, fontSize: 82, fontWeight: 900, color: p.y ? PALETTE.naoYellow : '#F8FAFC' }}>
                    {p.t}
                  </span>
                </SlamImpactText>
              ))}
            </div>
          ))}
          <div style={{ position: 'absolute', left: 0, right: 0, bottom: 132, display: 'flex', justifyContent: 'center' }}>
            <ClipRevealText frame={frame} onsetFrame={2524} direction="left" duration={14}>
              <span style={{ fontFamily: FONTS.jpSerif, fontSize: 60, fontWeight: 700, letterSpacing: 6, color: '#FAF8F4', textShadow: '0 6px 24px rgba(0,0,0,0.9)' }}>
                じゃあまたね
              </span>
            </ClipRevealText>
          </div>
        </div>
      </div>
    );
  }

  // Shot 4A (1763..1969 clockwork tilt), Shot 4A-2 (1969..2180 3D collage), Shot 4D (2592..2785 tight punch)
  const isFinalPunch = frame >= 2592;
  const isCollageBeat = frame >= 1969 && frame < 2180;
  const lf = frame - SECTIONS.prechorus1.startFrame;
  const punchCam = isFinalPunch
    ? cinemaPush(frame - 2592, 193, { startScale: 1.22, endScale: 1.38, easing: easeOutQuart })
    : cinemaPush(lf, 417, { startScale: 1.0, endScale: 1.06, easing: easeInOutCubic });
  const dvScale = punchCam.scale + low * 0.018;

  let dialAngle = 0;
  let beatPulse = 0;
  let passedTicks = 0;
  for (let i = 0; i < CLOCKWORK_BEATS.length; i++) {
    const b = CLOCKWORK_BEATS[i];
    if (frame >= b) {
      passedTicks++;
      dialAngle += interpolate(frame, [b, b + 6], [0, 30], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp', easing: easeOutQuart });
      if (frame < b + 10) beatPulse = Math.max(beatPulse, 1 - (frame - b) / 10);
    }
  }
  const l09Tilts = [-2.2, -0.9, 1.1, 2.2, 0];
  const targetTilt = frame < 1969 ? (l09Tilts[Math.min(Math.max(0, passedTicks - 1), l09Tilts.length - 1)] ?? 0) : 0;

  return (
    <div style={{ position: 'absolute', inset: 0, backgroundColor: PALETTE.act1Bg, overflow: 'hidden' }}>
      <Stage3D
        x={shake.x}
        y={shake.y}
        rotateZ={targetTilt + shake.rot}
        rotateY={isCollageBeat ? 2.4 : 0}
        baseOverscan={isFinalPunch ? 1.0 : 1.08}
        origin="50% 42%"
      >
        <div
          style={{
            position: 'absolute',
            inset: 0,
            background: isFinalPunch
              ? 'radial-gradient(circle at 50% 42%, #3A1D28 0%, #121018 56%, #090B0F 100%)'
              : isCollageBeat
              ? 'linear-gradient(120deg, #161C26 0%, #11161F 52%, #1D2532 100%)'
              : 'radial-gradient(circle at 50% 42%, #2C394A 0%, #111720 78%)',
          }}
        />

        {isCollageBeat && (
          <div style={{ position: 'absolute', inset: 0, perspective: '1000px' }}>
            {[
              { clipId: 'pc1_col1', src: 'illustrations/06b.jpg', mood: 'cold' as const, left: 410, top: 175, w: 355, h: 215, rY: 16, rZ: -4, filter: 'saturate(0.76)', op: 0.85 },
              { clipId: 'pc1_col2', src: 'illustrations/02.jpg', mood: 'warm' as const, left: 440, top: 515, w: 345, h: 205, rY: 12, rZ: 3, filter: 'sepia(0.25) contrast(1.04)', op: 0.78 },
            ].map((c) => (
              <div
                key={c.clipId}
                style={{
                  position: 'absolute',
                  left: c.left,
                  top: c.top,
                  width: c.w,
                  height: c.h,
                  padding: 8,
                  backgroundColor: '#FAF8F4',
                  transform: `rotateY(${c.rY}deg) rotateZ(${c.rZ}deg) scale(${(1 + beatPulse * 0.04).toFixed(3)})`,
                  boxShadow: '0 22px 48px rgba(0,0,0,0.55)',
                  opacity: c.op,
                  overflow: 'hidden',
                }}
              >
                <AnimeClipLayer
                  clipId={c.clipId}
                  frame={frame}
                  shotStartFrame={1969}
                  mood={c.mood}
                  fallbackImageSrc={c.src}
                  style={{ filter: c.filter }}
                />
              </div>
            ))}
          </div>
        )}

        {!isCollageBeat && (
          <>
            <svg width="1920" height="1080" viewBox="0 0 1920 1080" style={{ position: 'absolute', inset: 0 }}>
              <g transform={`rotate(${(dialAngle * 0.5).toFixed(2)} 960 470)`}>
                {Array.from({ length: 24 }, (_, idx) => (
                  <line
                    key={idx}
                    x1="960"
                    y1={idx % 2 === 0 ? 152 : 162}
                    x2="960"
                    y2="174"
                    stroke={idx % 2 === 0 ? 'rgba(191, 219, 254, 0.38)' : 'rgba(147, 197, 253, 0.18)'}
                    strokeWidth={idx % 2 === 0 ? 1.5 : 1}
                    transform={`rotate(${idx * 15} 960 470)`}
                  />
                ))}
                <circle
                  cx="960"
                  cy="470"
                  r={304 + low * 16 + beatPulse * 12}
                  fill="none"
                  stroke={`rgba(147, 197, 253, ${(0.24 + beatPulse * 0.3).toFixed(2)})`}
                  strokeWidth="1.2"
                  strokeDasharray="4 14"
                />
              </g>
              <g transform={`rotate(${dialAngle.toFixed(2)} 960 470)`}>
                <circle cx="960" cy="470" r="236" fill="none" stroke={`rgba(248, 250, 252, ${(0.16 + beatPulse * 0.24).toFixed(2)})`} strokeWidth="1" />
                <line x1="960" y1="234" x2="960" y2="470" stroke={`rgba(225, 29, 72, ${(0.32 + beatPulse * 0.45).toFixed(2)})`} strokeWidth="1.5" />
              </g>
            </svg>
            {frame >= 1885 && frame < 1969 && (
              <AnimatedStitchPath
                frame={frame}
                startFrame={1885}
                endFrame={1958}
                d="M 960 115 A 355 355 0 1 1 959.5 115"
                length={2235}
                stroke={PALETTE.naoCrimson}
                strokeWidth={2.4}
                dashArray="12 8"
                maskId="clockStitchCircle"
              />
            )}
          </>
        )}

        <OpticalDepthLayer frame={frame} mood={isFinalPunch ? 'crimson' : 'cold'} intensity={0.9} />
        {!isFinalPunch && <BackdropLyrics frame={frame} mode="prechorus1" />}

        <SmartMedia
          id="04"
          imageSrc="illustrations/04.png"
          style={{
            position: 'absolute',
            inset: 0,
            width: '100%',
            height: '100%',
            objectFit: 'contain',
            transformOrigin: '50% 34%',
            transform: `translate3d(${isCollageBeat ? 132 : 0}px, 0, 0) scale(${dvScale.toFixed(4)})`,
          }}
        />

        {isFinalPunch && (
          <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
            <div style={{ position: 'absolute', left: 108, top: 340 }}>
              <TearSplitWord frame={frame} onsetFrame={2592} tearDelay={6}>
                <span style={{ fontFamily: FONTS.jpSerif, fontSize: 82, fontWeight: 700, color: '#FAF8F4', textShadow: '0 6px 24px rgba(0,0,0,0.88)' }}>
                  解れた
                </span>
              </TearSplitWord>
            </div>
            <div style={{ position: 'absolute', right: 112, top: 380, display: 'flex', gap: 18, alignItems: 'baseline' }}>
              <ClipRevealText frame={frame} onsetFrame={2642} direction="right">
                <span style={{ fontFamily: FONTS.jpSerif, fontSize: 64, fontWeight: 600, color: 'rgba(248,250,252,0.88)' }}>
                  糸が
                </span>
              </ClipRevealText>
              <ClipRevealText frame={frame} onsetFrame={2707} direction="right" accentColor={PALETTE.naoYellow}>
                <span style={{ fontFamily: FONTS.jpSerif, fontSize: 74, fontWeight: 700, color: '#FDE68A' }}>
                  囁く
                </span>
              </ClipRevealText>
            </div>
            {frame >= 2642 && frame <= 2664 && (
              <div
                style={{
                  position: 'absolute',
                  left: 0,
                  right: 0,
                  top: '48%',
                  height: 1,
                  background: `linear-gradient(90deg, transparent 0%, ${PALETTE.naoCrimson} 22%, #FCA5A5 50%, ${PALETTE.naoCrimson} 78%, transparent 100%)`,
                  opacity: interpolate(frame, [2642, 2646, 2664], [0, 0.95, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }),
                }}
              />
            )}
          </div>
        )}
      </Stage3D>

      <StitchedBlindsTransition frame={frame} cutFrame={1969} strips={5} duration={14} />
    </div>
  );
};
