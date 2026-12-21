import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';
import type {PilihanKita} from './content/types';

// Topik: Kenapa Kacamata Membuat Mata Lebih Jelas?
// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE).
// Setelah edit voiceover, jalankan: python3 scripts/tts.py kacamata --rate=+6%
export const KACAMATA_META: BedahMeta = {
  judul: 'Kenapa Kacamata Membuat Mata Lebih Jelas?',
  topic: 'kacamata',
  no_katalog: 8,
  kategori: 'Kesehatan',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: false,
  slug: 'kacamata',
  fx: {...CARITAU_BASE, neo: true},
  description:
    'Kacamata bukan pengobatan tapi korektor optik. Cahaya yang memasuki mata harus landas di retina untuk gambar tajam. Ketika fokus meleset, kacamata benerin jalur cahaya sebelum mata. Itu kenapa kita butuh kacamata minus plus.',
  hashtags: ['kacamata', 'mata', 'fokus', 'optik', 'kafein', 'kesehatan', 'lihat'],
  // Maks 6 kata — judul yang tampil di kartu thumbnail
  thumbnail_title: 'KACAMATA MAJA?',
};

export const KACAMATA_BEATS: BedahBeat[] = [
  {
    id: 's01',
    scene_type: 'hook',
    text: 'KENPA KACAMATA MAJA?',
    subtext: 'Fokus dan optik',
    voiceover: 'Kacamata bukan pengobatan tapi korektor optik. Cahaya yang memasuki mata harus landas di retina untuk gambar tajam.',
    keywords: ['kacamata', 'mata', 'fokus', 'optik'],
    icon: '👓',
    sfx: 'tick',
    audio_file: 'audio/kacamata/s01.mp3',
  },
];

export const KACAMATA_PILIHAN: PilihanKita[] = [
  {
    nama: 'Kacamata Standar',
    harga_kisaran: 'Rp50.000 - Rp200.000',
    tanggal_cek_harga: '2024-01-15',
    kelebihan: ['Memperbaiki fokus', 'Reduksi glare'],
    kekurangan: ['Tidak menyembuhkan mata'],
    link_shopee: 'https://shopee.co.id',
  },
];
