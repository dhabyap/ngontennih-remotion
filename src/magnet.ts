import type {BedahBeat, BedahMeta} from './content/types';
import {ENGAGE_ON} from './engage';

// Naskah: "Magnet Kulkas, Dibedah"
// - voiceover = teks untuk TTS natural (edge-tts ArdiNeural, satu suara untuk semua scene)
// - caption   = teks pendamping di layar
// Struktur mengikuti referensi kitabedah: hook konkret -> masalah -> bedah bagian ->
// kenapa penting -> pilihan kita -> CTA katalog nomor.
// Ilustrasi 3D memakai three.js/@remotion/three (src/viz/magnet/MagnetIllustration.tsx).

export const MAGNET_META: BedahMeta = {
  judul: 'Magnet Kulkas, Dibedah',
  topic: 'magnet',
  no_katalog: 3,
  kategori: 'Sains Sehari-hari',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'magnet',
  fx: {
    ...ENGAGE_ON,
    // Motion v1 is opt-in; other topics keep their original framing and timing.
    motion: {enter: true, camera: true, wordPop: true, chapters: true, glitch: true},
  },
};

export const MAGNET_BEATS: BedahBeat[] = [
  {
    id: 's01',
    motion: {title: 'slam', camera: [{at: 0, zoom: 1.02, x: 0, y: 0}, {at: 1, zoom: 1.10, x: -8, y: -5}]},
    audio_file: 'audio/magnet/s01.mp3',
    scene_type: 'magnet_hook',
    text: 'NEMPEL DI KULKAS?',
    subtext: 'Kecil, tapi nempelnya kenceng',
    voiceover:
      'Coba tempel magnet di pintu kulkas. Kecil, tapi nempelnya kenceng. Padahal kulkasnya bukan magnet. Kok bisa?',
    caption: 'Magnet kecil nempel kenceng di pintu kulkas yang bukan magnet. Kok bisa?',
    icon: '🧲',
    sfx: 'pop',
  },
  {
    id: 's02',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.04, x: 0, y: 0}, {at: 1, zoom: 1.10, x: -14, y: 0}]},
    audio_file: 'audio/magnet/s02.mp3',
    scene_type: 'magnet_masalah',
    text: 'NGGAK SEMUA LOGAM',
    subtext: 'Aluminium? Coba dulu',
    voiceover:
      'Magnet nggak nempel ke semua logam. Aluminium atau tembaga? Nggak lengket. Yang bisa ditarik cuma besi, nikel, kobalt.',
    caption: 'Magnet cuma menarik besi, nikel, kobalt. Aluminium dan tembaga nggak.',
    icon: '🚫',
    sfx: 'tick',
  },
  {
    id: 's03',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.04, x: 0, y: 0}, {at: 1, zoom: 1.10, x: -16, y: -8}]},
    audio_file: 'audio/magnet/s03.mp3',
    scene_type: 'magnet_bagian_1',
    text: 'DOMAIN DI DALAM BAJA',
    subtext: 'Jutaan magnet mini',
    voiceover:
      'Di baja kulkas ada jutaan domain magnet kecil. Deket magnet, domain-domain itu ikut sejajar.',
    caption: 'Baja punya jutaan domain magnet kecil. Deket magnet, arahnya jadi sejajar.',
    icon: '🧩',
    sfx: 'whoosh',
  },
  {
    id: 's04',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.10, x: -12, y: -6}, {at: 1, zoom: 1.06, x: 12, y: 4}]},
    audio_file: 'audio/magnet/s04.mp3',
    scene_type: 'magnet_bagian_2',
    text: 'BAJA JADI MAGNET SEMENTARA',
    subtext: 'Kutubnya berlawanan',
    voiceover:
      'Hasilnya, baja kulkas jadi magnet sementara. Kutubnya berlawanan dengan magnet.',
    caption: 'Baja kulkas jadi magnet sementara, kutubnya berlawanan dengan magnet.',
    icon: '⚡',
    sfx: 'pop',
  },
  {
    id: 's05',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.04, x: 0, y: 0}, {at: 1, zoom: 1.10, x: -8, y: 4}]},
    audio_file: 'audio/magnet/s05.mp3',
    scene_type: 'magnet_bagian_3',
    text: 'KUTUB BERLAWANAN TARIK',
    subtext: 'Utara ketemu selatan',
    voiceover:
      'Kutub berlawanan saling tarik. Makin gede magnetnya, makin susah dilepas.',
    caption: 'Kutub berlawanan tarik-menarik. Makin besar magnet, makin kuat nempelnya.',
    icon: '🧲',
    sfx: 'pop',
  },
  {
    id: 's06',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.06, x: 10, y: 0}, {at: 1, zoom: 1.10, x: 18, y: -8}]},
    audio_file: 'audio/magnet/s06.mp3',
    scene_type: 'magnet_bagian_4',
    text: 'MEDANNYA LEWAT BAJA',
    subtext: 'Lebih gampang dari udara',
    voiceover:
      'Medan magnet lebih gampang lewat baja daripada udara. Jadi medannya ngumpul di pintu kulkas.',
    caption: 'Medan magnet lebih mudah merambat lewat baja daripada udara.',
    icon: '🌀',
    sfx: 'whoosh',
  },
  {
    id: 's07',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.10, x: 0, y: -4}, {at: 1, zoom: 1.04, x: 0, y: 2}]},
    audio_file: 'audio/magnet/s07.mp3',
    scene_type: 'magnet_kenapa_penting',
    text: 'KENAPA ADA YANG LEMAH?',
    subtext: 'Tergantung lapisan & ketebalan',
    voiceover:
      'Tapi nggak semua kulkas sama. Cat tebal atau baja tipis bikin tarikan magnet melemah.',
    caption: 'Lapisan tebal atau baja tipis bikin tarikan magnet melemah.',
    icon: '🔍',
    sfx: 'tick',
    visual: {
      component: 'Checklist',
      props: {
        items: [
          'Lapisan cat/plastik tebal → tarikan lemah',
          'Baja tipis → medan kurang kuat',
          'Magnet kuat → nempel lebih kencang',
        ],
      },
    },
  },
  {
    id: 's08',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.03, x: 0, y: 0}, {at: 1, zoom: 1.08, x: 0, y: -5}]},
    audio_file: 'audio/magnet/s08.mp3',
    scene_type: 'magnet_pilihan_kita',
    text: 'PILIHAN KITA',
    subtext: 'Tipis, tapi kuat',
    voiceover:
      'Mau beli magnet kulkas? Pilih yang tipis tapi kuat. Tempel di pintu baja, cek pakai kertas.',
    caption: 'Pilih magnet tipis tapi kuat. Cek dengan selembar kertas di pintu kulkas.',
    icon: '🛒',
    sfx: 'pop',
    visual: {
      component: 'Compare',
      props: {a: 'Magnet tebal', b: 'Magnet tipis kuat'},
    },
  },
  {
    id: 's09',
    motion: {title: 'rise', camera: [{at: 0, zoom: 1.07, x: 0, y: 0}, {at: 1, zoom: 1.01, x: 0, y: 0}]},
    audio_file: 'audio/magnet/s09.mp3',
    scene_type: 'magnet_cta_disclaimer',
    text: 'CATAT NOMOR 3',
    subtext: 'Magnet kulkas, dibedah',
    voiceover:
      'Sekarang kamu tahu kenapa magnet nempel di kulkas. Catat nomor tiga. Magnetmu paling kuat di bagian mana? Tulis di komentar.',
    caption: 'Nomor 3 · Magnet kulkas, dibedah. Simpan video ini, lalu cek magnetmu di rumah.',
    icon: '💬',
    sfx: 'none',
    visual: {
      component: 'Disclaimer',
      props: {text: 'Nomor 3 · Magnet kulkas, dibedah — simpan untuk nanti.'},
    },
  },
];
