// Design tokens: warna, font, alpha helper
// Semua hex harus lewat sini; jangan hardcode di komponen.
export const colors = {
  bg: '#0A0E14',
  ink: '#F4F7FB',
  muted: '#8A94A6',
  good: '#43E08A',
  bad: '#FF4D6A',
} as const;

export const FONT = 'Inter, system-ui, -apple-system, sans-serif';

/** Tambahkan alpha 0–1 ke hex warna, hasil tetap 8-digit hex. */
export const alpha = (hex: string, amount: number): string => {
  const a = Math.round(amount * 255).toString(16).padStart(2, '0');
  return `${hex}${a}`;
};
