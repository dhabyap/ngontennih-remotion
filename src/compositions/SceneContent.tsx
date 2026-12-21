import React from 'react';
import {AbsoluteFill, interpolate, spring, useCurrentFrame, useVideoConfig} from 'remotion';
import type {BedahBeat, BedahMeta, Topic} from '../content/types';
import {voiceFrames, sceneFramesFor, audioLeadFor} from '../lib/timing';
import {cleanText, headlineSize, clampSentence} from '../lib/text';
import {ZONES, ZONES_TIKTOK_ID, FONT_SCALE, CAPTION_MAX_HEIGHT} from '../theme/layout';
import {colors, FONT} from '../theme/tokens';
import {baseTheme, type Theme} from '../theme/themes';
import {getIllustration, type IllustrationProps} from '../viz/registry';
import {MagnetBackdrop} from '../viz/magnet/MagnetBackdrop';
import {NeoBackdrop, NeoTitleBlock, NeoSubtitle, NeoChapter, NeoProgress, NeoNumber, NeoChecklist, NEO_INK, paletteFor} from '../viz/neo/NeoOverlay';
import {Karaoke, StickerPop, SeriesBadge, SfxLayer, ImpactLayer, type Hit, type SfxCue} from '../engage';
import {hikFrames} from '../viz/cegukan/timing';
import {HIK_HOOK_HITS} from '../viz/cegukan/HikHook';
import {Camera, ChapterCounter, Enter, Exit, Slam, WordPop, type CameraKeyframe} from '../motion';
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

export function SceneBackdrop({
  accent,
  frame,
  variant,
  width,
  height,
  topic,
  lively,
  quietBackdrop,
}: {
  accent: string;
  frame: number;
  variant: number;
  width: number;
  height: number;
  topic?: Topic;
  lively?: boolean;
  quietBackdrop?: boolean;
}) {
  if (topic === 'magnet') {
    return <MagnetBackdrop accent={accent} frame={frame} variant={variant} width={width} height={height} quiet={quietBackdrop} />;
  }
  if (topic === 'kucing') {
    return <NeoBackdrop variant={variant} frame={frame} />;
  }
  const p = frame * 0.008 + variant;
  const quiet = topic === 'cegukan' && !lively;
  const particleCount = quiet ? 0 : lively ? 6 : 4;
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
          opacity: quiet ? 0.16 : lively ? 0.26 : 0.35,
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
          opacity: quiet ? 0.1 : lively ? 0.18 : 0.25,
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
      {lively && [0, 48].map((delay) => {
        const ph = (((frame + delay) % 96) / 96);
        return (
          <div
            key={delay}
            style={{
              position: 'absolute',
              left: '50%',
              top: 560,
              width: 860,
              height: 860,
              marginLeft: -430,
              marginTop: -430,
              borderRadius: '50%',
              border: `2px solid ${accent}`,
              opacity: 0.16 * (1 - ph),
              transform: `scale(${0.55 + ph * 0.75})`,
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
  sceneDur,
}: {
  beat: BedahBeat;
  progress: number;
  accent: string;
  topic: Topic;
  sceneDur?: number;
}) {
  const Component = getIllustration(topic, beat.scene_type);
  if (!Component) return null;
  // Motion v2: kata ber-timestamp (dari beat.word_timings) + durasi scene.
  const extra: Partial<IllustrationProps> | undefined =
    beat.word_timings && sceneDur !== undefined ? {words: beat.word_timings, sceneDur} : undefined;
  return (
    <Component
      progress={progress}
      accent={accent}
      {...(topic === 'cegukan' || topic === 'magnet' || topic === 'kopi' || topic === 'kucing' || topic === 'kunci' ? {beatId: beat.id} : {})}
      {...(extra ?? {})}
    />
  );
}

// ── engagement & motion helpers ────────────────────────────────────────────

const normTokens = (s: string) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length > 2);

/** Deteksi apakah subtext hanya mengulang voiceover/karaoke agar layar tidak penuh teks kembar. */
const isSubtextRedundant = (sub: string, voiceover: string): boolean => {
  if (!sub) return false;
  const subNorm = sub.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  const voNorm = voiceover.toLowerCase().replace(/[^a-z0-9\s]/g, '').trim();
  if (!subNorm) return false;
  if (voNorm.includes(subNorm)) return true;
  const subToks = normTokens(sub);
  if (subToks.length === 0) return false;
  const voSet = new Set(normTokens(voiceover));
  const overlap = subToks.filter((t) => voSet.has(t)).length;
  return overlap / subToks.length >= 0.55;
};

/** Fallback kamera naratif otomatis untuk topik baru yang tidak menulis keyframe manual. */
const defaultCameraFor = (sceneType: string, index: number): CameraKeyframe[] => {
  if (sceneType === 'hook' || sceneType.endsWith('_hook')) {
    return [{at: 0, zoom: 1.0, x: 0, y: 0}, {at: 1, zoom: 1.07, x: 0, y: -6}];
  }
  if (sceneType === 'masalah' || sceneType.endsWith('_masalah')) {
    return [{at: 0, zoom: 1.06, x: -8, y: 0}, {at: 1, zoom: 1.02, x: 6, y: 0}];
  }
  if (sceneType === 'cta' || sceneType.includes('cta') || sceneType.includes('pilihan')) {
    return [{at: 0, zoom: 1.05, x: 0, y: -4}, {at: 1, zoom: 1.0, x: 0, y: 0}];
  }
  const dir = index % 2 === 0 ? -10 : 10;
  return [{at: 0, zoom: 1.02, x: 0, y: 0}, {at: 1, zoom: 1.07, x: dir, y: -5}];
};

/** Momen hantaman (shake/flash/punch) per scene. */
const fxHits = (beat: BedahBeat, sceneDur: number, fx?: BedahMeta['fx']): Hit[] => {
  if (beat.scene_type === 'cegukan_hook') return HIK_HOOK_HITS.map((f) => ({f, power: 1}));
  if (beat.scene_type.startsWith('cegukan_bagian_')) return hikFrames(sceneDur).map((f) => ({f, power: 0.45}));
  if (beat.visual?.component === 'BigNumber') return [{f: 6, power: 0.7}];
  if ((fx?.coverFrame || fx?.transitions === 'editorial') && (beat.scene_type === 'hook' || beat.scene_type.endsWith('_hook'))) {
    return [{f: 2, power: 0.55}];
  }
  if (beat.sfx === 'pop') return [{f: 4, power: 0.4}];
  return [];
};

/** Cue SFX per scene, semua dalam frame lokal. */
const fxCues = (beat: BedahBeat, sceneDur: number, audioDur: number, fx?: BedahMeta['fx']): SfxCue[] => {
  const cues: SfxCue[] = [];
  const t = beat.scene_type;
  if (t === 'cegukan_hook') {
    HIK_HOOK_HITS.forEach((f) => cues.push({f, name: 'hik', volume: 1.1}));
    return cues;
  }
  if (beat.sfx && beat.sfx !== 'none') cues.push({f: beat.sfx === 'whoosh' ? 0 : 3, name: beat.sfx, volume: 0.8});
  if (t.startsWith('cegukan_bagian_')) hikFrames(sceneDur).forEach((f) => cues.push({f, name: 'hik', volume: 0.75}));
  if (beat.visual?.component === 'BigNumber') cues.push({f: 6, name: 'impact', volume: 0.9});
  if (beat.visual?.component === 'Checklist') {
    const n = (beat.visual.props.items ?? []).length;
    const step = n > 1 ? 0.5 / (n - 1) : 0;
    for (let i = 0; i < n; i++) cues.push({f: Math.round(audioDur * (0.1 + i * step)), name: 'tick', volume: 0.7});
  }
  if (t === 'cegukan_cta') cues.push({f: 8, name: 'ding', volume: 0.9});
  else if (fx?.transitions === 'editorial' && (t === 'cta' || t.endsWith('_cta')) && !beat.sfx) {
    cues.push({f: 6, name: 'ding', volume: 0.85});
  }
  return cues;
};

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
  const sceneDur = sceneFramesFor(beat, fps, meta.fx);
  const progress = Math.min(frame / audioDur, 1);
  const topic = meta.topic;
  const fx = meta.fx;
  const motion = fx?.motion;
  const zones = fx?.safeArea === 'tiktok_id' ? ZONES_TIKTOK_ID : ZONES;
  const leadFrames = audioLeadFor(fx);
  const isCover = !!(fx?.coverFrame && index === 0);
  const useMotionExit = !!motion?.exit;

  const inT = isCover
    ? interpolate(frame, [0, 6], [0.88, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})
    : spring({frame, fps, config: {damping: 16, stiffness: 180}});
  const subSpring = spring({frame: Math.max(0, frame - 5), fps, config: {damping: 18, stiffness: 150}});
  const exit = useMotionExit
    ? 1
    : interpolate(frame, [Math.max(0, sceneDur - 26), Math.max(1, sceneDur - 10)], [1, 0], {
        extrapolateLeft: 'clamp',
        extrapolateRight: 'clamp',
      });

  const vProps = (beat.visual?.props ?? {}) as Record<string, unknown>;
  const isCegukan = meta.topic === 'cegukan';
  const showIllustration = getIllustration(topic, beat.scene_type) !== null;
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
  const rawSub = cleanText(beat.subtext);
  const sub = fx?.dedupeSubtext && fx?.karaoke && isSubtextRedundant(rawSub, beat.voiceover) ? '' : rawSub;
  const caption = cleanText(beat.caption) || clampSentence(cleanText(beat.voiceover), 135);
  const cegukanHighlight = isCegukan && !meta.fx && (beat.scene_type === 'cegukan_bagian_2' || beat.scene_type === 'cegukan_bagian_3');
  const mechanismPulse = cegukanHighlight
    ? 1 + 0.025 * Math.sin((frame / Math.max(1, fps * 0.8)) * Math.PI * 2)
    : 1;
  const semanticCameraKeyframes = motion?.camera
    ? beat.motion?.camera?.length
      ? beat.motion.camera
      : fx?.transitions === 'editorial'
        ? defaultCameraFor(beat.scene_type, index)
        : undefined
    : undefined;
  const hasSemanticCamera = !!(semanticCameraKeyframes && semanticCameraKeyframes.length);
  const visualTransform = hasSemanticCamera
    ? `scale(${cameraScale})`
    : isCegukan
      ? `scale(${cameraScale * mechanismPulse})`
      : `scale(${cameraScale}) ${camera}`;

  const duplicateTitle =
    (beat.visual?.component === 'BigNumber' || (beat.scene_type === 'hook' && fx?.transitions !== 'editorial')) &&
    !showIllustration;

  // ── Paket engagement (opt-in via meta.fx; tanpa fx semua blok di bawah tidak aktif) ──
  const hits: Hit[] = fx?.shake ? fxHits(beat, sceneDur, fx) : [];
  const cues: SfxCue[] = fx?.sfx ? fxCues(beat, sceneDur, audioDur, fx) : [];
  const showSticker = !!(
    fx?.sticker &&
    beat.icon &&
    !/hook$|cta/.test(beat.scene_type) &&
    !generic &&
    showIllustration &&
    meta.topic !== 'kopi' &&
    !meta.fx?.neo
  );
  const hudProgress = isCover ? Math.max(0.55, progress) : progress;

  const visualContent = (
    <>
      {showIllustration && (
        <div style={{position: 'absolute', inset: 0, transformOrigin: '50% 65%'}}>
          <SceneIllustration beat={beat} progress={progress} accent={accent} topic={topic} sceneDur={sceneDur} />
        </div>
      )}
      {generic && (
        <div style={{position: 'absolute', inset: 0}}>
          {generic === 'BigNumber' && fx?.neo && typeof vProps.to === 'number' && (
            <NeoNumber
              value={vProps.to as number}
              suffix={(vProps.suffix as string) ?? ''}
              unit={(vProps.unit as string) ?? ''}
              label={title}
              icon={beat.icon}
              progress={hudProgress}
              variant={index}
            />
          )}
          {generic === 'BigNumber' && !(fx?.neo && typeof vProps.to === 'number') && (
            <BigNumber
              value={title}
              unit={(vProps.unit as string) ?? ''}
              accent={accent}
              progress={hudProgress}
              to={typeof vProps.to === 'number' ? (vProps.to as number) : undefined}
              suffix={(vProps.suffix as string) ?? ''}
            />
          )}
          {generic === 'PartLabel' && (
            <PartLabel
              label={(vProps.label as string) ?? title}
              caption={vProps.caption as string | undefined}
              accent={accent}
              progress={hudProgress}
            />
          )}
          {generic === 'Compare' && (
            <Compare a={(vProps.a as string) ?? ''} b={(vProps.b as string) ?? ''} accent={accent} progress={hudProgress} />
          )}
          {generic === 'Checklist' && fx?.neo && (
            <NeoChecklist items={(vProps.items as string[]) ?? []} progress={hudProgress} variant={index} burst={(vProps.burst as string) ?? undefined} />
          )}
          {generic === 'Checklist' && !fx?.neo && (
            <Checklist items={(vProps.items as string[]) ?? []} accent={accent} progress={hudProgress} />
          )}
          {generic === 'ProductCard' && (
            <ProductCard
              nama={(vProps.nama as string) ?? title}
              harga_kisaran={(vProps.harga_kisaran as string) ?? ''}
              kelebihan={(vProps.kelebihan as string[]) ?? []}
              kekurangan={(vProps.kekurangan as string[]) ?? []}
              accent={accent}
              progress={hudProgress}
            />
          )}
          {generic === 'Disclaimer' && (
            <Disclaimer text={(vProps.text as string) ?? sub} accent={accent} progress={hudProgress} />
          )}
        </div>
      )}
      {!showIllustration && !generic && fx?.transitions === 'editorial' && (
        <div
          style={{
            position: 'absolute',
            inset: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <div
            style={{
              width: 300,
              height: 300,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 148,
              background: `radial-gradient(circle at 35% 30%, ${accent}33, ${accent}0D 70%)`,
              border: `3px solid ${accent}66`,
              boxShadow: `0 0 70px ${accent}2E`,
              transform: `scale(${0.92 + 0.08 * Math.sin(progress * Math.PI)})`,
            }}
          >
            {beat.icon}
          </div>
        </div>
      )}
    </>
  );

  const titleContent = (
    <div
      style={{
        opacity: motion?.enter ? 1 : inT,
        fontSize: fx?.neo ? Math.round(headlineSize(title) * 0.88) : headlineSize(title),
        fontWeight: 900,
        color: fx?.neo ? NEO_INK : theme.ink,
        fontFamily: FONT,
        letterSpacing: -2.5,
        lineHeight: 1.03,
      }}
    >
      {motion?.wordPop ? (
        <WordPop text={title} stagger={fx?.pacing === 'tight' ? 2 : 3} immediate={isCover} />
      ) : (
        <WordsIn text={title} />
      )}
    </div>
  );
  const rawAnimatedTitle = motion?.enter
    ? beat.motion?.title === 'slam' || (isCover && !beat.motion?.title)
      ? <Slam direction={fx?.neo ? 'left' : 'bottom'} power={1.05} immediate={isCover}>{titleContent}</Slam>
      : <Enter preset="rise" immediate={isCover}>{titleContent}</Enter>
    : titleContent;
  const animatedTitle = fx?.neo ? <NeoTitleBlock variant={index}>{rawAnimatedTitle}</NeoTitleBlock> : rawAnimatedTitle;

  const subtitleContent = sub ? (
    <div
      style={{
        marginTop: duplicateTitle ? 0 : 20,
        fontSize: FONT_SCALE.sub,
        color: fx?.neo ? '#FFFFFF' : accent,
        fontWeight: 700,
        fontFamily: FONT,
        lineHeight: 1.25,
        opacity: motion?.enter ? 1 : subSpring * exit,
        transform: motion?.enter ? 'none' : `translateY(${interpolate(subSpring, [0, 1], [26, 0])}px)`,
      }}
    >
      {sub}
    </div>
  ) : null;
  const neoSubtitle = fx?.neo && sub ? <NeoSubtitle variant={index}>{sub}</NeoSubtitle> : null;
  const animatedSubtitle = neoSubtitle ?? (subtitleContent && motion?.enter
    ? <Enter delay={4} duration={12} immediate={isCover}>{subtitleContent}</Enter>
    : subtitleContent);

  const wrapExit = (node: React.ReactNode, preset: 'fade' | 'sink' | 'scale' = 'fade') =>
    useMotionExit ? (
      <Exit durationInFrames={sceneDur} preset={preset}>
        {node}
      </Exit>
    ) : (
      node
    );

  return (
    <AbsoluteFill style={{backgroundColor: theme.bg, overflow: 'hidden'}}>
      <SceneBackdrop
        accent={accent}
        frame={frame}
        variant={index}
        width={width}
        height={height}
        topic={meta.topic}
        lively={!!fx}
        quietBackdrop={!showIllustration}
      />
      <ImpactLayer hits={hits} accent={accent}>

      {/* Zona visual */}
      <div
        style={{
          position: 'absolute',
          top: zones.visual.top,
          left: zones.visual.left,
          right: zones.visual.right,
          height: zones.visual.height,
          opacity: inT * exit,
          transform: visualTransform,
          transformOrigin: '50% 45%',
          fontFamily: FONT,
          overflow: 'hidden',
        }}
      >
        {wrapExit(
          hasSemanticCamera && semanticCameraKeyframes ? (
            <Camera keyframes={semanticCameraKeyframes} durationInFrames={sceneDur}>
              {visualContent}
            </Camera>
          ) : (
            visualContent
          ),
          'scale',
        )}
      </div>

      {/* Zona judul */}
      <div style={{position: 'absolute', top: zones.title.top - (fx?.neo ? 36 : 0), left: zones.title.left, right: zones.title.right, textAlign: 'center', opacity: exit}}>
        {wrapExit(
          <>
            {!duplicateTitle && animatedTitle}
            {animatedSubtitle}
          </>,
          'sink',
        )}
      </div>

      {/* Zona caption */}
      <div
        style={{
          position: 'absolute',
          top: zones.caption.top + (fx?.neo ? 58 : 0),
          left: zones.caption.left,
          right: zones.caption.right,
          bottom: zones.caption.bottom,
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
              (isCover
                ? 1
                : interpolate(frame, [8, 18], [0, 1], {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'})) * exit,
            transform: `translateY(${
              isCover
                ? 0
                : interpolate(frame, [8, 18], [18, 0], {
                    extrapolateLeft: 'clamp',
                    extrapolateRight: 'clamp',
                  })
            }px)`,
          }}
        >
          {wrapExit(
            fx?.karaoke ? (
              <Karaoke
                text={cleanText(beat.voiceover)}
                from={leadFrames}
                voiceFrames={audioDur}
                accent={accent}
                wordPop={!!motion?.wordPop}
                wordTimings={beat.word_timings}
                highContrast={fx?.karaokeContrast === 'high'}
                immediate={isCover}
                neo={fx?.neo ? {ink: NEO_INK, paper: paletteFor(index).paper, accent: paletteFor(index).accent} : undefined}
              />
            ) : (
              caption
            ),
            'fade',
          )}
        </div>
      </div>

      {showSticker && (
        <StickerPop
          icon={beat.icon}
          accent={accent}
          top={fx?.safeArea === 'tiktok_id' ? 236 : 240}
          exitAt={useMotionExit ? Math.max(12, sceneDur - 9) : undefined}
        />
      )}
      {fx?.badge && !fx?.neo && (
        <SeriesBadge
          no={meta.no_katalog}
          kategori={meta.kategori}
          accent={accent}
          frame={frame}
          label={fx?.seriesLabel}
          handle={fx?.brandHandle}
          top={fx?.safeArea === 'tiktok_id' ? 164 : 130}
        />
      )}
      {fx?.motion?.chapters && (
        <div
          style={{
            position: 'absolute',
            top: fx?.safeArea === 'tiktok_id' ? 176 : 142,
            right: fx?.brandHandle ? 216 : 48,
          }}
        >
          {fx?.neo ? <NeoChapter index={index} total={total} variant={index} /> : <ChapterCounter index={index} total={total} accent={accent} />}
        </div>
      )}
      </ImpactLayer>
      {fx?.sfx && <SfxLayer cues={cues} />}

      {/* Progress bar */}
      {fx?.neo ? (
        <NeoProgress ratio={(index + t) / Math.max(1, total)} variant={index} />
      ) : (
      <div style={{position: 'absolute', top: zones.progress.top, left: 0, right: 0, height: zones.progress.height, background: colors.progressTrack}}>
        <div
          style={{
            height: '100%',
            width: `${((index + t) / Math.max(1, total)) * 100}%`,
            background: `linear-gradient(90deg, ${accent}, ${accent}66)`,
            boxShadow: `0 0 14px ${accent}77`,
          }}
        />
      </div>
      )}
    </AbsoluteFill>
  );
};