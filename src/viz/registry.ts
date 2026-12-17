// Registry ilustrasi: (topic, scene_type) → komponen.
// Pertahankan mapping lama: bagian_5 → Glasses, masalah → BlurFocus.
import React from 'react';
import {CorneaIllustration} from './eye/Cornea';
import {LensIllustration} from './eye/Lens';
import {RetinaIllustration} from './eye/Retina';
import {GlassesIllustration} from './eye/Glasses';
import {BlurFocusIllustration} from './eye/BlurFocus';
import {PedasHookIllustration} from './pedas/PedasHook';
import {PedasBagian1Illustration} from './pedas/PedasBagian1';
import {PedasBagian2Illustration} from './pedas/PedasBagian2';
import {PedasBagian3Illustration} from './pedas/PedasBagian3';
import {PedasBagian4Illustration} from './pedas/PedasBagian4';
import {PedasCtaIllustration} from './pedas/PedasCta';

export type IllustrationProps = {progress: number; accent: string};
export type Topic = 'kacamata' | 'pedas' | 'kopi' | 'crypto' | 'sunscreen';

const pedasMap: Record<string, React.FC<IllustrationProps> | null> = {
  hook: PedasHookIllustration,
  bagian_1: PedasBagian1Illustration,
  bagian_2: PedasBagian2Illustration,
  bagian_3: PedasBagian3Illustration,
  bagian_4: PedasBagian4Illustration,
  cta_disclaimer: PedasCtaIllustration,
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
  if (topic === 'kopi') return null;
  if (topic === 'pedas') {
    const c = pedasMap[sceneType];
    return c ?? null;
  }
  // kacamata, crypto, sunscreen: default eye mapping
  const c = eyeMap[sceneType];
  return c ?? null;
};


/** Deteksi topik dari judul. T6 akan ganti: topic explicit di META, string-detect dihapus. */
import type {BedahMeta} from '../content/types';
export const topicOf = (meta: BedahMeta): Topic => {
  const j = (meta.judul || '').toLowerCase();
  if (j.includes('kopi')) return 'kopi';
  if (j.includes('pedas')) return 'pedas';
  if (j.includes('crypto') || j.includes('kripto') || j.includes('bitcoin')) return 'crypto';
  if (j.includes('sunscreen') || j.includes('tabir')) return 'sunscreen';
  return 'kacamata';
};
