// Tema per topik. Accent scene datang dari sini, bukan dari nama judul.
// keputusan F03 (pedas pakai palet merah/orange) belum diambil -> pedas pakai base.
import type {Topic} from '../content/types';
import {ACCENTS, colors} from './tokens';
import {suaraTheme} from './suara';

export {suaraTheme};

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

export const kunciTheme: Theme = makeTheme('kunci', {
  hook: '#FFC857',
  masalah: '#8A94A6',
  bagian_1: '#FFC857',
  bagian_2: '#54C6EB',
  bagian_3: '#FF6B9D',
  bagian_4: '#FFC857',
  bagian_5: '#54C6EB',
  kenapa_penting: '#FFC857',
  pilihan_kita: '#FFC857',
  cta: '#33E7D4',
  cta_disclaimer: '#8A94A6',
  kunci_hook: '#FFC857',
  kunci_masalah: '#8A94A6',
  kunci_bagian_1: '#FFC857',
  kunci_bagian_2: '#54C6EB',
  kunci_bagian_3: '#FF6B9D',
  kunci_bagian_4: '#FFC857',
  kunci_kenapa_penting: '#FFC857',
  kunci_pilihan_kita: '#FFC857',
  kunci_cta: '#33E7D4',
});

export const kucingTheme: Theme = makeTheme('kucing', {
  hook: '#F28BA8',
  masalah: '#54C6EB',
  bagian_1: '#FFB13C',
  bagian_2: '#FF4D6A',
  bagian_3: '#43E08A',
  kenapa_penting: '#F5C451',
  cta: '#F28BA8',
  kucing_hook: '#F28BA8',
  kucing_masalah: '#54C6EB',
  kucing_bagian_1: '#FFB13C',
  kucing_bagian_2: '#FF4D6A',
  kucing_bagian_3: '#43E08A',
  kucing_kenapa_penting: '#F5C451',
  kucing_cta: '#F28BA8',
});

export const themeForTopic = (topic: Topic): Theme => {
  switch (topic) {
    case 'crypto':
      return cryptoTheme;
    case 'sunscreen':
      return sunscreenTheme;
    case 'kopi':
      return kopiTheme;
    case 'kunci':
      return kunciTheme;
    case 'kucing':
      return kucingTheme;
    case 'suara':
      return suaraTheme;
    default:
      // kacamata, dan pedas (F03 belum diputus) pakai palet base
      return baseTheme;
  }
};