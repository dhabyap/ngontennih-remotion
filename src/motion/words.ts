// Timestamp kata: dari JSON (nyata/terdeteksi dari audio) atau fallback estimasi panjang huruf.
import type {BedahBeat} from '../content/types';
import {buildWords} from '../engage/Karaoke';

export type TimedWord = {w: string; start: number; end: number};

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9\u00c0-\u024f-]/g, '');

/** Kata dalam frame lokal scene (sudah + lead). Memakai beat.words bila ada. */
export const timedWords = (beat: BedahBeat, text: string, lead: number, voiceFrames: number): TimedWord[] => {
  const tokens = text.split(/\s+/).filter(Boolean);
  const src = beat.words;
  if (src && src.length === tokens.length) {
    return src.map((w, i) => ({w: tokens[i], start: w.start + lead, end: w.end + lead}));
  }
  return buildWords(text, lead, voiceFrames).map(({w, start, end}) => ({w, start, end}));
};

/** Frame mulai kata pertama yang cocok (`needle` dinormalisasi). null bila tidak ada. */
export const wordFrame = (words: TimedWord[], needle: string, nth = 0): number | null => {
  const n = norm(needle);
  const hits = words.filter((w) => norm(w.w) === n || norm(w.w).startsWith(n + '-'));
  return hits[nth] ? hits[nth].start : null;
};

/** Semua frame kata kunci (urut). */
export const keywordFrames = (words: TimedWord[], keywords: string[]): number[] => {
  const set = new Set(keywords.map(norm));
  return words.filter((w) => set.has(norm(w.w))).map((w) => w.start);
};

export const isKeyword = (w: string, keywords: string[]): boolean => keywords.map(norm).includes(norm(w));
