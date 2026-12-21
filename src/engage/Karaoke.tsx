import React from 'react';
import {interpolate, useCurrentFrame} from 'remotion';
import type {WordTiming} from '../content/types';
import {FONT, colors} from '../theme/tokens';
import {EASE} from '../motion/easing';

type Word = {w: string; start: number; end: number; chunk: number};

const PUNCT = /[.!?…]$/;
const SOFT = /[,;:—–-]$/;

/** Bangun chunk <=4 kata dari timestamp kata asli (WordBoundary TTS). */
export const buildWordsFromTimings = (timings: WordTiming[], from: number): Word[] => {
  const words: Word[] = [];
  let chunk = 0;
  let inChunk = 0;
  timings.forEach((wt, i) => {
    const start = from + wt.start;
    const end = from + Math.max(wt.start + 1, wt.end);
    words.push({w: wt.w, start, end, chunk});
    inChunk += 1;
    const next = timings[i + 1];
    const pauseAfter = next ? next.start - wt.end > 6 : false;
    if (inChunk >= 4 || PUNCT.test(wt.w) || (SOFT.test(wt.w) && inChunk >= 2) || pauseAfter) {
      chunk += 1;
      inChunk = 0;
    }
  });
  return words;
};

/** Bagi kata ke chunk <=4 kata, putus di tanda baca; timing proporsional panjang kata. */
export const buildWords = (text: string, from: number, voiceFrames: number): Word[] => {
  const raw = text.replace(/\s+/g, ' ').trim().split(' ').filter(Boolean);
  if (!raw.length) return [];
  const weights = raw.map((w) => w.length + 2 + (PUNCT.test(w) ? 5 : SOFT.test(w) ? 2 : 0));
  const sum = weights.reduce((a, b) => a + b, 0);
  const words: Word[] = [];
  let cursor = from;
  let chunk = 0;
  let inChunk = 0;
  raw.forEach((w, i) => {
    const dur = (weights[i] / sum) * voiceFrames;
    words.push({w, start: cursor, end: cursor + dur, chunk});
    cursor += dur;
    inChunk += 1;
    if (inChunk >= 4 || PUNCT.test(w) || (SOFT.test(w) && inChunk >= 2)) {
      chunk += 1;
      inChunk = 0;
    }
  });
  return words;
};

export const Karaoke: React.FC<{
  text: string;
  from: number;
  voiceFrames: number;
  accent: string;
  fontSize?: number;
  wordPop?: boolean;
  wordTimings?: WordTiming[];
  highContrast?: boolean;
  immediate?: boolean;
  /** Mode neo-brutalism: tiap kata = blok kertas bertepi tebal, kata aktif = blok warna. */
  neo?: {ink: string; paper: string; accent: string};
}> = ({
  text,
  from,
  voiceFrames,
  accent,
  fontSize = 62,
  wordPop = false,
  wordTimings,
  highContrast = false,
  immediate = false,
  neo,
}) => {
  const frame = useCurrentFrame();
  const words = React.useMemo(
    () =>
      wordTimings && wordTimings.length > 0
        ? buildWordsFromTimings(wordTimings, from)
        : buildWords(text, from, voiceFrames),
    [wordTimings, text, from, voiceFrames],
  );
  if (!words.length) return null;

  // Chunk aktif = chunk dari kata yang sedang/baru diucapkan.
  let active = words.findIndex((w) => frame < w.end);
  if (active === -1) active = words.length - 1;
  const chunkId = words[active].chunk;
  const shown = words.filter((w) => w.chunk === chunkId);
  const chunkStart = shown[0].start;
  const chunkIn =
    immediate && chunkId === 0
      ? 1
      : interpolate(frame, [chunkStart - 2, chunkStart + 3], [0, 1], {
          extrapolateLeft: 'clamp',
          extrapolateRight: 'clamp',
        });
  const stroke = `0 4px 0 ${colors.bg}, 0 -2px 0 ${colors.bg}, 3px 0 0 ${colors.bg}, -3px 0 0 ${colors.bg}, 0 8px 22px rgba(0,0,0,.55)`;
  const inactiveColor = highContrast
    ? 'rgba(244,247,251,0.68)'
    : wordPop
      ? 'rgba(244,247,251,0.48)'
      : 'rgba(244,247,251,0.32)';

  return (
    <div
      style={{
        display: 'flex',
        flexWrap: 'wrap',
        justifyContent: 'center',
        alignContent: 'flex-start',
        columnGap: neo ? 14 : 18,
        rowGap: neo ? 14 : 4,
        fontFamily: FONT,
        fontWeight: 900,
        fontSize: neo ? Math.min(fontSize, 56) : fontSize,
        lineHeight: 1.12,
        letterSpacing: -1.5,
        textAlign: 'center',
        opacity: chunkIn,
        transform: `translateY(${(1 - chunkIn) * 16}px)`,
      }}
    >
      {shown.map((w, i) => {
        const on = frame >= w.start;
        const now = frame >= w.start && frame < w.end;
        const activeProgress = Math.min(1, Math.max(0, (frame - w.start) / 5));
        if (neo) {
          const lift = now ? 1 : 0;
          return (
            <span
              key={i}
              style={{
                display: 'inline-block',
                padding: '2px 16px 4px',
                background: now ? neo.accent : neo.paper,
                color: neo.ink,
                border: `5px solid ${neo.ink}`,
                boxShadow: `${now ? 9 : 5}px ${now ? 9 : 5}px 0 0 ${neo.ink}`,
                opacity: on ? 1 : 0.55,
                transform: `translate(${-3 * lift}px, ${-3 * lift}px) rotate(${now ? -2 : 0}deg) scale(${now ? 1 + 0.08 * (1 - EASE.pop(activeProgress)) : 1})`,
                textTransform: 'uppercase',
                lineHeight: 1.1,
              }}
            >
              {w.w}
            </span>
          );
        }
        const pop = now
          ? wordPop
            ? 1 + 0.14 * (1 - EASE.pop(activeProgress))
            : 1 + 0.12 * Math.max(0, 1 - (frame - w.start) / 5)
          : 1;
        return (
          <span
            key={i}
            style={{
              display: 'inline-block',
              color: now ? accent : on ? colors.ink : inactiveColor,
              transform: `scale(${pop})`,
              textShadow: stroke,
              textTransform: 'uppercase',
            }}
          >
            {w.w}
          </span>
        );
      })}
    </div>
  );
};
