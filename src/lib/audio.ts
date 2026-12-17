// Audio helpers: resolusi path audio per topik dan envelope volume.
import type {BedahBeat, BedahMeta} from '../content/types';

/**
 * Resolusi path audio file. Pola: `audio/s01.mp3` flat, atau `audio/<slug>/s01.mp3`.
 * Kalau `meta.slug` diisi, file flat otomatis dipindah ke folder slug agar
 * beberapa topik tidak saling menimpa. Jangan ubah perilaku tanpa menguji semua beat.
 */
export const audioSrcOf = (beat: BedahBeat, meta: BedahMeta): string | null => {
  const raw = beat.audio_file;
  if (!raw) return null;
  const clean = raw.replace(/^\/+/, '');
  if (!meta.slug) return clean;
  if (clean.startsWith(`audio/${meta.slug}/`)) return clean;
  const file = clean.split('/').pop();
  return file ? `audio/${meta.slug}/${file}` : null;
};

/** Envelope volume untuk audio: fade in/out halus, volume stabil di tengah. */
export const audioVolumeEnvelope = (audioLen: number) => {
  const {interpolate} = require('remotion');
  return (f: number) =>
    interpolate(
      f,
      [0, 4, Math.max(5, audioLen - 9), audioLen],
      [0, 1, 1, 0],
      {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'},
    );
};
