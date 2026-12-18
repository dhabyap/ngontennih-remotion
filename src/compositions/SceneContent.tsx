import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BedahBeat, BedahMeta, Topic} from '../content/types';
import {voiceFrames, sceneFrames} from '../lib/timing';
import {cleanText, headlineSize, clampSentence} from '../lib/text';
import {ZONES, FONT_SCALE, CAPTION_MAX_HEIGHT} from '../theme/layout';
import {colors, FONT} from '../theme/tokens';
import {baseTheme, type Theme} from '../theme/themes';
import {getIllustration} from '../viz/registry';
import {
  BigNumber,
  PartLabel,
  Compare,
  Checklist,
  ProductCard,
  Disclaimer,
} from '../components/hud';

// ── motion helpers ─────────────────────────────────────────────────────────

export function WordsIn({text, delay = 0, style}: {text: string; delay?: number; style?: React.CSSProperties}) {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const words = text.split(/\s+/);
  const visible = Math.max(0, Math.floor((frame - delay) / Math.max(1, fps / Math.max(words.length, 1) * 2)));
  return (
    <span style={style}>
      {words.map((w, i) => (
        <span
          key={i}
          style={{
            opacity: i < visible ? 1 : 0,
            transform: `translateY(${i < visible ? 0 : 12}px)`,
            display: 'inline-block',
          }}
        >
          {w}
          {i < words.length - 1 ? '\u00A0' : ''}
        </span>
      ))}
    </span>
  );
}

export function SceneBackdrop({accent, frame, variant, width, height, topic}: {accent: string; frame: number; variant: number; width: number; height: number; topic?: Topic}) {
  const p = frame * 0.008 + variant;
  const quiet = topic === 'cegukan';
  const particleCount = quiet ? 0 : 4;
  const orbDrift = Math.sin(p) * (quiet ? 18 : 40);
  const orbDriftB = Math.cos(p) * (quiet ? 14 : 30);
  return (
    <>
      <div
        style={{
          position: 'absolute',
          width: 700,
          height: 700,
          borderRadius: '50%',
          filter: quiet ? 'blur(140px)' : 'blur(120px)',
          opacity: quiet ? 0.16 : 0.35,
          background: `radial-gradient(circle at 30% 30%, ${accent}33 0%, transparent 60%)`,
          left: variant % 2 === 0 ? '-120px' : '500px',
          top: 80 + 20 * Math.sin(p),
          transform: `translateX(${orbDrift}px)`,
        }}
      />
      <div
        style={{
          position: 'absolute',
          width: 500,
          height: 500,
          borderRadius: '50%',
          filter: quiet ? 'blur(130px)' : 'blur(100px)',
          opacity: quiet ? 0.1 : 0.25,
          background: `radial-gradient(circle at 70% 70%, ${accent}26 0%, transparent 60%)`,
          right: '-80px',
          bottom: 200,
          transform: `translateX(${orbDriftB}px)`,
        }}
      />
      {Array.from({length: particleCount}).map((_, i) => {
        const x = (variant * 137 + i * 211) % width;
        const y = (variant * 89 + i * 151) % height;
        return (
          <div
            key={i}
            style={{
              position: 'absolute',
              left: x,
              top: y,
              width: 3 + (i % 3),
              height: 3 + (i % 3),
              borderRadius: '50%',
              background: accent,
              opacity: 0.12 + 0.1 * Math.sin(frame * 0.05 + i),
            }}
          />
        );
      })}
      <div
        style={{
          position: 'absolute',
          inset: 0,
          background:
            'repeating-linear-gradient(0deg, transparent 0, transparent 3px, rgba(255,255,255,0.012) 3px, rgba(255,255,255,0.012) 4px)',
        }}
      />
    </>
  );
}

// ── illustration dispatcher ───────────────────────────────────────────────

function SceneIllustration({
  beat,
  progress,
  accent,
  topic,
}: {
  beat: BedahBeat;
  progress: number;
  accent: string;
  topic: Topic;
}) {
  const Component = getIllustration(topic, beat.scene_type);
  if (!Component) return null;
  return <Component progress={progress} accent={accent} />;
}

// ── SceneContent shell ─────────────────────────────────────────────────────

export const SceneContent: React.FC<{
  beat: BedahBeat;
  meta: BedahMeta;
  index: number;
  total: number;
  theme?: Theme;
}> = ({beat, meta, index, total, theme = baseTheme}) => {
  const frame = useCurrentFrame();
  const {fps, width, height} = useVideoConfig();
  const accent = theme.accentByScene[beat.scene_type] ?? theme.accentByScene.hook;

  const audioDur = Math.max(1, voiceFrames(beat, fps));
  const sceneDur = sceneFrames(beat, fps);
  const progress = Math.min(frame / audioDur, 1);
  const topic = meta.topic;

  const inT = spring({frame, fps, config: {damping: 16, stiffness: 180}});
  const subSpring = spring({frame: Math.max(0, frame - 5), fps, config: {damping: 18, stiffness: 150}});
  const exit = interpolate(frame, [Math.max(0, sceneDur - 26), Math.max(1, sceneDur - 10)], [1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });

  const vProps = (beat.visual?.props ?? {}) as Record<string, unknown>;
  const isCegukan = meta.topic === 'cegukan';
  const showIllustration = isCegukan
    ? beat.scene_type.startsWith('cegukan_bagian_')
    : ['masalah', 'bagian_1', 'bagian_2', 'bagian_3', 'bagian_4', 'bagian_5'].includes(beat.scene_type);
  const generic = !showIllustration ? beat.visual?.component : undefined;

  // Kamera: gerakan kecil + easing smooth, bukan melompat antar posisi.
  const t = Math.min(1, frame / Math.max(1, sceneDur));
  const ease = t * t * (3 - 2 * t);
  const cameraBlend = interpolate(frame, [0, 12, sceneDur - 12, sceneDur], [0, 1, 1, 0], {
    extrapolateLeft: 'clamp',
    extrapolateRight: 'clamp',
  });
  const camIdx = index % 4;
  const cams = [
    `scale(${1 + 0.06 * ease}) translateY(${-12 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${-38 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${38 * ease}px)`,
    `scale(1.055) translateY(${16 * ease}px) rotate(${0.7 * ease}deg)`,
  ];
  const cegukanCameras = [
    `scale(${1.02 + 0.035 * ease}) translateY(${-8 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${-18 * ease}px)`,
    `scale(${1.04 + 0.02 * ease}) translateX(${18 * ease}px)`,
    `scale(${1.02 + 0.025 * ease}) translateY(${8 * ease}px)`,
  ];
  const activeCameras = isCegukan ? cegukanCameras : cams;
  const camera = activeCameras[camIdx];
  const cameraScale = interpolate(cameraBlend, [0, 1], [1, 1.012], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'});

  const title = cleanText(beat.text);
  const sub = cleanText(beat.subtext);
  const caption = cleanText(beat.caption) || clampSentence(cleanText(beat.voiceover), 135);
  const cegukanHighlight = isCegukan && (beat.scene_type === 'cegukan_bagian_2' || beat.scene_type === 'cegukan_bagian_3');
  const mechanismPulse = cegukanHighlight
    ? 1 + 0.025 * Math.sin((frame / Math.max(1, fps * 0.8)) * Math.PI * 2)
    : 1;
  const visualTransform = isCegukan ? `scale(${cameraScale * mechanismPulse})` : `scale(${cameraScale}) ${camera}`;

  const duplicateTitle =
    beat.visual?.component === 'BigNumber' || beat.scene_type === 'hook';

  return (
    <AbsoluteFill style={{backgroundColor: theme.bg, overflow: 'hidden'}}>
      <SceneBackdrop accent={accent} frame={frame} variant={index} width={width} height={height} topic={meta.topic} />

      {/* Zona visual */}
      <div
        style={{
          position: 'absolute',
          top: ZONES.visual.top,
          left: ZONES.visual.left,
          right: ZONES.visual.right,
          height: ZONES.visual.height,
          opacity: inT * exit,
          transform: visualTransform,
          transformOrigin: '50% 45%',
          fontFamily: FONT,
          overflow: 'hidden',
        }}
      >
        {showIllustration && (
          <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 65%'}}>
            <SceneIllustration beat={beat} progress={progress} accent={accent} topic={topic} />
          </div>
        )}
        {generic && (
          <div style={{position: 'absolute', inset: 0}}>
            {generic === 'BigNumber' && (
              <BigNumber
                value={title}
                unit={(vProps.unit as string) ?? ''}
                accent={accent}
                progress={progress}
                to={typeof vProps.to === 'number' ? (vProps.to as number) : undefined}
                suffix={(vProps.suffix as string) ?? ''}
              />
            )}
            {generic === 'PartLabel' && (
              <PartLabel
                label={(vProps.label as string) ?? title}
                caption={vProps.caption as string | undefined}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Compare' && (
              <Compare a={(vProps.a as string) ?? ''} b={(vProps.b as string) ?? ''} accent={accent} progress={progress} />
            )}
            {generic === 'Checklist' && (
              <Checklist items={(vProps.items as string[]) ?? []} accent={accent} progress={progress} />
            )}
            {generic === 'ProductCard' && (
              <ProductCard
                nama={(vProps.nama as string) ?? title}
                harga_kisaran={(vProps.harga_kisaran as string) ?? ''}
                kelebihan={(vProps.kelebihan as string[]) ?? []}
                kekurangan={(vProps.kekurangan as string[]) ?? []}
                accent={accent}
                progress={progress}
              />
            )}
            {generic === 'Disclaimer' && (
              <Disclaimer text={(vProps.text as string) ?? sub} accent={accent} progress={progress} />
            )}
          </div>
        )}
      </div>

      {/* Zona judul */}
      <div style={{position: 'absolute', top: ZONES.title.top, left: ZONES.title.left, right: ZONES.title.right, textAlign: 'center', opacity: exit}}>
        {!duplicateTitle && (
          <div
            style={{
              opacity: inT,
              fontSize: headlineSize(title),
              fontWeight: 900,
              color: theme.ink,
              fontFamily: FONT,
              letterSpacing: -2.5,
              lineHeight: 1.03,
            }}
          >
            <WordsIn text={title} />
          </div>
        )}
        {sub && (
          <div
            style={{
              marginTop: duplicateTitle ? 0 : 20,
              fontSize: FONT_SCALE.sub,
              color: accent,
              fontWeight: 700,
              fontFamily: FONT,
              lineHeight: 1.25,
              opacity: subSpring * exit,
              transform: `translateY(${interpolate(subSpring, [0, 1], [26, 0])}px)`,
            }}
          >
            {sub}
          </div>
        )}
      </div>

      {/* Zona caption */}
      <div
        style={{
          position: 'absolute',
          top: ZONES.caption.top,
          left: ZONES.caption.left,
          right: ZONES.caption.right,
          bottom: ZONES.caption.bottom,
          display: 'flex',
          alignItems: 'flex-start',
          justifyContent: 'center',
        }}
      >
        <div
          style={{
            fontSize: FONT_SCALE.caption,
            lineHeight: 1.5,
            color: colors.caption,
            fontFamily: FONT,
            textAlign: 'center',
            maxHeight: CAPTION_MAX_HEIGHT,
            overflow: 'hidden',
            opacity:
              interpolate(frame, [8, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'}) * exit,
            transform: `translateY(${interpolate(frame, [8, 18], [18, 0], {
              extrapolateLeft: 'clamp',
              extrapolateRight: 'clamp',
            })}px)`,
          }}
        >
          {caption}
        </div>
      </div>

      {/* Progress bar */}
      <div style={{position: 'absolute', top: ZONES.progress.top, left: 0, right: 0, height: ZONES.progress.height, background: colors.progressTrack}}>
        <div
          style={{
            height: '100%',
            width: `${((index + t) / Math.max(1, total)) * 100}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent}66)`,
            boxShadow: `0 0 14px ${accent}77`,
          }}
        />
      </div>
    </AbsoluteFill>
  );
};
