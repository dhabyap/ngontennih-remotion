import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

const Block: React.FC<{x: number; y: number; delay: number; label: string; p: number; accent: string}> = ({x, y, delay, label, p, accent}) => {
  const local = interpolate(p, [delay, delay + 0.45], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const s = 0.6 + 0.4 * local;
  return (
    <g opacity={local} transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 -18 L22 -6 V18 L0 30 L-22 18 V-6 Z" fill={`${accent}26`} stroke={accent} strokeWidth="4" strokeLinejoin="round" />
      <path d="M-22 18 V42 L0 52 L22 42 V18" fill={`${accent}14`} stroke={accent} strokeWidth="4" strokeLinejoin="round" />
      <text x="0" y="8" fill={accent} fontSize="20" fontFamily={FONT} fontWeight="800" textAnchor="middle">
        {label}
      </text>
    </g>
  );
};

export const CryptoBlockchainIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.05, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.03 * Math.sin(frame / 5);
  const y = 190;

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <linearGradient id="cbLine" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0%" stopColor={accent} stopOpacity="0" />
          <stop offset="50%" stopColor={accent} />
          <stop offset="100%" stopColor={accent} stopOpacity="0" />
        </linearGradient>
      </defs>

      {[0, 1, 2].map((i) => (
        <line
          key={i}
          x1={108 + i * 76}
          y1={y}
          x2={150 + i * 76}
          y2={y}
          stroke="url(#cbLine)"
          strokeWidth="5"
          strokeDasharray="4 8"
          pathLength={1}
          strokeDashoffset={1 - interpolate(p, [i * 0.2, i * 0.2 + 0.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})}
        />
      ))}

      <Block x={74} y={y - 14} delay={0.05} label="A" p={p} accent={accent} />
      <Block x={150} y={y - 14} delay={0.25} label="B" p={p} accent={accent} />
      <Block x={226} y={y - 14} delay={0.45} label="C" p={p} accent={accent} />
      <Block x={302} y={y - 14} delay={0.65} label="D" p={p} accent={accent} />

      <text x="200" y="345" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        BUKU BESAR DIGITAL
      </text>
    </svg>
  );
};