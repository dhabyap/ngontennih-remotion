// Registry ilustrasi: (topic, scene_type) → komponen.
// Pertahankan mapping lama: bagian_5 → Glasses, masalah → BlurFocus.
// Crypto/Sunscreen tidak boleh pakai ilustrasi mata (F02, T6).
import React from 'react';
import type {Topic} from '../content/types';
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
import {CryptoWarningIllustration} from './crypto/CryptoWarning';
import {CryptoBlockchainIllustration} from './crypto/CryptoBlockchain';
import {CryptoCoinIllustration} from './crypto/CryptoCoin';
import {CryptoWalletIllustration} from './crypto/CryptoWallet';
import {CryptoTransferIllustration} from './crypto/CryptoTransfer';
import {UvShieldIllustration} from './sunscreen/UvShield';
import {UvSpectrumIllustration} from './sunscreen/UvSpectrum';
import {SunscreenBottleIllustration} from './sunscreen/SunscreenBottle';
import {SunDoseIllustration} from './sunscreen/SunDose';
import {MineralChemicalIllustration} from './sunscreen/MineralChemical';

export type IllustrationProps = {progress: number; accent: string};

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

const cryptoMap: Record<string, React.FC<IllustrationProps> | null> = {
  masalah: CryptoWarningIllustration,
  bagian_1: CryptoBlockchainIllustration,
  bagian_2: CryptoCoinIllustration,
  bagian_3: CryptoWalletIllustration,
  bagian_4: CryptoTransferIllustration,
  bagian_5: CryptoBlockchainIllustration,
};

const sunscreenMap: Record<string, React.FC<IllustrationProps> | null> = {
  masalah: UvShieldIllustration,
  bagian_1: UvSpectrumIllustration,
  bagian_2: SunscreenBottleIllustration,
  bagian_3: SunDoseIllustration,
  bagian_4: MineralChemicalIllustration,
  bagian_5: UvSpectrumIllustration,
};

export const getIllustration = (topic: Topic, sceneType: string): React.FC<IllustrationProps> | null => {
  if (topic === 'kopi') return null;
  if (topic === 'pedas') return pedasMap[sceneType] ?? null;
  if (topic === 'crypto') return cryptoMap[sceneType] ?? null;
  if (topic === 'sunscreen') return sunscreenMap[sceneType] ?? null;
  // kacamata
  return eyeMap[sceneType] ?? null;
};

export type {Topic};