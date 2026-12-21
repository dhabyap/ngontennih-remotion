// Registry ilustrasi: (topic, scene_type) -> komponen.
// Branch minimal: hanya topik kacamata (ilustrasi mata).
import React from 'react';
import type {Topic} from '../content/types';
import {CorneaIllustration} from './eye/Cornea';
import {LensIllustration} from './eye/Lens';
import {RetinaIllustration} from './eye/Retina';
import {GlassesIllustration} from './eye/Glasses';
import {BlurFocusIllustration} from './eye/BlurFocus';
import {BodyCutaway} from './cegukan/BodyCutaway';
import {HikHook} from './cegukan/HikHook';
import {CtaCard} from './cegukan/CtaCard';
import {NumberSlam} from './cegukan/NumberSlam';
import {HikFade} from './cegukan/HikFade';
import {MagnetIllustration} from './magnet/MagnetIllustration';
import {KopiIllustration} from './kopi/KopiIllustration';
import {KucingIllustration} from './kucing/KucingIllustration';
import {KunciIllustration} from './kunci/KunciIllustration';
import type {TimedWord} from '../motion/words';
import {
  VoiceNoteHook,
  VoiceComparison,
  DualPathHead,
  AirConduction,
  BoneConduction,
  FrequencySpectrum,
  MicrophoneCompare,
  HearingExperiment,
  VoiceNoteOutro,
} from './suara';

export type IllustrationProps = {
  progress: number;
  accent: string;
  beatId?: string;
  /** Motion v2: kata ber-timestamp (frame lokal scene), durasi scene, frame sinkron kata. */
  words?: TimedWord[];
  sceneDur?: number;
  hits?: number[];
  syncFrame?: number | null;
};

const magnetMap: Record<string, React.FC<IllustrationProps> | null> = {
  magnet_hook: MagnetIllustration,
  magnet_masalah: MagnetIllustration,
  magnet_bagian_1: MagnetIllustration,
  magnet_bagian_2: MagnetIllustration,
  magnet_bagian_3: MagnetIllustration,
  magnet_bagian_4: MagnetIllustration,
};

const kopiMap: Record<string, React.FC<IllustrationProps> | null> = {
  hook: KopiIllustration,
  masalah: KopiIllustration,
  bagian_1: KopiIllustration,
  bagian_2: KopiIllustration,
};

const kucingMap: Record<string, React.FC<IllustrationProps> | null> = {
  kucing_hook: KucingIllustration,
  kucing_masalah: KucingIllustration,
  kucing_bagian_1: KucingIllustration,
  kucing_bagian_2: KucingIllustration,
  kucing_bagian_3: KucingIllustration,
};


const kunciMap: Record<string, React.FC<IllustrationProps> | null> = {
  kunci_hook: KunciIllustration,
  kunci_masalah: KunciIllustration,
  kunci_bagian_1: KunciIllustration,
  kunci_bagian_2: KunciIllustration,
  kunci_bagian_3: KunciIllustration,
  kunci_bagian_4: KunciIllustration,
  kunci_cta: KunciIllustration,
};



const suaraMap: Record<string, React.FC<IllustrationProps> | null> = {
  hook: VoiceNoteHook,
  masalah: VoiceComparison,
  bagian_1: DualPathHead,
  bagian_2: AirConduction,
  bagian_3: BoneConduction,
  bagian_4: FrequencySpectrum,
  bagian_5: HearingExperiment,
  kenapa_penting: MicrophoneCompare,
  cta_disclaimer: VoiceNoteOutro,
};

const eyeMap: Record<string, React.FC<IllustrationProps> | null> = {
  masalah: BlurFocusIllustration,
  bagian_1: CorneaIllustration,
  bagian_2: LensIllustration,
  bagian_3: RetinaIllustration,
  bagian_4: GlassesIllustration,
  bagian_5: GlassesIllustration,
};

export const getIllustration = (topic: Topic, sceneType: string): React.FC<IllustrationProps> | null => {
  if (topic === 'cegukan') {
    if (sceneType.startsWith('cegukan_bagian_')) return BodyCutaway;
    if (sceneType === 'cegukan_hook') return HikHook;
    if (sceneType === 'cegukan_cta') return CtaCard;
    if (sceneType === 'pilihan_kita') return NumberSlam;
    if (sceneType === 'kenapa_penting') return HikFade;
    return null;
  }
  if (topic === 'magnet') return magnetMap[sceneType] ?? null;
  if (topic === 'kopi') return kopiMap[sceneType] ?? null;
  if (topic === 'kucing') return kucingMap[sceneType] ?? null;
  if (topic === 'kunci') return kunciMap[sceneType] ?? null;
  if (topic === 'suara') return suaraMap[sceneType] ?? null;
  if (topic !== 'kacamata') return null;
  return eyeMap[sceneType] ?? null;
};

export type {Topic};