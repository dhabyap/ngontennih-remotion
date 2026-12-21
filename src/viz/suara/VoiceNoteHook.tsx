import React from 'react';
import {alpha} from '../../theme/tokens';
import {FONT} from '../../theme/tokens';
import {suaraColors} from '../../theme/suara';
import type {IllustrationProps} from './types';
import {Smartphone, Waveform} from './shared/Kit';

// s01 — VOICE NOTE SHOCK (hook)
// Ponsel + voice note + reaksi terkejut. Hook harus terbaca dalam ~1 detik.

export const VoiceNoteHook: React.FC<IllustrationProps> = ({progress}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));

  const phoneIn = 1 - Math.pow(1 - progress, 3); // ease-out-cubic: lebih halus dari linear
  const bubbleIn = progress < 0.22 ? progress / 0.22 : 1;
  const play = progress < 0.15 ? 0 : progress > 0.3 ? 1 : (progress - 0.15) / 0.15;
  const waveform = progress < 0.25 ? 0 : progress > 0.9 ? 1 : (progress - 0.25) / 0.65;
  const face = progress < 0.35 ? 0 : progress > 0.55 ? 1 : (progress - 0.35) / 0.2;
  const qMarks = progress < 0.55 ? 0 : progress > 0.75 ? 1 : (progress - 0.55) / 0.2;
  const punch = progress < 0.75 ? 0 : progress > 0.95 ? 1 : (progress - 0.75) / 0.2;

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <Smartphone intro={phoneIn} playback={waveform} playing={play > 0.2 && waveform < 1} accent={suaraColors.surprise} />

      {/* reaksi di bawah ponsel */}
      <div style={{position: 'absolute', top: 760, left: 0, right: 0, textAlign: 'center', opacity: face, transform: `scale(${0.8 + 0.2 * face})`}}>
        <div style={{fontSize: 64, fontWeight: 900, color: '#FFFFFF', textShadow: `0 0 30px ${alpha(suaraColors.surprise, 0.6)}`}}>?!</div>
        <div style={{fontSize: 28, fontWeight: 800, color: suaraColors.muted, marginTop: 8}}>itu bukan suara saya</div>
      </div>

      {/* question marks mengambang */}
      <div style={{position: 'absolute', inset: 0, pointerEvents: 'none'}}>
        <div style={{position: 'absolute', top: 160, left: 90, fontSize: 90, fontWeight: 900, color: suaraColors.surprise, opacity: qMarks, transform: `rotate(-12deg) translateY(${(1 - qMarks) * -20}px)`}}>?</div>
        <div style={{position: 'absolute', top: 200, right: 100, fontSize: 120, fontWeight: 900, color: suaraColors.airSoft, opacity: qMarks, transform: `rotate(10deg) translateY(${(1 - qMarks) * -20}px)`}}>?</div>
        <div style={{position: 'absolute', top: 420, left: 140, fontSize: 60, fontWeight: 900, color: '#FFFFFF', opacity: qMarks * 0.8}}>?</div>
      </div>

      {/* headline hook */}
      <div style={{position: 'absolute', top: 60, left: 40, right: 40, textAlign: 'center', opacity: phoneIn, transform: `scale(${0.96 + 0.04 * phoneIn})`}}>
        <div style={{fontSize: 84, fontWeight: 900, color: suaraColors.surprise, lineHeight: 1.05, letterSpacing: -1}}>ITU SUARA</div>
        <div style={{fontSize: 84, fontWeight: 900, color: '#FFFFFF', lineHeight: 1.05, letterSpacing: -1}}>ASLIMU?!</div>
      </div>

      {/* subheadline */}
      <div style={{position: 'absolute', top: 1150, left: 60, right: 60, textAlign: 'center', fontSize: 30, fontWeight: 800, color: suaraColors.muted, opacity: bubbleIn}}>
        Yang kamu dengar sehari-hari berbeda.
      </div>

      {/* waveform note */}
      <div style={{position: 'absolute', top: 1220, left: 140, right: 140, opacity: waveform * 0.9}}>
        <Waveform progress={1} color={suaraColors.surprise} width={800} height={120} bars={42} seed="s01" />
      </div>

      <div style={{position: 'absolute', bottom: 40, left: 40, right: 40, textAlign: 'center', fontSize: 24, fontWeight: 800, color: suaraColors.muted, opacity: punch}}>
        versi editan, bukan suara asli
      </div>
    </div>
  );
};
