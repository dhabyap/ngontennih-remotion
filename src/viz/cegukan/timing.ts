import {interpolate} from 'remotion';

// Ritme "hik" dipakai bersama oleh ilustrasi, shake, dan SFX supaya selalu sinkron.
export const HIK_CYCLE = 96; // frame per siklus napas
export const HIK_HIT = 44; // frame di dalam siklus saat pita suara menutup ("hik!")

/** Frame lokal scene tempat "hik" terjadi, selama masih di dalam scene. */
export const hikFrames = (sceneDur: number, first = HIK_HIT): number[] => {
  const out: number[] = [];
  for (let f = first; f < sceneDur - 12; f += HIK_CYCLE) out.push(f);
  return out;
};

const smooth = (v: number) => v * v * (3 - 2 * v);
const clampOpt = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;

/** Fase satu siklus napas-cegukan (semua 0..1). Sumber tunggal untuk ilustrasi tubuh. */
export const cyclePhase = (frame: number) => {
  const c = frame % HIK_CYCLE;
  return {
    c,
    inhale: smooth(interpolate(c, [0, 28, 48, 96], [0, 1, 0.4, 0], {extrapolateRight: 'clamp'})),
    spasm: smooth(interpolate(c, [34, 40, 46, 53], [0, 1, 0.35, 0], clampOpt)),
    closure: smooth(interpolate(c, [42, 47, 54, 59], [0, 1, 1, 0], clampOpt)),
    airIn: smooth(interpolate(c, [3, 28, 38], [0, 1, 0], clampOpt)),
  };
};
