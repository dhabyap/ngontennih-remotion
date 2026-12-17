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

export type CoffeeSceneId = 's01' | 's02' | 's03' | 's04' | 's05' | 's06' | 's07' | 's08' | 's09';

export type BedahBeat = {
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
    | 'cta_disclaimer';
  text: string;
  subtext: string;
  voiceover: string;
  caption?: string;
  sources?: BedahSource[];
  visual?: VisualSpec;
  sfx?: 'whoosh' | 'pop' | 'tick' | 'none';
  icon: string;
  /** Eksplisit untuk visual kopi (T7): dipilih dari data, bukan dari beat.id. */
  coffee_scene?: CoffeeSceneId;
  audio_file?: string;
  audio_duration_frames?: number;
};

export type Topic = 'kacamata' | 'pedas' | 'kopi' | 'crypto' | 'sunscreen';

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
};

export type PilihanKita = {
  nama: string;
  harga_kisaran: string;
  tanggal_cek_harga: string;
  kelebihan: string[];
  kekurangan: string[];
  link_shopee: string;
};
