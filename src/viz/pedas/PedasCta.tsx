import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const PedasCtaIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const popIn = interpolate(progress, [0, 0.2], [0, 1], {extrapolateLeft: 'clamp'});
  const pulse = 1 + 0.1 * Math.sin(frame / 2);
  const rotate = Math.sin(frame / 4) * 5;
  // SMIL replacement: stroke-dashoffset 0;60;0 → frame-based
  const ringDashOffset = 60 * Math.sin(frame / 45);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse * popIn}) rotate(${rotate}deg)`, transformOrigin: 'center center'}}>
      <defs>
        <filter id="ctaGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="8" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <radialGradient id="ctaChiliGrad" cx="50%" cy="30%">
          <stop offset="0%" stopColor={accent} /><stop offset="100%" stopColor="#CC0000" />
        </radialGradient>
        <linearGradient id="ctaQGrad" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stopColor="#A78BFA" /><stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <path d="M 200 60 Q 250 60 280 100 Q 280 140 240 160 Q 220 170 200 170 Q 180 170 160 150 Q 140 120 150 90 Q 160 70 200 60 M 200 200 L 200 220" fill="none" stroke="url(#ctaQGrad)" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" filter="url(#ctaGlow)" opacity={0.9} />
      <circle cx="200" cy="235" r="14" fill="url(#ctaQGrad)" filter="url(#ctaGlow)" />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const angle = (i / 6) * Math.PI * 2 + frame * 0.02;
        const radius = 160;
        const x = 200 + radius * Math.cos(angle);
        const y = 140 + radius * 0.5 * Math.sin(angle);
        const chiliRot = angle + frame * 0.5;
        return (
          <g key={`orbit-${i}`} transform={`translate(${x} ${y}) rotate(${chiliRot * 180 / Math.PI}) scale(0.6)`}>
            <path d="M 0 -20 Q -15 0 0 40 Q 15 0 0 -20" fill="url(#ctaChiliGrad)" stroke={accent} strokeWidth="2" filter="url(#ctaGlow)" />
            <path d="M 0 -25 Q 5 -35 10 -30" fill="none" stroke={colors.good} strokeWidth="3" strokeLinecap="round" />
          </g>
        );
      })}
      <circle cx="200" cy="140" r={180 + 20 * Math.sin(frame / 1.5)} fill="none" stroke={accent} strokeWidth="3" opacity={0.3 + 0.2 * Math.sin(frame / 1.5)} strokeDasharray="20 10" strokeDashoffset={ringDashOffset} />
      {[1, 3, 5, 7, 10, 15].map((level) => {
        const angle = (level / 15) * Math.PI * 1.5 - Math.PI * 0.75;
        const radius = 130;
        const x = 200 + radius * Math.cos(angle);
        const y = 140 + radius * 0.5 * Math.sin(angle);
        return (
          <text key={`lvl-${level}`} x={x} y={y} fill={level >= 10 ? '#FBBF24' : level >= 5 ? '#A78BFA' : '#60A5FA'} fontSize={level >= 10 ? 20 : 16} fontFamily={FONT} fontWeight={level >= 10 ? 900 : 600} textAnchor="middle" opacity={0.8}>
            Lv.{level}
          </text>
        );
      })}
      <text x="200" y="340" fill={accent} fontSize="24" fontFamily={FONT} fontWeight="700" textAnchor="middle" opacity={popIn}>LEVEL BERAPA KAMU?</text>
      <text x="200" y="370" fill={colors.muted} fontSize="18" fontFamily={FONT} textAnchor="middle" opacity={popIn * 0.8}>Comment di bawah! 👇</text>
    </svg>
  );
};
