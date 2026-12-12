import React from 'react';
import { useCurrentFrame, useVideoConfig } from 'remotion';
import type { HudMode } from '../../data/sections';
import { getAudioLow, seededHash } from '../../data/audioEnvelope';
import { FONTS, PALETTE } from '../../styles/tokens';

export function formatDvTimecode(frame: number, fps = 60): string {
  const safeFrame = Math.max(0, Math.round(frame));
  const totalSeconds = Math.floor(safeFrame / fps);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  const remFrames = safeFrame % fps;
  const pad = (n: number) => String(n).padStart(2, '0');
  return `${pad(mins)}:${pad(secs)}:${pad(remFrames)}`;
}

interface HoshinoumiCamHUDProps {
  mode: HudMode;
  frameOverride?: number;
  showTimecode?: boolean;
  shakeIntensity?: number;
  customBadge?: string;
  isLightScene?: boolean;
}

export const HoshinoumiCamHUD: React.FC<HoshinoumiCamHUDProps> = ({
  mode,
  frameOverride,
  showTimecode = true,
  shakeIntensity = 1,
  customBadge,
  isLightScene = false,
}) => {
  const rawFrame = useCurrentFrame();
  const frame = frameOverride ?? rawFrame;
  const { fps } = useVideoConfig();

  if (mode === 'NONE') {
    return null;
  }

  const low = getAudioLow(frame);
  const shakeX = (seededHash(frame, 11) - 0.5) * 4 * shakeIntensity * (0.4 + low);
  const shakeY = (seededHash(frame, 29) - 0.5) * 3 * shakeIntensity * (0.4 + low);
  const blinkOn = Math.floor(frame / 24) % 2 === 0;

  const statusText =
    customBadge ??
    (mode === 'REC'
      ? '録画'
      : mode === 'PLAY'
      ? 'PLAY ▶'
      : mode === 'SEARCHING'
      ? 'SEARCHING...'
      : mode === 'NO_SIGNAL'
      ? 'NO SIGNAL'
      : 'MEMORY: 0%');

  const dotColor =
    mode === 'NO_SIGNAL' || mode === 'MEMORY_LOST'
      ? PALETTE.recRed
      : mode === 'PLAY'
      ? '#60A5FA'
      : mode === 'SEARCHING'
      ? PALETTE.naoYellow
      : PALETTE.recRed;

  const fgInk = isLightScene ? '#1E242B' : '#F3F4F6';
  const strokeInk = isLightScene ? '#1E242B' : '#FFFFFF';
  const hudShadow = isLightScene
    ? '0 1px 6px rgba(255, 255, 255, 0.85)'
    : '0 2px 4px rgba(0,0,0,0.85)';

  return (
    <div
      style={{
        position: 'absolute',
        inset: 0,
        pointerEvents: 'none',
        opacity: isLightScene ? 0.72 : 0.78,
        transform: `translate(${shakeX.toFixed(2)}px, ${shakeY.toFixed(2)}px)`,
        fontFamily: FONTS.mono,
        color: fgInk,
        textShadow: hudShadow,
        padding: '38px 44px',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      {/* Top Row matching EP01 00:14:30 DV Layout */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        {/* Top-left: Home icon + Battery + SP 5.1ch */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
            <div
              style={{
                width: 64,
                height: 44,
                borderRadius: 6,
                background: 'rgba(186, 212, 238, 0.85)',
                border: `2px solid ${strokeInk}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <svg width="26" height="24" viewBox="0 0 24 24" fill="#FFFFFF">
                <path d="M12 3L2 12h3v9h5v-6h4v6h5v-9h3L12 3z" />
              </svg>
            </div>
            {/* Battery */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="56" height="28" viewBox="0 0 56 28">
                <rect x="2" y="3" width="46" height="22" rx="2" fill="none" stroke={strokeInk} strokeWidth="2.5" />
                <rect x="48" y="9" width="5" height="10" fill={strokeInk} />
                <rect x="6" y="7" width="12" height="14" fill="#EAB308" />
                <rect x="21" y="7" width="12" height="14" fill="#EAB308" />
                <polygon points="36,21 44,7 44,21" fill="#EAB308" />
              </svg>
              <span style={{ fontSize: 22, fontWeight: 700, fontFamily: FONTS.jpGothic }}>45分</span>
            </div>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 2, fontSize: 20, opacity: 0.92 }}>
            <span style={{ borderBottom: `2px solid ${strokeInk}`, width: 32, textAlign: 'center' }}>SP</span>
            <span>♪5.1ch</span>
          </div>
        </div>

        {/* Top-center: Blinking REC / Status + Timecode */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 24 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div
              style={{
                width: 22,
                height: 22,
                borderRadius: '50%',
                background: dotColor,
                opacity: blinkOn ? 1 : 0.2,
                boxShadow: blinkOn ? `0 0 12px ${dotColor}` : 'none',
              }}
            />
            <span style={{ fontSize: 28, fontWeight: 700, letterSpacing: 2, fontFamily: FONTS.jpGothic }}>
              {statusText}
            </span>
          </div>
          {showTimecode && (
            <span style={{ fontSize: 32, fontWeight: 700, letterSpacing: 3, fontVariantNumeric: 'tabular-nums' }}>
              {formatDvTimecode(frame, fps)}
            </span>
          )}
        </div>

        {/* Top-right: -RW VIDEO */}
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              display: 'inline-block',
              border: `2px solid ${strokeInk}`,
              borderRadius: 12,
              padding: '2px 12px',
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 4,
            }}
          >
            -RW
          </div>
          <div style={{ fontSize: 18, letterSpacing: 2, fontWeight: 700 }}>VIDEO</div>
        </div>
      </div>

      {/* Subtle Viewfinder Corner Brackets */}
      <svg
        width="1832"
        height="760"
        viewBox="0 0 1832 760"
        style={{ position: 'absolute', left: 44, top: 160, opacity: isLightScene ? 0.22 : 0.35 }}
      >
        <path d="M0 40 L0 0 L40 0" fill="none" stroke={strokeInk} strokeWidth="2" />
        <path d="M1792 0 L1832 0 L1832 40" fill="none" stroke={strokeInk} strokeWidth="2" />
        <path d="M0 720 L0 760 L40 760" fill="none" stroke={strokeInk} strokeWidth="2" />
        <path d="M1792 760 L1832 760 L1832 720" fill="none" stroke={strokeInk} strokeWidth="2" />
        <line x1="896" y1="380" x2="936" y2="380" stroke={strokeInk} strokeWidth="1.5" />
        <line x1="916" y1="360" x2="916" y2="400" stroke={strokeInk} strokeWidth="1.5" />
      </svg>

      {/* Bottom Row */}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between' }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, opacity: 0.85 }}>
            <svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke={strokeInk} strokeWidth="1.8">
              <path d="M7 12V6a1 1 0 0 1 2 0v5m0-6a1 1 0 0 1 2 0v6m0-5a1 1 0 0 1 2 0v5m0-3a1 1 0 0 1 2 0v5a6 6 0 0 1-12 0v-3a1 1 0 0 1 2 0" />
            </svg>
            <span style={{ fontSize: 16, fontWeight: 700 }}>OFF</span>
          </div>
          <div
            style={{
              width: 68,
              height: 44,
              borderRadius: 6,
              background: 'rgba(218, 228, 240, 0.82)',
              border: '2px solid #FFFFFF',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
            }}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="#334155">
              <polygon points="7,5 19,12 7,19" />
            </svg>
          </div>
        </div>

        <div
          style={{
            width: 68,
            height: 44,
            borderRadius: 6,
            background: 'rgba(218, 228, 240, 0.82)',
            border: '2px solid #FFFFFF',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            color: '#1E293B',
            fontWeight: 700,
            fontSize: 18,
          }}
        >
          +≡
        </div>
      </div>
    </div>
  );
};
