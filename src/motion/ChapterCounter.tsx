import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {FONT} from '../theme/tokens';
import {EASE} from './easing';

/**
 * Penanda posisi babak di pojok kanan atas (slot yang sama dengan brandHandle).
 * Dipakai saat `fx.motion.chapters` aktif supaya penonton tahu posisi cerita,
 * meniru step-indicator konten referensi tanpa menambah clutter di tengah frame.
 */
export const ChapterCounter: React.FC<{
  index: number;
  total: number;
  accent: string;
  ink?: string;
  /** Frame mulai pop (default 4). */
  delay?: number;
}> = ({index, total, accent, ink, delay = 4}) => {
  const frame = useCurrentFrame();
  const raw = interpolate(frame, [delay, delay + 8], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p = EASE.enter(raw);
  const pad = (n: number) => String(n).padStart(2, '0');
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'baseline',
        gap: 6,
        fontFamily: FONT,
        fontWeight: 800,
        fontSize: 22,
        letterSpacing: 1.5,
        opacity: p,
        transform: `translateY(${(1 - p) * -8}px)`,
      }}
    >
      <span style={{color: accent}}>{pad(index + 1)}</span>
      <span style={{color: ink ?? 'rgba(244,247,251,0.45)'}}>/ {pad(total)}</span>
    </div>
  );
};
