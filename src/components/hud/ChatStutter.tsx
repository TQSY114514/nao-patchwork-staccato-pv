import React from 'react';
import { FONTS, PALETTE } from '../../styles/tokens';

interface ChatStutterProps {
  localFrame: number;
  mode: 'zhiend' | 'messages';
}

const TRACKS = [
  { no: '01', title: 'Blood Colour', dur: '04:12' },
  { no: '02', title: 'Scar on My Left Eye', dur: '03:48' },
  { no: '03', title: 'Trigger [CORRUPTED]', dur: '--:--' },
  { no: '04', title: 'Fallin’ (Kazuki Mix)', dur: '04:06' },
];

export const ChatStutter: React.FC<ChatStutterProps> = ({ localFrame, mode }) => {
  const stutterChars = ['s', 'sw', 'swi', 'swipe', 'A.R→T'];
  const charStep = Math.floor(localFrame / 16) % stutterChars.length;
  const activeIdx = Math.floor(localFrame / 110) % TRACKS.length;

  return (
    <div
      style={{
        position: 'absolute',
        left: 72,
        top: 144,
        width: 470,
        display: 'flex',
        flexDirection: 'column',
        gap: 12,
        fontFamily: FONTS.mono,
      }}
    >
      {/* Sleek dark translucent LCD player strip */}
      <div
        style={{
          background: 'rgba(14, 18, 24, 0.78)',
          border: '1px solid rgba(248, 250, 252, 0.16)',
          borderRadius: 0,
          padding: '14px 18px',
          color: '#E5E7EB',
          backdropFilter: 'blur(4px)',
        }}
      >
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            fontSize: 12,
            letterSpacing: 2,
            color: '#94A3B8',
            borderBottom: '1px solid rgba(255,255,255,0.12)',
            paddingBottom: 8,
            marginBottom: 8,
          }}
        >
          <span>ZHIEND // PORTABLE LCD</span>
          <span style={{ color: PALETTE.recRed }}>● ERR_READ</span>
        </div>

        {TRACKS.map((tr, i) => {
          const active = i === activeIdx;
          return (
            <div
              key={tr.no}
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                padding: '5px 8px',
                borderLeft: active ? `2px solid ${PALETTE.recRed}` : '2px solid transparent',
                background: active ? 'rgba(255, 255, 255, 0.05)' : 'transparent',
                color: active ? '#F8FAFC' : '#94A3B8',
                fontSize: 15,
              }}
            >
              <span>
                {tr.no} · {tr.title}
              </span>
              <span style={{ fontSize: 13 }}>{tr.dur}</span>
            </div>
          );
        })}
      </div>

      {/* Minimalist unsent-draft editorial strip */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: '#F8FAFC',
          color: '#18181B',
          border: '1px solid #18181B',
          padding: '10px 16px',
          fontSize: 18,
          fontWeight: 600,
          letterSpacing: 1,
        }}
      >
        <span>{mode === 'zhiend' ? `flick · ${stutterChars[charStep]}_` : '待って……忘れてないよね？'}</span>
        <span style={{ fontSize: 11, color: '#64748B', letterSpacing: 2 }}>DRAFT // 01:43</span>
      </div>
    </div>
  );
};
