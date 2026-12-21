// Preset default paket engagement. Topik baru cukup: `fx: ENGAGE_ON` di META.
import type {FxConfig} from '../content/types';

export const ENGAGE_ON: FxConfig = {
  karaoke: true,
  sticker: true,
  shake: true,
  sfx: true,
  bgm: true,
  badge: true,
};

/**
 * Standar base baru untuk akun @caritau.ai dan pasar TikTok Indonesia:
 * ritme ketat (35-45 dtk), safe area TikTok ID, anti-duplikasi teks,
 * kontras karaoke tinggi, cover frame 0, transisi editorial, dan motion kit lengkap.
 */
export const CARITAU_BASE: FxConfig = {
  karaoke: true,
  sticker: true,
  shake: true,
  sfx: true,
  bgm: true,
  badge: true,
  seriesLabel: 'CARI TAHU',
  brandHandle: '@caritau.ai',
  pacing: 'tight',
  safeArea: 'tiktok_id',
  dedupeSubtext: true,
  karaokeContrast: 'high',
  coverFrame: true,
  transitions: 'editorial',
  wordSync: true,
  motion: {
    enter: true,
    camera: true,
    wordPop: true,
    exit: true,
    chapters: true,
    glitch: true,
  },
};

/** File asset default (dibuat oleh scripts/make_assets.py). */
export const SFX_FILE = {
  hik: 'sfx/hik.wav',
  whoosh: 'sfx/whoosh.wav',
  pop: 'sfx/pop.wav',
  tick: 'sfx/tick.wav',
  ding: 'sfx/ding.wav',
  impact: 'sfx/impact.wav',
  riser: 'sfx/riser.wav',
} as const;
export type SfxName = keyof typeof SFX_FILE;

export const BGM_FILE = 'bgm/chill_loop.wav';
export const BGM_VOLUME = 0.08; // VO harus selalu menang
export const SFX_VOLUME = 0.42;

/**
 * Zona aman TikTok (1080x1920): UI platform menutup ~140px kanan (tombol like/komen),
 * ~330px bawah (username + caption), dan ~120px atas (tab). Elemen penting
 * jangan di luar kotak ini.
 */
export const TIKTOK_SAFE = {top: 130, bottom: 1590, left: 40, right: 940} as const;

/** Zona aman ketat untuk UI TikTok Indonesia (tab Shop + Search anchor bawah). */
export const TIKTOK_ID_SAFE = {top: 164, bottom: 1570, left: 48, right: 940} as const;
