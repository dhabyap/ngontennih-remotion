import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const CryptoCoinIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.1, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.04 * Math.sin(frame / 5);
  const spin = interpolate(p, [0, 1], [0.85, 1]);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <radialGradient id="ccCoin" cx="35%" cy="30%" r="75%">
          <stop offset="0%" stopColor="#FFD166" />
          <stop offset="55%" stopColor="#F7931A" />
          <stop offset="100%" stopColor="#B45309" />
        </radialGradient>
        <filter id="ccGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <circle cx="200" cy="190" r="118" fill={`${accent}1A`} filter="url(#ccGlow)" opacity={0.8 * p} />
      <circle cx="200" cy="190" r="104" fill="url(#ccCoin)" stroke="#FFF7E6" strokeWidth="4" opacity={p} transform={`scale(${spin}) translate(200 190) translate(-200 -190)`} />
      <circle cx="200" cy="190" r="82" fill="none" stroke="#7C4A12" strokeWidth="3" strokeDasharray="3 7" opacity={0.7 * p} />
      <text x="200" y="210" fill="#3B2410" fontSize="76" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={p}>
        ₿
      </text>
      <rect x="128" y="268" width="144" height="40" rx="20" fill="#0A0E14" stroke={accent} strokeWidth="3" opacity={p} />
      <text x="200" y="294" fill={accent} fontSize="19" fontFamily={FONT} fontWeight="800" textAnchor="middle" opacity={p}>
        21 JUTA
      </text>

      <text x="200" y="345" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle" opacity={p}>
        SUPPLY TERBATAS
      </text>
    </svg>
  );
};