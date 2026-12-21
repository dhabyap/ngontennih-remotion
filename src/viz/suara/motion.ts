// Primitif animasi untuk topik suara. Semua deterministik dari frame/fps (lihat MOTION-STANDARD §11).
// Tidak memakai Math.random(), CSS animation, atau SMIL.
import {interpolate} from 'remotion';

export const reveal = (
  progress: number,
  from: number,
  to: number,
  easing: (t: number) => number = (t) => 1 - Math.pow(1 - t, 3),
): number =>
  interpolate(progress, [from, to], [0, 1], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Easing ease-out-cubic (bukan keagamaan random). */
export const easeOutCubic = (t: number): number => 1 - Math.pow(1 - t, 3);

/** Easing in-out-sine: halus untuk kamera & pergeseran dua arah. */
export const easeInOutSine = (t: number): number => -(Math.cos(Math.PI * t) - 1) / 2;

/** Generator waveform deterministik dari seed string (bukan Math.random). */
const hashString = (input: string): number => {
  let h = 2166136261;
  for (let i = 0; i < input.length; i++) {
    h ^= input.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
};

const rand = (seed: number): number => {
  // xorshift32 — cepat dan deterministik per seed.
  let x = seed >>> 0;
  x ^= x << 13;
  x ^= x >>> 17;
  x ^= x << 5;
  return (x >>> 0) / 4294967295;
};

export const waveValues = (
  count: number,
  seed: string,
  frame: number,
  fps: number,
  opts: {base?: number; amp?: number; speed?: number} = {},
): number[] => {
  const {base = 16, amp = 46, speed = 3.2} = opts;
  const h = hashString(seed);
  return Array.from({length: count}, (_, i) => {
    const n = rand(h + i * 747796405) * 0.65 + 0.35;
    const osc = Math.sin((frame / fps) * Math.PI * 2 * speed + i * 0.55 + n * 6) * amp * n;
    return Math.max(6, base + osc);
  });
};
