import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';

// Topik: Kenapa Kopi Bikin Dayak (Makhluk Melek)?
// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE).
// Setelah edit voiceover, jalankan: python3 scripts/tts.py kopi --rate=+6%
export const KOPI_META: BedahMeta = {
  judul: 'Kenapa Kopi Bikin Makhluk Melek?',
  topic: 'kopi',
  no_katalog: 4,
  kategori: 'Sains Sehari-hari',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'kopi',
  fx: {...CARITAU_BASE, neo: true},
  description:
    'Kofein di blokir adenosine yang bikin lelah. Dopamin dan noradrenalin naik, bikin mood dan fokus naik. Tapi terlalu banyak bikin gelisah, jitters, dan tidur rusak. Maksimal 2 cup per hari buat energi yang sehat.',
  hashtags: ['kopi', 'kafein', 'energi', 'sains', 'tips_sehat', 'sleep', 'rutinitas'],
  // Maks 6 kata — judul yang tampil di kartu thumbnail
  thumbnail_title: 'KOPI ENERGI PA?',
};

export const KOPI_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: 'KOPI BIKIN ENERGI?',
    subtext: 'Dampak kofein',
    voiceover: 'Kofein di blokir adenosine yang bikin lelah. Dopamin dan noradrenalin naik, bikin mood dan fokus naik. Tapi terlalu banyak bikin gelisah, jitters, dan tidur rusak. Maksimal 2 cup per hari buat energi yang sehat.',
    keywords: ['kopi', 'kafein', 'energi', 'sains'],
    icon: '☕',
    sfx: 'pop',
    audio_file: 'audio/kopi/s01.mp3',
  },
];
