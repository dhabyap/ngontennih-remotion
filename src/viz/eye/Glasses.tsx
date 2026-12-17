import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const GlassesIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const shiftProgress = interpolate(progress, [0.15, 0.55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const lensAppear = interpolate(progress, [0, 0.3], [0, 1], {extrapolateLeft: 'clamp'});
  const wrongFocus = 250;
  const rightFocus = 305;
  const focusX = wrongFocus + (rightFocus - wrongFocus) * shiftProgress;
  const isCorrected = shiftProgress > 0.9;
  const breath = Math.sin(frame * 0.06);
  // Replace SMIL: r=8;14;8 pulse → frame-based
  const focusPulseR = isCorrected ? 11 : 8 + 4 * Math.sin(frame / 3);

  const raysIn: [number, number, number, number][] = [
    [360, 120, 140, 185], [370, 200, 150, 200], [360, 280, 140, 215],
  ];
  const raysThroughLens: [number, number, number, number][] = [
    [140, 185, focusX, 200], [150, 200, focusX, 200], [140, 215, focusX, 200],
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="glassesBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={(1 - shiftProgress) * 6} />
        </filter>
        <filter id="glassesGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="lensGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={`${accent}00`} /><stop offset="50%" stopColor={`${accent}40`} /><stop offset="100%" stopColor={`${accent}00`} />
        </linearGradient>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      <rect x="288" y="140" width="34" height="120" rx="4" fill={isCorrected ? "url(#lensGrad)" : "none"} stroke={isCorrected ? colors.good : "#2A3446"} strokeWidth={isCorrected ? 4 : 2} />
      <g opacity={lensAppear}>
        {raysIn.map((r, i) => (
          <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke={colors.ink} strokeWidth={3} opacity="0.7" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - lensAppear} />
        ))}
      </g>
      <g opacity={lensAppear} transform={`translate(${(1 - lensAppear) * -30} 0)`}>
        <path d="M 60 130 Q 90 200 60 270" fill="url(#lensGrad)" stroke={accent} strokeWidth="10" strokeLinecap="round" filter="url(#glassesGlow)" />
        <path d="M 60 130 Q 90 200 60 270" fill="none" stroke={colors.ink} strokeWidth="2" opacity="0.3" />
        <path d="M 65 160 Q 72 200 65 240" stroke={colors.ink} strokeWidth="1.5" opacity="0.4" />
        <path d="M 83 160 Q 76 200 83 240" stroke={colors.ink} strokeWidth="1.5" opacity="0.4" />
      </g>
      <g opacity={shiftProgress}>
        {raysThroughLens.map((r, i) => (
          <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke={isCorrected ? colors.good : colors.bad} strokeWidth={4} filter={isCorrected ? "url(#glassesGlow)" : "url(#glassesBlur)"} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - shiftProgress} />
        ))}
        <g>
          <circle cx={focusX} cy="200" r={focusPulseR} fill={isCorrected ? colors.good : colors.bad} filter={isCorrected ? "url(#glassesGlow)" : "url(#glassesBlur)"} />
          <circle cx={focusX} cy="200" r={isCorrected ? 22 : 16} fill="none" stroke={isCorrected ? colors.good : colors.bad} strokeWidth={3} opacity={isCorrected ? 0.7 : 0.4} />
        </g>
      </g>
      <text x="200" y="320" fill={accent} fontSize="20" fontFamily={FONT} fontWeight="600" textAnchor="middle">lensa cekung — koreksi</text>
      <text x="200" y="358" fill={isCorrected ? colors.good : colors.bad} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        {isCorrected ? 'FOKUS PAS DI RETINA ✓' : 'KOREKSI BERLANGSUNG...'}
      </text>
    </svg>
  );
};
