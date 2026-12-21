// Design tokens: warna, font, alpha helper
// Semua hex harus lewat sini; jangan hardcode di komponen.
export const colors = {
  bg: '#0A0E14',
  ink: '#F4F7FB',
  muted: '#8A94A6',
  good: '#43E08A',
  bad: '#FF4D6A',
  caption: '#C7D0DE',
  progressTrack: '#0F1622',
  diaphragm: '#FF7A59',
  hiccupGold: '#FFC857',
  breathBlue: '#54C6EB',
  stomach: '#FF8FA3',
} as const;

export const FONT = 'Inter, system-ui, -apple-system, sans-serif';

/** Tambahkan alpha 0–1 ke hex warna, hasil tetap 8-digit hex. */
export const alpha = (hex: string, amount: number): string => {
  const a = Math.round(amount * 255).toString(16).padStart(2, '0');
  return `${hex}${a}`;
};

// ── Accents per scene_type ─────────────────────────────────────────────────
export const ACCENTS: Record<string, string> = {
  hook: '#33E7D4',
  cegukan_hook: colors.hiccupGold,
  cegukan_bagian_1: colors.breathBlue,
  cegukan_bagian_2: colors.diaphragm,
  cegukan_bagian_3: colors.hiccupGold,
  cegukan_bagian_4: colors.breathBlue,
  cegukan_bagian_5: colors.diaphragm,
  cegukan_cta: colors.breathBlue,
  masalah: '#8A94A6',
  bagian_1: '#33E7D4',
  bagian_2: '#FFB13C',
  bagian_3: '#FF4D8D',
  bagian_4: '#43E08A',
  bagian_5: '#43E08A',
  kenapa_penting: '#F4F7FB',
  pilihan_kita: '#FFB13C',
  cta: '#54C6EB',
  cta_disclaimer: '#8A94A6',
  pedas_hook: '#FF4D6A',
  pedas_bagian_1: '#FF6B35',
  pedas_bagian_2: '#A78BFA',
  pedas_bagian_3: '#FBBF24',
  pedas_bagian_4: '#33E7D4',
  pedas_cta: '#FF4D6A',
  magnet_hook: '#FF4D6A',
  magnet_masalah: '#8A94A6',
  magnet_bagian_1: '#54C6EB',
  magnet_bagian_2: '#FFC857',
  magnet_bagian_3: '#FF4D6A',
  magnet_bagian_4: '#33E7D4',
  magnet_kenapa_penting: '#F4F7FB',
  magnet_pilihan_kita: '#FFC857',
  magnet_cta_disclaimer: '#8A94A6',
};
