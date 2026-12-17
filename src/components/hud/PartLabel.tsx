import React from 'react';
import {FONT, colors} from '../../theme/tokens';
import {reveal} from './motion';

export const PartLabel: React.FC<{
  label: string;
  caption?: string;
  accent: string;
  progress: number;
}> = ({label, caption, accent, progress}) => {
  const opacity = reveal(progress, 0, 0.15);
  const y = (1 - opacity) * 30;
  const line = reveal(progress, 0.08, 0.3);
  const cap = reveal(progress, 0.16, 0.32);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity, transform: `translateY(${y}px)`}}>
      <span style={{fontSize: 64, fontWeight: 900, color: colors.ink, fontFamily: FONT, letterSpacing: -1, textAlign: 'center', padding: '0 50px'}}>{label}</span>
      <div style={{width: 120, height: 6, borderRadius: 3, background: accent, marginTop: 18, transform: `scaleX(${line})`}} />
      {caption && <span style={{fontSize: 38, color: accent, fontWeight: 600, marginTop: 14, fontFamily: FONT, textAlign: 'center', padding: '0 50px', opacity: cap}}>{caption}</span>}
    </div>
  );
};
