import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';

// Topik: Apa Sebab Kita Selalu Lupa Kunci Rumah?
// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE, rate +6%)
// Setelah edit voiceover, jalankan: python3 scripts/tts.py kunci --rate=+6%
export const KUNCI_META: BedahMeta = {
  judul: 'Apa Sebab Kita Selalu Lupa Kunci Rumah?',
  topic: 'kunci',
  no_katalog: 6,
  kategori: 'Trik Otak Harian',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'kunci',
  fx: {...CARITAU_BASE, neo: true},
  description:
    'Kunci rumah sering lupa karena otak prioritas fokus lain. Bukan karena ingatan jelek, tapi mekanisme otomatis mengalihkan perhatian. Trik sederhana: tempat tetap dan ritual naruh pas selesai kerja.',
  hashtags: ['kunci', 'lupa', 'otak', 'trik', 'rutinitas', 'kerja', 'rumah'],
  // Maks 6 kata — judul yang tampil di kartu thumbnail
  thumbnail_title: 'APA SEBAB KITA Lupa?',
};

export const KUNCI_BEATS: BedahBeat[] = [
  {
    id: 's01',
    audio_file: 'audio/kunci/s01.mp3',
    scene_type: 'kunci_hook',
    text: 'KUNCI TARUH DI MANA, YA?',
    subtext: 'Ini soal perhatian',
    voiceover: 'Kunci baru ditaruh, eh lupa di mana? Bukan pikun, otak gagal merekam.',
    keywords: ['kunci', 'lupa'],
    icon: '🔑',
    sfx: 'pop',
  },
  {
    id: 's02',
    audio_file: 'audio/kunci/s02.mp3',
    scene_type: 'kunci_masalah',
    text: 'OTAK JALAN AUTOPILOT',
    subtext: 'Fokusmu ke tempat lain',
    voiceover: 'Pas naruh kunci pikiranmu lagi kerjaan atau chat. Tangan jalan, perhatian nggak ikut.',
    keywords: ['autopilot', 'perhatian'],
    icon: '🧠',
    sfx: 'tick',
  },
  {
    id: 's03',
    audio_file: 'audio/kunci/s03.mp3',
    scene_type: 'kunci_bagian_1',
    text: 'LUPA = NGGAK TEREKAM',
    subtext: 'Bukan hilang dari ingatan',
    voiceover: 'Ingatan lokasi kunci nggak pernah dibuat. Perhatian harus hadir pas kamu naruh.',
    keywords: ['nggak terekam', 'perhatian'],
    icon: '📝',
    sfx: 'whoosh',
  },
  {
    id: 's04',
    audio_file: 'audio/kunci/s04.mp3',
    scene_type: 'kunci_bagian_2',
    text: 'EFEK PINTU',
    subtext: 'Riset 2011: pintu bikin lupa',
    voiceover: 'Makanya lupa mau ngapain begitu lewat pintu. Peneliti sebutnya efek pintu.',
    keywords: ['efek pintu', 'pintu'],
    icon: '🚪',
    sfx: 'pop',
  },
  {
    id: 's05',
    audio_file: 'audio/kunci/s05.mp3',
    scene_type: 'kunci_bagian_3',
    text: 'TEMPATNYA GANTI TERUS',
    subtext: 'Kebiasaanmu nggak konsisten',
    voiceover: 'Hari ini di saku, besok di meja, lusa di tas. Otak nggak punya alamat tetap.',
    keywords: ['saku', 'meja', 'tas'],
    icon: '📍',
    sfx: 'tick',
  },
  {
    id: 's06',
    audio_file: 'audio/kunci/s06.mp3',
    scene_type: 'kunci_bagian_4',
    text: 'MEMORI KERJA PENUH',
    subtext: 'Kapasitasnya cuma 4 slot',
    voiceover: 'Memori kerja cuma pegang empat hal sekaligus. Pas penuh, lokasi kunci kebuang.',
    keywords: ['empat', 'penuh'],
    icon: '🧩',
    sfx: 'whoosh',
  },
  {
    id: 's07',
    audio_file: 'audio/kunci/s07.mp3',
    scene_type: 'kunci_cta',
    text: 'SATU TEMPAT, SATU KUNCI',
    subtext: 'Biar besok nggak celingukan lagi',
    voiceover: 'Solusinya satu tempat tetap, dan ucapkan lokasinya pas naruh. Kamu sering lupa di mana? Komen!',
    keywords: ['satu tempat', 'komentar'],
    icon: '💬',
    sfx: 'ding',
    visual: {
      component: 'Checklist',
      props: {
        items: ['Satu tempat tetap buat kunci', 'Ucapkan lokasinya pas naruh', 'Komen kalau kamu sering lupa'],
      },
    },
  },
];