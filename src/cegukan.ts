import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';

// Topik: Kenapa Tubuh Bilang "Hik" Saat Serius?
// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE).
// Setelah edit voiceover, jalankan: python3 scripts/tts.py cegukan --rate=+6%
export const CEGUKAN_META: BedahMeta = {
  judul: 'Kenapa Tubuh Bilang "Hik" Saat Serius?',
  topic: 'cegukan',
  no_katalog: 1,
  kategori: 'Fenomena sehari-hari',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'cegukan',
  fx: {...CARITAU_BASE, neo: true},
  description:
    'Cegukan itu refleks otomatis tubuh saat diafragma kejang. Bukan karena emosi tapi mekanisme pernapasan. Kunyit asam bisa meredakan. Hindari cegukan terus-menerus karena bisa jadi gejala kondisi lain.',
  hashtags: ['cegukan', 'hik', 'refleks', 'napas', 'kesehatan', 'natur', 'remedius'],
  // Maks 6 kata — judul yang tampil di kartu thumbnail
  thumbnail_title: 'CEGAUKAN BUKAN MITOS',
};

export const CEGUKAN_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: 'KENAPA TUBUH BILANG "HIK"?',
    subtext: 'Refleks otomatis',
    voiceover: 'Cegukan itu refleks otomatis tubuh saat diafragma kejang. Bukan karena emosi tapi mekanisme pernapasan. Kunyit asam bisa meredakan. Hindari cegukan terus-menerus karena bisa jadi gejala kondisi lain.',
    keywords: ['cegukan', 'hik', 'refleks', 'napas'],
    icon: '😮',
    sfx: 'pop',
    audio_file: 'audio/cegukan/s01.mp3',
  },
];
