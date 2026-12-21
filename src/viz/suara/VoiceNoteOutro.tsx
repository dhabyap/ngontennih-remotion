import React from 'react';
import {alpha} from '../../theme/tokens';
import {FONT} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {Smartphone, Waveform} from './shared/Kit';
import {HumanFace} from './shared/HumanFace';

// s09 — CONCLUSION + LOOP
// Ponsel kembali seperti hook, karakter tersenyum, dua waveform mewakili satu sumber suara.

export const VoiceNoteOutro: React.FC<IllustrationProps> = ({progress}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));
  
  // Improved: cubic eased scene progression for smoother conclusion
  const twoWaves = 1 - Math.pow(1 - progress, 3) * 0.2; // 0-0.2 dtk with easing
  const smile = 1 - Math.pow(1 - (progress - 0.25) / (0.45 - 0.25), 3); // 0.25-0.45 dtk
  const phone = 1 - Math.pow(1 - (progress - 0.45) / (0.7 - 0.45), 3); // 0.45-0.7 dtk
  const concl = 1 - Math.pow(1 - (progress - 0.6) / (0.85 - 0.6), 3); // 0.6-0.85 dtk
  const cta = 1 - Math.pow(1 - (progress - 0.75) / (1 - 0.75), 3); // 0.75-1 dtk

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <HumanFace expression="smiling" appear={smile} sing={0} accent={suaraColors.success} />

      <div style={{position: 'absolute', inset: 0, opacity: 0.9 * twoWaves}}>
        <div style={{position: 'absolute', top: 90, left: 80, right: 80, opacity: 0.9}}>
          <Waveform progress={1} color={suaraColors.air} width={920} height={120} bars={40} seed="s09-a" />
        </div>
        <div style={{position: 'absolute', top: 140, left: 80, right: 80, opacity: 0.7}}>
          <Waveform progress={1} color={suaraColors.bone} width={920} height={120} bars={40} seed="s09-b" mode="recorded" />
        </div>
      </div>

      <div style={{position: 'absolute', top: 40, left: 0, right: 0, textAlign: 'center', fontSize: 36, fontWeight: 900, color: '#FFFFFF', opacity: twoWaves}}>
        SATU SUMBER, DUA PENCEREMAHAN
      </div>

      <Smartphone intro={phone} playback={0.7} playing={false} accent={suaraColors.success} />

      <div style={{position: 'absolute', top: 760, left: 40, right: 40, textAlign: 'center', fontSize: 52, fontWeight: 900, color: suaraColors.success, lineHeight: 1.1, opacity: concl}}>
        BUKAN SUARAMU
        <br />
        YANG ANEH
      </div>
      <div style={{position: 'absolute', top: 1000, left: 40, right: 40, textAlign: 'center', fontSize: 30, fontWeight: 800, color: suaraColors.muted, opacity: concl}}>
        Kamu hanya belum terbiasa.
      </div>

      <div style={{position: 'absolute', top: 1180, left: 40, right: 40, textAlign: 'center', fontSize: 40, fontWeight: 900, color: '#FFFFFF', opacity: cta}}>
        KAMU JUGA BEGINI?
      </div>
      <div style={{position: 'absolute', bottom: 80, left: 40, right: 40, textAlign: 'center', fontSize: 26, fontWeight: 800, color: suaraColors.bass, opacity: cta}}>
        masih malu dengar voice note sendiri?
      </div>
    </div>
  );
};
