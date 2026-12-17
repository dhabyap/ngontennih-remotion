import React from 'react';
import {interpolate} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

export const Compare: React.FC<{
  a: string;
  b: string;
  accent: string;
  progress: number;
}> = ({a, b, accent, progress}) => {
  const opacityA = interpolate(progress, [0, 0.25], [0, 1], {extrapolateLeft: 'clamp'});
  const opacityB = interpolate(progress, [0.25, 0.5], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 24}}>
      <div style={{flex: 1, maxWidth: 440, minHeight: 280, borderRadius: 12, border: `2px solid ${accent}40`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: opacityA, padding: 24, background: '#0D1420'}}>
        <span style={{fontSize: 30, color: accent, fontWeight: 700, marginBottom: 14, fontFamily: FONT, letterSpacing: 2}}>A</span>
        <span style={{fontSize: 34, color: colors.ink, fontWeight: 600, textAlign: 'center', fontFamily: FONT, lineHeight: 1.3}}>{a}</span>
      </div>
      <div style={{flex: 1, maxWidth: 440, minHeight: 280, borderRadius: 12, border: `3px solid ${accent}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: opacityB, padding: 24, background: `linear-gradient(160deg, ${accent}18 0%, #0D1420 100%)`}}>
        <span style={{fontSize: 30, color: accent, fontWeight: 700, marginBottom: 14, fontFamily: FONT, letterSpacing: 2}}>B</span>
        <span style={{fontSize: 34, color: colors.ink, fontWeight: 600, textAlign: 'center', fontFamily: FONT, lineHeight: 1.3}}>{b}</span>
      </div>
    </div>
  );
};
