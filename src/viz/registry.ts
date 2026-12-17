// Registry ilustrasi: (topic, scene_type) -> komponen.
// Branch minimal: hanya topik kacamata (ilustrasi mata).
import React from 'react';
import type {Topic} from '../content/types';
import {CorneaIllustration} from './eye/Cornea';
import {LensIllustration} from './eye/Lens';
import {RetinaIllustration} from './eye/Retina';
import {GlassesIllustration} from './eye/Glasses';
import {BlurFocusIllustration} from './eye/BlurFocus';
import {DiaphragmIllustration} from './cegukan/Diaphragm';

export type IllustrationProps = {progress: number; accent: string};

const eyeMap: Record<string, React.FC<IllustrationProps> | null> = {
  masalah: BlurFocusIllustration,
  bagian_1: CorneaIllustration,
  bagian_2: LensIllustration,
  bagian_3: RetinaIllustration,
  bagian_4: GlassesIllustration,
  bagian_5: GlassesIllustration,
};

export const getIllustration = (topic: Topic, sceneType: string): React.FC<IllustrationProps> | null => {
  if (topic === 'cegukan') return sceneType.startsWith('cegukan_bagian_') ? DiaphragmIllustration : null;
  if (topic !== 'kacamata') return null;
  return eyeMap[sceneType] ?? null;
};

export type {Topic};