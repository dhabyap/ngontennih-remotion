import React from 'react';
import {interpolate} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

export const PartLabel: React.FC<{
  label: string;
  caption?: string;
  accent: string;
  progress: number;
}> = ({label, caption, accent, progress}) => {
  const opacity = interpolate(progress, [0, 0.15], [0, 1], {extrapolateLeft: 'clamp'});
  const y = interpolate(progress, [0, 0.15], [30, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity, transform: `translateY(${y}px)`}}>
      <span style={{fontSize: 64, fontWeight: 900, color: colors.ink, fontFamily: FONT, letterSpacing: -1}}>{label}</span>
      {caption && <span style={{fontSize: 38, color: accent, fontWeight: 600, marginTop: 14, fontFamily: FONT}}>{caption}</span>}
    </div>
  );
};
