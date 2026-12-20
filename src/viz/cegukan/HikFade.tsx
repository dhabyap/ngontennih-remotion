import React from 'react';
import {useCurrentFrame} from 'remotion';
import {FONT, colors, alpha} from '../../theme/tokens';
import {EASE, tween, slamState, wordFrame, Enter} from '../../motion';
import type {IllustrationProps} from '../registry';

// "Biasanya sebentar": jejak hik meredup jadi garis datar (hilang sendiri), lalu tiga trik rumahan
// ditandai belum terbukti. Setiap elemen masuk tepat di kata yang diucapkan.
const SPIKES = [150, 128, 104, 80, 55, 30, 12];
const X0 = 215;
const STEP = 105;
const BASE = 310;

const waveform = (): string => {
  const pts: string[] = [];
  for (let x = 150; x <= 960; x += 3) {
    let y = 0;
    SPIKES.forEach((a, i) => {
      const dx = x - (X0 + i * STEP);
      y += a * Math.exp(-(dx * dx) / (2 * 9 * 9)) - a * 0.25 * Math.exp(-((dx - 22) * (dx - 22)) / (2 * 14 * 14));
    });
    pts.push(`${x === 150 ? 'M' : 'L'} ${x} ${(BASE - y).toFixed(1)}`);
  }
  return pts.join(' ');
};
const WAVE = waveform();
const TRICKS = ['🫁 Tahan napas', '💧 Minum air', '😱 Dikagetin'];

export const HikFade: React.FC<IllustrationProps> = ({accent, words}) => {
  const frame = useCurrentFrame();
  const menitF = (words && wordFrame(words, 'menit')) ?? 70;
  const trikF = (words && wordFrame(words, 'trik')) ?? 150;
  const terbuktiF = (words && wordFrame(words, 'terbukti')) ?? 230;
  const draw = tween(frame, 6, Math.max(30, menitF - 2), EASE.camera);
  const penX = 150 + 810 * draw;
  const stamp = slamState(frame, terbuktiF - 2, 'top', 1, 260);

  return (
    <div style={{position: 'absolute', inset: 0, fontFamily: FONT}}>
      <svg viewBox="0 0 1020 850" width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
        <line x1={150} y1={BASE} x2={960} y2={BASE} stroke={alpha(colors.muted, 0.35)} strokeWidth={2} strokeDasharray="6 10" />
        <path d={WAVE} pathLength={1} fill="none" stroke={accent} strokeWidth={6} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - draw} style={{filter: `drop-shadow(0 0 10px ${accent})`}} />
        {draw > 0 && draw < 1 && <circle cx={penX} cy={BASE} r={9} fill={colors.ink} />}
      </svg>

      <Enter delay={menitF} distance={20} style={{position: 'absolute', top: 440, left: 0, right: 0, textAlign: 'center'}}>
        <span style={{fontSize: 54, fontWeight: 900, color: colors.ink}}>⏱ hanya beberapa menit</span>
      </Enter>

      <div style={{position: 'absolute', top: 580, left: 45, right: 125, display: 'flex', gap: 20}}>
        {TRICKS.map((t, i) => (
          <Enter key={t} delay={trikF + i * 6} distance={30} style={{flex: 1}}>
            <div
              style={{
                textAlign: 'center',
                padding: '28px 4px',
                borderRadius: 24,
                background: alpha(accent, 0.1),
                border: `3px solid ${alpha(accent, 0.55)}`,
                color: colors.ink,
                fontSize: 29,
                fontWeight: 800,
                whiteSpace: 'nowrap',
              }}
            >
              {t}
            </div>
          </Enter>
        ))}
      </div>

      {stamp.visible && (
        <div
          style={{
            position: 'absolute',
            top: 690,
            left: 0,
            right: 80,
            display: 'flex',
            justifyContent: 'center',
            transform: `translate(${stamp.tx}px, ${stamp.ty}px) scale(${stamp.sx}, ${stamp.sy}) rotate(-5deg)`,
          }}
        >
          <span style={{padding: '14px 34px', borderRadius: 16, border: `6px solid ${colors.diaphragm}`, color: colors.diaphragm, fontSize: 52, fontWeight: 900, letterSpacing: 2, background: 'rgba(10,14,20,0.8)'}}>
            BELUM TERBUKTI
          </span>
        </div>
      )}
    </div>
  );
};
