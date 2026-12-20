import {Easing, interpolate} from 'remotion';

/** Curves used by the motion kit. Keep these shared so motion feels related. */
export const EASE = {
  enter: Easing.out(Easing.exp),
  exit: Easing.in(Easing.exp),
  pop: Easing.out(Easing.back(1.45)),
  camera: Easing.inOut(Easing.cubic),
} as const;

/** Timing tokens are tuned for a 30 fps vertical short. */
export const DUR = {
  micro: 5,
  enter: 10,
  exit: 7,
  transition: 10,
  hold: 12,
} as const;

export const clamp01 = (value: number): number => Math.min(1, Math.max(0, value));

export const lerp = (from: number, to: number, progress: number): number =>
  from + (to - from) * clamp01(progress);

/** Tween 0..1 antara frame `start` dan `start+dur` dengan easing. */
export const tween = (frame: number, start: number, dur: number, easing: (t: number) => number = EASE.enter): number =>
  interpolate(frame, [start, start + Math.max(1, dur)], [0, 1], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
