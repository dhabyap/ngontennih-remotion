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

export type WordTiming = {
  w: string;
  /** Frame mulai relatif terhadap awal audio scene (0 = saat VO mulai). */
  start: number;
  /** Frame selesai relatif terhadap awal audio scene. */
  end: number;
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
  | {component: 'Checklist'; props: {items?: string[]; burst?: string}}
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

export type KnownSceneType =
  | 'hook'
  | 'masalah'
  | 'bagian_1'
  | 'bagian_2'
  | 'bagian_3'
  | 'bagian_4'
  | 'bagian_5'
  | 'kenapa_penting'
  | 'pilihan_kita'
  | 'cta'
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

export type BedahBeat = {
  /** Optional, topic-specific motion instructions. Missing = legacy visuals unchanged. */
  motion?: {
    title?: 'rise' | 'slam';
    camera?: CameraKeyframe[];
  };
  id: string;
  scene_type: KnownSceneType | (string & {});
  text: string;
  subtext: string;
  voiceover: string;
  caption?: string;
  sources?: BedahSource[];
  visual?: VisualSpec;
  sfx?: 'whoosh' | 'pop' | 'tick' | 'ding' | 'impact' | 'riser' | 'none';
  icon: string;
  audio_file?: string;
  audio_duration_frames?: number;
  /** Kata kunci yang ditekan (pop + tick) saat diucapkan. */
  keywords?: string[];
  /** Timestamp kata (frame relatif awal audio scene). */
  words?: {w: string; start: number; end: number}[];
  /** Path JSON timestamp kata (default otomatis: <audio_file>.words.json). */
  timing_file?: string;
  /** Diisi otomatis oleh calculateMetadata dari file .words.json jika tersedia. */
  word_timings?: WordTiming[];
};

/**
 * Paket engagement TikTok (opt-in). Kalau `meta.fx` tidak diisi, topik tampil
 * persis seperti sebelumnya. Topik baru disarankan memakai `fx: CARITAU_BASE`.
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
  /** Badge seri di kiri atas. */
  badge?: boolean;
  /** Label seri pada SeriesBadge (default 'BEDAH'). */
  seriesLabel?: string;
  /** Handle brand opsional pada badge/footer (mis. '@caritau.ai'). */
  brandHandle?: string;
  /** 'tight' memangkas dead air antar scene untuk target 35-45 detik. */
  pacing?: 'legacy' | 'tight';
  /** 'tiktok_id' menyesuaikan margin atas/bawah/kanan untuk UI TikTok Indonesia. */
  safeArea?: 'legacy' | 'tiktok_id';
  /** Sembunyikan subtext jika mengulang kalimat voiceover/karaoke. */
  dedupeSubtext?: boolean;
  /** 'high' menaikkan keterbacaan kata karaoke yang belum diucapkan. */
  karaokeContrast?: 'legacy' | 'high';
  /** Scene hook (index 0) tampil jelas sejak frame 0 untuk cover grid & <0.1s hook. */
  coverFrame?: boolean;
  /** 'editorial' memakai transisi kustom halus + fallback otomatis lintas topik. */
  transitions?: 'legacy' | 'editorial';
  /** Muat file .words.json (WordBoundary TTS) untuk sinkronisasi karaoke per kata. */
  wordSync?: boolean;
  /** Mode neo-brutalism: backdrop solid, stempel, callout blok; tanpa badge/sticker bawaan. */
  neo?: boolean;
  /** New motion primitives are opt-in and do not alter legacy topics. */
  motion?: {
    enter?: boolean;
    camera?: boolean;
    wordPop?: boolean;
    exit?: boolean;
    /** Penanda babak "01 / 09" di kanan atas (opt-in). */
    chapters?: boolean;
    /** Hard cut + glitch saat ganti babak (akhir hook, masuk payoff/CTA). */
    glitch?: boolean;
  };
};

export type Topic = 'kacamata' | 'pedas' | 'kopi' | 'crypto' | 'sunscreen' | 'cegukan' | 'magnet' | 'suara' | (string & {});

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
  /**
   * Deskripsi singkat untuk unggah ke TikTok/Shorts (1 kalimat hook +
   * rangkuman). Di-generate ke public/desc/<slug>.txt oleh scripts/generate-meta.mjs.
   */
  description?: string;
  /** Hashtag (tanpa tanda #) yang dipakai di caption unggahan. */
  hashtags?: string[];
  /** Baris judul di thumbnail (maks 6 kata). Kalau kosong, pakai judul. */
  thumbnail_title?: string;
};

export type PilihanKita = {
  nama: string;
  harga_kisaran: string;
  tanggal_cek_harga: string;
  kelebihan: string[];
  kekurangan: string[];
  link_shopee: string;
};