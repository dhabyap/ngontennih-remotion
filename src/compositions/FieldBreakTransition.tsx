import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {
  TransitionPresentation,
  TransitionPresentationComponentProps,
} from '@remotion/transitions';

// Transisi topik magnet: garis medan "putus" di tengah transisi lalu
// "menyambung" kembali — bukan sekadar wipe.
// gap = sin(pi * p): 0 di awal/akhir transisi, maksimal di tengah.

type FieldBreakProps = {accent?: string; subtle?: boolean};

const LINES = [-2, -1, 0, 1, 2];

const FieldBreakPresentation: React.FC<TransitionPresentationComponentProps<FieldBreakProps>> = ({
  children,
  presentationDirection,
  presentationProgress,
  passedProps,
}) => {
  const isEntering = presentationDirection === 'entering';
  const p = presentationProgress;
  const accent = passedProps.accent ?? '#8FE9FF';
  const gap = Math.sin(Math.PI * p);
  const lineOpacity = (passedProps.subtle ? 0.22 : 0.55) * gap;

  const childStyle: React.CSSProperties = isEntering
    ? {opacity: Math.min(1, p * 1.35), transform: `scale(${0.97 + 0.03 * p})`}
    : {opacity: 1};

  return (
    <AbsoluteFill style={{overflow: 'hidden'}}>
      <AbsoluteFill style={childStyle}>{children}</AbsoluteFill>
      {isEntering && lineOpacity > 0.02 && (
        <AbsoluteFill style={{pointerEvents: 'none'}}>
          <svg viewBox="0 0 1080 1920" width="100%" height="100%">
            <defs>
              <filter id="fbGlow" x="-20%" y="-20%" width="140%" height="140%">
                <feGaussianBlur stdDeviation="5" result="blur" />
                <feMerge>
                  <feMergeNode in="blur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <g filter="url(#fbGlow)">
              {LINES.map((k) => {
                const y = 540 + k * 78;
                const bend = 24 * Math.sin(k * 0.9 + 0.4);
                const halfGap = 26 + gap * 210;
                const leftEnd = 540 - halfGap;
                const rightStart = 540 + halfGap;
                return (
                  <g key={k} opacity={lineOpacity}>
                    <path
                      d={`M 8 ${y + bend} C 240 ${y + bend - 26}, 400 ${y - 14}, ${leftEnd} ${y}`}
                      fill="none"
                      stroke={accent}
                      strokeWidth={2.6}
                      strokeLinecap="round"
                    />
                    <path
                      d={`M ${rightStart} ${y} C 680 ${y + 14}, 840 ${y + bend - 26}, 1072 ${y + bend}`}
                      fill="none"
                      stroke={accent}
                      strokeWidth={2.6}
                      strokeLinecap="round"
                    />
                    <circle cx={leftEnd} cy={y} r={3 + 4 * gap} fill="#FFFFFF" opacity={0.75} />
                    <circle cx={rightStart} cy={y} r={3 + 4 * gap} fill="#FFFFFF" opacity={0.75} />
                  </g>
                );
              })}
            </g>
            {/* kilau penghubung saat garis mulai menyambung lagi */}
            <rect
              x={540 - 160 * gap}
              y={540}
              width={320 * gap}
              height={3}
              rx={2}
              fill={accent}
              opacity={0.28 * gap}
            />
          </svg>
        </AbsoluteFill>
      )}
    </AbsoluteFill>
  );
};

export const fieldBreak = (props: FieldBreakProps): TransitionPresentation<FieldBreakProps> => ({
  component: FieldBreakPresentation,
  props,
});
