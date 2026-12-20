import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {EASE, tween} from './easing';

/**
 * Count-up deterministik yang selesai sebelum VO habis menyebut angka.
 * Memakai `tabular-nums` agar lebar angka tidak bergetar saat naik.
 */
export const Counter: React.FC<{
  to: number;
  from?: number;
  delay?: number;
  duration?: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  locale?: string;
  style?: React.CSSProperties;
}> = ({
  to,
  from = 0,
  delay = 2,
  duration = 24,
  prefix = '',
  suffix = '',
  decimals,
  locale = 'id-ID',
  style,
}) => {
  const frame = useCurrentFrame();
  const raw = interpolate(frame, [delay, delay + Math.max(1, duration)], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const p = EASE.enter(raw);
  const val = from + (to - from) * p;
  const dec = decimals ?? Math.min(2, String(to).split('.')[1]?.length ?? 0);
  const formatted = val.toLocaleString(locale, {
    minimumFractionDigits: dec,
    maximumFractionDigits: dec,
  });

  return (
    <span style={{fontVariantNumeric: 'tabular-nums', ...style}}>
      {prefix}
      {formatted}
      {suffix}
    </span>
  );
};

/** Nilai hitung-naik yang MENDARAT tepat di frame `landAt` (mis. saat kata "48" diucapkan). */
export const counterValue = (frame: number, to: number, landAt: number, dur = 14): number =>
  Math.round(to * tween(frame, landAt - dur, dur, EASE.enter));
