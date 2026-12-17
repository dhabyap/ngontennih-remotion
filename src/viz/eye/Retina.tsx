import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const RetinaIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const imageOpacity = interpolate(progress, [0.2, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const sharpness = interpolate(progress, [0.4, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const blurRadius = (1 - sharpness) * 8;
  const isSharp = sharpness > 0.9;
  // Replace SMIL: sprocket hole pulse r=4;6;4 → use frame sin
  const sprocketR = isSharp ? 4 + 2 * Math.sin(frame / 9) : 4;
  // Replace SMIL: dash rotation offset 0;88;0 and 125;0;125 → frame-based
  const dashOffset1 = isSharp ? 88 * (0.5 + 0.5 * Math.sin(frame / 12)) : 0;
  const dashOffset2 = isSharp ? 125 * (0.5 - 0.5 * Math.sin(frame / 18)) : 0;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="retinaBlur" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation={blurRadius} />
        </filter>
        <filter id="retinaGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="retinaGrad" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stopColor={`${accent}25`} /><stop offset="100%" stopColor="transparent" />
        </radialGradient>
      </defs>
      <ellipse cx="200" cy="200" rx="150" ry="100" fill="none" stroke="#2A3446" strokeWidth="3" opacity="0.6" />
      <rect x="288" y="140" width="34" height="120" rx="4" fill={isSharp ? "url(#retinaGrad)" : `${accent}20`} stroke={accent} strokeWidth={isSharp ? 5 : 3} filter={isSharp ? "url(#retinaGlow)" : undefined} />
      {[0,1,2,3,4].map((i) => (
        <circle key={i} cx="305" cy={150 + i * 24} r={isSharp ? sprocketR : 4} fill={isSharp ? accent : colors.bg} stroke={accent} strokeWidth={isSharp ? 3 : 1.5} opacity={isSharp ? 1 : 0.7} />
      ))}
      <g opacity={imageOpacity}>
        <line x1="60" y1="200" x2="305" y2="200" stroke={colors.ink} strokeWidth="3" opacity="0.5" pathLength={1} strokeDasharray={1} strokeDashoffset={1 - imageOpacity} />
        <circle cx="305" cy="200" r={isSharp ? 8 : 12} fill={isSharp ? colors.good : colors.bad} filter={isSharp ? "url(#retinaGlow)" : "url(#retinaBlur)"} />
        {isSharp && (
          <g>
            <circle cx="305" cy="200" r={14} fill="none" stroke={colors.good} strokeWidth={2} opacity={0.8} strokeDasharray="88" strokeDashoffset={dashOffset1} />
            <circle cx="305" cy="200" r={20} fill="none" stroke={colors.good} strokeWidth={1} opacity={0.4} strokeDasharray="125" strokeDashoffset={dashOffset2} />
          </g>
        )}
      </g>
      <text x="305" y="310" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">retina = layar bayangan</text>
      <text x="305" y="335" fill={isSharp ? colors.good : colors.bad} fontSize="18" fontFamily={FONT} fontWeight={isSharp ? 700 : 500} textAnchor="middle">
        {isSharp ? 'FOKUS PAS ✓' : 'MENUNGGU FOKUS...'}
      </text>
    </svg>
  );
};
