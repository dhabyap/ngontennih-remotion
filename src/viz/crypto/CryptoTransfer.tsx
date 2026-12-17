import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const CryptoTransferIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.05, 0.8], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.04 * Math.sin(frame / 5);

  const nodes = [
    {cx: 104, cy: 200, label: 'A'},
    {cx: 296, cy: 200, label: 'B'},
  ];

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <marker id="ctArrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto">
          <path d="M0 0 L10 5 L0 10 Z" fill={accent} />
        </marker>
        <filter id="ctGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <line
        x1="132" y1="200" x2="268" y2="200"
        stroke={accent} strokeWidth="5" strokeDasharray="8 10"
        pathLength={1}
        strokeDashoffset={1 - p}
        markerEnd="url(#ctArrow)"
        filter="url(#ctGlow)"
      />

      {nodes.map((n) => (
        <g key={n.label} opacity={p}>
          <circle cx={n.cx} cy={n.cy} r="42" fill={`${accent}1A`} stroke={accent} strokeWidth="5" />
          <text x={n.cx} y={n.cy + 8} fill={accent} fontSize="28" fontFamily={FONT} fontWeight="900" textAnchor="middle">
            {n.label}
          </text>
        </g>
      ))}

      {Array.from({length: 7}).map((_, i) => {
        const t = (p * 1.4 + i * 0.13) % 1;
        const x = 132 + t * 136;
        const y = 200 + Math.sin(t * Math.PI) * -36;
        return <circle key={i} cx={x} cy={y} r="4" fill={accent} opacity={0.8 * (1 - t)} />;
      })}

      <text x="200" y="320" fill={accent} fontSize="17" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        LANGSUNG, TANPA BANK
      </text>
    </svg>
  );
};