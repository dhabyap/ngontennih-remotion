import type {BedahBeat, BedahMeta} from './content/types';
import {ENGAGE_ON} from './engage';

export const CEGUKAN_META: BedahMeta = {
  judul: 'Kenapa Kita Cegukan?',
  topic: 'cegukan',
  no_katalog: 1,
  kategori: 'Fenomena sehari-hari',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: 'cegukan',
  fx: {...ENGAGE_ON, wordSync: true},
};

// Naskah voiceover dan audio TTS per scene; durasi membaca panjang audio aktual.
export const CEGUKAN_BEATS: BedahBeat[] = [
  {
    id: 's01', keywords: ['hik', 'kejang', 'menutup'], audio_file: 'audio/cegukan/s01.mp3', scene_type: 'cegukan_hook', text: 'KENAPA TUBUH BILANG “HIK”?', subtext: 'Cegukan itu refleks yang nyeleneh',
    voiceover: 'Pernah cegukan pas lagi serius? Bunyi hik itu bukan tenggorokanmu yang iseng. Ada otot pernapasan yang tiba-tiba kejang, lalu tubuh menutup pita suara. Ini yang sebenarnya terjadi.',
    caption: 'Bunyi “hik” muncul saat diafragma kejang lalu pita suara menutup.', icon: '😮', sfx: 'pop',
  },
  {
    id: 's02', keywords: ['refleks', 'diafragma'], audio_file: 'audio/cegukan/s02.mp3', scene_type: 'cegukan_bagian_1', text: 'BUKAN MITOS', subtext: 'Ini refleks otomatis tubuh',
    voiceover: 'Cegukan bukan karena ada yang mengingatmu. Ini refleks otomatis: diafragma, otot besar di bawah paru-paru, mendadak berkontraksi tanpa kamu rencanakan.',
    caption: 'Cegukan = kontraksi mendadak diafragma, otot utama untuk bernapas.', icon: '🫁', sfx: 'tick',
  },
  {
    id: 's03', keywords: ['turun', 'membesar'], audio_file: 'audio/cegukan/s03.mp3', scene_type: 'cegukan_bagian_1', text: 'DIAFRAGMA TURUN', subtext: 'Tarikan napas dimulai',
    voiceover: 'Normalnya, diafragma turun saat kamu menarik napas. Rongga dada membesar, udara masuk ke paru-paru. Gerakannya halus dan teratur.',
    caption: 'Saat menarik napas, diafragma turun dan udara masuk.', icon: '⬇️', sfx: 'whoosh',
  },
  {
    id: 's04', keywords: ['tiba-tiba', 'tersedot'], audio_file: 'audio/cegukan/s04.mp3', scene_type: 'cegukan_bagian_2', text: 'TIBA-TIBA: KEJANG', subtext: 'Udara tersedot mendadak',
    voiceover: 'Saat cegukan, diafragma berkontraksi tiba-tiba. Udara pun tersedot cepat sebelum tubuh sempat mengatur napas seperti biasa.',
    caption: 'Kontraksi mendadak menarik udara dengan cepat.', icon: '⚡', sfx: 'pop',
  },
  {
    id: 's05', keywords: ['menutup', 'hik!'], audio_file: 'audio/cegukan/s05.mp3', scene_type: 'cegukan_bagian_3', text: 'PITA SUARA MENUTUP', subtext: 'Tepat setelah udara masuk',
    voiceover: 'Hampir bersamaan, celah pita suara menutup. Aliran udara terhenti seketika, dan dari situlah muncul suara khas: hik!',
    caption: 'Pita suara menutup cepat—terdengar bunyi “hik”.', icon: '🗣️', sfx: 'tick',
  },
  {
    id: 's06', keywords: ['makan', 'berkarbonasi', 'alkohol', 'emosi'], audio_file: 'audio/cegukan/s06.mp3', scene_type: 'cegukan_bagian_4', text: 'KENAPA BISA MULAI?', subtext: 'Makan cepat, soda, atau perut terlalu penuh',
    voiceover: 'Pemicu umumnya sederhana: makan banyak atau terlalu cepat, minuman berkarbonasi, alkohol, atau emosi yang mendadak. Tapi kadang, tidak ada pemicu yang jelas.',
    caption: 'Pemicu umum: makan berlebihan/cepat, soda, alkohol, atau emosi.', icon: '🥤', sfx: 'whoosh',
  },
  {
    id: 's07', keywords: ['menit', 'sendiri'], audio_file: 'audio/cegukan/s07.mp3', scene_type: 'kenapa_penting', text: 'BIASANYA SEBENTAR', subtext: 'Sering hilang sendiri dalam beberapa menit',
    voiceover: 'Kabar baiknya, cegukan biasa umumnya cuma berlangsung beberapa menit dan hilang sendiri. Banyak trik rumahan beredar, tapi tidak ada satu cara yang terbukti ampuh untuk semua orang.',
    caption: 'Cegukan biasa biasanya reda sendiri. Trik rumahan belum tentu bekerja untuk semua.', icon: '⏱️', sfx: 'tick',
    visual: {component: 'Checklist', props: {items: ['Biasanya hanya beberapa menit', 'Sering hilang sendiri', 'Trik rumahan tidak dijamin'] }},
  },
  {
    id: 's08', keywords: ['48', 'kesehatan'], audio_file: 'audio/cegukan/s08.mp3', scene_type: 'pilihan_kita', text: 'LEBIH DARI 48 JAM?', subtext: 'Jangan cuma ditahan—periksa ke dokter',
    voiceover: 'Kalau cegukan berlangsung lebih dari 48 jam, sering kambuh sampai mengganggu, atau membuatmu sulit makan, tidur, maupun bernapas, hubungi tenaga kesehatan. Itu bukan cegukan biasa yang perlu diabaikan.',
    caption: 'Lebih dari 48 jam atau mengganggu makan/tidur/napas? Konsultasikan ke dokter.', icon: '🩺', sfx: 'pop',
    visual: {component: 'BigNumber', props: {to: 48, suffix: ' jam', unit: 'batas untuk konsultasi medis'}},
  },
  {
    id: 's09', keywords: ['refleks', 'komentar'], audio_file: 'audio/cegukan/s09.mp3', scene_type: 'cegukan_cta', text: 'SEKARANG KAMU TAHU', subtext: 'Bukan sihir—refleks diafragma',
    voiceover: 'Jadi, suara hik itu rangkaian refleks: diafragma kejang, pita suara menutup. Pernah cegukan di momen paling nggak tepat? Ceritain di komentar.',
    caption: 'Diafragma kejang → pita suara menutup → “hik”. Pernah cegukan kapan?', icon: '💬', sfx: 'none',
    visual: {component: 'Checklist', props: {items: ['Diafragma kejang', 'Pita suara menutup', 'Bunyi “hik” keluar']}}, 
  },
];
