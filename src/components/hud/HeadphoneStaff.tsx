import React from 'react';
import { FONTS, PALETTE } from '../../styles/tokens';

interface HeadphoneStaffProps {
  frame: number;
  amplitude: number;
  lowEnergy: number;
  showFragments?: boolean;
  flatten?: number;
}

const STAMPS = [
  { city: 'TOKYO // DEP', date: 'DAY 01', x: 135, y: 165, rot: -4 },
  { city: 'MANILA // LOST', date: 'DAY 47', x: 390, y: 290, rot: 3 },
  { city: 'BEIJING // LOAD', date: 'DAY 112', x: 175, y: 415, rot: -3 },
  { city: 'CAIRO // MEMORY--', date: 'DAY 189', x: 420, y: 535, rot: 4 },
];

export const HeadphoneStaff: React.FC<HeadphoneStaffProps> = ({
  frame,
  amplitude,
  lowEnergy,
  showFragments = true,
  flatten = 0,
}) => {
  const lines = [0, 1, 2, 3, 4];
  const baseY = 678;
  const lineSpacing = 20;
  const energyMul = Math.max(0, 1 - Math.min(1, flatten));

  const buildStaffPath = (idx: number) => {
    const yOff = baseY + idx * lineSpacing;
    const pts: string[] = [];
    for (let x = 0; x <= 1920; x += 48) {
      const wave =
        (Math.sin(x * 0.0045 + frame * 0.042 + idx * 0.4) * (8 + lowEnergy * 28) +
          Math.cos(x * 0.011 - frame * 0.028) * (3 + amplitude * 12)) *
        energyMul;
      pts.push(`${x === 0 ? 'M' : 'L'}${x},${(yOff + wave).toFixed(1)}`);
    }
    return pts.join(' ');
  };

  return (
    <div style={{ position: 'absolute', inset: 0, pointerEvents: 'none' }}>
      {/* Soft horizontal mask lets staff flow across left negative space & tuck cleanly behind Nao */}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          maskImage:
            'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 38%, rgba(0,0,0,0.08) 54%, rgba(0,0,0,0.36) 84%, rgba(0,0,0,0.18) 100%)',
          WebkitMaskImage:
            'linear-gradient(90deg, rgba(0,0,0,1) 0%, rgba(0,0,0,0.88) 38%, rgba(0,0,0,0.08) 54%, rgba(0,0,0,0.36) 84%, rgba(0,0,0,0.18) 100%)',
        }}
      >
        <svg width="1920" height="1080" viewBox="0 0 1920 1080">
          {lines.map((l) => (
            <path
              key={l}
              d={buildStaffPath(l)}
              fill="none"
              stroke="#1E1E22"
              strokeWidth={l === 2 ? 1.6 : 1.25}
              strokeOpacity={0.55}
            />
          ))}

          {/* Floating eighth notes drifting along the headphone cord staff */}
          {[0, 1, 2, 3, 4].map((n) => {
            const nx = ((n * 380 + frame * 1.9) % 2040) - 60;
            const ny =
              baseY +
              ((n % 4) + 0.5) * lineSpacing +
              Math.sin(nx * 0.0045 + frame * 0.042) * (8 + lowEnergy * 28) * energyMul;
            return (
              <g
                key={n}
                transform={`translate(${nx.toFixed(1)}, ${ny.toFixed(1)})`}
                opacity={0.62 * energyMul}
              >
                <ellipse cx="0" cy="0" rx="8.5" ry="6" transform="rotate(-20)" fill="#1E1E22" />
                <line x1="7" y1="0" x2="7" y2="-30" stroke="#1E1E22" strokeWidth="1.8" />
                <path d="M7 -30 Q19 -23 15 -11" fill="none" stroke="#1E1E22" strokeWidth="1.8" />
              </g>
            );
          })}
        </svg>
      </div>

      {/* Understated faded ink postmarks tucked into the left paper negative space */}
      {showFragments &&
        STAMPS.map((st, idx) => {
          const driftX = st.x + Math.sin(frame * 0.012 + idx * 1.7) * 18;
          const driftY = st.y + Math.cos(frame * 0.015 + idx) * 10;
          const fadeOut = (0.36 + 0.22 * Math.sin(frame * 0.018 + idx * 1.45)) * Math.max(0.2, energyMul);
          return (
            <div
              key={st.city}
              style={{
                position: 'absolute',
                left: driftX,
                top: driftY,
                transform: `rotate(${st.rot}deg)`,
                padding: '7px 12px',
                border: '1px solid rgba(30, 30, 34, 0.22)',
                background: 'transparent',
                fontFamily: FONTS.mono,
                color: PALETTE.act2Ink,
                opacity: fadeOut,
              }}
            >
              <div style={{ fontSize: 12, fontWeight: 700, letterSpacing: 2 }}>{st.city}</div>
              <div style={{ fontSize: 10, opacity: 0.65, marginTop: 2 }}>{st.date} · ARCHIVE</div>
            </div>
          );
        })}
    </div>
  );
};
