import React from 'react';
import {spring, useCurrentFrame, useVideoConfig} from 'remotion';

/** Stiker emoji yang pop dengan overshoot lalu melayang pelan (jadi "event visual" di detik pertama). */
export const StickerPop: React.FC<{
  icon: string;
  accent: string;
  delay?: number;
  top?: number;
  left?: number;
  size?: number;
}> = ({icon, accent, delay = 8, top = 240, left = 40, size = 128}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = spring({frame: Math.max(0, frame - delay), fps, config: {damping: 9, stiffness: 190, mass: 0.7}});
  const float = Math.sin(frame * 0.07) * 8;
  const tilt = -10 + Math.sin(frame * 0.05) * 5;
  return (
    <div
      style={{
        position: 'absolute',
        top,
        left,
        width: size,
        height: size,
        borderRadius: size / 2,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        fontSize: size * 0.58,
        background: `radial-gradient(circle at 35% 30%, ${accent}55, ${accent}14 70%)`,
        border: `3px solid ${accent}99`,
        boxShadow: `0 0 36px ${accent}44`,
        transform: `translateY(${float}px) rotate(${tilt}deg) scale(${s})`,
        opacity: Math.min(1, s * 1.4),
      }}
    >
      {icon}
    </div>
  );
};
