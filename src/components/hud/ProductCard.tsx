import React from 'react';
import {FONT, colors} from '../../theme/tokens';
import {SURFACE, pop, reveal} from './motion';

export const ProductCard: React.FC<{
  nama: string;
  harga_kisaran: string;
  kelebihan: string[];
  kekurangan: string[];
  accent: string;
  progress: number;
}> = ({nama, harga_kisaran, kelebihan, kekurangan, accent, progress}) => {
  const scale = 0.85 + 0.15 * reveal(progress, 0, 0.18, pop);
  const opacity = reveal(progress, 0, 0.12);
  const priceIn = reveal(progress, 0.1, 0.24);
  const rows = kelebihan.length + kekurangan.length;
  const step = rows > 1 ? 0.45 / (rows - 1) : 0;
  const row = (i: number): React.CSSProperties => {
    const t = reveal(progress, 0.2 + i * step, 0.32 + i * step);
    return {display: 'flex', alignItems: 'center', gap: 14, opacity: t, transform: `translateX(${(t - 1) * 30}px)`};
  };
  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', opacity, transform: `scale(${scale})`}}>
      <div style={{width: '88%', maxWidth: 840, borderRadius: 16, border: `3px solid ${accent}`, background: SURFACE, padding: 44}}>
        <div style={{fontSize: 46, fontWeight: 900, color: colors.ink, marginBottom: 10, fontFamily: FONT}}>{nama}</div>
        <div style={{fontSize: 42, color: accent, fontWeight: 800, marginBottom: 28, opacity: priceIn, fontFamily: FONT, letterSpacing: -0.5}}>{harga_kisaran}</div>
        <div style={{display: 'flex', flexDirection: 'column', gap: 14}}>
          {kelebihan.map((k, i) => (
            <div key={`k-${i}`} style={row(i)}>
              <span style={{color: colors.good, fontSize: 34, fontWeight: 900, fontFamily: FONT}}>{'✓'}</span>
              <span style={{fontSize: 32, color: colors.ink, fontWeight: 500, fontFamily: FONT}}>{k}</span>
            </div>
          ))}
          {kekurangan.map((k, i) => (
            <div key={`x-${i}`} style={row(kelebihan.length + i)}>
              <span style={{color: colors.bad, fontSize: 34, fontWeight: 900, fontFamily: FONT}}>{'✗'}</span>
              <span style={{fontSize: 32, color: colors.muted, fontWeight: 500, fontFamily: FONT}}>{k}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
