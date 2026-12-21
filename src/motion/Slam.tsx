import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {DUR, EASE, tween} from './easing';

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

export type SlamFrom = 'top' | 'bottom' | 'left' | 'right';
const AXIS: Record<SlamFrom, {x: number; y: number}> = {top: {x: 0, y: -1}, bottom: {x: 0, y: 1}, left: {x: -1, y: 0}, right: {x: 1, y: 0}};

/** State hantaman berarah: masuk cepat (60%), mengendap dengan overshoot + squash-stretch (40%). */
export const slamState = (frame: number, at: number, from: SlamFrom = 'top', power = 1, dist = 320) => {
  const total = 10;
  const t = (frame - at) / total;
  if (t < 0) return {visible: false, tx: 0, ty: 0, sx: 1, sy: 1};
  const a = tween(frame, at, total * 0.6, EASE.enter);
  const b = Math.min(1, Math.max(0, (t - 0.6) / 0.4));
  const ax = AXIS[from];
  const settle = Math.sin(Math.PI * b) * 0.06 * power;
  const pos = (1 - a) * dist - settle * dist * 0.35;
  const squash = Math.sin(Math.PI * Math.min(1, Math.max(0, (t - 0.45) / 0.55))) * 0.1 * power;
  const vertical = ax.y !== 0;
  return {
    visible: true,
    tx: ax.x * pos,
    ty: ax.y * pos,
    sx: vertical ? 1 + squash * 0.6 : 1 - squash,
    sy: vertical ? 1 - squash : 1 + squash * 0.6,
  };
};
