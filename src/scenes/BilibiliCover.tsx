import React, { useEffect, useState } from 'react';
import { AbsoluteFill, Img, continueRender, delayRender, staticFile } from 'remotion';
import '../styles/fonts.css';
import { FONTS, PALETTE } from '../styles/tokens';

/**
 * Editorial 16:9 Bilibili cover still (1920x1080) pairing Nao's cool-teal hand-crafted
 * portrait with crisp high-contrast serif typography on the right negative space.
 */
export const BilibiliCover: React.FC = () => {
  const [fontHandle] = useState(() => delayRender('Loading Bilibili cover fonts'));

  useEffect(() => {
    const specs: Array<[string, string, string]> = [
      ['PVSerif', staticFile('fonts/NotoSerifSC-VF.ttf'), '200 900'],
      ['PVSansCN', staticFile('fonts/NotoSansSC-VF.ttf'), '300 800'],
      ['PVMono', staticFile('fonts/SourceCodePro-Regular.ttf'), '400 700'],
    ];
    Promise.all(
      specs.map(async ([family, url, weight]) => {
        try {
          const face = new FontFace(family, `url(${url})`, { weight });
          const loaded = await face.load();
          document.fonts.add(loaded);
        } catch (err) {
          console.warn(`Cover font ${family} skipped:`, err);
        }
      }),
    ).finally(() => continueRender(fontHandle));
  }, [fontHandle]);

  const cornerSize = 28;
  const cornerStroke = 'rgba(250, 246, 240, 0.42)';

  return (
    <AbsoluteFill style={{ backgroundColor: '#122934', overflow: 'hidden' }}>
      {/* Full-bleed custom editorial portrait */}
      <Img
        src={staticFile('illustrations/cover_portrait.jpg')}
        style={{
          position: 'absolute',
          inset: 0,
          width: '100%',
          height: '100%',
          objectFit: 'cover',
        }}
      />

      {/* Right-side readability scrim */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'linear-gradient(90deg, rgba(14, 32, 42, 0) 42%, rgba(10, 24, 32, 0.5) 100%)',
        }}
      />

      {/* Subtle architectural crop brackets (bottom-right kept open for Bilibili 04:06 badge) */}
      <svg
        width={1920}
        height={1080}
        viewBox="0 0 1920 1080"
        style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}
      >
        {/* Top-left bracket */}
        <path
          d={`M 44 ${44 + cornerSize} L 44 44 L ${44 + cornerSize} 44`}
          fill="none"
          stroke={cornerStroke}
          strokeWidth={2}
        />
        {/* Top-right bracket */}
        <path
          d={`M ${1876 - cornerSize} 44 L 1876 44 L 1876 ${44 + cornerSize}`}
          fill="none"
          stroke={cornerStroke}
          strokeWidth={2}
        />
        {/* Bottom-left bracket */}
        <path
          d={`M 44 ${1036 - cornerSize} L 44 1036 L ${44 + cornerSize} 1036`}
          fill="none"
          stroke={cornerStroke}
          strokeWidth={2}
        />
        {/* Vertical crimson dashed stitch accent framing typography column cleanly above lower hair flare */}
        <line
          x1={1062}
          y1={196}
          x2={1062}
          y2={690}
          stroke={PALETTE.naoCrimson}
          strokeWidth={2.5}
          strokeDasharray="10 8"
          opacity={0.92}
        />
      </svg>

      {/* Right-side editorial typography block */}
      <div
        style={{
          position: 'absolute',
          left: 1094,
          right: 84,
          top: 210,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'flex-start',
        }}
      >
        <div
          style={{
            fontFamily: FONTS.mono,
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: 4.5,
            color: 'rgba(250, 246, 240, 0.72)',
            marginBottom: 22,
          }}
        >
          CHARLOTTE // TOMORI NAO
        </div>

        {/* Character crimson stamp + vocalist / format label */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 18,
            marginBottom: 28,
          }}
        >
          <div
            style={{
              backgroundColor: PALETTE.naoCrimson,
              color: '#FAF6F0',
              fontFamily: FONTS.cnSans,
              fontSize: 32,
              fontWeight: 800,
              letterSpacing: 4,
              padding: '8px 20px',
              borderRadius: 2,
              boxShadow: '0 6px 18px rgba(0, 0, 0, 0.42)',
            }}
          >
            友利奈绪
          </div>
          <div
            style={{
              fontFamily: FONTS.cnSans,
              fontSize: 30,
              fontWeight: 700,
              letterSpacing: 3,
              color: '#FAF6F0',
              textShadow: '0 3px 14px rgba(0, 0, 0, 0.72)',
            }}
          >
            × 96猫 · 歌词PV
          </div>
        </div>

        {/* Main high-CTR serif title */}
        <div
          style={{
            fontFamily: FONTS.jpSerif,
            fontSize: 132,
            fontWeight: 900,
            lineHeight: 1.08,
            letterSpacing: 4,
            color: '#FAF6F0',
            textShadow: '0 10px 32px rgba(0, 0, 0, 0.75), 0 2px 6px rgba(0, 0, 0, 0.65)',
          }}
        >
          拼凑的断音
        </div>

        {/* Hairline + crimson stitch divider */}
        <div
          style={{
            width: 560,
            marginTop: 28,
            marginBottom: 24,
            display: 'flex',
            flexDirection: 'column',
            gap: 6,
          }}
        >
          <div
            style={{
              width: '100%',
              height: 2,
              backgroundColor: 'rgba(250, 246, 240, 0.85)',
            }}
          />
          <div
            style={{
              width: '72%',
              height: 0,
              borderTop: `2.5px dashed ${PALETTE.naoCrimson}`,
            }}
          />
        </div>

        {/* Japanese subtitle */}
        <div
          style={{
            fontFamily: FONTS.jpSerif,
            fontSize: 44,
            fontWeight: 700,
            letterSpacing: 6,
            color: PALETTE.naoYellow,
            textShadow: '0 4px 18px rgba(0, 0, 0, 0.75)',
          }}
        >
          ツギハギスタッカート
        </div>
      </div>

      {/* Bottom compact spec line, kept clear of Bilibili 04:06 badge at bottom-right */}
      <div
        style={{
          position: 'absolute',
          right: 96,
          bottom: 112,
          fontFamily: FONTS.mono,
          fontSize: 19,
          fontWeight: 700,
          letterSpacing: 4,
          color: 'rgba(250, 246, 240, 0.74)',
          textShadow: '0 2px 10px rgba(0, 0, 0, 0.8)',
        }}
      >
        1080P 60FPS · REMOTION ENGINE
      </div>
    </AbsoluteFill>
  );
};
