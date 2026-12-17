import React from 'react';
import {spring} from 'remotion';
import {AbsoluteFill, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BedahBeat} from '../content/types';
import {FONT} from '../theme/tokens';

/**
 * SceneVisual kopi_bab: switch berdasarkan beat.id (s01-s09).
 * F08 diissue #1: id bukan kontrak visual — T7 akan ganti jadi VisualSpec eksplisit.
 * Pindahkan apa adanya dari bedah.tsx lama, jangan ubah perilaku.
 */
export const SceneVisualKopi: React.FC<{beat: BedahBeat; accent: string}> = ({beat, accent}) => {
  const {fps} = useVideoConfig();
  const frame = useCurrentFrame();
  const beatId = beat.id;

  // Particle background selalu aktif
  const particles = Array.from({length: 15}).map((_, i) => {
    const speed = 0.002 + i * 0.001;
    const x = (frame * speed + i * 17) % 1.2 - 0.1;
    const y = (Math.sin(frame * 0.01 + i * 2.1) + 1) / 2 * 1.2;
    const size = 2 + Math.sin(frame * 0.05 + i) * 1.5;
    return (
      <circle key={`bg-${i}`} cx={x * 1080} cy={y * 1920} r={size}
        fill={accent} opacity={0.15 + 0.1 * Math.sin(frame/3 + i)} />
    );
  });

  switch (beatId) {
    case 's01': // cup + angka besar, tanpa teks ganda
      return <CoffeeS01 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's02': // Three mechanisms - slide in
      return <CoffeeS02 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's03': // Compare A vs B with wave
      return <CoffeeS03 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's04': // Gastrin path + signal wave
      return <CoffeeS04 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's05': // Checklist with staggered animation
      return <CoffeeS05 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's06': // Three types comparison
      return <CoffeeS06 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's07': // Checklist with success marks
      return <CoffeeS07 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's08': // Product card with subtle float
      return <CoffeeS08 frame={frame} fps={fps} accent={accent} particles={particles} />;

    case 's09': // disclaimer: pakai komponen Disclaimer generik
      return null;

    default:
      return null;
  }
};

type SubProps = {frame: number; fps: number; accent: string; particles: React.ReactNode};

const CoffeeS01: React.FC<SubProps> = ({frame, fps, accent, particles}) => {
  const bigScale = spring({frame, fps: 30, config: {damping: 15, stiffness: 100}});
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      {particles}
      <div style={{fontSize: 230, fontWeight: 900, color: accent, lineHeight: 1, letterSpacing: -8, transform: `scale(${bigScale})`}}>
        75%
      </div>
      <div style={{marginTop: 30, fontSize: 130, filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.45))', transform: `rotate(${Math.sin(frame * 0.06) * 6}deg)`}}>
        ☕
      </div>
    </AbsoluteFill>
  );
};

const CoffeeS02: React.FC<SubProps> = ({frame, fps, accent, particles}) => {
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 90px', fontFamily: FONT}}>
      {particles}
      {['ASAM KLOROGENIK', 'HORMON GASTRIN', 'REFLEKS GASTROKOLIK'].map((label, i) => (
        <div key={i} style={{
          opacity: spring({frame: frame - i * 15, fps: 30, config: {damping: 18}}),
          transform: `translateX(${(1 - spring({frame: frame - i * 15, fps: 30, config: {damping: 18}})) * -200}px)`,
          fontSize: 62, color: i === 0 ? accent : '#F4F7FB',
          fontWeight: i === 0 ? 800 : 600,
          marginBottom: 46, textAlign: 'center',
          transition: 'none'
        }}>
          {i + 1}. {label}
        </div>
      ))}
      <div style={{fontSize: 38, color: '#8A94A6', textAlign: 'center', marginTop: 20}}>
        Kafein = pemain cadangan
      </div>
    </AbsoluteFill>
  );
};

const CoffeeS03: React.FC<SubProps> = ({frame, fps, accent, particles}) => {
  const waveOffset = Math.sin(frame * 0.1) * 10;
  const appearA = spring({frame: frame - 10, fps: 30, config: {damping: 14}});
  const appearB = spring({frame: frame - 25, fps: 30, config: {damping: 14}});
  return (
    <AbsoluteFill style={{display: 'grid', gridTemplateColumns: '1fr 1fr', alignItems: 'center', gap: 30, padding: '0 55px', fontFamily: FONT}}>
      {particles}
      <div style={{
        height: 600, borderRadius: 30,
        background: '#0D1420', border: `3px solid ${accent}30`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        transform: `translateY(${waveOffset}px) scale(${appearA})`,
        opacity: appearA
      }}>
        <div style={{fontSize: 42, color: '#8A94A6', fontWeight: 700, textAlign: 'center'}}>TANPA KOPI</div>
        <div style={{fontSize: 58, color: '#8A94A6', marginTop: 26}}>✓ Normal</div>
      </div>
      <div style={{
        height: 600, borderRadius: 30,
        background: `linear-gradient(180deg, ${accent}20 0%, #0D1420 100%)`,
        border: `3px solid ${accent}`,
        display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
        transform: `translateY(${-waveOffset}px) scale(${appearB})`,
        opacity: appearB
      }}>
        <div style={{fontSize: 42, color: accent, fontWeight: 800, textAlign: 'center'}}>PAKAI KOPI</div>
        <div style={{fontSize: 56, color: '#FFF', marginTop: 26}}>Asam ↑</div>
        <div style={{fontSize: 40, color: accent, marginTop: 10}}>Peristaltik ↑</div>
      </div>
    </AbsoluteFill>
  );
};

const CoffeeS04: React.FC<SubProps> = ({frame, accent, particles}) => {
  const signalPulse = Math.sin(frame * 0.15) * 5;
  const pathAppear = spring({frame: frame - 20, fps: 30, config: {damping: 12}});
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      {particles}
      {/* Simplified stomach → colon diagram */}
      <svg viewBox="0 0 620 400" width="620" height="400" style={{opacity: pathAppear, fontFamily: FONT}}>
        <path d="M 120 250 Q 120 140 220 150" fill="none" stroke={accent} strokeWidth="8"
          strokeDasharray="1000" strokeDashoffset={1000 * (1 - pathAppear)} />
        <circle cx="220" cy="150" r={30 + signalPulse} fill="none" stroke={accent} strokeWidth="4" />
        <text x="220" y="80" fill={accent} fontSize="26" fontFamily={FONT} fontWeight="700" textAnchor="middle">Lambung</text>

        <path d="M 300 175 L 440 245" fill="none" stroke={accent} strokeWidth="8"
          strokeDasharray="15 10" strokeDashoffset={1000 * (1 - pathAppear)} />
        <text x="370" y="140" fill="#F4F7FB" fontSize="24" fontFamily={FONT} fontWeight="600" textAnchor="middle">Sinyal gastrin</text>

        <circle cx="470" cy="260" r={32 - signalPulse} fill={accent} opacity="0.3" />
        <text x="470" y="330" fill={accent} fontSize="26" fontFamily={FONT} fontWeight="700" textAnchor="middle">Usus besar</text>
        <text x="470" y="368" fill="#F4F7FB" fontSize="22" fontFamily={FONT} textAnchor="middle">Siapin ruang!</text>

        {/* Animated dots flowing along path */}
        {[0, 1, 2].map(i => {
          const t = ((frame * 0.02 + i * 0.33) % 1);
          const x = 300 + (440 - 300) * t;
          const y = 175 + (245 - 175) * t;
          return <circle key={i} cx={x} cy={y} r={8} fill="#FFF" opacity={1 - t * 0.5} />;
        })}
      </svg>
      <div style={{marginTop: 30, fontSize: 44, color: accent, fontWeight: 800, fontFamily: FONT}}>
        Dalam 4 menit
      </div>
    </AbsoluteFill>
  );
};

const CoffeeS05: React.FC<SubProps> = ({frame, accent, particles}) => {
  const items = [
    {text: 'Kafein: blok adenosine → kontraksi ↑', delay: 0},
    {text: 'Decaf: tetap 50% efek', delay: 15},
    {text: 'Kafein = pembantu, bukan utama', delay: 30}
  ];
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 120px', fontFamily: FONT}}>
      {particles}
      {items.map((item, i) => {
        const appear = spring({frame: frame - item.delay - 10, fps: 30, config: {damping: 16}});
        const x = (1 - appear) * -150;
        return (
          <div key={i} style={{
            opacity: appear,
            transform: `translateX(${x}px)`,
            fontSize: 48, color: i === 2 ? accent : '#F4F7FB',
            fontWeight: i === 2 ? 800 : 600,
            marginBottom: 30, display: 'flex', alignItems: 'center', gap: 20
          }}>
            <span style={{fontSize: 40, color: accent}}>✓</span>
            {item.text}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const CoffeeS06: React.FC<SubProps> = ({frame, accent, particles}) => {
  const types = [
    {label: 'NORMAL', time: '4 min → toilet', color: '#60A5FA'},
    {label: 'SENSITIF (IBS)', time: '1 min → toilet', color: accent},
    {label: 'TOLERANSI TINGGI', time: 'nggak pengaruh', color: '#43E08A'}
  ];
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', fontFamily: FONT}}>
      {particles}
      <div style={{display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 26, width: '100%', padding: '0 36px', boxSizing: 'border-box'}}>
        {types.map((t, i) => {
          const appear = spring({frame: frame - i * 20, fps: 30, config: {damping: 18}});
          return (
            <div key={i} style={{
              height: 420, borderRadius: 20,
              background: `linear-gradient(180deg, ${t.color}15 0%, #0D1420 100%)`,
              border: `3px solid ${t.color}50`,
              display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
              opacity: appear, transform: `scale(${appear})`,
              transformOrigin: 'center', padding: 14, boxSizing: 'border-box'
            }}>
              <div style={{fontSize: 34, color: t.color, fontWeight: 800, marginBottom: 18, textAlign: 'center'}}>{t.label}</div>
              <div style={{fontSize: 30, color: '#F4F7FB', textAlign: 'center'}}>{t.time}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const CoffeeS07: React.FC<SubProps> = ({frame, accent, particles}) => {
  const benefits = [
    'Trigger alami, bukan obat',
    'Efek cepat (4–30 menit)',
    'Bisa jadi rutinitas pagi'
  ];
  return (
    <AbsoluteFill style={{display: 'flex', flexDirection: 'column', justifyContent: 'center', padding: '0 100px', fontFamily: FONT}}>
      {particles}
      {benefits.map((b, i) => {
        const appear = spring({frame: frame - i * 20 - 15, fps: 30, config: {damping: 18}});
        return (
          <div key={i} style={{
            opacity: appear,
            transform: `translateX(${(1 - appear) * -100}px)`,
            fontSize: 52, color: '#F4F7FB', fontWeight: 700,
            marginBottom: 35, display: 'flex', alignItems: 'center', gap: 25
          }}>
            <span style={{fontSize: 44, color: '#43E08A'}}>✓</span>
            {b}
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const CoffeeS08: React.FC<SubProps> = ({frame, accent, particles}) => {
  const floatY = Math.sin(frame * 0.03) * 8;
  const appear = spring({frame, fps: 30, config: {damping: 14}});
  return (
    <AbsoluteFill style={{display: 'flex', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
      {particles}
      <div style={{
        width: 880, borderRadius: 30,
        background: `linear-gradient(135deg, ${accent}15 0%, #0D1420 100%)`,
        border: `3px solid ${accent}40`,
        padding: '60px',
        opacity: appear,
        transform: `scale(${appear}) translateY(${floatY}px)`,
        transformOrigin: 'center'
      }}>
        <div style={{fontSize: 50, color: accent, fontWeight: 900, marginBottom: 36}}>Gratis</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 16}}>
          {['Timing: 30 menit setelah makan', 'Dark roast = lebih aman', 'Makan dulu, minum baru'].map((k, i) => (
            <div key={i} style={{fontSize: 38, color: '#F4F7FB', display: 'flex', alignItems: 'center', gap: 15}}>
              <span style={{color: '#43E08A', fontSize: 32}}>✓</span> {k}
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};
