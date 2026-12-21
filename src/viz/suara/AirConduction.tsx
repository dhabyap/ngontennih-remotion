import React from 'react';
import {alpha} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {HeadAnatomy} from './shared/HeadAnatomy';
import {SoundWave, DiagramLabel} from './shared/Kit';

// s04 — JALUR UDARA (air conduction)
// Fokus: gelombang keluar dari mulut, masuk saluran telinga, gendang telinga bergetar.

export const AirConduction: React.FC<IllustrationProps> = ({progress}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));
  
  // Improved: cubic easing for smoother wave entrance
  const boneP = p(0, 0.12); // jalur tulang meredup di awal
  const skinP = 1;
  const vocalP = p(0.05, 0.2);
  // Cubic eased wave progression for more natural flow
  const waveP = 1 - Math.pow(1 - (progress - 0.12) / (0.6 - 0.12), 3);
  const earP = p(0.45, 0.75);
  const drumP = p(0.6, 0.9);
  const cochleaP = p(0.78, 1);

  const airPath = 'M 620 540 C 760 620 900 620 1000 560';
  const innerPath = 'M 1000 560 C 860 620 760 640 660 600';

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <HeadAnatomy skinOpacity={skinP} boneOpacity={0.08 + 0.15 * boneP} vocal={vocalP} air={waveP} bone={0} view="side" />

      <div style={{position: 'absolute', inset: 0}}>
        <SoundWave path={airPath} progress={waveP} color={suaraColors.air} count={4} />
        <SoundWave path={innerPath} progress={waveP * 0.8} color={suaraColors.airSoft} count={3} />
      </div>

      <svg viewBox="0 0 1000 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <DiagramLabel text="GENDANG TELINGA" tx={760} ty={610} lx={700} ly={740} color={suaraColors.airSoft} progress={drumP} fontSize={32} />
        <DiagramLabel text="KOKLEA" tx={720} ty={470} lx={860} ly={300} color={suaraColors.airSoft} progress={cochleaP} fontSize={34} />
        <text
          x={500}
          y={120}
          fontSize={40}
          fontWeight={900}
          fill={suaraColors.airSoft}
          textAnchor="middle"
          fontFamily="Inter, system-ui, sans-serif"
          opacity={0.9 * earP}
        >
          GELOMBANG MULUT → TELINGA
        </text>
      </svg>

      <div style={{position: 'absolute', bottom: 40, left: 40, right: 40, textAlign: 'center', fontSize: 26, fontWeight: 800, color: suaraColors.muted}}>
        jalur udara: 1 dari 2 jalur
      </div>
    </div>
  );
};
