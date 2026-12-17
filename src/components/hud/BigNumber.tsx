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
  const scale = 0.6 + 0.4 * enter;
  const opacity = reveal(progress, 0, 0.1);
  const eased = reveal(progress, 0.02, 0.55);
  const unitIn = reveal(progress, 0.18, 0.34);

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
      <span style={{fontSize: size, fontWeight: 900, color: accent, letterSpacing: finalDisplay.length > 9 ? -4 : -2, lineHeight: 0.98, fontVariantNumeric: 'tabular-nums', fontFamily: FONT, textAlign: 'center', maxWidth: '100%', wordBreak: 'break-word'}}>
        {display}
      </span>
      <span style={{fontSize: 46, color: colors.ink, fontWeight: 600, marginTop: 28, textAlign: 'center', opacity: unitIn, transform: `translateY(${(1 - unitIn) * 24}px)`, fontFamily: FONT, letterSpacing: -0.5}}>
        {unit}
      </span>
    </div>
  );
};
