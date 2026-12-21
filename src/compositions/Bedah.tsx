import React from 'react';
import {TransitionSeries, springTiming} from '@remotion/transitions';
import {slide} from '@remotion/transitions/slide';
import {fade} from '@remotion/transitions/fade';
import {wipe} from '@remotion/transitions/wipe';
import {flip} from '@remotion/transitions/flip';
import {clockWipe} from '@remotion/transitions/clock-wipe';
import {fieldBreak} from './FieldBreakTransition';
import {editorialTransition, type EditorialDirection} from './EditorialTransition';
import {neoWipe} from './NeoTransition';
import {paletteFor} from '../viz/neo/NeoOverlay';
import {suaraColors} from '../theme/suara';
import {Sequence, staticFile, useVideoConfig} from 'remotion';
import {Audio} from '@remotion/media';
import type {BedahBeat, BedahMeta, PilihanKita} from '../content/types';
import {
  TRANSITION_FRAMES,
  AUDIO_LEAD,
  audioLeadFor,
  transitionFramesFor,
  estimateVoiceFrames,
  voiceFrames,
  sceneFrames,
  sceneFramesFor,
  totalFrames,
  totalFramesFor,
} from '../lib/timing';
import {audioSrcOf, audioVolumeEnvelope} from '../lib/audio';
import {SceneContent} from './SceneContent';
import {baseTheme, type Theme} from '../theme/themes';
import {BgmLayer} from '../engage';
import {glitchCut} from '../motion';
import {motionTransition} from './BreathTransitions';

export type BedahProps = {
  meta: BedahMeta;
  beats: BedahBeat[];
  pilihan_kita?: PilihanKita[];
  theme?: Theme;
};

// ── transitions ──────────────────────────────────────────────────────────────
// Map tertipedasi (from>to) → {presentation, timing}.
// Default jelas: wipe from-bottom-right. Tidak pakai array `any`.

type TransitionSpec = {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  presentation: any;
  timing: ReturnType<typeof springTiming>;
};

const makeTiming = (damping: number) =>
  springTiming({config: {damping}, durationInFrames: TRANSITION_FRAMES});

const TRANSITIONS: Record<string, TransitionSpec> = {
  // Kacamata / suara (Acoustic Lab): pisahkan dua jalur di tiap cut
  // (udara cyan, tulang ungu, bass amber, kesimpulan hijau).
  'hook>masalah': {
    presentation: fieldBreak({accent: suaraColors.surprise}),
    timing: makeTiming(230),
  },
  'masalah>bagian_1': {
    presentation: fieldBreak({accent: suaraColors.air}),
    timing: makeTiming(230),
  },
  'bagian_1>bagian_2': {
    presentation: fieldBreak({accent: suaraColors.air}),
    timing: makeTiming(230),
  },
  'bagian_2>bagian_3': {
    presentation: fieldBreak({accent: suaraColors.bone}),
    timing: makeTiming(240),
  },
  'bagian_3>bagian_4': {
    presentation: fieldBreak({accent: suaraColors.bass}),
    timing: makeTiming(240),
  },
  'bagian_4>kenapa_penting': {
    presentation: fieldBreak({accent: suaraColors.success}),
    timing: makeTiming(240),
  },
  'kenapa_penting>bagian_5': {
    presentation: fieldBreak({accent: suaraColors.bass, subtle: true}),
    timing: makeTiming(240),
  },
  'bagian_5>cta_disclaimer': {
    presentation: fieldBreak({accent: suaraColors.success, subtle: true}),
    timing: makeTiming(250),
  },
  // Transisi umum (kacamata/tema lain): jaga perilaku lama.
  'kenapa_penting>pilihan_kita': {
    presentation: slide({direction: 'from-bottom'}),
    timing: makeTiming(200),
  },
  'pilihan_kita>cta_disclaimer': {
    presentation: clockWipe({width: 1080, height: 1920}),
    timing: makeTiming(220),
  },
  // Cegukan: mechanism-first cuts use consistent directional cues, not random transitions.
  'cegukan_hook>cegukan_bagian_1': {presentation: wipe({direction: 'from-left'}), timing: makeTiming(220)},
  'cegukan_bagian_1>cegukan_bagian_2': {presentation: slide({direction: 'from-bottom'}), timing: makeTiming(220)},
  'cegukan_bagian_2>cegukan_bagian_3': {presentation: wipe({direction: 'from-left'}), timing: makeTiming(220)},
  'cegukan_bagian_3>cegukan_bagian_4': {presentation: slide({direction: 'from-right'}), timing: makeTiming(220)},
  'cegukan_bagian_4>kenapa_penting': {presentation: fade({}), timing: makeTiming(220)},
  'pilihan_kita>cegukan_cta': {presentation: slide({direction: 'from-bottom'}), timing: makeTiming(220)},
  // Magnet: garis medan "putus" lalu "menyambung" di setiap cut.
  'magnet_hook>magnet_masalah': {presentation: fieldBreak({accent: '#FF4D6A'}), timing: makeTiming(230)},
  'magnet_masalah>magnet_bagian_1': {presentation: fieldBreak({accent: '#54C6EB'}), timing: makeTiming(230)},
  'magnet_bagian_1>magnet_bagian_2': {presentation: fieldBreak({accent: '#8FE9FF'}), timing: makeTiming(230)},
  'magnet_bagian_2>magnet_bagian_3': {presentation: fieldBreak({accent: '#FFC857'}), timing: makeTiming(230)},
  'magnet_bagian_3>magnet_bagian_4': {presentation: fieldBreak({accent: '#FF4D6A'}), timing: makeTiming(230)},
  'magnet_bagian_4>magnet_kenapa_penting': {presentation: fieldBreak({accent: '#33E7D4'}), timing: makeTiming(240)},
  'magnet_kenapa_penting>magnet_pilihan_kita': {presentation: fieldBreak({accent: '#FFC857', subtle: true}), timing: makeTiming(240)},
  'magnet_pilihan_kita>magnet_cta_disclaimer': {presentation: fieldBreak({accent: '#8FE9FF', subtle: true}), timing: makeTiming(250)},
  // Pedas
  'hook>bagian_1': {
    presentation: wipe({direction: 'from-left'}),
    timing: makeTiming(200),
  },
  'bagian_4>cta_disclaimer': {
    presentation: fade({}),
    timing: makeTiming(220),
  },
};

const DEFAULT_TRANSITION: TransitionSpec = {
  presentation: wipe({direction: 'from-bottom-right'}),
  timing: makeTiming(200),
};

const getTransition = (fromType: string, toType: string): TransitionSpec =>
  TRANSITIONS[`${fromType}>${toType}`] ?? DEFAULT_TRANSITION;

const pickEditorialDirection = (toType: string, index: number): EditorialDirection => {
  if (toType.includes('masalah')) return 'up';
  if (toType.includes('cta') || toType.includes('kenapa') || toType.includes('pilihan')) return 'scale';
  return index % 2 === 0 ? 'left' : 'right';
};

/**
 * Batas babak untuk transisi hard cut: akhir hook, masuk penjelasan inti
 * (kenapa_penting / pilihan_kita), dan masuk CTA/disclaimer.
 */
const isChapterBoundary = (fromType: string, toType: string): boolean => {
  if (/_?hook$/.test(fromType)) return true;
  if (/(kenapa_penting|pilihan_kita|cta|disclaimer)/.test(toType)) return true;
  return false;
};

// ── Bedah orchestrator ───────────────────────────────────────────────────────
export const Bedah: React.FC<BedahProps> = ({meta, beats, pilihan_kita, theme = baseTheme}) => {
  const {fps} = useVideoConfig();
  const audioLead = audioLeadFor(meta.fx);
  const transFrames = transitionFramesFor(meta.fx);
  const useEditorial = meta.fx?.transitions === 'editorial';
  // Durasi WAJIB memakai sceneFramesFor (VO + head + tail). Versi lama memakai
  // audio_duration_frames saja, sehingga total komposisi lebih panjang dari
  // isinya: muncul ekor hitam 7-8 detik dan VO antar scene saling menimpa.
  const durations: number[] = beats.map((b) => sceneFramesFor(b, fps, meta.fx));

  return (
    <>
    {meta.fx?.bgm && <BgmLayer />}
    <TransitionSeries>
      {beats.map((beat, i) => {
        const audioSrc = audioSrcOf(beat, meta);
        const audioLen = voiceFrames(beat, fps);
        return (
          <React.Fragment key={beat.id}>
            <TransitionSeries.Sequence durationInFrames={durations[i]}>
              <SceneContent beat={beat} meta={meta} index={i} total={beats.length} theme={theme} />
              {audioSrc && (
                <Sequence from={audioLead} durationInFrames={audioLen}>
                  <Audio
                    src={staticFile(audioSrc)}
                    volume={audioVolumeEnvelope(audioLen)}
                  />
                </Sequence>
              )}
            </TransitionSeries.Sequence>
            {i < beats.length - 1 && (() => {
              const nextBeat = beats[i + 1];
              const key = `${beat.scene_type}>${nextBeat.scene_type}`;
              const nextAccent = theme.accentByScene[nextBeat.scene_type] ?? theme.accentByScene.hook ?? '#33E7D4';
              const breath = motionTransition(beat.scene_type, nextBeat.scene_type, transFrames);
              let trans = breath;
              if (!trans && meta.fx?.neo) {
                const np = paletteFor(i + 1);
                trans = {
                  presentation: neoWipe({accent: np.accent, paper: np.paper}),
                  timing: springTiming({config: {damping: 220}, durationInFrames: transFrames}),
                };
              }
              if (!trans) {
                trans =
                  meta.fx?.motion?.glitch && isChapterBoundary(beat.scene_type, nextBeat.scene_type)
                    ? {
                        presentation: glitchCut({accent: nextAccent}),
                        timing: springTiming({config: {damping: 200}, durationInFrames: transFrames}),
                      }
                    : useEditorial && !TRANSITIONS[key]
                      ? {
                          presentation: editorialTransition({
                            accent: nextAccent,
                            direction: pickEditorialDirection(nextBeat.scene_type, i),
                          }),
                          timing: springTiming({config: {damping: 220}, durationInFrames: transFrames}),
                        }
                      : getTransition(beat.scene_type, nextBeat.scene_type);
              }
              return (
                <TransitionSeries.Transition
                  presentation={trans.presentation}
                  timing={trans.timing}
                />
              );
            })()}
          </React.Fragment>
        );
      })}
    </TransitionSeries>
    </>
  );
};

// Re-export untuk Root.tsx
export {
  totalFrames,
  totalFramesFor,
  audioSrcOf,
  estimateVoiceFrames,
  voiceFrames,
  sceneFrames,
  sceneFramesFor,
  TRANSITION_FRAMES,
  AUDIO_LEAD,
};
export type {BedahBeat, BedahMeta, PilihanKita};
