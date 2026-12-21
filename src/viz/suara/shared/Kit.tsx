import React from 'react';
import {alpha} from '../../../theme/tokens';
import {FONT} from '../../../theme/tokens';
import {suaraColors} from '../../../theme/suara';

export type WaveformProps = {
  progress: number;
  color: string;
  width?: number;
  height?: number;
  bars?: number;
  seed?: string;
  mode?: 'normal' | 'recorded';
  frame?: number;
  fps?: number;
};

const hash = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const rand = (seed: number): number => {
  let x = (seed || 1) >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return (x >>> 0) / 4294967295;
};

export const Waveform: React.FC<WaveformProps> = ({
  progress,
  color,
  width = 760,
  height = 220,
  bars = 44,
  seed = 'wave',
  mode = 'normal',
  frame = 0,
  fps = 30,
}) => {
  const h = hash(seed);
  const revealed = Math.round(Math.max(0, Math.min(1, progress)) * bars);
  const gap = 8;
  const slot = width / bars;
  const recorded = mode === 'recorded';
  return (
    <svg viewBox={`0 0 ${width} ${height}`} width={width} height={height} role="img" aria-label="Grafik bentuk suara">
      {Array.from({length: bars}).map((_, i) => {
        const n = 0.35 + rand(h + i * 747796405) * 0.65;
        const osc = Math.sin((frame / fps) * Math.PI * 2 * 2.4 + i * 0.55 + n * 6) * 16 * n;
        const raw = Math.max(8, 26 + osc + n * 44);
        const on = i < revealed;
        const amp = on ? (recorded ? raw * 0.62 : raw) : raw * 0.3;
        const active = on && i >= revealed - 5;
        const y = height / 2;
        return (
          <rect key={i} x={i * slot + slot / 2 - gap / 2} y={y - amp / 2} width={gap} height={Math.max(6, amp)} rx={gap / 2} fill={active ? '#FFFFFF' : color} opacity={on ? 0.92 : 0.2} />
        );
      })}
    </svg>
  );
};

export type SoundWaveProps = {
  path: string;
  progress: number;
  color: string;
  count?: number;
  speed?: number;
  opacity?: number;
  direction?: 1 | -1;
};

export const SoundWave: React.FC<SoundWaveProps> = ({path, progress, color, count = 3, speed = 1, opacity = 1, direction = 1}) => (
  <svg viewBox="0 0 1000 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
    {Array.from({length: count}).map((_, i) => {
      const cycle = ((progress * 1.5 + i / count) % 1 + 1) % 1;
      const fade = Math.sin(Math.PI * cycle);
      return (
        <path key={i} d={path} pathLength={1} fill="none" stroke={color} strokeWidth={3} strokeLinecap="round" opacity={opacity * fade} strokeDasharray="0.08 1" strokeDashoffset={direction * cycle * speed} />
      );
    })}
  </svg>
);

export type TravelingPulseProps = {
  path: string;
  progress: number;
  color: string;
  width?: number;
  pulseLength?: number;
  opacity?: number;
};

export const TravelingPulse: React.FC<TravelingPulseProps> = ({path, progress, color, width = 8, pulseLength = 0.16, opacity = 1}) => {
  const p = Math.max(0, Math.min(1, progress));
  const fade = Math.sin(Math.PI * Math.min(1, p / 0.08)) * Math.sin(Math.PI * Math.min(1, (1 - p) / 0.1));
  return (
    <svg viewBox="0 0 1000 800" width="100%" height="100%" preserveAspectRatio="xMidYMid meet" aria-hidden="true">
      <path d={path} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={`${pulseLength} 1`} strokeDashoffset={1 - p * 1.5} opacity={opacity * Math.max(0, fade)} />
    </svg>
  );
};

export type DiagramLabelProps = {
  text: string;
  tx: number;
  ty: number;
  lx: number;
  ly: number;
  color: string;
  progress: number;
  fontSize?: number;
  align?: 'left' | 'center' | 'right';
};

export const DiagramLabel: React.FC<DiagramLabelProps> = ({text, tx, ty, lx, ly, color, progress, fontSize = 30, align = 'left'}) => {
  const anchor = align === 'left' ? 'start' : align === 'right' ? 'end' : 'middle';
  return (
    <g opacity={progress}>
      <line x1={tx} y1={ty} x2={lx} y2={ly} stroke={color} strokeWidth={3} strokeDasharray="10 8" pathLength={1} strokeDashoffset={1 - progress} strokeLinecap="round" />
      <circle cx={tx} cy={ty} r={7} fill={color} />
      <text x={lx} y={ly} fontSize={fontSize} fontWeight={800} fill="#FFFFFF" textAnchor={anchor} fontFamily={FONT} paintOrder="stroke" stroke="rgba(8,13,24,0.95)" strokeWidth={10} style={{dominantBaseline: 'middle'}}>
        {text}
      </text>
      <circle cx={lx} cy={ly} r={6} fill={color} opacity={0.9} />
    </g>
  );
};

export type SmartphoneProps = {
  intro: number;
  playback: number;
  playing: boolean;
  accent: string;
  rotation?: number;
  scale?: number;
};

export const Smartphone: React.FC<SmartphoneProps> = ({intro, playback, playing, accent, rotation = -5, scale = 1}) => {
  const t = Math.max(0, Math.min(1, intro));
  const rot = rotation * (1 - t);
  const s = 0.88 + 0.12 * t;
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', transform: `rotate(${rot}deg) scale(${s * scale})`}}>
      <div style={{width: 340, height: 700, borderRadius: 50, background: '#0B1324', border: `3px solid ${alpha(accent, 0.6)}`, boxShadow: `0 0 60px ${alpha(accent, 0.25)}`, padding: 18, display: 'flex', flexDirection: 'column', gap: 16}}>
        <div style={{alignSelf: 'center', fontSize: 17, fontWeight: 800, letterSpacing: 2, color: alpha('#FFFFFF', 0.6)}}>VOICE MESSAGE</div>
        <div style={{flex: 1, borderRadius: 22, background: 'rgba(255,255,255,0.05)', border: `2px solid ${alpha(accent, 0.35)}`, padding: 20, display: 'flex', flexDirection: 'column', justifyContent: 'space-between', gap: 16}}>
          <div style={{display: 'flex', alignItems: 'center', gap: 14}}>
            <div style={{width: 50, height: 50, borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: accent, color: '#081018', fontSize: 24, fontWeight: 900}}>
              {playing && playback < 1 ? '❚❚' : '▶'}
            </div>
            <div style={{flex: 1}}>
              <Waveform progress={playback} color={accent} width={240} height={90} bars={36} seed="smartphone" />
            </div>
          </div>
          <div style={{display: 'flex', justifyContent: 'space-between', fontSize: 19, fontWeight: 700, color: alpha('#FFFFFF', 0.8)}}>
            <span>0:00</span>
            <span>{playing ? `${Math.floor(playback * 5)}:${String(Math.floor((playback * 50) % 10)).padStart(2, '0')}` : '0:05'}</span>
          </div>
          <div style={{textAlign: 'center', fontSize: 14, fontWeight: 600, color: alpha('#FFFFFF', 0.45)}}>
            {playing ? `durasi 0:05 · ${Math.floor(playback * 100)}%` : 'durasi 0:05 · siap putar'}
          </div>
        </div>
        <div style={{textAlign: 'center', fontSize: 17, color: alpha('#FFFFFF', 0.5), fontWeight: 600}}>{playing ? 'putar ulang…' : 'dengar ulang'}</div>
      </div>
    </div>
  );
};
