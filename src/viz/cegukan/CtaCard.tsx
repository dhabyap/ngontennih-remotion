import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, colors, alpha} from '../../theme/tokens';
import {SURFACE} from '../../components/hud/motion';

type Props = {progress: number; accent: string};

const CHIPS = ['💒 Pas acara nikahan', '🎤 Pas presentasi', '🤫 Pas lagi hening'];

// CTA pemancing komentar: pertanyaan mudah dijawab + pilihan cepat + aksi simpan/kirim.
export const CtaCard: React.FC<Props> = ({accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const card = spring({frame, fps, config: {damping: 13, stiffness: 150}});
  const nudge = Math.sin(frame * 0.18) * 12; // panah menunjuk ke arah tombol komentar (kanan)

  return (
    <div style={{position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', paddingRight: 100}}>
      <div
        style={{
          width: '86%',
          borderRadius: 28,
          padding: '44px 40px',
          background: `linear-gradient(160deg, ${alpha(accent, 0.14)} 0%, ${SURFACE} 70%)`,
          border: `3px solid ${accent}`,
          boxShadow: `0 0 60px ${alpha(accent, 0.28)}`,
          transform: `scale(${0.82 + 0.18 * card})`,
          opacity: Math.min(1, card * 1.5),
          fontFamily: FONT,
        }}
      >
        <div style={{fontSize: 30, fontWeight: 800, color: accent, letterSpacing: 2, marginBottom: 14}}>JUJUR NIH 👇</div>
        <div style={{fontSize: 58, fontWeight: 900, color: colors.ink, lineHeight: 1.1, letterSpacing: -1.5}}>
          Cegukan paling nggak tepat kapan?
        </div>

        <div style={{display: 'flex', flexDirection: 'column', gap: 16, marginTop: 30}}>
          {CHIPS.map((c, i) => {
            const t = interpolate(frame, [14 + i * 7, 26 + i * 7], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
            return (
              <div
                key={c}
                style={{
                  alignSelf: 'flex-start',
                  padding: '12px 26px',
                  borderRadius: 999,
                  background: alpha(accent, 0.12),
                  border: `2px solid ${alpha(accent, 0.5)}`,
                  color: colors.ink,
                  fontSize: 34,
                  fontWeight: 700,
                  opacity: t,
                  transform: `translateX(${(t - 1) * 50}px)`,
                }}
              >
                {c}
              </div>
            );
          })}
        </div>

        <div style={{display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 34}}>
          <div style={{fontSize: 32, fontWeight: 700, color: colors.caption, lineHeight: 1.35}}>
            🔖 Simpan · ↪️ Kirim ke temen yang lagi cegukan
          </div>
          <div style={{fontSize: 64, color: accent, fontWeight: 900, transform: `translateX(${nudge}px)`}}>➜</div>
        </div>
      </div>
    </div>
  );
};
