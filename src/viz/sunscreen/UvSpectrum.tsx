import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const UvSpectrumIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.08, 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const spin = 0.04 * Math.sin(frame / 20);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="uvGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <g opacity={p}>
        <circle cx="140" cy="170" r="58" fill={`${accent}26`} stroke={accent} strokeWidth="6" filter="url(#uvGlow)" />
        {Array.from({length: 10}).map((_, i) => {
          const a = (i / 10) * Math.PI * 2 + spin;
          const x1 = 140 + Math.cos(a) * 78;
          const y1 = 170 + Math.sin(a) * 78;
          const x2 = 140 + Math.cos(a) * 118;
          const y2 = 170 + Math.sin(a) * 118;
          return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={accent} strokeWidth="4" strokeLinecap="round" opacity="0.8" />;
        })}
      </g>

      <g opacity={p}>
        <path d="M240 120 Q 300 170 240 220" fill="none" stroke="#FF6B6B" strokeWidth="5" strokeDasharray="6 8" strokeLinecap="round" />
        <path d="M240 235 Q 300 190 240 140" fill="none" stroke="#FFB13C" strokeWidth="5" strokeDasharray="6 8" strokeLinecap="round" />
        <text x="300" y="140" fill="#FF6B6B" fontSize="20" fontFamily={FONT} fontWeight="800">
          UV A
        </text>
        <text x="300" y="252" fill="#FFB13C" fontSize="20" fontFamily={FONT} fontWeight="800">
          UV B
        </text>
      </g>

      <text x="200" y="350" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        Dua spektrum, dua bahaya
      </text>
    </svg>
  );
};