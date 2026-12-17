import {Easing, interpolate} from 'remotion';

/** 0 → 1 di antara `from` dan `to`, selalu di-clamp di kedua sisi. */
export const reveal = (
  progress: number,
  from: number,
  to: number,
  easing: (t: number) => number = Easing.out(Easing.cubic),
) =>
  interpolate(progress, [from, to], [0, 1], {
    easing,
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

/** Sedikit overshoot, untuk elemen yang perlu terasa "pop". */
export const pop = Easing.out(Easing.back(1.6));

export const SURFACE = '#0D1420';
