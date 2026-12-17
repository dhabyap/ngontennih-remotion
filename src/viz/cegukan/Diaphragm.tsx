import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const DiaphragmIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const inhale = Math.sin(frame / 7);
  const reveal = interpolate(progress, [0, 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const hit = Math.max(0, 1 - Math.abs((frame % 42) - 6) / 8);
  const y = 238 + inhale * 8 + hit * 16;
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <radialGradient id="lungGlow"><stop stopColor={`${accent}55`}/><stop offset="1" stopColor={`${accent}00`}/></radialGradient>
        <filter id="diaphragmGlow"><feGaussianBlur stdDeviation="7" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
      </defs>
      <circle cx="200" cy="190" r="150" fill="url(#lungGlow)" opacity={reveal}/>
      <path d="M193 82 C166 85 148 110 143 145 L131 211 Q128 238 157 246 Q185 251 194 221Z" fill={`${accent}22`} stroke={accent} strokeWidth="4" opacity={0.7 + inhale * 0.1}/>
      <path d="M207 82 C234 85 252 110 257 145 L269 211 Q272 238 243 246 Q215 251 206 221Z" fill={`${accent}22`} stroke={accent} strokeWidth="4" opacity={0.7 + inhale * 0.1}/>
      <path d={`M130 ${y} Q200 ${y - 25} 270 ${y}`} fill="none" stroke={accent} strokeWidth={12 + hit * 6} strokeLinecap="round" filter="url(#diaphragmGlow)"/>
      <path d="M130 270 Q200 253 270 270" fill="none" stroke="#263348" strokeWidth="3" strokeDasharray="7 9"/>
      <path d="M190 300 L190 270 M210 300 L210 270" stroke="#E9EFF8" strokeWidth="3" opacity={reveal}/>
      <g opacity={reveal}>
        <path d="M80 145 L115 145 M320 145 L285 145" stroke={accent} strokeWidth="3" strokeDasharray="6 7"/>
        <path d="M80 145 l10 -7 M80 145 l10 7 M320 145 l-10 -7 M320 145 l-10 7" stroke={accent} strokeWidth="3"/>
      </g>
      <text x="200" y="340" textAnchor="middle" fill={accent} fontSize="21" fontFamily={FONT} fontWeight="700">DIAFRAGMA: TARIK → KEJANG</text>
      {hit > 0.2 && <text x="200" y="66" textAnchor="middle" fill={accent} fontSize="36" fontFamily={FONT} fontWeight="900">HIK!</text>}
    </svg>
  );
};