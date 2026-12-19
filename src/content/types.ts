import type {CameraKeyframe} from '../motion/Camera';

// Kontrak data untuk konten Bedah.
// Tema/visual datang dari sini, jangan ditebak dari teks judul.
export type BedahSource = {
  klaim: string;
  nama: string;
  url: string;
  tahun: number;
  terverifikasi: boolean;
};

export type BedahVisualComponent =
  | 'BigNumber'
  | 'PartLabel'
  | 'Compare'
  | 'Checklist'
  | 'ProductCard'
  | 'Disclaimer';

export type VisualSpec =
  | {component: 'BigNumber'; props: {value?: string; unit?: string; to?: number; suffix?: string}}
  | {component: 'PartLabel'; props: {label?: string; caption?: string}}
  | {component: 'Compare'; props: {a?: string; b?: string}}
  | {component: 'Checklist'; props: {items?: string[]}}
  | {
      component: 'ProductCard';
      props: {
        nama?: string;
        harga_kisaran?: string;
        kelebihan?: string[];
        kekurangan?: string[];
      };
    }
  | {component: 'Disclaimer'; props: {text?: string}};

export type BedahBeat = {
  /** Optional, topic-specific motion instructions. Missing = legacy visuals unchanged. */
  motion?: {
    title?: 'rise' | 'slam';
    camera?: CameraKeyframe[];
  };
  id: string;
  scene_type:
    | 'hook'
    | 'masalah'
    | 'bagian_1'
    | 'bagian_2'
    | 'bagian_3'
    | 'bagian_4'
    | 'bagian_5'
    | 'kenapa_penting'
    | 'pilihan_kita'
    | 'cta_disclaimer'
    | 'cegukan_hook'
    | 'cegukan_bagian_1'
    | 'cegukan_bagian_2'
    | 'cegukan_bagian_3'
    | 'cegukan_bagian_4'
    | 'cegukan_bagian_5'
    | 'cegukan_cta'
    | 'magnet_hook'
    | 'magnet_masalah'
    | 'magnet_bagian_1'
    | 'magnet_bagian_2'
    | 'magnet_bagian_3'
    | 'magnet_bagian_4'
    | 'magnet_kenapa_penting'
    | 'magnet_pilihan_kita'
    | 'magnet_cta_disclaimer';
  text: string;
  subtext: string;
  voiceover: string;
  caption?: string;
  sources?: BedahSource[];
  visual?: VisualSpec;
  sfx?: 'whoosh' | 'pop' | 'tick' | 'none';
  icon: string;
  audio_file?: string;
  audio_duration_frames?: number;
};

/**
 * Paket engagement TikTok (opt-in). Kalau `meta.fx` tidak diisi, topik tampil
 * persis seperti sebelumnya. Lihat src/engage dan BASE.md.
 */
export type FxConfig = {
  /** Caption kata-per-kata yang menyala mengikuti suara (gaya TikTok). */
  karaoke?: boolean;
  /** Stiker emoji (beat.icon) yang pop di sisi kiri visual. */
  sticker?: boolean;
  /** Shake + flash + punch-in pada momen penting. */
  shake?: boolean;
  /** SFX per scene (public/sfx/*.wav). */
  sfx?: boolean;
  /** Musik latar pelan (public/bgm/chill_loop.wav). */
  bgm?: boolean;
  /** Badge seri "BEDAH #xx" di kiri atas. */
  badge?: boolean;
  /** New motion primitives are opt-in and do not alter legacy topics. */
  motion?: {
    enter?: boolean;
    camera?: boolean;
    wordPop?: boolean;
  };
};

export type Topic = 'kacamata' | 'pedas' | 'kopi' | 'crypto' | 'sunscreen' | 'cegukan' | 'magnet';

export type BedahMeta = {
  judul: string;
  topic: Topic;
  no_katalog: number;
  kategori: string;
  fps: number;
  watermark?: string;
  with_audio?: boolean;
  with_sfx?: boolean;
  /** Folder name under public/audio so topics never overwrite each other. */
  slug?: string;
  /** Opt-in paket engagement. Kosong = tampilan lama. */
  fx?: FxConfig;
};

export type PilihanKita = {
  nama: string;
  harga_kisaran: string;
  tanggal_cek_harga: string;
  kelebihan: string[];
  kekurangan: string[];
  link_shopee: string;
};
