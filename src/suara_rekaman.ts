import type {BedahBeat, BedahMeta, PilihanKita} from './content/types';
import {CARITAU_BASE} from './engage';

// Naskah: "Kenapa Suaramu Terdengar Aneh di Rekaman?" (Acoustic Lab)
//
// Catatan keputusan terhadap draft GUIDE-SUARA-REKAMAN.md v1.0:
// - 9 beat dipakai (draft meminta 9 scene + berhenti sebelum rename scene_type).
// - S07 tetap scene_type 'kenapa_penting' (draft meminta itu), bukan scene baru.
// - Durasi mengikuti audio asli (voiceFrames), jadi target editorial 69 dtk bukan angka di-harikan.
// - fx: CARITAU_BASE (tidak neo) supaya ikuti kit engagement yang sudah teruji (karaoke, safe area
//   TikTok ID, transisi editorial, motion kit). Bagian ilustrasi custom di src/viz/suara/.
//
// VO = sumber kebenaran durasi. Setiap kali voiceover diubah, jalankan:
//   python3 scripts/tts.py suara-rekaman
// lalu typecheck + check:assets.

export const SUARA_REKAMAN_META: BedahMeta = {
  judul: 'Kenapa Suaramu Terdengar Aneh di Rekaman?',
  topic: 'suara',
  no_katalog: 7,
  kategori: 'Sains',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'suara-rekaman',
  fx: {...CARITAU_BASE, seriesLabel: 'ACOUSTIC LAB', brandHandle: '@ngontennih'},
  description:
    'Pernah kaget dengar suara sendiri di voice note? Ternyata suara kamu dipantau dua jalur: udara dan getaran tulang. Mikrofon biasa cuma menangkap yang lewat udara.',
  hashtags: [
    'Ngontennih',
    'FaktaSains',
    'Sains',
    'Edukasi',
    'TubuhManusia',
    'Suara',
    'VoiceNote',
    'BoneConduction',
    'TahukahKamu',
  ],
  thumbnail_title: 'ITU SUARA GUE?!',
};

export const SUARA_REKAMAN_BEATS: BedahBeat[] = [
  {
    id: 's01',
    audio_file: 'audio/suara-rekaman/s01.mp3',
    scene_type: 'hook',
    text: 'ITU SUARA ASLIMU?!',
    subtext: 'Yang kamu dengar sehari-hari berbeda.',
    voiceover:
      'Kok suara gue kayak gini? Nah, itu lebih mirip suara yang didengar orang lain. Yang kamu dengar sehari-hari justru versi editan!',
    caption: 'Kok suara gue kayak gini? Yang kamu dengar sehari-hari ternyata berbeda!',
    icon: '🎙️',
    sfx: 'pop',
  },
  {
    id: 's02',
    audio_file: 'audio/suara-rekaman/s02.mp3',
    scene_type: 'masalah',
    text: 'SATU SUARA, DUA VERSI',
    subtext: 'Kenapa bisa berbeda?',
    voiceover:
      'Saat ngomong, suara kita terasa lebih berat dan dalam. Tapi pas diputar ulang, kok malah terdengar lebih cempreng dan asing?',
    caption: 'Saat berbicara, suara terasa lebih dalam. Kenapa hasil rekamannya terdengar berbeda?',
    icon: '🔉',
    sfx: 'whoosh',
  },
  {
    id: 's03',
    audio_file: 'audio/suara-rekaman/s03.mp3',
    scene_type: 'bagian_1',
    text: 'ADA DUA JALUR!',
    subtext: 'Lewat udara dan tulang.',
    voiceover:
      'Ternyata, saat kita berbicara, suara sampai ke telinga bagian dalam melalui dua jalur sekaligus.',
    caption: 'Suara mencapai telinga bagian dalam melalui dua jalur sekaligus.',
    icon: '👂',
    sfx: 'pop',
  },
  {
    id: 's04',
    audio_file: 'audio/suara-rekaman/s04.mp3',
    scene_type: 'bagian_2',
    text: 'JALUR UDARA',
    subtext: 'Air conduction',
    voiceover:
      'Pertama, lewat udara. Suara dari mulut merambat melalui udara, masuk ke telinga, lalu menggetarkan gendang telinga.',
    caption: 'Gelombang suara merambat melalui udara dan menggetarkan gendang telinga.',
    icon: '〰️',
    sfx: 'whoosh',
  },
  {
    id: 's05',
    audio_file: 'audio/suara-rekaman/s05.mp3',
    scene_type: 'bagian_3',
    text: 'TULANG JUGA MENGHANTARKAN SUARA!',
    subtext: 'Bone conduction',
    voiceover:
      'Kedua, lewat tulang. Saat pita suara bergetar, getarannya juga merambat melalui jaringan dan tulang kepala hingga mencapai telinga bagian dalam.',
    caption:
      'Getaran pita suara juga merambat melalui jaringan dan tulang kepala menuju telinga bagian dalam.',
    icon: '🦴',
    sfx: 'whoosh',
  },
  {
    id: 's06',
    audio_file: 'audio/suara-rekaman/s06.mp3',
    scene_type: 'bagian_4',
    text: 'ADA TAMBAHAN BASS',
    subtext: 'Frekuensi rendah terasa lebih menonjol.',
    voiceover:
      'Jalur tulang membuat frekuensi rendah terasa lebih menonjol. Makanya, suara kita sendiri sering terdengar lebih berat dan dalam.',
    caption:
      'Kontribusi frekuensi rendah membuat suara sendiri sering terasa lebih berat dan dalam.',
    icon: '📊',
    sfx: 'tick',
  },
  {
    id: 's07',
    audio_file: 'audio/suara-rekaman/s07.mp3',
    scene_type: 'kenapa_penting',
    text: 'MIKROFON NGGAK PUNYA TENGKORAK',
    subtext: 'Rekaman menangkap suara dari luar.',
    voiceover:
      'Nah, mikrofon biasa cuma menangkap suara yang merambat lewat udara. Jadi, tambahan getaran dari dalam kepalamu nggak ikut terekam.',
    caption:
      'Mikrofon biasa menangkap suara dari udara, bukan tambahan getaran internal yang kamu dengar.',
    icon: '🎤',
    sfx: 'pop',
  },
  {
    id: 's08',
    audio_file: 'audio/suara-rekaman/s08.mp3',
    scene_type: 'bagian_5',
    text: 'COBA SEKARANG!',
    subtext: 'Rasakan getaran dari dalam tubuhmu.',
    voiceover:
      'Coba tutup kedua telingamu dengan telapak tangan, lalu bilang hmmmmm. Terasa lebih bergemuruh, kan?',
    caption: 'Tutup kedua telinga dengan nyaman, lalu bersenandung. Terasa lebih bergemuruh?',
    icon: '🧏',
    sfx: 'tick',
  },
  {
    id: 's09',
    audio_file: 'audio/suara-rekaman/s09.mp3',
    scene_type: 'cta_disclaimer',
    text: 'BUKAN SUARAMU YANG ANEH',
    subtext: 'Kamu hanya belum terbiasa.',
    voiceover:
      'Jadi, bukan berarti suaramu jelek. Kamu cuma belum terbiasa mendengarnya dari luar. Ngaku deh, siapa yang masih malu dengar voice note sendiri?',
    caption:
      'Bukan berarti suaramu jelek. Kamu hanya belum terbiasa mendengarnya dari luar.',
    icon: '💬',
    sfx: 'none',
  },
];

export const SUARA_REKAMAN_PILIHAN: PilihanKita[] = [];
