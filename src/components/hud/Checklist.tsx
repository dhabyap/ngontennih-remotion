import React from 'react';
import {interpolate} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

export const Checklist: React.FC<{
  items: string[];
  accent: string;
  progress: number;
}> = ({items, accent, progress}) => {
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 30, padding: '0 70px'}}>
      {items.map((item, i) => {
        const reveal = interpolate(progress, [0.15 + i * 0.25, 0.3 + i * 0.25], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
        const x = interpolate(reveal, [0, 1], [-50, 0]);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: reveal, transform: `translateX(${x}px)`}}>
            <div style={{width: 44, height: 44, borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900, color: colors.bg}}>
              {i + 1}
            </div>
            <span style={{fontSize: 40, color: colors.ink, fontWeight: 600, fontFamily: FONT}}>{item}</span>
          </div>
        );
      })}
    </div>
  );
};
