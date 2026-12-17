import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const PedasBagian3Illustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const graphProgress = interpolate(progress, [0.1, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.03 * Math.sin(frame / 4);

  const basePoints = [
    {x: 0, y: 1}, {x: 1, y: 2}, {x: 2, y: 4}, {x: 3, y: 6}, {x: 4, y: 8}, {x: 5, y: 10},
  ];
  const dopaminePoints = [{x: 0, y: 10}, {x: 1, y: 9}, {x: 2, y: 7}, {x: 3, y: 5}, {x: 4, y: 4}, {x: 5, y: 3}];
  const mapX = (x: number) => 60 + x * 56;
  const mapY = (y: number) => 300 - y * 22;
  // SMIL replacement: r=10;18;10 per-point pulse → frame-based
  const pointPulseR = (i: number) => 14 + 4 * Math.sin(frame / 15 + i * 0.4);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <filter id="graphGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="toleranceGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor={colors.good} /><stop offset="50%" stopColor={accent} /><stop offset="100%" stopColor={colors.bad} />
        </linearGradient>
        <linearGradient id="dopamineGrad" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#A78BFA" /><stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <g stroke="#1E293B" strokeWidth="1" opacity="0.5">
        {[0, 1, 2, 3, 4, 5].map((i) => (
          <line key={`v-${i}`} x1={mapX(i)} y1={60} x2={mapX(i)} y2={310} strokeDasharray="4 4" />
        ))}
        {[2, 4, 6, 8, 10].map((i) => (
          <line key={`h-${i}`} x1={60} y1={mapY(i)} x2={340} y2={mapY(i)} strokeDasharray="4 4" />
        ))}
      </g>
      <g stroke="#475569" strokeWidth="2">
        <line x1={60} y1={60} x2={60} y2={310} />
        <line x1={60} y1={310} x2={340} y2={310} />
        {[2, 4, 6, 8, 10].map((i) => (
          <text key={`yl-${i}`} x={45} y={mapY(i) + 5} fill="#94A3B8" fontSize="14" fontFamily={FONT} textAnchor="end">{i}</text>
        ))}
        {basePoints.map((p, i) => (
          <text key={`xl-${i}`} x={mapX(p.x)} y={330} fill="#94A3B8" fontSize="13" fontFamily={FONT} textAnchor="middle">
            {['0', '1', '3', '6', '9', '12'][i]}
          </text>
        ))}
        <text x={200} y={352} fill="#64748B" fontSize="12" fontFamily={FONT} textAnchor="middle">bulan</text>
      </g>
      <g opacity={graphProgress} filter="url(#graphGlow)">
        <path
          d={`M ${basePoints.map((p, i) => {
            const x = mapX(p.x);
            const y = mapY(p.y * graphProgress);
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          }).join(' ')}`}
          fill="none"
          stroke="url(#toleranceGrad)"
          strokeWidth={4}
          strokeLinecap="round"
          strokeLinejoin="round"
          pathLength={1}
          strokeDasharray={1}
          strokeDashoffset={1 - graphProgress}
        />
        {basePoints.map((p, i) => {
          const show = graphProgress > i / basePoints.length;
          const x = mapX(p.x);
          const y = mapY(p.y * graphProgress);
          return (
            <g key={`pt-${i}`} opacity={show ? 1 : 0}>
              <circle cx={x} cy={y} r={8} fill="url(#toleranceGrad)" stroke={colors.bg} strokeWidth="3" />
              <circle cx={x} cy={y} r={pointPulseR(i)} fill="none" stroke={accent} strokeWidth="2" opacity="0.5" />
            </g>
          );
        })}
      </g>
      <g opacity={graphProgress * 0.8} filter="url(#graphGlow)">
        <path
          d={`M ${dopaminePoints.map((p, i) => {
            const x = mapX(p.x);
            const y = mapY(p.y * (1 - graphProgress * 0.5) + 3 * graphProgress * 0.5);
            return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
          }).join(' ')}`}
          fill="none"
          stroke="url(#dopamineGrad)"
          strokeWidth={3}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeDasharray="8 6"
          opacity={0.7}
          pathLength={1}
          strokeDashoffset={1 - graphProgress}
        />
      </g>
      <g opacity={graphProgress}>
        <g transform="translate(60, 40)">
          <line x1={0} y1={0} x2={30} y2={0} stroke="url(#toleranceGrad)" strokeWidth={4} />
          <text x={40} y={5} fill="#E2E8F0" fontSize="16" fontFamily={FONT}>Toleransi Capsaicin ↑</text>
        </g>
        <g transform="translate(60, 65)">
          <line x1={0} y1={0} x2={30} y2={0} stroke="url(#dopamineGrad)" strokeWidth={3} strokeDasharray="8 6" />
          <text x={40} y={5} fill="#E2E8F0" fontSize="16" fontFamily={FONT}>Respons Dopamine ↘</text>
        </g>
      </g>
      {graphProgress > 0.7 && (
        <g filter="url(#graphGlow)">
          <rect x={mapX(4)} y={60} width={mapX(5) - mapX(4)} height={250} fill={colors.bad} opacity="0.1" />
          <text x={mapX(4.5)} y={100} fill={colors.bad} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">ZONA GASTRITIS</text>
          <text x={mapX(4.5)} y={125} fill={colors.bad} fontSize="14" fontFamily={FONT} textAnchor="middle" opacity="0.8">Risiko tinggi</text>
        </g>
      )}
      <text x="200" y="378" fill={accent} fontSize="16" fontFamily={FONT} fontWeight="600" textAnchor="middle">makin sering → toleransi naik</text>
    </svg>
  );
};
