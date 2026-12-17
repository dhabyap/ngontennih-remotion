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

export const CAPTION_MAX_HEIGHT = 300;

export const FONT_SCALE = {
  headlineMax: 92,
  headlineMid: 82,
  headlineLong: 70,
  headlineVeryLong: 60,
  sub: 36,
  caption: 33,
} as const;
