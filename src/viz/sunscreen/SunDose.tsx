import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const SunDoseIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.08, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.04 * Math.sin(frame / 5);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <filter id="sdGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <path
        d="M200 108 C232 158 246 192 200 226 C154 192 168 158 200 108 Z"
        fill={`${accent}33`}
        stroke={accent}
        strokeWidth="5"
        filter="url(#sdGlow)"
        opacity={p}
      />

      {Array.from({length: 20}).map((_, i) => {
        const col = i % 5;
        const row = Math.floor(i / 5);
        const x = 92 + col * 56;
        const y = 268 + row * 32;
        const on = i / 20 < p;
        return (
          <circle
            key={i}
            cx={x}
            cy={y}
            r="10"
            fill={on ? accent : `${accent}1A`}
            stroke={accent}
            strokeWidth="2"
            opacity={on ? 0.95 : 0.6}
          />
        );
      })}

      <text x="200" y="372" fill={accent} fontSize="18" fontFamily={FONT} fontWeight="800" textAnchor="middle" opacity={p}>
        2 MG/CM² = 2 JARI
      </text>
    </svg>
  );
};