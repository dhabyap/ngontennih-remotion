import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const CorneaIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const bendStart = interpolate(progress, [0.2, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const domeOpacity = interpolate(progress, [0, 0.3], [0, 1], {extrapolateLeft: 'clamp'});
  const pulse = 1 + 0.05 * Math.sin(frame / 5);

  const raysIn: [number, number, number, number][] = [
    [360, 120, 140, 185], [370, 200, 150, 200], [360, 280, 140, 215],
  ];
  const raysConv: [number, number, number, number][] = [
    [140, 185, 250, 200], [150, 200, 250, 200], [140, 215, 250, 200],
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <radialGradient id="corneaGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}40`} /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
        <filter id="corneaBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      <path d="M 60 140 Q 20 200 60 260" fill={`${accent}26`} stroke={accent} strokeWidth={10 + 2 * Math.sin(frame / 4)} strokeLinecap="round" opacity={domeOpacity} filter="url(#corneaBlur)" />
      <text x="66" y="340" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600">kornea — 2/3 daya fokus</text>
      <g opacity={bendStart}>
        {raysIn.map((r, i) => (
          <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke={colors.ink} strokeWidth={3} opacity="0.7" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bendStart} />
        ))}
        {raysConv.map((r, i) => (
          <line key={`c-${i}`} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke={accent} strokeWidth={4} opacity="0.9" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - bendStart} filter="url(#corneaBlur)" />
        ))}
        <circle cx="250" cy="200" r={8 + 4 * Math.sin(frame / 3)} fill={accent} filter="url(#corneaBlur)" />
        <circle cx="250" cy="200" r={16 + 8 * Math.sin(frame / 4)} fill="none" stroke={accent} strokeWidth={2} opacity={0.5} />
      </g>
    </svg>
  );
};
