import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const CryptoWalletIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.1, 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.03 * Math.sin(frame / 6);
  const flap = interpolate(p, [0, 1], [0, 1]);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <linearGradient id="cwBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`${accent}33`} />
          <stop offset="100%" stopColor={`${accent}0A`} />
        </linearGradient>
        <filter id="cwGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="92" y="150" width="216" height="140" rx="24" fill="url(#cwBody)" stroke={accent} strokeWidth="6" filter="url(#cwGlow)" />
      <path d="M92 196 H308" stroke={accent} strokeWidth="5" opacity={0.8} />
      <rect x="250" y="176" width="58" height="34" rx="10" fill={`${accent}22`} stroke={accent} strokeWidth="4" transform={`skewX(-12) translate(6 -6)`} opacity={0.4 + 0.6 * flap} />

      <g opacity={p} transform={`translate(200 232)`}>
        <circle r="34" fill="none" stroke={accent} strokeWidth="5" />
        <path d="M-8 -22 V8 M-8 8 H8" stroke={accent} strokeWidth="5" strokeLinecap="round" />
        <circle cx="0" cy="0" r="6" fill={accent} />
      </g>

      <text x="200" y="330" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        KUNCI PRIVASI = MILIKMU
      </text>
    </svg>
  );
};