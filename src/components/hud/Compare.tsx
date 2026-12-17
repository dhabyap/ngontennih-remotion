import React from 'react';
import {FONT, colors, alpha} from '../../theme/tokens';
import {SURFACE, pop, reveal} from './motion';

export const Compare: React.FC<{
  a: string;
  b: string;
  accent: string;
  progress: number;
}> = ({a, b, accent, progress}) => {
  const inA = reveal(progress, 0, 0.2);
  const inB = reveal(progress, 0.25, 0.45);
  const popB = reveal(progress, 0.25, 0.48, pop);
  // A meredup sedikit begitu B masuk, supaya fokus pindah ke B.
  const dimA = 1 - 0.35 * reveal(progress, 0.45, 0.6);
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 50px'}}>
      <div style={{display: 'flex', alignItems: 'stretch', justifyContent: 'center', gap: 24, width: '100%'}}>
      <div style={{flex: 1, maxWidth: 440, minHeight: 280, borderRadius: 12, border: `2px solid ${alpha(accent, 0.25)}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: inA * dimA, transform: `translateX(${(inA - 1) * 60}px)`, padding: 24, background: SURFACE}}>
        <span style={{fontSize: 30, color: accent, fontWeight: 700, marginBottom: 14, fontFamily: FONT, letterSpacing: 2}}>A</span>
        <span style={{fontSize: 34, color: colors.ink, fontWeight: 600, textAlign: 'center', fontFamily: FONT, lineHeight: 1.3}}>{a}</span>
      </div>
      <div style={{flex: 1, maxWidth: 440, minHeight: 280, borderRadius: 12, border: `3px solid ${accent}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity: inB, transform: `translateX(${(1 - inB) * 60}px) scale(${0.92 + 0.08 * popB})`, boxShadow: `0 0 ${48 * inB}px ${alpha(accent, 0.3)}`, padding: 24, background: `linear-gradient(160deg, ${alpha(accent, 0.1)} 0%, ${SURFACE} 100%)`}}>
        <span style={{fontSize: 30, color: accent, fontWeight: 700, marginBottom: 14, fontFamily: FONT, letterSpacing: 2}}>B</span>
        <span style={{fontSize: 34, color: colors.ink, fontWeight: 600, textAlign: 'center', fontFamily: FONT, lineHeight: 1.3}}>{b}</span>
      </div>
      </div>
    </div>
  );
};
