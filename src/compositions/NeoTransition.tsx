import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {TransitionPresentation, TransitionPresentationComponentProps} from '@remotion/transitions';
import {EASE} from '../motion/easing';

// Transisi neo-brutal: scene berikutnya "dibuka" oleh tirai blok bertepi hitam yang menyapu kiri→kanan
// dalam anak tangga (6 pita), dengan balok warna solid di sisi depan. Tanpa blur, tanpa fade.

type Props = {accent?: string; paper?: string};
const BANDS = 6;
const W = 1080;
const H = 1920;
const STAG = 0.4;
const INK = '#0B0B0B';

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const edge = (e: number, i: number) => clamp01(e * (1 + STAG) - (i / (BANDS - 1)) * STAG) * W;

const NeoWipePresentation: React.FC<TransitionPresentationComponentProps<Props>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const entering = presentationDirection === 'entering';
  const e = EASE.camera(presentationProgress);
  const accent = passedProps.accent ?? '#FF4D6A';
  const paper = passedProps.paper ?? '#F4F7FB';
  const bh = H / BANDS;

  if (!entering) return <AbsoluteFill>{children}</AbsoluteFill>;

  const pts: string[] = [`0px 0px`];
  for (let i = 0; i < BANDS; i++) {
    const x = edge(e, i);
    pts.push(`${x}px ${i * bh}px`, `${x}px ${(i + 1) * bh}px`);
  }
  pts.push(`0px ${H}px`);

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={{clipPath: `polygon(${pts.join(', ')})`}}>{children}</AbsoluteFill>
      <AbsoluteFill style={{pointerEvents: 'none'}}>
        <svg viewBox={`0 0 ${W} ${H}`} width="100%" height="100%">
          {Array.from({length: BANDS}).map((_, i) => {
            const x = edge(e, i);
            if (x <= 0 || x >= W) return null;
            return (
              <g key={i}>
                <rect x={x} y={i * bh} width={34} height={bh} fill={i % 2 ? paper : accent} stroke={INK} strokeWidth={8} />
              </g>
            );
          })}
        </svg>
      </AbsoluteFill>
    </AbsoluteFill>
  );
};

export const neoWipe = (props: Props): TransitionPresentation<Props> => ({component: NeoWipePresentation, props});
