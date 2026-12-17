import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const BlurFocusIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const sharp = interpolate(progress, [0.12, 0.55], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const blurAmount = (1 - sharp) * 10;
  const drift = Math.sin(frame / 26) * 7;
  const rays: [number, number, number, number][] = [
    [58, 138, 246, 186], [58, 200, 246, 200], [58, 262, 246, 214],
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="focusBlur" x="-40%" y="-40%" width="180%" height="180%">
          <feGaussianBlur stdDeviation={blurAmount} />
        </filter>
        <radialGradient id="focusGlow" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}55`} /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="200" rx="142" ry="94" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.65" />
      <path d="M 252 138 Q 330 200 252 262" fill="none" stroke={accent} strokeWidth="6" opacity="0.45" />
      <g opacity={0.35 + 0.55 * sharp}>
        {rays.map((r, i) => (
          <line key={i} x1={r[0]} y1={r[1]} x2={r[2]} y2={r[3]} stroke={sharp > 0.5 ? accent : colors.ink} strokeWidth={3} opacity={0.5 + 0.4 * sharp} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - Math.min(1, progress * 3)} />
        ))}
      </g>
      <circle cx={248 + drift * 0.3} cy="200" r={16 + 3 * Math.sin(frame / 6)} fill="url(#focusGlow)" />
      <g filter="url(#focusBlur)">
        <circle cx="248" cy="200" r={9 + 4 * (1 - sharp)} fill={accent} opacity="0.9" />
      </g>
      <circle cx="248" cy="200" r={18} fill="none" stroke={accent} strokeWidth="2" opacity={0.25 + 0.55 * sharp} />
      <text x="200" y="330" fill={sharp > 0.5 ? accent : colors.muted} fontSize="20" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        {sharp > 0.5 ? 'FOKUS PAS DI RETINA' : 'CAHAYA MELESET DARI RETINA'}
      </text>
      <text x="200" y="358" fill="#64748B" fontSize="16" fontFamily={FONT} textAnchor="middle">
        makin fokus seiring penjelasan
      </text>
    </svg>
  );
};
