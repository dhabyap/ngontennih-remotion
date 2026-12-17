import React from 'react';
import {interpolate} from 'remotion';
import {FONT, colors, alpha} from '../../theme/tokens';

export const Disclaimer: React.FC<{
  text: string;
  accent: string;
  progress: number;
}> = ({text, accent, progress}) => {
  const opacity = interpolate(progress, [0.05, 0.4], [0, 1], {extrapolateLeft: 'clamp'});
  const y = interpolate(progress, [0.05, 0.4], [40, 0], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 70px', opacity, transform: `translateY(${y}px)`}}>
      <div style={{fontSize: 34, color: colors.muted, fontWeight: 500, textAlign: 'center', lineHeight: 1.7, border: `2px solid ${alpha(accent, 0.19)}`, borderRadius: 14, padding: '36px 44px', background: alpha(accent, 0.04), fontFamily: FONT}}>
        {text}
      </div>
    </div>
  );
};
