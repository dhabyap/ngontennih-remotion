// Tema "Acoustic Lab" — episode Kenapa Suaramu Terdengar Aneh di Rekaman?
// Prinsip palet (lihat GUIDE-SUARA-REKAMAN §8.3): CYAN = penghantaran udara,
// ungu = penghantaran tulang, amber = frekuensi rendah, hijau = kesimpulan, rose = hook.
// Palet ini SEMUA SAAT ini dipakai sebagai scene accent (bukan merekalah warna kunci anatomi).
import type {Theme} from './themes';
import {colors} from './tokens';

export const suaraColors = {
  background: '#050505',
  backgroundSoft: '#0A0A0A',

  surface: '#0F0F0F',
  surfaceRaised: '#151515',

  ink: '#FFFFFF',
  muted: '#E5E5E5',
  caption: '#D4D4D4',

  air: '#14FFEC',
  airSoft: '#67E8F9',

  bone: '#9A84E3',
  boneSoft: '#C4B5FD',

  bass: '#FFD166',
  success: '#2DD4BF',
  surprise: '#FF4D4F',

  skull: '#E0E0E0',
  skullShadow: '#6B7280',

  tissue: '#F87171',

  skin: '#FBBF24',
  skinShadow: '#F59E0B',

  grid: '#4B5563',
  track: '#1F2937',
} as const;

/** Scene accent — dipakai SceneContent sebagai `accent` ilustrasi & HUD. */
export const suaraAccents: Record<string, string> = {
  hook: suaraColors.surprise,
  masalah: suaraColors.air,
  bagian_1: suaraColors.air,
  bagian_2: suaraColors.air,
  bagian_3: suaraColors.bone,
  bagian_4: suaraColors.bass,
  bagian_5: suaraColors.bass,
  kenapa_penting: suaraColors.success,
  pilihan_kita: suaraColors.bass,
  cta_disclaimer: suaraColors.success,
  cta: suaraColors.success,
};

const suaraBase: Theme = {
  name: 'Acoustic Lab',
  bg: suaraColors.background,
  ink: suaraColors.ink,
  accentByScene: suaraAccents,
};

// Catatan desain: theme ini hanya memakai warna `suara` di area ilustrasi.
// Warna semantik (air/bone/bass/success) tidak menggantikan accent scene.
export const suaraTheme: Theme = suaraBase;

export const themeForSuara = (): Theme => suaraBase;
