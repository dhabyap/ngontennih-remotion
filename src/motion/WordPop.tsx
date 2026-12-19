import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import {DUR, EASE} from './easing';

/** Quick staggered reveal for short headlines. Keep the stagger tight (2–4 frames). */
export const WordPop: React.FC<{
  text: string;
  delay?: number;
  stagger?: number;
  duration?: number;
  immediate?: boolean;
}> = ({text, delay = 0, stagger = 3, duration = DUR.enter, immediate = false}) => {
  const frame = useCurrentFrame();
  const words = text.trim().split(/\s+/).filter(Boolean);
  return (
    <span>
      {words.map((word, index) => {
        const start = delay + index * stagger;
        const progress = immediate
          ? interpolate(frame, [index * 2, index * 2 + 6], [0.75, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          : interpolate(frame, [start, start + Math.max(1, duration)], [0, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
        const pop = EASE.pop(progress);
        const opacity = immediate
          ? interpolate(progress, [0.75, 1], [0.85, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })
          : interpolate(progress, [0, 0.22, 1], [0, 1, 1], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            });
        return (
          <React.Fragment key={`${word}-${index}`}>
            <span
              style={{
                display: 'inline-block',
                opacity,
                transform: `translate3d(0, ${(1 - pop) * 14}px, 0) scale(${0.84 + 0.16 * pop})`,
                transformOrigin: '50% 75%',
              }}
            >
              {word}
            </span>
            {index < words.length - 1 ? '\u00A0' : ''}
          </React.Fragment>
        );
      })}
    </span>
  );
};
