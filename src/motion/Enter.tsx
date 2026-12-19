import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {DUR, EASE} from './easing';

type EnterPreset = 'rise' | 'scale' | 'fade';

/**
 * Small, repeatable entrance for supporting UI.
 * Use on labels, subtitles, or cards; avoid stacking it with Slam on the same element.
 */
export const Enter: React.FC<{
  children: React.ReactNode;
  delay?: number;
  duration?: number;
  distance?: number;
  preset?: EnterPreset;
  immediate?: boolean;
  style?: React.CSSProperties;
}> = ({children, delay = 0, duration = DUR.enter, distance = 22, preset = 'rise', immediate = false, style}) => {
  const frame = useCurrentFrame();
  const raw = immediate
    ? interpolate(frame, [0, 6], [0.82, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : interpolate(frame, [delay, delay + Math.max(1, duration)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const p = EASE.enter(raw);
  const opacity = p;
  const transform =
    preset === 'rise'
      ? `translate3d(0, ${(1 - p) * distance}px, 0)`
      : preset === 'scale'
        ? `scale(${0.86 + p * 0.14})`
        : 'none';

  return <div style={{opacity, transform, ...style}}>{children}</div>;
};
