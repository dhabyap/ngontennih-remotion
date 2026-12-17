import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const LensIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const breath = Math.sin(frame * 0.08);
  const bulge = Math.sin(progress * Math.PI * 2) * 18 + breath * 4;
  const lensW = 46 + bulge;
  const lensH = 72 + breath * 2;
  const focusShift = interpolate(progress, [0, 1], [-40, 40]);
  const rays = interpolate(progress, [0.1, 0.4], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lensRays: [number, number, number, number][] = [[360, 200, 150, 200], [150, 200, 300, 200]];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <radialGradient id="lensGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}35`} /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="lensBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="3" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      <g filter="url(#lensBlur)">
        <ellipse cx="150" cy="200" rx={lensW} ry={lensH} fill={`url(#lensGlow)`} stroke={accent} strokeWidth="6" />
        <ellipse cx="150" cy="200" rx={lensW * 0.55} ry={lensH * 0.55} fill={accent} opacity="0.15" />
      </g>
      <g transform={`translate(150 200) rotate(${breath * 5}) translate(-150 -200)`}>
        <path d="M 110 150 Q 90 200 110 250" fill="none" stroke="#2A3446" strokeWidth="5" opacity="0.8" />
        <path d="M 190 150 Q 210 200 190 250" fill="none" stroke="#2A3446" strokeWidth="5" opacity="0.8" />
      </g>
      <g opacity={rays}>
        <line x1="360" y1="200" x2="150" y2="200" stroke={colors.ink} strokeWidth="3" opacity="0.6" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rays} />
        <line x1="150" y1="200" x2="300" y2="200" stroke={accent} strokeWidth="4" filter="url(#lensBlur)" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - rays} />
        <circle cx={300 + focusShift} cy="200" r={10 + 4 * Math.sin(frame / 3)} fill={accent} filter="url(#lensBlur)" />
        <circle cx={300 + focusShift} cy="200" r={18 + 6 * Math.sin(frame / 4)} fill="none" stroke={accent} strokeWidth="2" opacity="0.5" />
      </g>
      <text x="200" y="340" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">lensa elastis — auto-fokus</text>
      <line x1="260" y1="230" x2={260 + focusShift} y2="230" stroke="#2A3446" strokeWidth="2" strokeDasharray="4 4" />
      <text x="200" y="292" fill={colors.ink} fontSize="18" fontFamily={FONT} opacity="0.8" textAnchor="middle">range: 10–14 dioptri</text>
    </svg>
  );
};
