import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from '@remotion/transitions';
import {alpha} from '../theme/tokens';

type GlitchProps = {
  accent?: string;
};

/** Hash deterministik (tanpa Math.random supaya render konsisten). */
const hash = (n: number): number => {
  const x = Math.sin(n * 12.9898 + 78.233) * 43758.5453;
  return x - Math.floor(x);
};

/**
 * Transisi "hard cut + glitch" untuk ganti babak.
 *
 * Berbeda dari EditorialTransition yang menggeser halus, transisi ini:
 * - scene lama "sobek" jadi band horizontal di 45% terakhir sebelum cut;
 * - scene baru muncul mendadak di tengah transisi (hard cut), lalu sisa band
 *   glitch memudar cepat (<= 5 frame) sambil bergeser horizontal.
 *
 * Durasi transisi tetap mengikuti `timing` TransitionSeries, jadi tidak
 * mengubah perhitungan total frame komposisi.
 */
const GlitchPresentation: React.FC<TransitionPresentationComponentProps<GlitchProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const isEntering = presentationDirection === 'entering';
  const accent = passedProps.accent ?? '#54C6EB';
  const p = presentationProgress;
  const seed = Math.floor(p * 24);

  const bands = Array.from({length: 9}, (_, i) => {
    const top = hash(seed * 31 + i * 7.13) * 96;
    const height = 1.2 + hash(seed * 17 + i * 3.7) * 6.5;
    const dx = (hash(seed * 11 + i * 5.3) - 0.5) * 110;
    const a = 0.12 + hash(seed * 5 + i * 2.1) * 0.4;
    const dark = hash(seed * 3 + i * 9.1) > 0.55;
    return {top, height, dx, a, dark};
  });

  if (!isEntering) {
    // Scene lama: tampil normal sampai 55%, lalu sobek dan berkedip accent.
    const q = Math.max(0, (p - 0.55) / 0.45);
    const tear = hash(seed * 23 + 1) * 46 * q;
    const flash = q > 0.75 ? 0.22 * (1 - (q - 0.75) / 0.25) : 0;
    return (
      <AbsoluteFill style={{overflow: 'hidden', background: '#0A0E14'}}>
        <AbsoluteFill
          style={{
            transform: `translate3d(${tear}px, 0, 0) skewX(${-1.5 * q}deg)`,
            filter: q > 0 ? `contrast(${1 + 0.25 * q}) saturate(${1 + 0.3 * q})` : undefined,
          }}
        >
          {children}
        </AbsoluteFill>
        {q > 0 &&
          bands.slice(0, 6).map((b, i) => (
            <div
              key={i}
              style={{
                position: 'absolute',
                left: -40,
                width: 'calc(100% + 80px)',
                top: `${b.top}%`,
                height: `${b.height}%`,
                transform: `translate3d(${b.dx * q}px, 0, 0)`,
                background: b.dark ? '#05070B' : alpha(accent, b.a * q * 2),
                opacity: q,
                pointerEvents: 'none',
              }}
            />
          ))}
        {flash > 0 && (
          <AbsoluteFill style={{background: accent, opacity: flash, pointerEvents: 'none'}} />
        )}
      </AbsoluteFill>
    );
  }

  // Scene baru: hard cut di 45% transisi, sisanya band glitch memudar cepat.
  if (p < 0.45) {
    return <AbsoluteFill style={{background: 'transparent'}} />;
  }
  const q = Math.min(1, (p - 0.45) / 0.4);
  const jitter = (hash(seed * 19 + 3) - 0.5) * 36 * (1 - q);
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          transform: `translate3d(${jitter}px, 0, 0) scale(${1 + 0.02 * (1 - q)})`,
          filter: q < 0.9 ? `contrast(${1 + 0.18 * (1 - q)})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {q < 1 &&
        bands.map((b, i) => (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: -40,
              width: 'calc(100% + 80px)',
              top: `${b.top}%`,
              height: `${b.height}%`,
              transform: `translate3d(${b.dx * q}px, 0, 0)`,
              background: b.dark ? '#05070B' : alpha(accent, b.a * (1 - q)),
              opacity: 1 - q,
              pointerEvents: 'none',
            }}
          />
        ))}
    </AbsoluteFill>
  );
};

export const glitchCut = (props: GlitchProps = {}): TransitionPresentation<GlitchProps> => ({
  component: GlitchPresentation,
  props,
});
