import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const CryptoWarningIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.1, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.05 * Math.sin(frame / 4);
  const shake = Math.sin(frame / 3) * 2.5 * p;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <filter id="cwGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id="cwFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`${accent}33`} />
          <stop offset="100%" stopColor={`${accent}08`} />
        </linearGradient>
      </defs>

      <path
        d="M200 55 L322 108 V198 C322 272 264 322 200 345 C136 322 78 272 78 198 V108 Z"
        fill="url(#cwFill)"
        stroke={accent}
        strokeWidth={6}
        filter="url(#cwGlow)"
        transform={`translate(${shake} 0)`}
      />
      <path d="M200 105 V205" stroke={accent} strokeWidth={14} strokeLinecap="round" opacity={0.9} />
      <circle cx="200" cy="238" r="10" fill={accent} />

      <g opacity={p}>
        <circle cx="302" cy="292" r="27" fill="#1E88E5" stroke={accent} strokeWidth="4" />
        <text x="302" y="301" fill="#FFFFFF" fontSize="25" fontFamily={FONT} fontWeight="800" textAnchor="middle">
          ₿
        </text>
        <line x1="283" y1="311" x2="321" y2="273" stroke="#FF4D6A" strokeWidth="7" strokeLinecap="round" />
      </g>

      <text x="200" y="378" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        RISIKO BUKAN ANGIN
      </text>
    </svg>
  );
};