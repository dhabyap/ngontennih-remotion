import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {DUR, EASE} from './easing';

/**
 * Gambar garis SVG bertahap (garis penunjuk, konektor, underline) memakai pathLength=1.
 * Gunakan di dalam elemen `<svg>`.
 */
export const LineDraw: React.FC<{
  d: string;
  stroke: string;
  strokeWidth?: number;
  delay?: number;
  duration?: number;
  strokeLinecap?: 'round' | 'butt' | 'square';
  opacity?: number;
}> = ({d, stroke, strokeWidth = 3, delay = 0, duration = DUR.enter + 4, strokeLinecap = 'round', opacity = 1}) => {
  const frame = useCurrentFrame();
  const raw = interpolate(frame, [delay, delay + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p = EASE.enter(raw);

  return (
    <path
      d={d}
      fill="none"
      stroke={stroke}
      strokeWidth={strokeWidth}
      strokeLinecap={strokeLinecap}
      pathLength={1}
      strokeDasharray="1"
      strokeDashoffset={1 - p}
      opacity={p > 0.01 ? opacity : 0}
    />
  );
};
