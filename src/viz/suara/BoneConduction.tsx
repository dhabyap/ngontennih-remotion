import React from 'react';
import {alpha} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {HeadAnatomy} from './shared/HeadAnatomy';
import {SoundWave, TravelingPulse, DiagramLabel} from './shared/Kit';

// s05 — TULANG JUGA MENGHANTARKAN SUARA (bone conduction)
// X-ray reveal: kulit jadi transparan, tengkorak & jaringan muncul, getaran merambat.

export const BoneConduction: React.FC<IllustrationProps> = ({progress}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));
  
  // Improved: cubic easing for smoother x-ray reveal
  const zoomOut = p(0, 0.12);
  const skullP = 1 - Math.pow(1 - (progress - 0.15) / (0.4 - 0.15), 3); // cubic eased
  const vocalP = p(0.35, 0.55);
  const travelP = p(0.5, 0.9);
  const cochleaP = p(0.75, 1);
  const drumP = p(0.2, 0.5);

  const bonePath = 'M 600 600 C 700 600 760 520 720 470';
  const vibratoPath = 'M 620 620 C 760 680 900 660 1000 600';

  return (
    <div style={{position: 'absolute', inset: 0, transform: `scale(${1 + 0.06 * (1 - zoomOut)})`}}>
      <HeadAnatomy skinOpacity={0.06 + 0.88 * skullP} boneOpacity={0.9} vocal={vocalP} air={0.1} bone={travelP} view="side" />

      <div style={{position: 'absolute', inset: 0}}>
        <SoundWave path={vibratoPath} progress={travelP} color={suaraColors.bone} count={2} />
        <TravelingPulse path={bonePath} progress={travelP} color={suaraColors.boneSoft} width={12} />
      </div>

      <svg viewBox="0 0 1000 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <DiagramLabel text="X-RAY" tx={800} ty={200} lx={860} ly={120} color={suaraColors.boneSoft} progress={skullP} fontSize={30} />
        <DiagramLabel text="KOKLEA" tx={720} ty={470} lx={880} ly={330} color={suaraColors.boneSoft} progress={cochleaP} fontSize={34} />
        <DiagramLabel text="PITA SUARA" tx={560} ty={520} lx={380} ly={380} color={suaraColors.boneSoft} progress={vocalP} fontSize={30} />
        <text x={500} y={120} fontSize={38} fontWeight={900} fill={suaraColors.boneSoft} textAnchor="middle" fontFamily="Inter, system-ui, sans-serif" opacity={0.9}>
          GETARAN LEWAT TULANG KEPALA
        </text>
      </svg>

      <div style={{position: 'absolute', bottom: 40, left: 40, right: 40, textAlign: 'center', fontSize: 26, fontWeight: 800, color: suaraColors.muted}}>
        bukan taburan, tapi merambat lewat struktur
      </div>
    </div>
  );
};
