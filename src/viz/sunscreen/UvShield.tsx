import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const UvShieldIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.08, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.04 * Math.sin(frame / 5);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <linearGradient id="usFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`${accent}33`} />
          <stop offset="100%" stopColor={`${accent}08`} />
        </linearGradient>
        <filter id="usGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {Array.from({length: 12}).map((_, i) => {
        const a = (i / 12) * Math.PI * 2;
        const x1 = 200 + Math.cos(a) * 128;
        const y1 = 196 + Math.sin(a) * 128;
        const x2 = 200 + Math.cos(a) * 176;
        const y2 = 196 + Math.sin(a) * 176;
        return (
          <line
            key={i}
            x1={x1}
            y1={y1}
            x2={x2}
            y2={y2}
            stroke={accent}
            strokeWidth="5"
            strokeLinecap="round"
            opacity={0.15 + 0.55 * p}
            transform={`rotate(${(i / 12) * 360} 200 196)`}
          />
        );
      })}

      <path
        d="M200 92 L300 132 V205 C300 272 250 318 200 340 C150 318 100 272 100 205 V132 Z"
        fill="url(#usFill)"
        stroke={accent}
        strokeWidth="6"
        filter="url(#usGlow)"
      />
      <text x="200" y="225" fill={accent} fontSize="40" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={p}>
        UV
      </text>
      <path d="M200 250 V292" stroke={accent} strokeWidth="12" strokeLinecap="round" opacity={p} />
      <circle cx="200" cy="306" r="8" fill={accent} opacity={p} />

      <text x="200" y="378" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        RADIASI NYATA, BUKAN ANGIN
      </text>
    </svg>
  );
};