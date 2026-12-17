import React from 'react';
import {interpolate} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

export const BigNumber: React.FC<{
  value: string;
  unit: string;
  accent: string;
  progress: number;
  to?: number;
  suffix?: string;
}> = ({value, unit, accent, progress, to, suffix = ''}) => {
  const scale = interpolate(progress, [0, 0.12], [0.4, 1], {extrapolateLeft: 'clamp'});
  const opacity = interpolate(progress, [0, 0.12], [0, 1], {extrapolateLeft: 'clamp'});

  const countT = interpolate(progress, [0.02, 0.55], [0, 1], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const eased = 1 - Math.pow(1 - countT, 3);
  const finalDisplay =
    typeof to === 'number' && Number.isFinite(to)
      ? `${Math.round(to).toLocaleString('id-ID')}${suffix}`
      : value;
  const display =
    typeof to === 'number' && Number.isFinite(to)
      ? `${Math.round(to * eased).toLocaleString('id-ID')}${suffix}`
      : value;

  const size =
    finalDisplay.length <= 6 ? 190 : finalDisplay.length <= 12 ? 144 : finalDisplay.length <= 20 ? 100 : 82;

  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', opacity, transform: `scale(${scale})`, padding: '0 20px'}}>
      <span style={{fontSize: size, fontWeight: 900, color: accent, letterSpacing: finalDisplay.length > 9 ? -4 : -2, lineHeight: 0.98, fontVariantNumeric: 'tabular-nums', fontFamily: FONT, textAlign: 'center', maxWidth: '100%', wordBreak: 'break-word'}}>
        {display}
      </span>
      <span style={{fontSize: 46, color: colors.ink, fontWeight: 600, marginTop: 28, fontFamily: FONT, letterSpacing: -0.5}}>
        {unit}
      </span>
    </div>
  );
};
