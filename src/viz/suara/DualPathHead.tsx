import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {alpha} from '../../theme/tokens';
import {FONT} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {HeadAnatomy} from './shared/HeadAnatomy';
import {SoundWave, TravelingPulse, DiagramLabel} from './shared/Kit';

// s03 — ADA DUA JALUR! (hero illustration episode)
// Jalur udara (cyan) keluar dari mulut melintasi telinga; jalur tulang (ungu)
// merambat di dalam kepala ke koklea. Koklea adalah titik tujuan bersama.

export const DualPathHead: React.FC<IllustrationProps> = ({progress, accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const draw = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));
// Cubic eased version for smoother hero animation
const drawEasy = (from: number, to: number) => Math.max(0, Math.min(1, 1 - Math.pow(1 - (progress - from) / (to - from), 3)));

const skullP = drawEasy(0.1, 0.25);
  const skinP = drawEasy(0, 0.12);
  const vocalP = drawEasy(0.3, 0.45);
  const airP = drawEasy(0.4, 0.6);
  const boneP = drawEasy(0.55, 0.75);
  const pulseAir = drawEasy(0.6, 0.92);
  const pulseBone = drawEasy(0.62, 0.9);
  const two = drawEasy(0.82, 0.95);

  const airPath = 'M 620 540 C 760 620 900 620 1000 560';
  const bonePath = 'M 600 600 C 700 600 760 520 720 470';

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', inset: 0, opacity: 0.98}}>
        <HeadAnatomy
          skinOpacity={0.9 + 0.1 * skinP}
          boneOpacity={0.25 + 0.65 * skullP}
          vocal={0.5 + 0.5 * vocalP}
          air={0.35 + 0.65 * airP}
          bone={0.35 + 0.65 * boneP}
          view="side"
        />
      </div>

      {/* jalur udara: luar kepala, warna cyan */}
      <div style={{position: 'absolute', inset: 0}}>
        <SoundWave path={airPath} progress={pulseAir} color={suaraColors.air} count={3} />
      </div>

      {/* jalur tulang: di dalam kepala, warna ungu */}
      <div style={{position: 'absolute', inset: 0}}>
        <TravelingPulse path={bonePath} progress={pulseBone} color={suaraColors.bone} width={10} />
      </div>

      {/* label koklea */}
      <div style={{position: 'absolute', left: 0, right: 0, top: 0, bottom: 0}}>
        <svg viewBox="0 0 1000 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
          <DiagramLabel text="KOKLEA" tx={720} ty={470} lx={860} ly={360} color={suaraColors.boneSoft} progress={boneP} fontSize={34} />
          <DiagramLabel text="JALUR UDARA" tx={760} ty={600} lx={760} ly={720} color={suaraColors.air} progress={airP} fontSize={32} />
          <DiagramLabel text="JALUR TULANG" tx={640} ty={600} lx={300} ly={700} color={suaraColors.bone} progress={boneP} fontSize={32} />
        </svg>
      </div>

      {/* angka 2 */}
      <div
        style={{
          position: 'absolute',
          top: 120,
          left: 60,
          width: 200,
          textAlign: 'center',
          opacity: two,
          transform: `scale(${0.6 + 0.4 * two})`,
        }}
      >
        <div style={{fontSize: 180, fontWeight: 900, lineHeight: 0.9, color: '#FFFFFF', textShadow: `0 0 40px ${alpha(suaraColors.air, 0.4)}`}}>2</div>
        <div style={{fontSize: 34, fontWeight: 900, letterSpacing: 3, color: suaraColors.muted}}>JALUR</div>
      </div>

      <div style={{position: 'absolute', top: 40, right: 40, fontSize: 26, fontWeight: 900, color: '#FFFFFF', opacity: 0.9}}>
        ADA DUA JALUR!
      </div>
      <div style={{position: 'absolute', bottom: 40, left: 40, right: 40, textAlign: 'center', fontSize: 26, fontWeight: 800, color: suaraColors.muted}}>
        lewat udara + lewat tulang, sekaligus
      </div>
    </div>
  );
};
