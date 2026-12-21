import React from 'react';
import {interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import {FONT, colors} from '../../theme/tokens';

type Props = {progress: number; accent: string};

// Hook: "HIK!" menghantam layar. Tiga hantaman pertama sinkron dengan shake + SFX di SceneContent.
export const HIK_HOOK_HITS = [10, 58, 106];

export const HikHook: React.FC<Props> = ({accent}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();

  const slam = spring({frame: Math.max(0, frame - HIK_HOOK_HITS[0]), fps, config: {damping: 8, stiffness: 260, mass: 0.8}});
  // denyut tiap hantaman berikutnya
  const beat = HIK_HOOK_HITS.reduce((acc, h) => {
    const d = frame - h;
    return d >= 0 && d < 14 ? Math.max(acc, 1 - d / 14) : acc;
  }, 0);
  const scale = (0.4 + 0.6 * slam) * (1 + 0.07 * beat);

  const lastHit = [...HIK_HOOK_HITS].reverse().find((h) => frame >= h) ?? HIK_HOOK_HITS[0];
  const ringT = frame - lastHit;
  const rings = [0, 6, 12].map((delay) => {
    const t = ringT - delay;
    return t >= 0 && t < 26 ? t / 26 : null;
  });

  const qIn = interpolate(frame, [0, 10], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const loopIn = interpolate(frame, [70, 86], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});
  const split = 10 * beat; // pecah RGB singkat saat hantaman

  const bigStyle: React.CSSProperties = {
    position: 'absolute',
    inset: 0,
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    fontFamily: FONT,
    fontWeight: 900,
    fontSize: 330,
    letterSpacing: -10,
    lineHeight: 1,
  };

  return (
    <div style={{position: 'absolute', inset: 0}}>
      <svg viewBox="0 0 1020 850" width="100%" height="100%" style={{position: 'absolute', inset: 0}}>
        {rings.map((r, i) =>
          r === null ? null : (
            <circle key={i} cx={510} cy={400} r={120 + r * 275} fill="none" stroke={accent} strokeWidth={10 * (1 - r)} opacity={0.65 * (1 - r)} />
          ),
        )}
      </svg>

      <div style={{position: 'absolute', top: 118, left: 0, right: 0, textAlign: 'center', opacity: qIn, transform: `translateY(${(1 - qIn) * -20}px)`}}>
        <span
          style={{
            display: 'inline-block',
            padding: '14px 34px',
            borderRadius: 999,
            background: 'rgba(10,14,20,0.75)',
            border: `2px solid ${accent}88`,
            color: colors.ink,
            fontFamily: FONT,
            fontWeight: 800,
            fontSize: 38,
            letterSpacing: 0.5,
          }}
        >
          Pernah cegukan pas lagi serius? 😳
        </span>
      </div>

      <div style={{...bigStyle, transform: `translate(${-split}px, 0) scale(${scale})`, color: '#54C6EB', opacity: split > 0.5 ? 0.8 : 0, mixBlendMode: 'screen'}}>HIK!</div>
      <div style={{...bigStyle, transform: `translate(${split}px, 0) scale(${scale})`, color: '#FF4D6A', opacity: split > 0.5 ? 0.8 : 0, mixBlendMode: 'screen'}}>HIK!</div>
      <div
        style={{
          ...bigStyle,
          transform: `scale(${scale}) rotate(${-4 + 4 * slam}deg)`,
          color: accent,
          textShadow: `0 0 60px ${accent}88, 0 12px 0 rgba(0,0,0,.35)`,
        }}
      >
        HIK!
      </div>

      <div style={{position: 'absolute', bottom: 30, left: 0, right: 0, textAlign: 'center', opacity: loopIn, transform: `translateY(${(1 - loopIn) * 24}px)`}}>
        <span style={{color: colors.caption, fontFamily: FONT, fontWeight: 700, fontSize: 32}}>
          👀 Ada satu angka penting di akhir video
        </span>
      </div>
    </div>
  );
};
