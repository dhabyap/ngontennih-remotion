import React from 'react';
import {alpha} from '../../theme/tokens';
import {FONT} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {HumanFace} from './shared/HumanFace';

// s08 — COBA SEKARANG!
// Karakter menutup telinga dengan telapak tangan, lalu bersenandung.

export const HearingExperiment: React.FC<IllustrationProps> = ({progress}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));

  const appear = p(0, 0.2);
  const handsUp = p(0.15, 0.4);
  const closed = p(0.35, 0.5);
  // Improved: cubic eased humming for more natural sound gesture
  const humming = 1 - Math.pow(1 - (progress - 0.45) / (0.75 - 0.45), 3);
  const pause = p(0.65, 0.9);
  const question = p(0.8, 1);

  const hands = (side: -1 | 1) => {
    const lift = handsUp * 120;
    return (
      <div
        style={{
          position: 'absolute',
          top: 300 - lift,
          left: side === -1 ? 60 : 660,
          width: 200,
          height: 240,
          borderRadius: 120,
          background: `linear-gradient(160deg, ${suaraColors.skin}, ${suaraColors.skinShadow})`,
          transform: `rotate(${side === -1 ? 35 : -35}deg) scale(${0.6 + 0.4 * handsUp})`,
          opacity: appear,
          border: `3px solid ${alpha(suaraColors.skinShadow, 0.8)}`,
        }}
      >
        <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 70, fontWeight: 900, color: alpha('#0A0E14', 0.6)}}>TANGAN</div>
      </div>
    );
  };

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <HumanFace expression={humming > 0.2 ? 'humming' : 'neutral'} appear={appear} sing={humming} accent={suaraColors.bass} />

      {hands(-1)}
      {hands(1)}

      {/* saraf getaran internal di sekitar kepala */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        {Array.from({length: 3}).map((_, i) => {
          const t = (progress * 1.2 + i / 3) % 1;
          return (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: '50%',
                top: 420,
                width: 400,
                height: 400,
                marginLeft: -200,
                marginTop: -200,
                borderRadius: '50%',
                border: `4px solid ${alpha(suaraColors.bone, 0.85 * (1 - t))}`,
                transform: `scale(${0.4 + t * 1.4})`,
                opacity: 0.14 * (1 - t),
              }}
            />
          );
        })}
      </div>

      {/* HMMMMMM */}
      <div
        style={{
          position: 'absolute',
          top: 700,
          left: 0,
          right: 0,
          textAlign: 'center',
          fontSize: 72,
          fontWeight: 900,
          letterSpacing: 6,
          color: humming > 0.3 ? suaraColors.boneSoft : suaraColors.muted,
          opacity: humming,
          transform: `scale(${0.95 + 0.05 * humming})`,
        }}
      >
        HMMMMMM
      </div>

      {/* langkah & pertanyaan */}
      <div style={{position: 'absolute', top: 60, left: 40, right: 40, textAlign: 'center', fontSize: 34, fontWeight: 900, color: '#FFFFFF', opacity: appear}}>
        COBA SENDIRI
      </div>
      <div style={{position: 'absolute', top: 120, left: 40, right: 40, textAlign: 'center', fontSize: 26, fontWeight: 700, color: suaraColors.muted, opacity: appear}}>
        1. tutup telinga · 2. bersenandung
      </div>
      <div style={{position: 'absolute', bottom: 120, left: 40, right: 40, textAlign: 'center', fontSize: 30, fontWeight: 900, color: suaraColors.bass, opacity: question}}>
        Terasa bergemuruh?
      </div>
      <div style={{position: 'absolute', bottom: 60, left: 40, right: 40, textAlign: 'center', fontSize: 20, fontWeight: 600, color: suaraColors.muted, opacity: pause * 0.9}}>
        jangan paksa, lakukan dengan nyaman
      </div>
    </div>
  );
};
