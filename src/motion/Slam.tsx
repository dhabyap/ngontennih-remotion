import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {DUR, EASE} from './easing';

export type SlamDirection = 'left' | 'right' | 'top' | 'bottom';

/**
 * Directional headline hit with a restrained squash/settle.
 * Reserve for the hook or one key payoff per scene; don't use on small body copy.
 */
export const Slam: React.FC<{
  children: React.ReactNode;
  direction?: SlamDirection;
  delay?: number;
  duration?: number;
  power?: number;
  immediate?: boolean;
  style?: React.CSSProperties;
}> = ({children, direction = 'bottom', delay = 0, duration = DUR.enter + 2, power = 1, immediate = false, style}) => {
  const frame = useCurrentFrame();
  const p = immediate
    ? interpolate(frame, [0, 8], [0.65, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : interpolate(frame, [delay, delay + Math.max(1, duration)], [0, 1], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });
  const eased = EASE.enter(p);
  const distance = 76 * Math.max(0.25, Math.min(1.25, power));
  const x = direction === 'left' ? -distance : direction === 'right' ? distance : 0;
  const y = direction === 'top' ? -distance : direction === 'bottom' ? distance : 0;
  const squash = Math.sin(Math.min(1, p / 0.72) * Math.PI) * 0.055 * power;
  const scaleX = 1 + squash;
  const scaleY = 1 - squash * 0.72;
  const opacity = immediate
    ? interpolate(p, [0.65, 1], [0.88, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : interpolate(p, [0, 0.18, 1], [0, 1, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  return (
    <div
      style={{
        opacity,
        transform: `translate3d(${x * (1 - eased)}px, ${y * (1 - eased)}px, 0) scale(${scaleX}, ${scaleY})`,
        transformOrigin: '50% 60%',
        ...style,
      }}
    >
      {children}
    </div>
  );
};
