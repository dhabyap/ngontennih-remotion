import React from 'react';
import {alpha} from '../../theme/tokens';
import {suoraColors} from '../../theme/suora';

// s01 — VOICE NOTE SHOCK (hook)
// Ponsel + voice note + reaksi terkejut. Hook harus terbaca dalam ~1 detik.
// Desain: neo-brutalism card dengan p.paper #F4F7FB background, p.ink #0B0B0B teks,
// offset shadow 0 4px 0 rgba(0,0,0,0.15)
export const VoiceNoteHook = ({progress}: {progress: number}) => {
  const p = (from: number, to: number) => Math.max(0, Math.min(1, (progress - from) / (to - from)));

  const phoneIn = 1 - Math.pow(1 - progress, 3); // ease-out-cubic: lebih halus dari linear
  const bubbleIn = progress < 0.22 ? progress / 0.22 : 1;
  const play = progress < 0.15 ? 0 : progress > 0.3 ? 1 : (progress - 0.15) / 0.15;
  const waveform = progress < 0.25 ? 0 : progress > 0.9 ? 1 : (progress - 0.25) / 0.65;
  const face = progress < 0.35 ? 0 : progress > 0.55 ? 1 : (progress - 0.35) / 0.2;
  const qMarks = progress < 0.55 ? 0 : progress > 0.75 ? 1 : (progress - 0.55) / 0.2;
  const punch = progress < 0.75 ? 0 : progress > 0.95 ? 1 : (progress - 0.75) / 0.2;

  // Extract commonly used colors for neo-brutalism
  const paper = suoraColors.paper;
  const ink = suoraColors.ink;
  const muted = suoraColors.muted || '#A8B5CB'; // fallback to original muted

  return (
    <div style={{
      position: 'absolute',
      inset: 0,
      background: paper,
      boxShadow: '0 4px 0 rgba(0,0,0,0.15)',
      overflow: 'hidden'
    }}>
      {/* Background grid pattern for neo-brutalism */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: 'rgba(0,0,0,0.03)',
        maskImage: 'radial-gradient(circle at 30% 20%, transparent 30%, black 50%)',
        maskSize: '360px 360px'
      }} />

      {/* Main content area */}
      <div style={{
        position: 'relative',
        padding: '40px 30px',
        maxWidth: 800,
        margin: '0 auto'
      }}>
        <div style={{textAlign: 'center', marginBottom: 40}}>
          <div style={{fontSize: 84, fontWeight: 900, color: suoraColors.surprise, marginBottom: 12}}>ITU SUARA</div>
          <div style={{fontSize: 84, fontWeight: 900, color: ink, marginBottom: 12}}>ASLIMU?!</div>
        </div>

        {/* Subheadline */}
        <div style={{textAlign: 'center', fontSize: 30, fontWeight: 800, color: muted, marginBottom: 60}}>
          Yang kamu dengar sehari-hari berbeda.
        </div>

        {/* Question marks floating */}
        <div style={{position: 'absolute', top: 200, left: 50, fontSize: 90, fontWeight: 900, color: ink, opacity: qMarks, transform: 'rotate(-12deg)'}}>?</div>
        <div style={{position: 'absolute', top: 250, right: 80, fontSize: 120, fontWeight: 900, color: suoraColors.airSoft, opacity: qMarks, transform: 'rotate(10deg)'}}>?</div>

        {/* Waveform visual */}
        <div style={{
          position: 'absolute',
          top: 380,
          left: 80,
          right: 80,
          height: 120,
          background: 'var(--background)',
          borderRadius: 20
        }}>
          <div style={{
            position: 'relative',
            height: '100%',
            background: 'linear-gradient(180deg, ' + suoraColors.surprise + ', ' + suoraColors.bone + ')',
            borderRadius: 20,
            overflow: 'hidden'
          }}>
            <div style={{
              position: 'absolute',
              inset: 0,
              background: 'rgba(255,255,255,0.3)',
              maskImage: 'linear-gradient(90deg, black 50%, transparent 50%)',
              maskSize: '20px 100%'
            }} />
          </div>
        </div>

        {/* Reactie di bawah */}
        <div style={{
          position: 'absolute',
          bottom: 60,
          left: 50,
          right: 50,
          textAlign: 'center',
          fontSize: 24,
          fontWeight: 800,
          color: muted
        }}>
          versi editan, bukan suara asli
        </div>
      </div>
    </div>
  );
};
