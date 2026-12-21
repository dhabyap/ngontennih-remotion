import React from 'react';
import {alpha} from '../../theme/tokens';
import {FONT} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {HeadAnatomy} from './shared/HeadAnatomy';
import {SoundWave, DiagramLabel} from './shared/Kit';

// s07 — MIKROFON NGGAK PUNYA TENGKORAK
// Panel kiri: kamu (2 jalur). Panel kanan: mikrofon udara (1 jalur).

export const MicrophoneCompare: React.FC<IllustrationProps> = ({progress}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));
  
  // Improved: cubic easing for smoother panel entrance
  const humanP = 1 - Math.pow(1 - (progress - 0.1) / (0.4 - 0.1), 3); // 0.1-0.4 dtk
  const micP = 1 - Math.pow(1 - (progress - 0.35) / (0.6 - 0.35), 3); // 0.35-0.6 dtk
  const waveP = 1 - Math.pow(1 - (progress - 0.4) / (0.85 - 0.4), 3); // 0.4-0.85 dtk
  const boneOnHuman = 1 - Math.pow(1 - (progress - 0.5) / (0.8 - 0.5), 3); // 0.5-0.8 dtk

  const airPath = 'M 250 560 C 420 640 600 640 760 560';
  const micPath = 'M 800 560 C 900 600 960 600 1020 580';

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* panel kiri: KAMU */}
      <div style={{position: 'absolute', top: 110, left: 20, width: 460, padding: 18, borderRadius: 20, background: 'rgba(17,27,46,0.9)', border: `3px solid ${alpha(suaraColors.air, 0.7)}`, opacity: humanP}}>
        <div style={{fontSize: 28, fontWeight: 900, color: suaraColors.airSoft, textAlign: 'center'}}>KAMU</div>
        <div style={{transform: 'scale(0.8)', transformOrigin: 'top center', marginTop: 6}}>
          <HeadAnatomy skinOpacity={1} boneOpacity={0.5} vocal={0.8} air={0.7} bone={0.6 * boneOnHuman} view="side" />
        </div>
        <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 22, fontWeight: 800, color: '#FFFFFF', marginTop: 8}}>
          <span style={{color: suaraColors.air}}>udara ✓</span>
          <span style={{color: suaraColors.bone}}>tulang ✓</span>
        </div>
        <div style={{fontSize: 26, fontWeight: 900, color: '#FFFFFF', textAlign: 'center', marginTop: 10}}>2 jalur</div>
      </div>

      {/* panel kanan: MIKROFON */}
      <div style={{position: 'absolute', top: 110, right: 20, width: 460, padding: 18, borderRadius: 20, background: 'rgba(17,27,46,0.9)', border: `3px solid ${alpha(suaraColors.bass, 0.7)}`, opacity: micP}}>
        <div style={{fontSize: 28, fontWeight: 900, color: suaraColors.bass, textAlign: 'center'}}>MIKROFON</div>
        <div style={{display: 'flex', justifyContent: 'center', gap: 20, marginTop: 10}}>
          <svg viewBox="0 0 200 240" width={150} height={180}>
            <rect x="70" y="20" width="60" height="110" rx="30" fill={alpha(suaraColors.bass, 0.2)} stroke={suaraColors.bass} strokeWidth={4} />
            {Array.from({length: 8}).map((_, i) => (
              <line key={i} x1={76} y1={40 + i * 12} x2={124} y2={40 + i * 12} stroke={suaraColors.bass} strokeWidth={3} opacity={0.85} />
            ))}
            <rect x="92" y="130" width="16" height="50" fill={suaraColors.bass} opacity={0.85} />
            <rect x="60" y="180" width="80" height="14" rx="7" fill={suaraColors.bass} opacity={0.85} />
            <circle cx="150" cy="120" r="10" fill={waveP > 0.5 ? suaraColors.success : suaraColors.muted} />
          </svg>
        </div>
        <div style={{fontSize: 22, fontWeight: 800, color: '#FFFFFF', textAlign: 'center'}}>udara ✓</div>
        <div style={{fontSize: 26, fontWeight: 900, color: suaraColors.muted, textAlign: 'center', marginTop: 8}}>1 jalur</div>
      </div>

      {/* gelombang ke udara */}
      <div style={{position: 'absolute', inset: 0}}>
        <SoundWave path={airPath} progress={waveP} color={suaraColors.air} count={4} />
      </div>

      {/* label jalur */}
      <svg viewBox="0 0 1000 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet">
        <DiagramLabel text="tulang" tx={620} ty={600} lx={420} ly={740} color={suaraColors.bone} progress={boneOnHuman} fontSize={28} />
        <text x={500} y={90} fontSize={38} fontWeight={900} fill="#FFFFFF" textAnchor="middle" fontFamily={FONT} opacity={0.9}>
          MIKROFON TANPA TENGKORAK
        </text>
      </svg>

      <div style={{position: 'absolute', bottom: 40, left: 40, right: 40, textAlign: 'center', fontSize: 24, fontWeight: 800, color: suaraColors.muted}}>
        getaran internal tidak ikut terekam
      </div>
    </div>
  );
};
