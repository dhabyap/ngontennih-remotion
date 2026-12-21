import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {colors, FONT} from '../../theme/tokens';
import {HIK_CYCLE} from './timing';

type Props = {progress: number; accent: string};

export const DiaphragmIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const reveal = interpolate(progress, [0.02, 0.2], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const settle = interpolate(progress, [0.65, 0.9], [1, 0.7], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const easeCycle = (value: number) => value * value * (3 - 2 * value);
  const cycleFrames = HIK_CYCLE;
  const cycle = frame % cycleFrames;
  const inhaleRaw = interpolate(cycle, [0, 28, 48, 96], [0, 1, 0.4, 0], {extrapolateRight: 'clamp'});
  const inhale = easeCycle(inhaleRaw);
  const spasmRaw = interpolate(cycle, [34, 40, 46, 53], [0, 1, 0.35, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const spasm = easeCycle(spasmRaw);
  const closureRaw = interpolate(cycle, [42, 47, 54, 59], [0, 1, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const closure = easeCycle(closureRaw);
  const y = 226 + inhale * 14 + spasm * 18 + settle * 4;
  const lungScale = 1 + inhale * 0.065 - spasm * 0.022;
  const pulse = spasm * 0.045;
  const lineReveal = interpolate(progress, [0.03, 0.18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const revealMask = `inset(0 ${Math.round((1 - lineReveal) * 100)}% 0 0)`;
  const airInRaw = interpolate(cycle, [3, 28, 38], [0, 1, 0], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const airIn = easeCycle(airInRaw);
  const hicLabel = cycle >= 43 && cycle <= 62;
  const breathCaption = cycle < 34 ? 'NAPAS MASUK' : cycle < 43 ? 'DIAFRAGMA KEJANG' : 'PITA SUARA MENUTUP';
  const spasmRing = Math.max(0, spasm - 0.45) / 0.55;
  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <radialGradient id="lungGlow"><stop stopColor={`${accent}35`}/><stop offset="1" stopColor={`${accent}00`}/></radialGradient>
        <filter id="diaphragmGlow" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="4" result="blur"/><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
        <marker id="airArrow" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto"><path d="M0 0 L8 4 L0 8Z" fill={accent}/></marker>
      </defs>
      <circle cx="200" cy="190" r="150" fill="url(#lungGlow)" opacity={reveal * (0.85 + 0.15 * settle)}/>
      {spasmRing > 0 && (
        <circle
          cx="200"
          cy="210"
          r={92 + spasmRing * 42}
          fill="none"
          stroke={accent}
          strokeWidth={2 + spasmRing * 2}
          opacity={spasmRing * 0.42}
        />
      )}
      <g transform={`translate(200 160) scale(${lungScale + pulse}) translate(-200 -160)`}>
        <path d="M193 82 C166 85 148 110 143 145 L131 211 Q128 238 157 246 Q185 251 194 221Z" fill={`${accent}16`} stroke={accent} strokeWidth="3" opacity={0.8} />
        <path d="M207 82 C234 85 252 110 257 145 L269 211 Q272 238 243 246 Q215 251 206 221Z" fill={`${accent}16`} stroke={accent} strokeWidth="3" opacity={0.8} />
        <path d={`M130 ${y} Q200 ${y - 27 - spasm * 8} 270 ${y}`} fill="none" stroke={accent} strokeWidth={9 + spasm * 6} strokeLinecap="round" filter="url(#diaphragmGlow)" />
        <path d="M143 260 Q200 245 257 260" fill="none" stroke="#718096" strokeWidth="2" strokeDasharray="5 7" opacity="0.7"/>
      </g>
      <path d="M200 30 L200 81" stroke={accent} strokeWidth="4" strokeDasharray="8 7" markerEnd="url(#airArrow)" opacity={airIn * lineReveal}/>
      <path d="M200 80 L200 120" stroke={accent} strokeWidth="4" strokeDasharray="8 7" markerEnd="url(#airArrow)" opacity={airIn * lineReveal}/>
      <g opacity={lineReveal}>
        <path d="M95 147 L129 147 M305 147 L271 147" stroke={accent} strokeWidth="3" markerEnd="url(#airArrow)" opacity={airIn}/>
        <path d="M180 300 Q200 282 220 300" fill="none" stroke={accent} strokeWidth={5 + closure * 2} strokeLinecap="round" />
        <path d={closure > 0.1 ? `M184 300 L200 ${300 - closure * 8} L216 300` : 'M184 300 Q200 285 216 300'} fill="none" stroke={colors.ink} strokeWidth="4" strokeLinecap="round"/>
      </g>
      <g style={{clipPath: revealMask}}>
        <text x="200" y="344" textAnchor="middle" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="800">{breathCaption}</text>
        {hicLabel && <g>
          <text x="200" y="55" textAnchor="middle" fill={colors.ink} fontSize="40" fontFamily={FONT} fontWeight="900">HIK!</text>
          <path d="M159 67 L181 73 M241 67 L219 73" stroke={accent} strokeWidth="3" strokeLinecap="round"/>
        </g>}
        <text x="200" y="375" textAnchor="middle" fill={colors.muted} fontSize="13" fontFamily={FONT} fontWeight="600">DIAFRAGMA → ALIRAN UDARA → PITA SUARA</text>
      </g>
      <rect x="68" y="102" width={264 * reveal} height="2" fill={accent} opacity="0.55" />
      {closure > 0.05 && [0, 1, 2, 3, 4, 5].map((i) => {
        const ang = (-150 + i * 60) * (Math.PI / 180);
        const dist = 36 + (1 - closure) * 46;
        return <circle key={`puff-${i}`} cx={200 + Math.cos(ang) * dist * 1.5} cy={300 + Math.sin(ang) * dist * 0.5 - 20} r={3 + closure * 3} fill={accent} opacity={closure * 0.7} />;
      })}
      {spasm > 0.65 && <path d={`M112 ${y + 8} Q200 ${y + 40} 288 ${y + 8}`} fill="none" stroke={accent} strokeWidth="2" strokeDasharray="4 6" opacity={spasm * 0.7} />}
    </svg>
  );
};