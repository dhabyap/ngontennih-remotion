import React from 'react';
import {AbsoluteFill} from 'remotion';
import {springTiming} from '@remotion/transitions';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {colors} from '../theme/tokens';
import {EASE} from '../motion/easing';

// Transisi bertema "napas" untuk Cegukan (motion v2). Setiap cut punya arti fisik:
//  - irisZoom : jatuh masuk ke dalam dada (hook -> anatomi)
//  - dolly    : kamera terus bergerak, dua adegan menyatu (antar scene diagram)
//  - snap     : potong keras di momen "hik" (flash singkat, tanpa preset library)

type Props = {accent?: string};
type P = TransitionPresentationComponentProps<Props>;

const IrisZoom: React.FC<P> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const entering = presentationDirection === 'entering';
  const p = presentationProgress;
  const e = EASE.camera(p);
  const accent = passedProps.accent ?? colors.breathBlue;
  const radius = e * 1500;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={
          entering
            ? {clipPath: `circle(${radius}px at 50% 42%)`, transform: `scale(${1.12 - 0.12 * EASE.enter(p)})`, transformOrigin: '50% 42%'}
            : {transform: `scale(${1 + 0.3 * e})`, transformOrigin: '50% 42%', opacity: 1 - 0.35 * e}
        }
      >
        {children}
      </AbsoluteFill>
      {entering && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <svg viewBox="0 0 1080 1920" width="100%" height="100%">
            <circle cx={540} cy={806} r={radius} fill="none" stroke={accent} strokeWidth={10 * (1 - p) + 2} opacity={0.85 * (1 - p)} />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

const Dolly: React.FC<P> = ({children, presentationDirection, presentationProgress}) => {
  const entering = presentationDirection === 'entering';
  const p = presentationProgress;
  const e = EASE.camera(p);
  return (
    <AbsoluteFill
      style={{
        opacity: entering ? Math.min(1, e * 1.25) : 1 - e,
        transform: `scale(${entering ? 1.06 - 0.06 * e : 1 + 0.07 * e})`,
        transformOrigin: '50% 45%',
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

const Snap: React.FC<P> = ({children, presentationDirection, presentationProgress, passedProps}) => {
  const entering = presentationDirection === 'entering';
  const p = presentationProgress;
  const accent = passedProps.accent ?? colors.hiccupGold;
  const flash = Math.sin(Math.PI * Math.min(1, p)) * 0.4;
  const cut = p >= 0.42;
  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          opacity: entering ? (cut ? 1 : 0) : cut ? 0 : 1,
          transform: entering ? `scale(${1 + 0.05 * (1 - EASE.enter(p))})` : undefined,
        }}
      >
        {children}
      </AbsoluteFill>
      {entering && <AbsoluteFill style={{pointerEvents: 'none', background: accent, opacity: flash, mixBlendMode: 'screen'}} />}
    </AbsoluteFill>
  );
};

const iris = (props: Props): TransitionPresentation<Props> => ({component: IrisZoom, props});
const dolly = (props: Props): TransitionPresentation<Props> => ({component: Dolly, props});
const snap = (props: Props): TransitionPresentation<Props> => ({component: Snap, props});

/** Peta from>to untuk motion v2. null = pakai transisi lama topik tersebut. */
export const motionTransition = (from: string, to: string, frames: number) => {
  const timing = springTiming({config: {damping: 200}, durationInFrames: frames});
  const key = `${from}>${to}`;
  const map: Record<string, TransitionPresentation<Props>> = {
    'cegukan_hook>cegukan_bagian_1': iris({accent: colors.breathBlue}),
    'cegukan_bagian_1>cegukan_bagian_1': dolly({}),
    'cegukan_bagian_1>cegukan_bagian_2': dolly({}),
    'cegukan_bagian_2>cegukan_bagian_3': dolly({}),
    'cegukan_bagian_3>cegukan_bagian_4': snap({accent: colors.hiccupGold}),
    'cegukan_bagian_4>kenapa_penting': dolly({}),
    'kenapa_penting>pilihan_kita': snap({accent: colors.diaphragm}),
    'pilihan_kita>cegukan_cta': dolly({}),
  };
  const presentation = map[key];
  return presentation ? {presentation, timing} : null;
};
