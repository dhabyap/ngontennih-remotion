// Tema per topik. Accent scene datang dari sini, bukan dari nama judul.
// keputusan F03 (pedas pakai palet merah/orange) belum diambil -> pedas pakai base.
import type {Topic} from '../content/types';
import {ACCENTS, colors} from './tokens';

export type Theme = {
  name: string;
  bg: string;
  ink: string;
  accentByScene: Record<string, string>;
};

const makeTheme = (name: string, accentByScene: Record<string, string>): Theme => ({
  name,
  bg: colors.bg,
  ink: colors.ink,
  accentByScene,
});

export const baseTheme: Theme = {
  name: 'base',
  bg: colors.bg,
  ink: colors.ink,
  accentByScene: ACCENTS,
};

export const cryptoTheme: Theme = makeTheme('crypto', {
  hook: '#F7931A',
  masalah: '#8A94A6',
  bagian_1: '#F7931A',
  bagian_2: '#1E88E5',
  bagian_3: '#F7931A',
  bagian_4: '#1E88E5',
  bagian_5: '#F7931A',
  kenapa_penting: '#F4F7FB',
  pilihan_kita: '#F7931A',
  cta_disclaimer: '#8A94A6',
});

export const sunscreenTheme: Theme = makeTheme('sunscreen', {
  hook: '#FFB13C',
  masalah: '#8A94A6',
  bagian_1: '#FFB13C',
  bagian_2: '#FF6B6B',
  bagian_3: '#FFD166',
  bagian_4: '#8A94A6',
  bagian_5: '#FFB13C',
  kenapa_penting: '#F4F7FB',
  pilihan_kita: '#FFB13C',
  cta_disclaimer: '#8A94A6',
});

export const kopiTheme: Theme = makeTheme('kopi', {
  hook: '#FFB13C',
  masalah: '#9AA7B8',
  bagian_1: '#FFB13C',
  bagian_2: '#54C6EB',
  bagian_3: '#FFB13C',
  bagian_4: '#54C6EB',
  kenapa_penting: '#FFC857',
  pilihan_kita: '#FFB13C',
  cta: '#FFB13C',
  cta_disclaimer: '#8A94A6',
});

export const themeForTopic = (topic: Topic): Theme => {
  switch (topic) {
    case 'crypto':
      return cryptoTheme;
    case 'sunscreen':
      return sunscreenTheme;
    case 'kopi':
      return kopiTheme;
    default:
      // kacamata, dan pedas (F03 belum diputus) pakai palet base
      return baseTheme;
  }
};