import React from 'react';
import {TransitionSeries, springTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {fade} from '@remotion/transitions/fade';
import {wipe} from '@remotion/transitions/wipe';
import {flip} from '@remotion/transitions/flip';
import {clockWipe} from '@remotion/transitions/clock-wipe';
import {
  AbsoluteFill,
  Audio,
  Sequence,
  interpolate,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from 'remotion';

// ── types ─────────────────────────────────────────────────────────────────────
export type BedahSource = {
  klaim: string;
  nama: string;
  url: string;
  tahun: number;
  terverifikasi: boolean;
};

export type BedahVisualComponent =
  | 'BigNumber'
  | 'PartLabel'
  | 'Compare'
  | 'Checklist'
  | 'ProductCard'
  | 'Disclaimer';

export type BedahBeat = {
  id: string;
  scene_type:
    | 'hook'
    | 'masalah'
    | 'bagian_1'
    | 'bagian_2'
    | 'bagian_3'
    | 'bagian_4'
    | 'bagian_5'
    | 'kenapa_penting'
    | 'pilihan_kita'
    | 'cta_disclaimer';
  text: string;
  subtext: string;
  voiceover: string;
  caption?: string; // optional display text (differs from voiceover)
  sources?: BedahSource[];
  visual?: {
    component: BedahVisualComponent;
    props: Record<string, unknown>;
  };
  sfx?: 'whoosh' | 'pop' | 'tick' | 'none';
  icon: string;
  /** Explicit topic-specific visual set. Only set this when the beat has a
   *  hand-built illustration of its own (e.g. kopi sequence). */
  scene_visual?: string;
  audio_file?: string;
  audio_duration_frames?: number;
};

export type BedahMeta = {
  judul: string;
  no_katalog: number;
  kategori: string;
  fps: number;
  watermark?: string;
  with_audio?: boolean;
  with_sfx?: boolean;
  /** Folder name under public/audio so topics never overwrite each other. */
  slug?: string;
};

export type PilihanKita = {
  nama: string;
  harga_kisaran: string;
  tanggal_cek_harga: string;
  kelebihan: string[];
  kekurangan: string[];
  link_shopee: string;
};

// ── design tokens ─────────────────────────────────────────────────────────────
// Dark, disciplined palette. One accent per scene, no rainbow scatter.
const ACCENTS: Record<string, string> = {
  hook: '#33E7D4', // cyan
  masalah: '#8A94A6', // muted grey — the "problem" is quiet
  bagian_1: '#33E7D4', // cornea — cyan
  bagian_2: '#FFB13C', // lens — amber
  bagian_3: '#FF4D8D', // retina — magenta
  bagian_4: '#43E08A', // glasses — green
  bagian_5: '#43E08A',
  kenapa_penting: '#F4F7FB', // white — the point is clean
  pilihan_kita: '#FFB13C', // amber — product
  cta_disclaimer: '#8A94A6', // quiet
  // Pedas-specific accents
  pedas_hook: '#FF4D6A', // chili red
  pedas_bagian_1: '#FF6B35', // orange-red
  pedas_bagian_2: '#A78BFA', // purple (dopamine)
  pedas_bagian_3: '#FBBF24', // amber (tolerance rising)
  pedas_bagian_4: '#33E7D4', // cyan (social)
  pedas_cta: '#FF4D6A', // chili red
};

const BG = '#0A0E14';
const INK = '#F4F7FB';
const FONT = 'Inter, system-ui, -apple-system, sans-serif';
const GOOD = '#43E08A';
const BAD = '#FF4D6A';

// ── timing helpers ────────────────────────────────────────────────────────────
export const TRANSITION_FRAMES = 14;
const HEAD = TRANSITION_FRAMES;
// Ruang napas setelah VO selesai. Harus >= TRANSITION_FRAMES supaya transisi
// tidak pernah menimpa suara, plus ekor supaya kalimat tidak nempel ke cut.
const TAIL = 18;
// VO tidak mulai tepat di frame 0 supaya potongan scene tidak terasa "dipotong".
export const AUDIO_LEAD = 6;
const WORDS_PER_SEC = 2.7;

export const estimateVoiceFrames = (b: BedahBeat, fps: number) =>
  Math.ceil((b.voiceover.trim().split(/\s+/).length / WORDS_PER_SEC) * fps);

export const voiceFrames = (b: BedahBeat, fps: number) =>
  b.audio_duration_frames ?? estimateVoiceFrames(b, fps);

export const sceneFrames = (b: BedahBeat, fps: number) => HEAD + voiceFrames(b, fps) + TAIL;

export const totalFrames = (beats: BedahBeat[], fps: number) =>
  beats.reduce((a, b) => a + sceneFrames(b, fps), 0) - TRANSITION_FRAMES * Math.max(0, beats.length - 1);


import {BigNumber, PartLabel, Compare, Checklist, ProductCard, Disclaimer} from './components/hud';
import {getIllustration, Topic as VizTopic} from './viz/registry';
// ── enhanced scene components (kopi_bab specific) ─────────────────────────────
function SceneVisual({ beat, accent }: { beat: BedahBeat; accent: string }) {
  const { fps } = useVideoConfig();
  const frame = useCurrentFrame();
  const beatId = beat.id;

  // Particle background always active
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
      const bigScale = spring({frame, fps: 30, config: {damping: 15, stiffness: 100}});
      return (
        <AbsoluteFill style={{display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', fontFamily: FONT}}>
          {particles}
          <div
            style={{
              fontSize: 230,
              fontWeight: 900,
              color: accent,
              lineHeight: 1,
              letterSpacing: -8,
              transform: `scale(${bigScale})`,
            }}
          >
            75%
          </div>
          <div
            style={{
              marginTop: 30,
              fontSize: 130,
              filter: 'drop-shadow(0 18px 40px rgba(0,0,0,0.45))',
              transform: `rotate(${Math.sin(frame * 0.06) * 6}deg)`,
            }}
          >
            ☕
          </div>
        </AbsoluteFill>
      );

    case 's02': // Three mechanisms - slide in
      const slideX = spring({frame: frame - 10, fps: 30, config: {damping: 20, stiffness: 80}});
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

    case 's03': // Compare A vs B with wave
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
            <div style={{fontSize: 56, color: '#FFF', marginTop: 26}}>Asam â†‘</div>
            <div style={{fontSize: 40, color: accent, marginTop: 10}}>Peristaltik â†‘</div>
          </div>
        </AbsoluteFill>
      );

    case 's04': // Gastrin path + signal wave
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

    case 's05': // Checklist with staggered animation
      const items = [
        {text: 'Kafein: blok adenosine → kontraksi â†‘', delay: 0},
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

    case 's06': // Three types comparison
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

    case 's07': // Checklist with success marks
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

    case 's08': // Product card with subtle float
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

    case 's09': // disclaimer: pakai komponen Disclaimer generik (teks dari data)
      return null;

    default:
      return null;
  }
};

// ── layout / motion helpers ──────────────────────────────────────────────────

type Topic = 'kacamata' | 'pedas' | 'kopi';

const topicOf = (meta: BedahMeta): Topic => {
  const j = (meta.judul || '').toLowerCase();
  if (j.includes('kopi')) return 'kopi';
  if (j.includes('pedas')) return 'pedas';
  return 'kacamata';
};

// Output LLM sering membawa sisa markdown "**" — jangan pernah tampil di layar.
const cleanText = (s?: string) => (s ?? '').replace(/\*{1,3}/g, '').replace(/\s+/g, ' ').trim();

const headlineSize = (t: string) =>
  t.length <= 14 ? 92 : t.length <= 22 ? 82 : t.length <= 32 ? 70 : 60;

const clampSentence = (s: string, max = 140) => {
  if (s.length <= max) return s;
  const cut = s.slice(0, max);
  const end = Math.max(cut.lastIndexOf('. '), cut.lastIndexOf('? '), cut.lastIndexOf('! '));
  return end > 40 ? cut.slice(0, end + 1) : cut.replace(/\s+\S*$/, '') + '…';
};

function WordsIn({text, delay = 0, style}: {text: string; delay?: number; style?: React.CSSProperties}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(/\s+/).filter(Boolean);
  return (
    <span style={style}>
      {words.map((w, i) => {
        const s = spring({frame: frame - delay - i * 3, fps, config: {damping: 18, stiffness: 170}});
        return (
          <span
            key={`${w}-${i}`}
            style={{display: 'inline-block', opacity: s, transform: `translateY(${(1 - s) * 26}px)`}}
          >
            {w}&nbsp;
          </span>
        );
      })}
    </span>
  );
}

// Background berlapis: grid bergerak lambat + dua orb dengan kecepatan beda.
// Ini yang bikin frame terasa "punya kamera", bukan slide statis.
function SceneBackdrop({accent, frame, variant}: {accent: string; frame: number; variant: number}) {
  return (
    <>
      <AbsoluteFill
        style={{background: 'radial-gradient(110% 80% at 50% 32%, #131C2B 0%, #0B111A 52%, #06090F 100%)'}}
      />
      <div
        style={{
          position: 'absolute',
          inset: -240,
          backgroundImage: `linear-gradient(${accent}12 1px, transparent 1px), linear-gradient(90deg, ${accent}12 1px, transparent 1px)`,
          backgroundSize: '108px 108px',
          transform: `translate3d(${Math.sin(frame / 110) * 14}px, ${-frame * 0.22}px, 0) rotate(${variant * 0.18}deg)`,
          opacity: 0.5,
          maskImage: 'radial-gradient(70% 60% at 50% 42%, #000 0%, transparent 78%)',
          WebkitMaskImage: 'radial-gradient(70% 60% at 50% 42%, #000 0%, transparent 78%)',
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: variant % 2 === 0 ? -160 : undefined,
          right: variant % 2 === 1 ? -160 : undefined,
          top: 120,
          width: 620,
          height: 620,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}22 0%, transparent 65%)`,
          filter: 'blur(42px)',
          transform: `translateY(${Math.sin(frame / 80) * 18}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          left: variant % 2 === 1 ? -120 : undefined,
          right: variant % 2 === 0 ? -120 : undefined,
          bottom: 200,
          width: 520,
          height: 520,
          borderRadius: '50%',
          background: `radial-gradient(circle, ${accent}14 0%, transparent 68%)`,
          filter: 'blur(48px)',
          transform: `translateY(${Math.cos(frame / 95) * 22}px)`,
        }}
      />
      <AbsoluteFill
        style={{background: 'radial-gradient(100% 70% at 50% 45%, transparent 55%, #05070C 100%)'}}
      />
    </>
  );
}

// ── main Bedah component ──────────────────────────────────────────────────────

export type BedahProps = {
  meta: BedahMeta;
  beats: BedahBeat[];
  pilihan_kita?: PilihanKita[];
};

// Ilustrasi dipilih berdasarkan TOPIK + scene_type, bukan teks kalimat.
// Versi lama memakai beat.text.includes(...) sehingga video pedas menampilkan
// diagram mata dan kacamata.
function SceneIllustration({
  beat,
  progress,
  accent,
  topic,
}: {
  beat: BedahBeat;
  progress: number;
  accent: string;
  topic: Topic;
}) {
  const Component = getIllustration(topic, beat.scene_type);
  if (!Component) return null;
  return <Component progress={progress} accent={accent} />;
}


export const audioSrcOf = (beat: BedahBeat, meta: BedahMeta): string | null => {
  const raw = beat.audio_file;
  if (!raw) return null;
  const clean = raw.replace(/^\/+/, '');
  if (!meta.slug) return clean;
  if (clean.startsWith(`audio/${meta.slug}/`)) return clean;
  const file = clean.split('/').pop();
  return file ? `audio/${meta.slug}/${file}` : null;
};

export const Bedah: React.FC<BedahProps> = ({ meta, beats, pilihan_kita }) => {
  const { fps, width, height } = useVideoConfig();
  // Durasi WAJIB memakai sceneFrames (VO + head + tail). Versi lama memakai
  // audio_duration_frames saja, sehingga total komposisi lebih panjang dari
  // isinya: muncul ekor hitam 7-8 detik dan VO antar scene saling menimpa.
  const durations: number[] = beats.map((b) => sceneFrames(b, fps));

  // Pick transition style based on scene type for variety
  const getTransition = (fromType: string, toType: string) => {
    const pairs: Array<[string, string, {presentation: any; timing: any}]> = [
      // Kacamata transitions
      ['hook', 'masalah', {presentation: wipe({direction: 'from-left'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['masalah', 'bagian_1', {presentation: fade({}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_1', 'bagian_2', {presentation: slide({direction: 'from-right'}), timing: springTiming({config: {damping: 180}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_2', 'bagian_3', {presentation: flip({direction: 'from-right'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_3', 'bagian_4', {presentation: wipe({direction: 'from-top'}), timing: springTiming({config: {damping: 190}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_4', 'kenapa_penting', {presentation: fade({}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['kenapa_penting', 'pilihan_kita', {presentation: slide({direction: 'from-bottom'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['pilihan_kita', 'cta_disclaimer', {presentation: clockWipe({width, height}), timing: springTiming({config: {damping: 220}, durationInFrames: TRANSITION_FRAMES})}],
      // Pedas transitions
      ['hook', 'bagian_1', {presentation: wipe({direction: 'from-left'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_1', 'bagian_2', {presentation: flip({direction: 'from-right'}), timing: springTiming({config: {damping: 180}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_2', 'bagian_3', {presentation: slide({direction: 'from-right'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_3', 'bagian_4', {presentation: wipe({direction: 'from-top'}), timing: springTiming({config: {damping: 180}, durationInFrames: TRANSITION_FRAMES})}],
      ['bagian_4', 'cta_disclaimer', {presentation: fade({}), timing: springTiming({config: {damping: 220}, durationInFrames: TRANSITION_FRAMES})}],
    ];
    const match = pairs.find(([from, to]) => from === fromType && to === toType);
    if (match) return match[2];
    return {presentation: wipe({direction: 'from-bottom-right'}), timing: springTiming({config: {damping: 200}, durationInFrames: TRANSITION_FRAMES})};
  };

  return (
    <TransitionSeries>
      {beats.map((beat, i) => {
        const audioSrc = audioSrcOf(beat, meta);
        const audioLen = voiceFrames(beat, fps);
        return (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={durations[i]}>
              <SceneContent
                beat={beat}
                meta={meta}
                accent={ACCENTS[beat.scene_type] ?? ACCENTS.hook}
                index={i}
                total={beats.length}
              />
              {audioSrc && (
                <Sequence from={AUDIO_LEAD} durationInFrames={audioLen}>
                  <Audio
                    src={staticFile(audioSrc)}
                    volume={(f) =>
                      interpolate(
                        f,
                        [0, 4, Math.max(5, audioLen - 9), audioLen],
                        [0, 1, 1, 0],
                        {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
                      )
                    }
                  />
                </Sequence>
              )}
            </TransitionSeries.Sequence>
            {i < beats.length - 1 && (() => {
              const nextBeat = beats[i + 1];
              const trans = getTransition(beat.scene_type, nextBeat.scene_type);
              return (
                <TransitionSeries.Transition
                  presentation={trans.presentation}
                  timing={trans.timing}
                />
              );
            })()}
          </React.Fragment>
        );
      })}
    </TransitionSeries>
  );
};

const SceneContent: React.FC<{
  beat: BedahBeat;
  meta: BedahMeta;
  accent: string;
  index: number;
  total: number;
}> = ({beat, meta, accent, index, total}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const audioDur = Math.max(1, voiceFrames(beat, fps));
  const sceneDur = sceneFrames(beat, fps);
  const progress = Math.min(frame / audioDur, 1);
  const topic = topicOf(meta);

  const inT = spring({frame, fps, config: {damping: 16, stiffness: 180}});
  const subSpring = spring({frame: Math.max(0, frame - 5), fps, config: {damping: 18, stiffness: 150}});
  const exit = interpolate(frame, [Math.max(0, sceneDur - 26), Math.max(1, sceneDur - 10)], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const vProps = (beat.visual?.props ?? {}) as Record<string, unknown>;
  const hasOwnVisual = Boolean(beat.scene_visual);
  const showIllustration =
    !hasOwnVisual &&
    ['masalah', 'bagian_1', 'bagian_2', 'bagian_3', 'bagian_4', 'bagian_5'].includes(beat.scene_type);
  const generic = !hasOwnVisual && !showIllustration ? beat.visual?.component : undefined;

  // Kamera: 4 gerakan bergantian supaya tidak monoton zoom in/out.
  const t = Math.min(1, frame / Math.max(1, sceneDur));
  const ease = t * t * (3 - 2 * t);
  const cameras = [
    `scale(${1 + 0.06 * ease}) translateY(${-12 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${-38 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${38 * ease}px)`,
    `scale(1.055) translateY(${16 * ease}px) rotate(${0.7 * ease}deg)`,
  ];
  const camera = cameras[index % cameras.length];

  const title = cleanText(beat.text);
  const sub = cleanText(beat.subtext);
  const caption = cleanText(beat.caption) || clampSentence(cleanText(beat.voiceover), 135);

  // Jangan tampilkan judul dua kali kalau visual sudah memuat teks yang sama.
  const duplicateTitle =
    beat.visual?.component === 'BigNumber' || (hasOwnVisual && beat.scene_type === 'hook');

  return (
    <AbsoluteFill style={{backgroundColor: BG, overflow: 'hidden'}}>
      <SceneBackdrop accent={accent} frame={frame} variant={index} />

      {/* Zona visual: 110 - 960 */}
      <div
        style={{
          position: 'absolute',
          top: 110,
          left: 30,
          right: 30,
          height: 850,
          opacity: inT * exit,
          transform: camera,
          transformOrigin: '50% 45%',
          fontFamily: FONT,
          overflow: 'hidden',
        }}
      >
        {hasOwnVisual && (
          <div
            style={{
              position: 'absolute',
              inset: 0,
              transform: 'scale(0.9) translateY(-18px)',
              transformOrigin: '50% 45%',
            }}
          >
            <SceneVisual beat={beat} accent={accent} />
          </div>
        )}
        {showIllustration && (
          <div style={{position: 'absolute', inset: 0}}>
            <SceneIllustration beat={beat} progress={progress} accent={accent} topic={topic} />
          </div>
        )}
        {generic && (
          <div style={{position: 'absolute', inset: 0}}>
            {generic === 'BigNumber' && (
              <BigNumber
                value={title}
                unit={(vProps.unit as string) ?? ''}
                accent={accent}
                progress={progress}
                to={typeof vProps.to === 'number' ? (vProps.to as number) : undefined}
                suffix={(vProps.suffix as string) ?? ''}
              />
            )}
            {generic === 'PartLabel' && (
              <PartLabel
                label={(vProps.label as string) ?? title}
                caption={vProps.caption as string | undefined}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Compare' && (
              <Compare
                a={(vProps.a as string) ?? ''}
                b={(vProps.b as string) ?? ''}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Checklist' && (
              <Checklist items={(vProps.items as string[]) ?? []} accent={accent} progress={progress} />
            )}
            {generic === 'ProductCard' && (
              <ProductCard
                nama={(vProps.nama as string) ?? title}
                harga_kisaran={(vProps.harga_kisaran as string) ?? ''}
                kelebihan={(vProps.kelebihan as string[]) ?? []}
                kekurangan={(vProps.kekurangan as string[]) ?? []}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Disclaimer' && (
              <Disclaimer text={(vProps.text as string) ?? sub} accent={accent} progress={progress} />
            )}
          </div>
        )}
      </div>

      {/* Zona judul: 1000 - 1300 */}
      <div style={{position: 'absolute', top: 1000, left: 56, right: 56, textAlign: 'center', opacity: exit}}>
        {!duplicateTitle && (
          <div
            style={{
              opacity: inT,
              fontSize: headlineSize(title),
              fontWeight: 900,
              color: INK,
              fontFamily: FONT,
              letterSpacing: -2.5,
              lineHeight: 1.03,
            }}
          >
            <WordsIn text={title} />
          </div>
        )}
        {sub && (
          <div
            style={{
              marginTop: duplicateTitle ? 0 : 20,
              fontSize: 36,
              color: accent,
              fontWeight: 700,
              fontFamily: FONT,
              lineHeight: 1.25,
              opacity: subSpring * exit,
              transform: `translateY(${interpolate(subSpring, [0, 1], [26, 0])}px)`,
            }}
          >
            {sub}
          </div>
        )}
      </div>

      {/* Zona caption: 1340 - bottom 230. Pakai caption pendek, bukan seluruh VO. */}
      <div
        style={{
          position: 'absolute',
          top: 1340,
          left: 74,
          right: 74,
          bottom: 230,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontSize: 33,
            lineHeight: 1.5,
            color: '#C7D0DE',
            fontFamily: FONT,
            textAlign: 'center',
            maxHeight: 300,
            overflow: 'hidden',
            opacity:
              interpolate(frame, [8, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * exit,
            transform: `translateY(${interpolate(frame, [8, 18], [18, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}px)`,
          }}
        >
          {caption}
        </div>
      </div>

      {/* Progress bar tipis, tanpa HUD ramai */}
      <div style={{position: 'absolute', top: 0, left: 0, right: 0, height: 5, background: '#0F1622'}}>
        <div
          style={{
            height: '100%',
            width: `${((index + t) / Math.max(1, total)) * 100}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent}66)`,
            boxShadow: `0 0 14px ${accent}77`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
