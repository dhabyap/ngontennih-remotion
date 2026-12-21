import React from 'react';
import {useCurrentFrame, useVideoConfig} from 'remotion';
import {alpha} from '../../theme/tokens';
import {FONT} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {HeadAnatomy} from './shared/HeadAnatomy';
import {Waveform} from './shared/Kit';

// s02 — SATU SUARA, DUA VERSI
// Panel kiri: yang kamu dengar (udara + tulang, waveform penuh & penuh).
// Panel kanan: hasil rekaman (mikrofon hanya menangkap udara, waveform ramping).

export const VoiceComparison: React.FC<IllustrationProps> = ({progress, accent, beatId}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const leftIn = progress < 0 ? 0 : progress > 0.25 ? 1 : progress / 0.25; // improved ease-in
  const rightIn = progress < 0.2 ? 0 : progress > 0.5 ? 1 : (progress - 0.2) / 0.3; // same range, slightly refined
  const split = progress < 0.1 ? 0 : progress > 0.45 ? 1 : (progress - 0.1) / 0.35; // widened range slightly
  const change = progress < 0.55 ? 0 : progress > 0.85 ? 1 : (progress - 0.55) / 0.3; // extended end for smoother tail

  return (
    <div style={{position: 'absolute', inset: 0}}>
      {/* kepala samping (sumber suara) di tengah atas */}
      <div style={{position: 'absolute', top: 40, left: '50%', transform: 'translateX(-50%)', width: 380, height: 400, opacity: 0.9}}>
        <HeadAnatomy view="side" skinOpacity={0.95} boneOpacity={0.6} vocal={0.6} air={0.7} bone={0.5} />
      </div>

      {/* panel kiri: YANG KAMU DENGAR */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          left: 40,
          width: 420,
          padding: 22,
          borderRadius: 20,
          background: 'rgba(17,27,46,0.9)',
          border: `3px solid ${alpha(suaraColors.air, 0.8)}`,
          opacity: leftIn,
          transform: `translateX(${(1 - Math.min(1, leftIn * 1.4)) * 80}px)`,
        }}
      >
        <div style={{fontSize: 26, fontWeight: 900, color: suaraColors.airSoft, letterSpacing: 1}}>YANG KAMU DENGAR</div>
        <div style={{fontSize: 19, fontWeight: 700, color: suaraColors.muted, marginTop: 6}}>udara + tulang</div>
        <div style={{marginTop: 16}}>
          <Waveform progress={1} color={suaraColors.air} width={360} height={120} bars={34} seed="s02-left" frame={frame} fps={fps} />
        </div>
        <div style={{fontSize: 22, fontWeight: 800, color: '#FFFFFF', marginTop: 12}}>lebih penuh</div>
      </div>

      {/* panel kanan: HASIL REKAMAN */}
      <div
        style={{
          position: 'absolute',
          top: 470,
          right: 40,
          width: 420,
          padding: 22,
          borderRadius: 20,
          background: 'rgba(17,27,46,0.9)',
          border: `3px solid ${alpha(suaraColors.bone, 0.8)}`,
          opacity: rightIn,
          transform: `translateX(${(1 - Math.min(1, rightIn * 1.4)) * 80}px)`,
        }}
      >
        <div style={{fontSize: 26, fontWeight: 900, color: suaraColors.boneSoft, letterSpacing: 1}}>HASIL REKAMAN</div>
        <div style={{fontSize: 19, fontWeight: 700, color: suaraColors.muted, marginTop: 6}}>hanya jalur udara</div>
        <div style={{marginTop: 16}}>
          <Waveform progress={1} color={suaraColors.bone} width={360} height={120} bars={34} seed="s02-right" mode="recorded" frame={frame} fps={fps} />
        </div>
        <div style={{fontSize: 22, fontWeight: 800, color: '#FFFFFF', marginTop: 12}}>terasa cempreng</div>
      </div>

      {/* label tengah + perubahan karakter */}
      <div
        style={{
          position: 'absolute',
          top: 150,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 30,
          fontWeight: 900,
          color: '#FFFFFF',
          opacity: change,
          letterSpacing: 1,
        }}
      >
        SATU SUMBER SUARA
      </div>
      <div style={{position: 'absolute', top: 560, left: '50%', transform: 'translateX(-50%)', fontSize: 24, fontWeight: 800, color: suaraColors.bass, opacity: 0.6 * change}}>
        beda timbre, bukan pitch naik
      </div>

      {/* ilustrasi mikrofon kecil di kanan bawah untuk kontras */}
      <div style={{position: 'absolute', bottom: 30, right: 60, width: 180, height: 200, opacity: rightIn}}>
        <svg viewBox="0 0 200 220" width="100%" height="100%">
          <rect x="70" y="30" width="60" height="110" rx="30" fill={alpha(suaraColors.air, 0.25)} stroke={suaraColors.air} strokeWidth={4} />
          {Array.from({length: 7}).map((_, i) => (
            <line key={i} x1={76} y1={50 + i * 13} x2={124} y2={50 + i * 13} stroke={suaraColors.air} strokeWidth={3} opacity={0.8} />
          ))}
          <rect x="92" y="140" width="16" height="50" fill={suaraColors.air} opacity={0.8} />
          <rect x="60" y="190" width="80" height="14" rx="7" fill={suaraColors.air} opacity={0.8} />
          <text x={100} y={212} fontSize={18} fontWeight={800} fill={suaraColors.muted} textAnchor="middle" fontFamily={FONT}>
            MIKROFON
          </text>
        </svg>
      </div>

      <div style={{position: 'absolute', top: 20, left: 24, fontSize: 22, fontWeight: 900, color: '#FFFFFF', opacity: 0.85}}>
        {split > 0.4 ? 'DUA VERSI' : 'SATU SUARA'}
      </div>
      <div style={{position: 'absolute', top: 20, right: 24, fontSize: 20, fontWeight: 800, color: suaraColors.muted}}>
        {beatId ?? 's02'}
      </div>
    </div>
  );
};
