import React from 'react';
import {FONT, colors} from '../../theme/tokens';
import {pop, reveal} from './motion';

export const BigNumber: React.FC<{
  value: string;
  unit: string;
  accent: string;
  progress: number;
  to?: number;
  suffix?: string;
}> = ({value, unit, accent, progress, to, suffix = ''}) => {
  const enter = reveal(progress, 0, 0.14, pop);
  // Punch: scale naik agak lalu turun samar di awal (kenaikan "impact"), tanpa menggeser posisi teks
  const punch = Math.sin(Math.min(1, progress / 0.12) * Math.PI) * 0.07;
  const scale = 0.6 + 0.4 * enter + punch;
  const opacity = reveal(progress, 0, 0.1);
  // Count cepat sampai 10 di awal scene, lalu TIDAK bergerak lagi (konsisten di semua frame detik 28).
  // Ini yang membuat angka final tampil stabil di detik 28, bukan masih terhitung.
  const eased = reveal(progress, 0.0, 0.22);
  const unitIn = reveal(progress, 0.08, 0.3);

  const counting = typeof to === 'number' && Number.isFinite(to);
  // Pertahankan desimal (maks. 2), mis. to={4.5} tidak dibulatkan jadi 5.
  const decimals = counting ? Math.min(2, String(to).split('.')[1]?.length ?? 0) : 0;
  const format = (n: number) =>
    `${n.toLocaleString('id-ID', {minimumFractionDigits: decimals, maximumFractionDigits: decimals})}${suffix}`;
  const finalDisplay = counting ? format(to) : value;
  const display = counting ? format(to * eased) : value;

  const size =
    finalDisplay.length <= 6 ? 190 : finalDisplay.length <= 12 ? 144 : finalDisplay.length <= 20 ? 100 : 82;

  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity, transform: `scale(${scale})`, padding: '0 20px'}}>
      {/* Kartu neo: latar solid + border tebal => angka & unit tidak pernah membelakangi backdrop */}
      <div style={{background: '#0B0B0B', border: `6px solid ${accent}`, boxShadow: `10px 10px 0 0 ${accent}`, padding: '28px 52px 34px', display: 'flex', flexDirection: 'column', alignItems: 'center'}}>
        <span style={{fontSize: size, fontWeight: 900, color: '#FFE84A', letterSpacing: finalDisplay.length > 9 ? -4 : -2, lineHeight: 0.98, fontVariantNumeric: 'tabular-nums', fontFamily: FONT, textAlign: 'center', maxWidth: '100%', wordBreak: 'break-word'}}>
          {display}
        </span>
        <span style={{fontSize: 40, color: '#F4F7FB', fontWeight: 700, marginTop: 22, textAlign: 'center', opacity: unitIn, transform: `translateY(${(1 - unitIn) * 24}px)`, fontFamily: FONT, letterSpacing: -0.5, maxWidth: '100%'}}>
          {unit}
        </span>
      </div>
    </div>
  );
};
