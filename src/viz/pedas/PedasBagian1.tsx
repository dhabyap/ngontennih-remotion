import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const PedasBagian1Illustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const signalProgress = interpolate(progress, [0.1, 0.6], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const receptorPulse = 1 + 0.15 * Math.sin(frame / 2);
  const showBrain = progress > 0.3;
  const tonguePath = 'M 100 250 Q 200 180 300 250 Q 250 300 200 340 Q 150 300 100 250';
  const nervePath = 'M 200 250 Q 200 200 200 140 Q 250 100 300 80';
  const receptors = [
    {x: 140, y: 260}, {x: 180, y: 240}, {x: 220, y: 240}, {x: 260, y: 260},
    {x: 150, y: 290}, {x: 200, y: 280}, {x: 250, y: 290},
  ];
  const nervePoints: [number, number][] = [
    [200, 250], [200, 220], [200, 190], [200, 160], [200, 130],
    [220, 110], [240, 100], [270, 90], [300, 80],
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block'}}>
      <defs>
        <filter id="signalGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="4" result="b" /><feMerge><feMergeNode in="b" /><feMergeNode in="SourceGraphic" /></feMerge>
        </filter>
        <linearGradient id="tongueGrad" x1="0%" y1="0%" x2="0%" y2="100%">
          <stop offset="0%" stopColor="#FF6B6B" /><stop offset="100%" stopColor="#E84393" />
        </linearGradient>
      </defs>
      <path d={tonguePath} fill="url(#tongueGrad)" stroke="#C0392B" strokeWidth="3" opacity="0.9" />
      <g opacity="0.3">
        {Array.from({length: 30}).map((_, i) => (
          <circle key={`bud-${i}`} cx={120 + (i % 10) * 18} cy={240 + Math.floor(i / 10) * 25} r={3} fill="#FF6B6B" opacity="0.4" />
        ))}
      </g>
      <g>
        {receptors.map((r, i) => (
          <g key={`receptor-${i}`} transform={`translate(${r.x} ${r.y}) scale(${receptorPulse})`}>
            <circle r={12} fill={accent} opacity={0.3 * signalProgress} filter="url(#signalGlow)" />
            <circle r={8} fill={accent} opacity={0.6 * signalProgress} />
            <circle r={4} fill="#FFF" opacity={0.9 * signalProgress} />
          </g>
        ))}
        <g opacity={signalProgress}>
          <line x1="200" y1="280" x2="318" y2="300" stroke="#94A3B8" strokeWidth="2" />
          <circle cx="200" cy="280" r="3" fill="#94A3B8" />
          <text x="324" y="306" fill={accent} fontSize="20" fontFamily={FONT} fontWeight="700" textAnchor="start">TRPV1</text>
        </g>
      </g>
      <g opacity={signalProgress}>
        <path d={nervePath} fill="none" stroke="#64748B" strokeWidth="8" strokeLinecap="round" opacity="0.3" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <rect key={`myelin-${i}`} x={196} y={120 + i * 18} width={8} height={12} rx={2} fill="#FFF" opacity="0.6" />
        ))}
        {[0, 1, 2].map((wave) => {
          const t = ((frame / 15 + wave / 3) % 1) * signalProgress;
          const idx = Math.min(Math.floor(t * (nervePoints.length - 1)), nervePoints.length - 2);
          const nextIdx = idx + 1;
          const localT = (t * (nervePoints.length - 1)) % 1;
          const x = nervePoints[idx][0] + (nervePoints[nextIdx][0] - nervePoints[idx][0]) * localT;
          const y = nervePoints[idx][1] + (nervePoints[nextIdx][1] - nervePoints[idx][1]) * localT;
          return (
            <g key={`wave-${wave}`} filter="url(#signalGlow)">
              <circle cx={x} cy={y} r={10} fill={accent} opacity={0.8} />
              <circle cx={x} cy={y} r={16} fill="none" stroke={accent} strokeWidth="2" opacity="0.5" />
            </g>
          );
        })}
      </g>
      {showBrain && (
        <g opacity={interpolate(progress, [0.3, 0.5], [0, 1], {extrapolateLeft: 'clamp'})}>
          <ellipse cx="300" cy="80" rx="45" ry="35" fill="#1E293B" stroke="#A78BFA" strokeWidth="3" />
          <ellipse cx="280" cy="75" rx="15" ry="10" fill="#A78BFA" opacity="0.3" />
          <ellipse cx="320" cy="75" rx="15" ry="10" fill="#A78BFA" opacity="0.3" />
          <circle cx="300" cy="80" r={20 + 15 * Math.sin(frame / 1.5)} fill="none" stroke={accent} strokeWidth={3} opacity={0.5 + 0.3 * Math.sin(frame / 1.5)} filter="url(#signalGlow)" />
          <text x="300" y="130" fill={accent} fontSize="18" fontFamily={FONT} fontWeight="700" textAnchor="middle">"KEBAKARAN!"</text>
        </g>
      )}
      <text x="200" y="370" fill={accent} fontSize="22" fontFamily={FONT} fontWeight="600" textAnchor="middle">capsaicin → TRPV1 → sinyal "panas" ke otak</text>
    </svg>
  );
};
