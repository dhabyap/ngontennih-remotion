import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT, colors, alpha} from '../../theme/tokens';
import {EASE, tween, counterValue, wordFrame, Enter} from '../../motion';
import type {IllustrationProps} from '../registry';

// Angka kunci yang MENDARAT tepat saat kata "48" diucapkan: hitung-naik berakhir di frame kata itu,
// lalu hantaman (squash, ring kejut) dan cincin 48 jam terisi menjadi "2 hari".
export const NumberSlam: React.FC<IllustrationProps> = ({accent, words}) => {
  const frame = useCurrentFrame();
  const land = (words && wordFrame(words, '48')) ?? 40;
  const value = counterValue(frame, 48, land, 14);
  const d = frame - land;
  const landed = d >= 0;
  const pulse = landed ? 1 + 0.14 * Math.exp(-d / 4) * Math.cos(d * 0.6) : 1;
  const ring = tween(frame, land + 2, 22, EASE.camera);
  const shock = landed && d < 18 ? d / 18 : null;
  const R = 330;
  const C = 2 * Math.PI * R;

  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      <svg viewBox="0 0 1020 850" width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
        <circle cx={510} cy={400} r={R} fill="none" stroke={alpha(colors.muted, 0.25)} strokeWidth={14} />
        <circle
          cx={510}
          cy={400}
          r={R}
          fill="none"
          stroke={accent}
          strokeWidth={14}
          strokeLinecap="round"
          strokeDasharray={C}
          strokeDashoffset={C * (1 - ring)}
          transform="rotate(-90 510 400)"
          style={{filter: `drop-shadow(0 0 12px ${accent})`}}
        />
        {Array.from({length: 24}).map((_, i) => {
          const a = (i / 24) * Math.PI * 2 - Math.PI / 2;
          return <line key={i} x1={510 + Math.cos(a) * (R + 22)} y1={400 + Math.sin(a) * (R + 22)} x2={510 + Math.cos(a) * (R + 34)} y2={400 + Math.sin(a) * (R + 34)} stroke={alpha(colors.muted, i % 6 === 0 ? 0.9 : 0.35)} strokeWidth={i % 6 === 0 ? 5 : 3} />;
        })}
        {shock !== null && <circle cx={510} cy={400} r={R * 0.6 + shock * 300} fill="none" stroke={accent} strokeWidth={10 * (1 - shock)} opacity={0.8 * (1 - shock)} />}
      </svg>

      <div style={{position: 'relative', textAlign: 'center', transform: `scale(${pulse})`}}>
        <Enter delay={2} distance={18} style={{fontSize: 40, fontWeight: 800, color: colors.caption, letterSpacing: 4, marginBottom: 6}}>
          LEBIH DARI
        </Enter>
        <div style={{fontSize: 300, fontWeight: 900, color: accent, lineHeight: 0.95, letterSpacing: -10, textShadow: `0 0 60px ${alpha(accent, 0.5)}`}}>{value}</div>
        <Enter delay={land + 3} distance={60} style={{fontSize: 92, fontWeight: 900, color: colors.ink, letterSpacing: -2, marginTop: -8}}>
          JAM
        </Enter>
        <Enter delay={land + 12} distance={16} style={{fontSize: 36, fontWeight: 700, color: colors.caption, marginTop: 8}}>
          = 2 hari penuh
        </Enter>
      </div>
    </div>
  );
};
