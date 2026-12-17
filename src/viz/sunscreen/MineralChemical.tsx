import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../../theme/tokens';

type Props = {progress: number; accent: string};

export const MineralChemicalIllustration: React.FC<Props> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const p = interpolate(progress, [0.08, 0.75], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const pulse = 1 + 0.03 * Math.sin(frame / 6);

  return (
    <svg viewBox="0 0 400 400" width="100%" height="100%" style={{display: 'block', transform: `scale(${pulse})`, transformOrigin: 'center'}}>
      <defs>
        <filter id="mcGlow" x="-50%" y="-50%" width="200%" height="200%">
          <feGaussianBlur stdDeviation="5" result="b" />
          <feMerge>
            <feMergeNode in="b" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      <rect x="76" y="120" width="120" height="190" rx="24" fill={`${accent}1A`} stroke={accent} strokeWidth="5" filter="url(#mcGlow)" opacity={p} />
      <rect x="204" y="120" width="120" height="190" rx="24" fill={`${accent}14`} stroke={accent} strokeWidth="5" filter="url(#mcGlow)" opacity={p} />
      <line x1="200" y1="120" x2="200" y2="310" stroke={accent} strokeWidth="3" strokeDasharray="6 8" opacity={p} />

      <text x="136" y="160" fill={accent} fontSize="19" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={p}>
        MINERAL
      </text>
      <text x="264" y="160" fill={accent} fontSize="19" fontFamily={FONT} fontWeight="900" textAnchor="middle" opacity={p}>
        KIMIA
      </text>

      <text x="136" y="210" fill="#FFFFFF" fontSize="15" fontFamily={FONT} fontWeight="700" textAnchor="middle" opacity={p}>
        ZnO / TiO2
      </text>
      <text x="264" y="210" fill="#FFFFFF" fontSize="15" fontFamily={FONT} fontWeight="700" textAnchor="middle" opacity={p}>
        AVOBENZONE
      </text>

      <text x="200" y="352" fill={accent} fontSize="16" fontFamily={FONT} fontWeight="700" textAnchor="middle">
        TUMBAL vs SERAP
      </text>
    </svg>
  );
};