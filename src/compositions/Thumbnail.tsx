import React from 'react';
import {AbsoluteFill} from 'remotion';
import type {BedahMeta, BedahBeat} from '../content/types';
import {NeoThumbnail, paletteFor} from '../viz/neo/NeoOverlay';

/**
 * Komposisi Thumbnail (1080×1350, rasio 4:5 TikTok/Shorts).
 * Dipakai sebagai cover grid + diekspor PNG lewat `npx remotion still src/index.ts <Id>_Thumb out/<Id>-thumb.png`.
 *
 * Mengikuti aturan neo: backdrop solid, kartu solid + border + shadow offset,
 * teks hitam di kertas terang (tidak pernah pudar).
 */
export const Thumbnail: React.FC<{meta: BedahMeta; beats: BedahBeat[]}> = ({meta, beats}) => {
  const hook = beats[0];
  // thumbnail_title opsional (maks 6 kata); kalau kosong pakai judul
  const title = (meta.thumbnail_title?.trim() || meta.judul).toUpperCase();
  // cta = text hook scene s01, atau 'SAVE & KOMEN' default
  const cta = hook?.text || 'SAVE & KOMEN';
  return (
    <AbsoluteFill style={{backgroundColor: paletteFor(meta.no_katalog % 7).bg}}>
      <NeoThumbnail
        title={title}
        icon={hook?.icon}
        cta={cta}
        no_katalog={meta.no_katalog}
        variant={meta.no_katalog % 7}
      />
    </AbsoluteFill>
  );
};

export default Thumbnail;
