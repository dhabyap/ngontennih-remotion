import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const SunscreenBottleIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.1, 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.03 * Math.sin(frame / 6);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <linearGradient id="sbBody" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={`${accent}33`} />
          <stop offset="100%" stopColor={`${accent}0A`} />
        </linearGradient>
        <filter id="sbGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="142" y="104" width="116" height="42" rx="14" fill={`${accent}22`} stroke={accent} strokeWidth="5" />
      <rect x="158" y="146" width="84" height="200" rx="26" fill="url(#sbBody)" stroke={accent} strokeWidth="6" filter="url(#sbGlow)" />
      <rect x="170" y="212" width="60" height="100" rx="14" fill="#0A0E14" stroke={accent} strokeWidth="4" />
      <text x="200" y="252" fill={accent} fontSize="24" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={p}>
        SPF 50
      </text>
      <text x="200" y="286" fill="#FFFFFF" fontSize="18" fontFamily={FONT} fontWeight="800" textAnchor="middle" opacity={p}>
        PA++++
      </text>
      <text x="200" y="340" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        CUKUP DAPAT, BUKAN HANYA LIBURAN
      </text>
    </svg>
  );
};