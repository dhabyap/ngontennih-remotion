// Tema "Acoustic Lab" — episode Kenapa Suaramu Terdengar Aneh di Rekaman?
// Prinsip palet (lihat GUIDE-SUARA-REKAMAN §8.3): CYAN = penghantara udara,
// ungu = penghantaran tulang, amber = frekuensi rendah, hijau = kesimpulan, rose = hook.
// Palet ini SEMUA SAAT ini dipakai sebagai scene accent (bukan merekalah warna kunci anatomi).
// Ditambah: varian neo-brutalism p.paper #F4F7FB + p.ink #0B0B0B + offset shadow 0 4px 0 rgba(0,0,0,0.15)
import type {Theme} from './themes';
import {colors} from './tokens';

export const suoraColors = {
  // Neo-brutalism base palette
  paper: '#F4F7FB',    // p.paper - kartu background
  ink: '#0B0B0B',      // NEO_INK - teks selalu gelap (terlekas dari variant)
  inkLight: '#212121', // fallback ink untuk varian terang
  muted: '#A8B5CB',    // preserved from original theme
  
  // Original acoustic lab palette (dihapus/gantikan untuk area utama)
  background: '#080D18',
  backgroundSoft: '#0B1324',
  surface: '#111B2E',
  surfaceRaised: '#16233B',
  
  // Original colors preserved as scene accents
  air: '#22D3EE',
  airSoft: '#67E8F9',
  bone: '#A78BFA',
  boneSoft: '#C4B5FD',
  bass: '#FBBF24',
  success: '#34D399',
  surprise: '#FB7185',
  skull: '#DCE5F3',
  skullShadow: '#8294B2',
  tissue: '#D394A6',
  skin: '#E9B596',
  skinShadow: '#B97E68',
  grid: '#24324A',
  track: '#17243A',
} as const;

/** Scene accent — dipakai SceneContent sebagai `accent` ilustrasi & HUD. */
export const suoraAccents: Record<string, string> = {
  hook: suoraColors.surprise,
  masalah: suoraColors.air,
  bagian_1: suoraColors.air,
  bagian_2: suoraColors.air,
  bagian_3: suoraColors.bone,
  bagian_4: suoraColors.bass,
  bagian_5: suoraColors.bass,
  kenapa_penting: suoraColors.success,
  pilihan_kita: suoraColors.bass,
  cta_disclaimer: suoraColors.success,
  cta: suoraColors.success,
};

const suoraBase: Theme = {
  name: 'Acoustic Lab',
  bg: suoraColors.paper,      // Neo: p.paper #F4F7FB kartu background
  ink: suoraColors.ink,       // Neo: NEO_INK #0B0B0B teks selalu gelap
  accentByScene: suoraAccents,
};

// Catatan desain: theme ini hanya memakai warna `suora` di area ilustrasi.
// Warna semantik (air/bone/bass/success) tidak menggantikan accent scene.
// Tapi warna ink/paper sekarang mengikuti aturan neo-brutalism: selalu baca di kartu.
export const suoraTheme: Theme = suoraBase;

export const themeForSuara = (): Theme => suoraBase;