import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';

// Topik: Kenapa kucing meong keras saat kita mulai kerja?
// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE).
// Setelah edit voiceover, jalankan: python3 scripts/tts.py kucing --rate=+6%
export const KACING_META: BedahMeta = {
  judul: 'Kenapa Kucing Nangis Pas Kita Kerja?',
  topic: 'kucing',
  no_katalog: 5,
  kategori: 'Fenomena sehari-hari',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'kucing',
  fx: {...CARITAU_BASE, neo: true},
  description:
    'Kucingmu meong keras pas kamu mulai kerja? Bukan drama, dia cuma belajar strategi. ' +
    'Meong itu bahasa bayi yang memang khusus buat kamu. Trik 10 menit: main dulu sebelum kerja, biar kamu tenang.',
  hashtags: ['kucing', 'meong', 'fakta_kucing', 'caritau', 'sains_setengah', 'kerja_kantor', 'hewan_peliharaan'],
  // Maks 6 kata — judul yang tampil di kartu thumbnail
  thumbnail_title: 'KUCING NANGIS PAS KERJA?',
};

export const KACING_BEATS: BedahBeat[] = [
  {
    id: 's01',
    audio_file: 'audio/kucing/s01.mp3',
    scene_type: 'kucing_hook',
    motion: {title: 'slam'},
    text: 'KENAPA KUCING NANGIS PAS KAMU KERJA?',
    subtext: 'Ada alasan ilmiahnya',
    voiceover: 'Kucingmu meong keras pas kamu mulai kerja? Bukan drama, ini strategi.',
    keywords: ['meong', 'strategi'],
    icon: '🐱',
    sfx: 'pop',
  },
  {
    id: 's02',
    audio_file: 'audio/kucing/s02.mp3',
    scene_type: 'kucing_masalah',
    text: 'MEONG ITU BUAT MANUSIA',
    subtext: 'Dia pilih bahasa yang kamu mengerti',
    voiceover: 'Kucing dewasa jarang meong ke kucing lain. Meong itu bahasa bayi khusus buat kamu.',
    keywords: ['manusia', 'bahasa bayi'],
    icon: '🗣️',
    sfx: 'tick',
  },
  {
    id: 's03',
    audio_file: 'audio/kucing/s03.mp3',
    scene_type: 'kucing_bagian_1',
    text: 'DIA BELAJAR DARI KAMU',
    subtext: 'Ini pengondisian, bukan licik',
    voiceover: 'Tiap dia meong lalu kamu neloeek, dia belajar: suara ini ampuh.',
    keywords: ['belajar', 'ampuh'],
    icon: '🎓',
    sfx: 'whoosh',
  },
  {
    id: 's04',
    audio_file: 'audio/kucing/s04.mp3',
    scene_type: 'kucing_bagian_2',
    text: 'MAKIN SIBUK, MAKIN KERAS',
    subtext: 'Dia hafal tombol perhatianmu',
    voiceover: 'Makin sibuk kamu, makin keras dia meong. Dia hafal volume yang bikin kamu neloeek.',
    keywords: ['sibuk', 'keras'],
    icon: '🔊',
    sfx: 'pop',
  },
  {
    id: 's05',
    audio_file: 'audio/kucing/s05.mp3',
    scene_type: 'kucing_bagian_3',
    text: 'SINYAL SELAIN SUARA',
    subtext: 'Bukan cuma bunyi',
    voiceover: 'Selain meong, dia pakai ekor dan gesekan badan. Semua sinyal: kamu diminta hadir.',
    keywords: ['ekor', 'gesekan'],
    icon: '🐾',
    sfx: 'whoosh',
  },
  {
    id: 's06',
    audio_file: 'audio/kucing/s06.mp3',
    scene_type: 'kucing_kenapa_penting',
    text: 'TRIK 10 MENIT',
    subtext: 'Bikin dia capek dulu',
    voiceover: 'Trik sepuluh menit: main sampai capek sebelum kerja. Setelah itu dia tidur.',
    keywords: ['sepuluh menit', 'tidur'],
    icon: '⏱️',
    sfx: 'impact',
    visual: {
      component: 'BigNumber',
      props: {to: 10, unit: 'menit main sebelum kamu mulai kerja'},
    },
  },
  {
    id: 's07',
    audio_file: 'audio/kucing/s07.mp3',
    scene_type: 'kucing_cta',
    text: 'COBA BESOK PAGI',
    subtext: 'Biar kamu kerja tenang',
    voiceover: 'Coba main sepuluh menit sebelum kerja, siapkan mainan dekat meja. Kucingmu suka ganggu? Komen!',
    keywords: ['mainan', 'komentar'],
    icon: '💬',
    sfx: 'ding',
    visual: {
      component: 'Checklist',
      props: {
        items: ['Main 10 menit sebelum kerja', 'Siapkan mainan dekat meja', 'Komen kalau kucingmu suka ganggu'],
        burst: 'KOMEN 👇',
      },
    },
  },
];