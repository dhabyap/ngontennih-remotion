import React from 'react';
import {interpolate} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

export const ProductCard: React.FC<{
  nama: string;
  harga_kisaran: string;
  kelebihan: string[];
  kekurangan: string[];
  accent: string;
  progress: number;
}> = ({nama, harga_kisaran, kelebihan, kekurangan, accent, progress}) => {
  const scale = interpolate(progress, [0, 0.15], [0.8, 1], {extrapolateLeft: 'clamp'});
  const opacity = interpolate(progress, [0, 0.15], [0, 1], {extrapolateLeft: 'clamp'});
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity, transform: `scale(${scale})`}}>
      <div style={{width: '88%', maxWidth: 840, borderRadius: 16, border: `3px solid ${accent}`, background: '#0D1420', padding: 44}}>
        <div style={{fontSize: 46, fontWeight: 900, color: colors.ink, marginBottom: 10, fontFamily: FONT}}>{nama}</div>
        <div style={{fontSize: 42, color: accent, fontWeight: 800, marginBottom: 28, fontFamily: FONT, letterSpacing: -0.5}}>{harga_kisaran}</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
          {kelebihan.map((k, i) => (
            <div key={`k-${i}`} style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <span style={{color: colors.good, fontSize: 34, fontWeight: 900, fontFamily: FONT}}>{'✓'}</span>
              <span style={{fontSize: 32, color: colors.ink, fontWeight: 500, fontFamily: FONT}}>{k}</span>
            </div>
          ))}
          {kekurangan.map((k, i) => (
            <div key={`x-${i}`} style={{display: 'flex', alignItems: 'center', gap: 14}}>
              <span style={{color: colors.bad, fontSize: 34, fontWeight: 900, fontFamily: FONT}}>{'✗'}</span>
              <span style={{fontSize: 32, color: colors.muted, fontWeight: 500, fontFamily: FONT}}>{k}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
