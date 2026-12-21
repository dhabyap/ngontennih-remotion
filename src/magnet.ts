import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';

// Topik: Mengapa Magnet Kulkas Bisa Nempel pada Benda Mana Pun?
// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE).
// Setelah edit voiceover, jalankan: python3 scripts/tts.py magnet --rate=+6%
export const MAGNET_META: BedahMeta = {
  judul: 'Mengapa Magnet Kulkas Bisa Nempel pada Benda Mana Pun?',
  topic: 'magnet',
  no_katalog: 3,
  kategori: 'Sains Sehari-hari',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'magnet',
  fx: {...CARITAU_BASE, neo: true},
  description:
    'Magnet kulkas tampak sederhana tapi fyisiknya kuat. Berikutnya: molecular structure logam yang membuat daya tariknya. Semua benda memiliki electron yang bergerak, dan magnet hanya mempengaruhi yang memiliki polaritas. Itu kenala kenapa bisa nempel pada besi tapi tidak pada kayu atau plastik.',
  hashtags: ['magnet', 'fisika', 'elektron', 'kulkas', 'sains', 'tahukah_anda', 'ilmu'],
  // Maks 6 kata — judul yang tampil di kartu thumbnail
  thumbnail_title: 'MAGNET KUSAL FISIKA',
};

export const MAGNET_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: 'NEMPEL DI KULKAS?',
    subtext: 'Fisika sederhana',
    voiceover: 'Magnet kulkas tampak sederhana tapi fyisiknya kuat. Berikutnya: molecular structure logam yang membuat daya tariknya. Semua benda memiliki electron yang bergerak, dan magnet hanya mempengaruhi yang memiliki polaritas. Itu kenapa bisa nempel pada besi tapi tidak pada kayu atau plastik.',
    keywords: ['magnet', 'fisika', 'elektron', 'kulkas'],
    icon: '🧲',
    sfx: 'pop',
    audio_file: 'audio/magnet/s01.mp3',
  },
];
