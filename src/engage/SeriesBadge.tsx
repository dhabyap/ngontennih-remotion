import React from 'react';
import {FONT, colors} from '../theme/tokens';

/** Badge seri di kiri atas: membangun identitas + alasan follow ("ada nomor berikutnya"). */
export const SeriesBadge: React.FC<{
  no: number;
  kategori: string;
  accent: string;
  frame: number;
  label?: string;
  handle?: string;
  top?: number;
  left?: number;
}> = ({no, kategori, accent, frame, label = 'BEDAH', handle, top = 130, left = 40}) => (
  <>
    <div
      style={{
        position: 'absolute',
        top,
        left,
        display: 'flex',
        alignItems: 'center',
        gap: 12,
        padding: '10px 20px 10px 16px',
        borderRadius: 999,
        background: 'rgba(10,14,20,0.72)',
        border: `2px solid ${accent}66`,
        fontFamily: FONT,
      }}
    >
      <span
        style={{
          width: 14,
          height: 14,
          borderRadius: 7,
          background: accent,
          boxShadow: `0 0 ${10 + 8 * Math.abs(Math.sin(frame * 0.12))}px ${accent}`,
        }}
      />
      <span style={{fontSize: 26, fontWeight: 900, color: colors.ink, letterSpacing: 1}}>
        {label} #{String(no).padStart(2, '0')}
      </span>
      <span style={{fontSize: 24, fontWeight: 600, color: colors.muted}}>· {kategori}</span>
    </div>
    {handle && (
      <div
        style={{
          position: 'absolute',
          top: top + 12,
          right: 48,
          fontFamily: FONT,
          fontSize: 22,
          fontWeight: 700,
          letterSpacing: 0.5,
          color: 'rgba(244,247,251,0.56)',
        }}
      >
        {handle}
      </div>
    )}
  </>
);
