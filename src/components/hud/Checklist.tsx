import React from 'react';
import {FONT, colors} from '../../theme/tokens';
import {pop, reveal} from './motion';

export const Checklist: React.FC<{
  items: string[];
  accent: string;
  progress: number;
}> = ({items, accent, progress}) => {
  // Jadwal dibagi sesuai jumlah item, jadi semua selesai muncul di progress 0.75.
  const step = items.length > 1 ? 0.5 / (items.length - 1) : 0;

  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'center', gap: 30, padding: '0 70px'}}>
      {items.map((item, i) => {
        const start = 0.1 + i * step;
        const shown = reveal(progress, start, start + 0.15);
        const badge = reveal(progress, start, start + 0.18, pop);
        return (
          <div key={i} style={{display: 'flex', alignItems: 'center', gap: 22, opacity: shown, transform: `translateX(${(shown - 1) * 50}px)`}}>
            <div style={{width: 44, height: 44, flexShrink: 0, transform: `scale(${badge})`, fontFamily: FONT, borderRadius: '50%', background: accent, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 26, fontWeight: 900, color: colors.bg}}>
              {i + 1}
            </div>
            <span style={{fontSize: 40, color: colors.ink, fontWeight: 600, fontFamily: FONT, lineHeight: 1.3}}>{item}</span>
          </div>
        );
      })}
    </div>
  );
};
