import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';

// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE).
// Setelah edit voiceover, jalankan: python3 scripts/tts.py kopi
export const KOPI_META: BedahMeta = {
  judul: 'Kenapa Kopi Bikin Melek?',
  topic: 'kopi',
  no_katalog: 4,
  kategori: 'Sains Sehari-hari',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'kopi',
  fx: CARITAU_BASE,
};

export const KOPI_BEATS: BedahBeat[] = [
  {
    id: 's01',
    audio_file: 'audio/kopi/s01.mp3',
    scene_type: 'hook',
    motion: {title: 'slam'},
    text: 'KOPI BIKIN ENERGI?',
    subtext: 'Faktanya cuma ngeblok rasa ngantuk',
    voiceover: 'Kopi ternyata nggak ngasih kamu energi baru. Dia cuma nipu otak biar lupa rasa ngantuk. Kok bisa?',
    icon: '☕',
    sfx: 'pop',
  },
  {
    id: 's02',
    audio_file: 'audio/kopi/s02.mp3',
    scene_type: 'masalah',
    text: 'SI BIANG NGANTUK',
    subtext: 'Menumpuk sejak kamu bangun',
    voiceover: 'Sepanjang hari kerja, otak menumpuk zat bernama adenosin. Makin banyak menempel di reseptor, mata makin berat.',
    icon: '🧠',
    sfx: 'tick',
  },
  {
    id: 's03',
    audio_file: 'audio/kopi/s03.mp3',
    scene_type: 'bagian_1',
    text: 'KAFEIN MENYAMAR',
    subtext: 'Mirip kunci palsu di reseptor',
    voiceover: 'Nah, struktur kafein mirip banget sama adenosin. Begitu masuk otak, kafein langsung menyerobot tempat parkir reseptor tadi.',
    icon: '🔑',
    sfx: 'whoosh',
  },
  {
    id: 's04',
    audio_file: 'audio/kopi/s04.mp3',
    scene_type: 'bagian_2',
    text: 'NGANTUKNYA TERTUNDA',
    subtext: 'Bukan hilang selamanya',
    voiceover: 'Karena pintunya diblokir, sinyal ngantuk nggak bisa masuk. Tapi adenosinnya tetap numpuk di luar, nunggu giliran.',
    icon: '🚧',
    sfx: 'pop',
  },
  {
    id: 's05',
    audio_file: 'audio/kopi/s05.mp3',
    scene_type: 'kenapa_penting',
    text: 'WAKTU PARUH KAFEIN',
    subtext: 'Ngopi sore efeknya sampai malam',
    voiceover: 'Waktu paruh kafein sekitar lima jam. Ngopi jam empat sore, jam sembilan malam setengahnya masih aktif di darah.',
    icon: '⏱️',
    sfx: 'impact',
    visual: {
      component: 'BigNumber',
      props: {to: 5, suffix: ' jam', unit: 'waktu paruh kafein di tubuh'},
    },
  },
  {
    id: 's06',
    audio_file: 'audio/kopi/s06.mp3',
    scene_type: 'cta',
    text: 'ATUR JAM NGOPI',
    subtext: 'Biar melek pas butuh, nyenyak pas tidur',
    voiceover: 'Biar nggak susah tidur dan bebas crash, stop ngopi delapan jam sebelum tidur. Biasanya ngopi jam berapa? Komen!',
    icon: '💬',
    sfx: 'ding',
    visual: {
      component: 'Checklist',
      props: {
        items: [
          'Stop ngopi 8 jam sebelum tidur',
          'Tunggu 60 menit setelah bangun',
          'Save biar nggak lupa',
        ],
      },
    },
  },
];
