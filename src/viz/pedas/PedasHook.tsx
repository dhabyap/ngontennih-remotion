import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const PedasHookIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const pulse = 1 + 0.08 * Math.sin(frame / 4);
  const morphProgress = interpolate(progress, [0.1, 0.7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const chiliScale = interpolate(morphProgress, [0, 0.5, 1], [1, 1.2, 0.3], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const brainScale = interpolate(morphProgress, [0, 0.5, 1], [0.3, 1.2, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const chiliOpacity = interpolate(morphProgress, [0, 0.5, 1], [1, 0.5, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const brainOpacity = interpolate(morphProgress, [0, 0.5, 1], [0, 0.5, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const particlePhase = frame * 0.02;
  const chiliPath = 'M 200 100 Q 170 180 200 280 Q 230 180 200 100';
  const brainLeft = 'M 200 180 Q 140 140 120 200 Q 140 260 200 220';
  const brainRight = 'M 200 180 Q 260 140 280 200 Q 260 260 200 220';

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <filter id="chiliGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="6" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="chiliGrad" cx="50%" cy="30%">
          <stop offset="0%" stopColor={accent} /><stop offset="100%" stopColor="#CC0000" />
        </radialGradient>
        <linearGradient id="brainGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" /><stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <g opacity={chiliOpacity} transform={`scale(${chiliScale}) translate(0, -20)`}>
        <path d={chiliPath} fill="url(#chiliGrad)" filter="url(#chiliGlow)" stroke={accent} strokeWidth="4" />
        <path d="M 200 90 Q 210 60 220 40" fill="none" stroke={colors.good} strokeWidth="6" strokeLinecap="round" />
        <path d="M 220 40 Q 230 20 240 30" fill="none" stroke={colors.good} strokeWidth="4" strokeLinecap="round" />
        {[0, 1, 2, 3, 4, 5].map((i) => {
          const angle = (i / 6) * Math.PI * 2 + particlePhase;
          const r = 140 + 20 * Math.sin(frame / 3 + i);
          const x = 200 + r * Math.cos(angle);
          const y = 190 + r * 0.5 * Math.sin(angle);
          return <circle key={`spark-${i}`} cx={x} cy={y} r={4 + 2 * Math.sin(frame / 2 + i)} fill={accent} opacity={0.7 + 0.3 * Math.sin(frame / 2 + i)} filter="url(#chiliGlow)" />;
        })}
      </g>
      <g opacity={brainOpacity} transform={`scale(${brainScale}) translate(0, 10)`}>
        <path d={brainLeft} fill="url(#brainGrad)" stroke="#A78BFA" strokeWidth="3" opacity="0.8" filter="url(#chiliGlow)" />
        <path d={brainRight} fill="url(#brainGrad)" stroke="#A78BFA" strokeWidth="3" opacity="0.8" filter="url(#chiliGlow)" />
        {[0, 1, 2, 3].map((i) => (
          <path key={`fold-${i}`} d={`M ${140 + i * 20} 160 Q ${150 + i * 20} 200 ${140 + i * 20} 240`} fill="none" stroke="#818CF8" strokeWidth="2" opacity="0.5" />
        ))}
        {[0, 1, 2, 3].map((i) => (
          <path key={`fold-r-${i}`} d={`M ${260 - i * 20} 160 Q ${250 - i * 20} 200 ${260 - i * 20} 240`} fill="none" stroke="#818CF8" strokeWidth="2" opacity="0.5" />
        ))}
        {[0, 1, 2, 3, 4].map((i) => {
          const x = 150 + i * 30;
          const y = 190 + 20 * Math.sin(frame / 3 + i);
          return (
            <g key={`synapse-${i}`}>
              <circle cx={x} cy={y} r={3} fill="#FBBF24" opacity={0.8 + 0.2 * Math.sin(frame / 2 + i)} filter="url(#chiliGlow)" />
              <circle cx={x} cy={y} r={8} fill="none" stroke="#FBBF24" strokeWidth="1.5" opacity="0.4" />
            </g>
          );
        })}
      </g>
      <text x="200" y="350" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">cabai → sinyal api → otak reward</text>
    </svg>
  );
};
