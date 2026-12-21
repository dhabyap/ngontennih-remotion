import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {DUR, EASE} from './easing';

export type ExitPreset = 'fade' | 'sink' | 'scale';

/**
 * Keluar cepat dan bersih di akhir scene memakai EASE.exit (lebih cepat dari Enter).
 * Sebelum `startFrame`, elemen tampil normal tanpa perubahan layout/opacity.
 */
export const Exit: React.FC<{
  children: React.ReactNode;
  durationInFrames: number;
  duration?: number;
  distance?: number;
  preset?: ExitPreset;
  style?: React.CSSProperties;
}> = ({children, durationInFrames, duration = DUR.exit, distance = 18, preset = 'fade', style}) => {
  const frame = useCurrentFrame();
  const dur = Math.max(1, duration);
  const start = Math.max(0, durationInFrames - dur);

  if (frame <= start) {
    return <div style={style}>{children}</div>;
  }

  const raw = interpolate(frame, [start, durationInFrames], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p = EASE.exit(raw);
  const opacity = 1 - p;
  const transform =
    preset === 'sink'
      ? `translate3d(0, ${p * distance}px, 0)`
      : preset === 'scale'
        ? `scale(${1 - p * 0.08})`
        : 'none';

  return <div style={{opacity, transform, ...style}}>{children}</div>;
};
