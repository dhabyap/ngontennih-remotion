import React from 'react';
import {Sequence, staticFile, useCurrentFrame, useVideoConfig, interpolate} from 'remotion';
import {Audio} from '@remotion/media';
import {BGM_FILE, BGM_VOLUME, SFX_FILE, SFX_VOLUME, type SfxName} from './presets';
import {impactAt, shakeOffset, type Hit} from './impact';

export type SfxCue = {f: number; name: SfxName; volume?: number};

/** Tempatkan SFX di frame lokal scene. */
export const SfxLayer: React.FC<{cues: SfxCue[]}> = ({cues}) => (
  <>
    {cues.map((c, i) => (
      <Sequence key={`${c.name}-${i}-${c.f}`} from={Math.max(0, c.f)} durationInFrames={60}>
        <Audio src={staticFile(SFX_FILE[c.name])} volume={(c.volume ?? 1) * SFX_VOLUME} />
      </Sequence>
    ))}
  </>
);

/** Musik latar level komposisi: fade-in 1 detik, fade-out 1.5 detik, loop. */
export const BgmLayer: React.FC = () => {
  const {fps, durationInFrames} = useVideoConfig();
  return (
    <Audio
      src={staticFile(BGM_FILE)}
      loop
      volume={(f) =>
        interpolate(f, [0, fps, durationInFrames - fps * 1.5, durationInFrames], [0, BGM_VOLUME, BGM_VOLUME, 0], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        })
      }
    />
  );
};

/** Shake + punch-in + flash. Tanpa hit -> children apa adanya. */
export const ImpactLayer: React.FC<{hits: Hit[]; accent: string; children: React.ReactNode}> = ({
  hits,
  accent,
  children,
}) => {
  const frame = useCurrentFrame();
  if (!hits.length) return <>{children}</>;
  const p = impactAt(frame, hits);
  const o = shakeOffset(frame, p);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          transform: `translate(${o.x}px, ${o.y}px) rotate(${o.r}deg) scale(${1 + 0.03 * p})`,
        }}
      >
        {children}
      </div>
      <div
        style={{
          position: 'absolute',
          inset: 0,
          pointerEvents: 'none',
          background: `radial-gradient(circle at 50% 42%, ${accent}${Math.round(p * 70)
            .toString(16)
            .padStart(2, '0')} 0%, transparent 65%)`,
        }}
      />
    </>
  );
};
