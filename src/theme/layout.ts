// Zona layout 1080x1920 dan skala tipografi.
// Komponen hanya memakai ZONES dan FONT_SCALE, jangan angka mentah.
export const FRAME = {
  width: 1080,
  height: 1920,
} as const;

export const ZONES = {
  visual: { top: 110, left: 30, right: 30, height: 850 },
  title: { top: 1000, left: 56, right: 56 },
  caption: { top: 1340, left: 74, right: 74, bottom: 230 },
  progress: { top: 0, height: 5 },
} as const;

/**
 * Zona aman khusus UI TikTok Indonesia:
 * - Atas ~155px (status bar + tab Shop / Mengikuti / Untuk Anda / Search)
 * - Kanan ~120px (Like, Comment, Bookmark, Share)
 * - Bawah ~350px (handle, caption 2-3 baris, audio, Search anchor)
 */
export const ZONES_TIKTOK_ID = {
  visual: { top: 150, left: 36, right: 36, height: 810 },
  title: { top: 990, left: 96, right: 96 },
  caption: { top: 1265, left: 106, right: 106, bottom: 350 },
  progress: { top: 0, height: 5 },
} as const;

export const CAPTION_MAX_HEIGHT = 300;

export const FONT_SCALE = {
  headlineMax: 92,
  headlineMid: 82,
  headlineLong: 70,
  headlineVeryLong: 60,
  sub: 36,
  caption: 33,
} as const;
