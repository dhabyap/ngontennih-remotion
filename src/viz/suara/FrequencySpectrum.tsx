import React from 'react';
import {alpha} from '../../theme/tokens';
import {FONT} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';

// s06 — ADA TAMBAHAN BASS
// Grafik konseptual: band rendah disorot. Tidak ada angka Hz palsu.

export const FrequencySpectrum: React.FC<IllustrationProps> = ({progress}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));
  const grow = 1 - Math.pow(1 - (progress - 0.1) / (0.45 - 0.1), 3); // cubic eased growth
  const labelsP = p(0.3, 0.5);
  const boneLayer = p(0.4, 0.6);
  const bassP = p(0.5, 0.75);
  const concl = p(0.72, 0.95);

  const bars = 34;
  return (
    <div style={{position: 'absolute', inset: 0}}>
      <div style={{position: 'absolute', top: 120, left: 0, right: 0, textAlign: 'center', fontSize: 40, fontWeight: 900, color: '#FFFFFF', opacity: grow}}>
        FREQUENCY SPECTRUM
      </div>

      <div style={{position: 'absolute', top: 240, left: 60, right: 60, bottom: 220, display: 'flex', alignItems: 'flex-end', gap: 10}}>
        {Array.from({length: bars}).map((_, i) => {
          const norm = i / (bars - 1);
          // distribusi berbobot ke bawah (low frequency lebih tinggi)
          const shape = Math.pow(1 - norm, 1.6);
          const h = (120 + shape * 420) * grow;
          const isLow = norm < 0.35;
          const color = isLow && boneLayer > 0 ? suaraColors.bone : suaraColors.air;
          const isBass = isLow && bassP > 0;
          return (
            <div key={i} style={{flex: 1, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', alignItems: 'center', gap: 8}}>
              <div
                style={{
                  width: '100%',
                  height: h,
                  borderRadius: 8,
                  background: isBass
                    ? `linear-gradient(180deg, ${suaraColors.bass}, ${alpha(suaraColors.bass, 0.6)})`
                    : `linear-gradient(180deg, ${color}, ${alpha(color, 0.5)})`,
                  boxShadow: isBass ? `0 0 ${40 * bassP}px ${alpha(suaraColors.bass, 0.5)}` : 'none',
                  transform: `scaleY(${0.75 + 0.25 * bassP})`,
                  transformOrigin: 'bottom',
                }}
              />
            </div>
          );
        })}
      </div>

      {/* labels LOW / MID / HIGH */}
      <div style={{position: 'absolute', top: 660, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', opacity: labelsP}}>
        <div style={{fontSize: 28, fontWeight: 900, color: suaraColors.bass}}>LOW (BASS)</div>
        <div style={{fontSize: 28, fontWeight: 900, color: suaraColors.muted}}>MID</div>
        <div style={{fontSize: 28, fontWeight: 900, color: suaraColors.muted}}>HIGH</div>
      </div>

      <div style={{position: 'absolute', bottom: 110, left: 60, right: 60, textAlign: 'center', fontSize: 30, fontWeight: 900, color: '#FFFFFF', opacity: concl}}>
        udara + getaran internal = suara yang kamu dengar
      </div>
      <div style={{position: 'absolute', bottom: 60, left: 0, right: 0, textAlign: 'center', fontSize: 22, fontWeight: 700, color: suaraColors.muted, opacity: concl}}>
        grafik konseptual — bukan pengukuran medis
      </div>
    </div>
  );
};
