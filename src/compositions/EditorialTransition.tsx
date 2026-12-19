import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from '@remotion/transitions';
import {EASE} from '../motion/easing';

export type EditorialDirection = 'up' | 'left' | 'right' | 'scale';

type EditorialProps = {
  accent?: string;
  direction?: EditorialDirection;
};

/**
 * Transisi editorial kustom: cepat (8-10 frame), non-template, dengan
 * mikro-dorongan berarah + depth scale agar cut terasa nyambung dengan narasi.
 */
const EditorialPresentation: React.FC<TransitionPresentationComponentProps<EditorialProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const isEntering = presentationDirection === 'entering';
  const p = presentationProgress;
  const dir = passedProps.direction ?? 'up';
  const accent = passedProps.accent ?? '#54C6EB';

  if (!isEntering) {
    const outEased = EASE.exit(p);
    const scale = 1 - 0.045 * outEased;
    const opacity = 1 - Math.min(1, outEased * 1.15);
    return (
      <AbsoluteFill style={{overflow: 'hidden', opacity, transform: `scale(${scale})`}}>
        {children}
      </AbsoluteFill>
    );
  }

  const inEased = EASE.enter(p);
  const shift = 34 * (1 - inEased);
  const tx = dir === 'left' ? shift : dir === 'right' ? -shift : 0;
  const ty = dir === 'up' ? shift : 0;
  const scale = 0.965 + 0.035 * inEased;
  const opacity = Math.min(1, p * 1.5);
  const sweepAlpha = Math.sin(Math.PI * p) * 0.22;

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill
        style={{
          opacity,
          transform: `translate3d(${tx}px, ${ty}px, 0) scale(${scale})`,
        }}
      >
        {children}
      </AbsoluteFill>
      {sweepAlpha > 0.01 && (
        <AbsoluteFill
          style={{
            pointerEvents: 'none',
            background: `linear-gradient(180deg, ${accent}${Math.round(sweepAlpha * 255)
              .toString(16)
              .padStart(2, '0')} 0%, transparent 18%, transparent 82%, ${accent}${Math.round(sweepAlpha * 180)
              .toString(16)
              .padStart(2, '0')} 100%)`,
          }}
        />
      )}
    </AbsoluteFill>
  );
};

export const editorialTransition = (props: EditorialProps = {}): TransitionPresentation<EditorialProps> => ({
  component: EditorialPresentation,
  props,
});
