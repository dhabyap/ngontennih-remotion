# Refactor Base Design — Ngontennih Remotion

**Untuk:** programmer junior
**Lingkup:** merapikan basis kode video Remotion supaya mudah di-reskin theme dan diperbaiki
**Bukan:** menulis ulang naskah/VO, mengubah hasil render tanpa kehendak, atau menambah fitur baru

> Prinsip utama: **dulu perilaku-identik (refactor), baru perubahan desain (theme/visual)**. Jangan campur keduanya dalam satu PR. Setiap fase = satu PR kecil, dengan cara cek sebelum/sesudah.

## 0. Tujuan

Saat ini semua desain berada di `src/bedah.tsx` (2.225 baris, ~100 KB): token warna, perhitungan durasi, ilustrasi SVG, komponen HUD, layout, dan orchestrator tercampur. Akibatnya:

- mengubah tema berarti membuka ribuan baris dan berisiko merusak timing;
- menambah topik baru butuh memahami seluruh file;
- typo/encoding dan ketidakcocokan ilustrasi bisa lolos sampai video jadi.

Target akhir: **satu tempat untuk warna, satu tempat untuk posisi, satu tempat untuk durasi, satu tempat untuk memilih visual**, dan `bedah.tsx` tidak lagi menjadi file raksasa.

## 1. Kondisi awal (hasil audit)

### 1.1 Peta kode

| File | Isi | Catatan |
|---|---|---|
| `src/bedah.tsx` | Token, timing, ilustrasi SVG, HUD, layout, orchestrator | Inti desain; 2.225 baris |
| `src/kacamata.ts`, `pedas.ts`, `makanan_pedas.ts`, `crypto.ts`, `sunscreen.ts`, `kopi_bab.ts` | Konten: `META`, `BEATS`, `PILIHAN` | Tidak ada styling; aman diubah untuk data |
| `src/Root.tsx` | Register komposisi + `defaultProps` | 7 komposisi: `Shorts` + 6 `Bedah` |
| `src/Shorts.tsx` | Template generik gaya lain (12 tema, particle, 3D three.js) | Hanya dipakai komposisi `Shorts` |
| `src/Composition.tsx` | Sample kosong (`MyComp`) | Tidak terdaftar di Root |
| `public/audio/` | Aset audio | Bukan kode |
| `render-*.cjs`, `run-remotion.cjs` | Tooling render | Bukan design system |

### 1.2 Peta `bedah.tsx`

- `88–114` — token: `ACCENTS`, `BG`, `INK`, `FONT`, `GOOD`, `BAD`.
- `117–135` — timing: `TRANSITION_FRAMES`, `AUDIO_LEAD`, `TAIL`, `WORDS_PER_SEC`, `estimateVoiceFrames`, `voiceFrames`, `sceneFrames`, `totalFrames`.
- `182–1312` — ilustrasi SVG: Cornea, Lens, Retina, Glasses, BlurFocus, PedasHook, PedasBagian1–4, PedasCta.
- `1313–1500` — HUD: BigNumber, PartLabel, Compare, Checklist, ProductCard, Disclaimer.
- `1505–1760` — `SceneVisual` untuk kopi (switch berdasarkan `beat.id` s01–s09).
- `1786–1860` — `WordsIn`, `SceneBackdrop`.
- `1873–1920` — `SceneIllustration` (mapping topik + scene_type).
- `1922` — `audioSrcOf` (menggabungkan flat/slug folder audio).
- `1932–2009` — `Bedah`: durasi, transisi, audio, `TransitionSeries`.
- `2011–2225` — `SceneContent`: shell, zona visual/judul/caption, kamera, progress bar.

### 1.3 Temuan yang dijadikan backlog

| ID | Temuan | Bukti / dampak | Prioritas | Fase |
|---|---|---|---|---|
| F01 | Teks rusak akibat encoding (mojibake) | `bedah.tsx` 65, `pedas.ts` 12, `makanan_pedas.ts` 4, `kopi_bab.ts` 2 = 83 kejadian. Contoh: `kornea â€” 2/3 daya fokus`, `cabai â†’ sinyal api`. Tampak sebagai karakter aneh di video | P0 | T1 |
| F02 | Crypto & Sunscreen memakai ilustrasi mata/kacamata | Keduanya punya 9 beat dengan `bagian_1`–`bagian_4`; `topicOf()` hanya mendeteksi "kopi"/"pedas", default jadi kacamata | P0 | T6 |
| F03 | Entri `ACCENTS.pedas_*` tidak pernah dipakai | Akcent diambil dari `ACCENTS[beat.scene_type]` (baris ~1974), sedangkan `pedas_hook` dsb. tidak ada di union `scene_type`. Hasilnya pedas memakai palet kacamata | P2 (butuh keputusan desain) | T6 |
| F04 | `visual.component: string` + `props: Record<string, unknown>` | Typo/rename komponen tidak tertangkap TS; cast `as` tersebar di `SceneContent` | P1 | T3 |
| F05 | Angka layout dan font hardcoded | `110/850/1000/1340/230/56/74/30`, `92/82/70/60`, `36/33` tersebar di `SceneContent` | P1 | T2 |
| F06 | Kode mati | `PathDrawer` (145) dan `ParticleFlow` (152) tidak pernah dipakai; `Composition.tsx` tidak terdaftar; `zod` ada di dependencies tetapi tidak dipakai di `src` (cek dulu sebelum hapus) | P2 | T5 |
| F07 | SMIL `<animate>` di `RetinaIllustration` | Memakai clock dokumen, bukan frame Remotion (sekitar baris 377 dan 388–391); berisiko tidak deterministik saat render | P1 | T4 |
| F08 | `SceneVisual` dikunci oleh `beat.id` (`s01`–`s09`) | Hanya berjalan bila `scene_visual` diset; kopi memakainya di semua beat. Id bukan kontrak visual, rapuh bila topik lain memakai id sama | P1 | T7 |
| F09 | Particle `SceneVisual` memakai `1080`/`1920` hardcoded | Tidak ikut ukuran komposisi kalau nanti di-resize | P2 | T7 |
| F10 | Caption bisa terpotong diam-diam | `maxHeight: 300` + `overflow: 'hidden'` (baris ~2198) tanpa indikasi | P2 | T2 + QA |
| F11 | `DEFAULT_BEATS` dobel | `Shorts.tsx` (24) dan `Root.tsx` (15) dengan teks sedikit berbeda: "Dibalik" vs "Di balik" | P2 | T5 |
| F12 | Durasi `Shorts` hanya menjumlahkan `duration_frames` | VO/audio lebih panjang dari durasi akan terpotong; komposisi `Bedah` justru menghitung dari audio di `Root.tsx`. Cek konsistensi | P2 | T8 |
| F13 | `makanan_pedas.ts` dan `pedas.ts` punya judul sama | "Kenapa Makanan Pedas Bikin Ketagihan?" — pastikan masing-masing memang topik berbeda dan judulnya tepat | P3 | T8 |

Catatan penting: `audioSrcOf()` sengaja mendukung dua pola (file flat di root dan di bawah `audio/<slug>/`). Jangan diubah tanpa menguji semua beat; perilaku ini harus tetap.

## 2. Target arsitektur

Alur data tunggal:

```
content (META/BEATS) → timing → pilihan visual (registry) → HUD → shell zona
```

Aturan: komponen tidak menebak topik dari teks judul. Topik dan tema datang dari data/prop.

```
src/
  theme/
    tokens.ts          warna, spacing, type scale, radius, blur
    layout.ts          zona 1080x1920, margin, progress
    themes.ts          baseTheme + tema per topik
  content/
    types.ts           BedahMeta, BedahBeat, VisualSpec, PilihanKita
  lib/
    timing.ts          konstanta + sceneFrames/totalFrames/estimateVoiceFrames
    text.ts            cleanText, clampSentence, headlineSize
    audio.ts           audioSrcOf, envelope volume
  components/
    hud/               BigNumber, PartLabel, Compare, Checklist, ProductCard, Disclaimer
    ui/                WordsIn, Headline, Subtitle, Caption, ProgressBar, SceneBackdrop
  viz/
    eye/               Cornea, Lens, Retina, Glasses, BlurFocus
    pedas/             PedasHook, PedasBagian1-4, PedasCta
    coffee/            SceneCoffee (s01-s09)
    registry.ts        pilih ilustrasi by topic + scene_type
  compositions/
    Bedah.tsx          orchestrator: durasi, transisi, audio
    SceneContent.tsx   shell + zona
    Shorts.tsx         (opsional pindah; jangan dalam PR yang sama dengan T2-T5)
```

Batas indikatif (bukan patokan keras): token < 120 baris, timing < 80, text < 60, HUD tiap file < 150, ilustrasi SVG < 250, `Bedah.tsx` < 200, `SceneContent.tsx` < 250.

## 3. Base desain yang diusulkan

### 3.1 Token warna

Ganti hex langsung di komponen dengan token semantik. Contoh awal:

```ts
export const colors = {
  bg: '#0A0E14',
  ink: '#F4F7FB',
  muted: '#8A94A6',
  good: '#43E08A',
  bad: '#FF4D6A',
} as const;

export const alpha = (hex: string, amount: number) =>
  `${hex}${Math.round(amount * 255).toString(16).padStart(2, '0')}`;
```

`alpha()` menggantikan pola existing `${accent}cc`, `${accent}18`, dsb. Jaga hasil 8-digit hex agar konsisten.

Peta akcent scene saat ini (dipakai `ACCENTS[beat.scene_type]`):

| scene_type | Warna | Makna |
|---|---|---|
| hook | `#33E7D4` | cyan |
| masalah | `#8A94A6` | abu netral |
| bagian_1 | `#33E7D4` | kornea |
| bagian_2 | `#FFB13C` | lensa |
| bagian_3 | `#FF4D8D` | retina |
| bagian_4 / bagian_5 | `#43E08A` | kacamata |
| kenapa_penting | `#F4F7FB` | putih |
| pilihan_kita | `#FFB13C` | produk |
| cta_disclaimer | `#8A94A6` | netral |

Untuk topik, gunakan override di tema, bukan menyimpan warna di content. Contoh (perubahan visual — taruh di fase terpisah):

```ts
export const themePedas: Theme = {
  ...baseTheme,
  accentByScene: {
    hook: '#FF4D6A',
    masalah: '#8A94A6',
    bagian_1: '#FF6B35',
    bagian_2: '#A78BFA',
    bagian_3: '#FBBF24',
    bagian_4: '#33E7D4',
    cta_disclaimer: '#FF4D6A',
  },
};
```

Entri `pedas_hook` dsb. di `ACCENTS` (baris ~101–107) sepertinya sisa desain lama; jangan dihapus sebelum ada keputusan bahwa palet pedas memang dipakai.

### 3.2 Layout dan tipografi

Zona sekarang (1080x1920) dienkapsulasi di `layout.ts`:

```ts
export const FRAME = { width: 1080, height: 1920 } as const;

export const ZONES = {
  visual: { top: 110, left: 30, right: 30, height: 850 }, // bawah 960
  title: { top: 1000, left: 56, right: 56 },
  caption: { top: 1340, left: 74, right: 74, bottom: 230 },
  progress: { top: 0, height: 5 },
} as const;
```

Skala font yang diharapkan dipertahankan dulu: headline 92/82/70/60 berdasarkan panjang teks, sub 36, caption 33. Pindahkan ke `text.ts` + `tokens.ts`, tapi jangan ubah hasilnya di fase refactor. Perhatikan `headlineSize()` memakai ambang 14/22/32 karakter; pertahankan agar tidak ada pergeseran desain.

Aturan:

- Tidak ada hex/angka layout di dalam komponen; hanya `theme.*` dan `ZONES`.
- Semua animasi dihitung dari `frame`/`fps` (`interpolate`, `spring`). Tidak ada `Date.now`, `Math.random` tanpa seed, CSS transition/animation untuk konten, atau SMIL `<animate>`.
- Font sekarang stack `Inter, system-ui, ...`. Konsistensi lintas OS bisa beda; kalau perlu, bundler font jadi pekerjaan terpisah (jangan dicampur ke fase ini).
- Audio: pindahkan `audioSrcOf` dan envelope volume ke `lib/audio.ts`, perilaku tetap.

## 4. Kontrak data

Ganti pendekatan `component: string` + `props: Record<string, unknown>` dengan union tipe:

```ts
export type VisualSpec =
  | { component: 'BigNumber'; props: { to?: number; suffix?: string; unit?: string } }
  | { component: 'PartLabel'; props: { label: string; caption?: string } }
  | { component: 'Compare'; props: { a: string; b: string } }
  | { component: 'Checklist'; props: { items: string[] } }
  | { component: 'ProductCard'; props: {
      nama: string;
      harga_kisaran: string;
      kelebihan: string[];
      kekurangan: string[];
  } }
  | { component: 'Disclaimer'; props: { text: string } };
```

Lalu `BedahBeat.visual?: VisualSpec` (bungkus `{component, props}` dihapus). `SceneContent` memakai `switch` yang ter-narrow otomatis. Ini akan memaksa update 6 file konten, tapi adalah perubahan mekanis dan membuat property visual tervalidasi.

Tambahkan `topic` eksplisit di `BedahMeta` (`'kacamata' | 'pedas' | 'kopi' | 'crypto' | 'sunscreen'`). Hapus `topicOf()` yang mendeteksi dari `judul`. Untuk ilustrasi khusus kopi, ganti `scene_visual: "kopi"` + switch `beat.id` dengan spec eksplisit, misalnya `{ component: 'CoffeeScene', props: { scene: 's01' } }`.

## 5. Rencana tahapan

Kerjakan berurutan. Jangan melompat T2 ke T6 sebelum T2 lolos QA.

### T0 — Baseline (setengah hari)

- Buat branch `refactor/base`.
- Render acuan semua komposisi: `Shorts`, `Kacamata`, `Pedas`, `makanan-pedas`, `Crypto`, `Sunscreen`, `kopi-bab`. Simpan frame acuan (Studio atau `remotion still`) dan catat durasi.
- Jangan ubah kode di fase ini. Tujuan: punya pembanding.

### T1 — Perbaiki encoding (setengah hari)

- Backup via commit dulu. Perbaiki 4 file: `bedah.tsx`, `pedas.ts`, `makanan_pedas.ts`, `kopi_bab.ts`.
- Pola mojibake: teks UTF-8 dibaca sebagai Latin-1 lalu disimpan ulang. Cek dulu satu string (`kornea â€”` seharusnya `kornea —`), lalu repair dengan siklus `encode('latin-1').decode('utf-8')`.
- Verifikasi: jumlah pola mojibake menjadi 0 di keempat file, dan cek manual label SVG + caption.
- Render ulang Kacamata, Pedas, Makanan Pedas, Kopi. Pastikan teks terbaca benar dan tidak ada karakter lain yang rusak.
- Commit terpisah dari refactor, agar bisa di-revert kalau ada masalah.

### T2 — Token, layout, timing (1–1,5 hari)

- Buat `theme/tokens.ts`, `theme/layout.ts`, `lib/timing.ts`, `lib/text.ts`.
- Pindahkan `ACCENTS`, `BG`, `INK`, `FONT`, `GOOD`, `BAD`, zona layout, `headlineSize`, `cleanText`, `clampSentence`, `TRANSITION_FRAMES`, `AUDIO_LEAD`, `TAIL`, `WORDS_PER_SEC`, `sceneFrames`, `totalFrames`, `estimateVoiceFrames`.
- `Root.tsx` masih butuh `totalFrames`; jangan hilangkan export. `audioSrcOf` pindah ke `lib/audio.ts` tapi tetap exported dengan nama yang sama bila perlu.
- Acceptance: `npx tsc --noEmit` bersih; frame acuan T0 masih identik (kecuali T1 yang sudah commit terpisah); tidak ada perubahan durasi.

### T3 — HUD bertipe + `VisualSpec` (1,5–2 hari)

- Buat `content/types.ts` dan union `VisualSpec`.
- Pindahkan 6 HUD ke `components/hud/` dengan props interface eksplisit.
- Update 6 file konten agar `visual` memakai `VisualSpec`.
- Acceptance: semua beat dengan `visual` tetap menampilkan komponen yang sama; tidak ada `any` baru; tidak ada perubahan tampilan.

### T4 — Ilustrasi terpisah + registry (2 hari)

- Pindahkan 11 SVG ke `viz/eye/` dan `viz/pedas/`, satu komponen per file.
- Buat `viz/registry.ts` dengan mapping `(topic, scene_type) → komponen`. Pertahankan mapping sekarang, termasuk `bagian_5 → Glasses` dan `masalah → BlurFocus`.
- Ganti SMIL `<animate>` di Retina dengan animasi berbasis frame (`interpolate` dari `progress`/`frame`).
- Acceptance: mapping identik; frame acuan tetap sama; tidak ada komponen SVG yang hilang.

### T5 — Orchestrator + cleanup (1,5 hari)

- Pisahkan `Bedah` (durasi, transisi, audio, `TransitionSeries`) menjadi `compositions/Bedah.tsx`; `SceneContent` (shell/zona/kamera/caption) jadi `compositions/SceneContent.tsx`.
- Ubah `getTransition` dari array `any` menjadi map tertipedasi dengan default yang jelas.
- Hapus `PathDrawer`, `ParticleFlow`, `Composition.tsx` (setelah grep pastikan tidak terpakai), dan duplikat `DEFAULT_BEATS` (pakai satu konstanta di `lib/` atau `Root`).
- Acceptance: transisi dan urutan beat identik; render 6 komposisi `Bedah` sukses; diff frame kecil/nol.

### T6 — Tema per topik + perbaiki Crypto/Sunscreen (2–3 hari, butuh keputusan desain)

- Tambahkan `topic` di `META` keenam file konten; hapus deteksi string di `topicOf`.
- Hubungkan tema ke `Bedah` (prop `theme`, default `baseTheme`); `Root` meneruskan tema per komposisi.
- Crypto: perlu ilustrasi non-mata (mis. grafik/koin/blockchain). Sunscreen: mis. matahari/SPF/lain. Kalau belum siap, buat ilustrasi sederhana dulu — acceptance utama: **tidak ada ilustrasi mata/kacamata di Crypto/Sunscreen**.
- Keputusan terpisah: apakah pedas memakai palet merah/orange (`ACCENTS.pedas_*` yang belum dipakai) atau tetap palet umum. Jangan diam-diam mengganti.
- Acceptance: Crypto/Sunscreen tidak memakai ilustrasi mata; topik benar di semua beat; transisi tetap sama.

### T7 — Kopi declaratif + responsif (1 hari)

- Ganti `scene_visual: "kopi"` + switch `beat.id` dengan `VisualSpec` eksplisit (`CoffeeScene` + `scene`), atau registry khusus kopi.
- Gunakan `width`/`height` dari `useVideoConfig()` untuk particle, bukan `1080`/`1920`.
- Acceptance: output kopi identik dengan T0; tidak ada switch `beat.id` untuk memilih visual.

### T8 — QA, dokumentasi, opsional script (1 hari)

- Tambahkan script `typecheck` (`tsc --noEmit`) di `package.json` bila perlu.
- Jalankan QA di bagian 7.
- Perbarui README bila ada perintah/struktur baru. Jangan tambah fitur baru.

## 6. Aturan kode

- TypeScript `strict` sudah aktif; hindari `any`. Ganti `any` di array transisi dengan tuple union.
- Satu tanggung jawab per file. Ilustrasi skenario per file; HUD kecil per file.
- Named constant untuk warna, jarak, ukuran font, dan lama animasi.
- Komentar boleh bahasa Indonesia (konsisten dengan kode sekarang), identifier English. Jangan menuliskan komentar untuk hal yang self-evident.
- Ikuti `.prettierrc` (2 spaces, bracket spacing). Standardize tanda kutip per file, tapi jangan format seluruh repo sekaligus — diff akan besar dan menyembunyikan perubahan.
- Jangan ubah naskah, VO, atau caption kecuali tugas T1.
- Jangan upgrade Remotion/`@remotion/transitions`/three saat refactor (versi 4.0.541 dipakai bersamaan).

## 7. QA

Perintah dasar:

```bash
npx tsc --noEmit
npx remotion render src/index.ts Kacamata out/check.mp4
npx remotion render src/index.ts Pedas out/check.mp4
npx remotion render src/index.ts makanan-pedas out/check.mp4
npx remotion render src/index.ts Crypto out/check.mp4
npx remotion render src/index.ts Sunscreen out/check.mp4
npx remotion render src/index.ts kopi-bab out/check.mp4
npx remotion render src/index.ts Shorts out/check.mp4
```

Untuk frame acuan, `npx remotion still src/index.ts <Composition> out/frame.png --frame=60` (cek `npx remotion still --help` bila flag berbeda).

Checklist:

- [ ] `tsc --noEmit` tanpa error.
- [ ] Semua 7 komposisi render tanpa error.
- [ ] Tidak ada black tail di akhir scene; VO tidak tumpang tindih (dengarkan minimal 2 scene per topik).
- [ ] Frame T0 vs akhir: identik untuk T2–T5; berubah hanya untuk T1 (teks), T6 (visual/tema), dan T7 (kopi) sesuai kehendak.
- [ ] Headline dan caption tidak terpotong di 1080x1920; cek teks terpanjang per topik.
- [ ] Crypto/Sunscreen tidak memakai ilustrasi mata/kacamata.
- [ ] Tidak ada mojibake (jumlah pola = 0).
- [ ] `with_audio: false` tetap berjalan dan durasi sesuai estimasi VO.
- [ ] (Opsional) render dua kali frame yang sama menghasilkan gambar sama.

## 8. Risiko dan hal yang dihindari

- `bedah.tsx` sangat saling terkait; pemindahan yang terlalu cepat bisa menggeser opacity/position. Bandingkan frame per fase, jangan mengandalkan "kelihatan mirip".
- `TransitionSeries` versi 4.0.541; jangan upgrade saat refactor.
- Perbaikan encoding mengubah teks; revert per file jika ada yang salah, jangan revert semua refactor.
- Hapus `ACCENTS.pedas_*` hanya setelah keputusan desain; entri itu mungkin memang rencanakan dipakai.
- `zod` dan `Composition.tsx` perlu dicek dulu (grep seluruh repo, termasuk file `.cjs`) sebelum dihapus.
- Stack font sistem bisa menghasilkan hasil beda antar OS; konsistensi penuh butuh bundler font, pekerjaan terpisah.
- Jangan menambah dependency baru tanpa perlu; `zod` belum terbukti terpakai.

## 9. Definition of done

- [ ] Semua fase T1–T8 selesai atau jelas dibatasinya.
- [ ] `bedah.tsx` tidak lagi menjadi file 2.225 baris; orchestrator dan shell terpisah.
- [ ] Satu tempat untuk warna, posisi, durasi, dan pemilihan visual.
- [ ] Topik Crypto/Sunscreen tidak memakai ilustrasi mata.
- [ ] Tidak ada mojibake, kode mati yang jelas, dan `tsc` bersih.
- [ ] Semua komposisi render dan audit visual/sync diloloskan.
- [ ] README/dokumen menyimpan cara render dan struktur baru bila berubah.

## Lampiran A — Pemetaan fungsi ke file target

| Fungsi saat ini | Target |
|---|---|
| `CorneaIllustration` (182) | `viz/eye/Cornea.tsx` |
| `LensIllustration` (265) | `viz/eye/Lens.tsx` |
| `RetinaIllustration` (332) | `viz/eye/Retina.tsx` |
| `GlassesIllustration` (405) | `viz/eye/Glasses.tsx` |
| `BlurFocusIllustration` (511) | `viz/eye/BlurFocus.tsx` |
| `PedasHookIllustration` (585) | `viz/pedas/PedasHook.tsx` |
| `PedasBagian1–4Illustration` (695–1098) | `viz/pedas/PedasBagian1–4.tsx` |
| `PedasCtaIllustration` (1219) | `viz/pedas/PedasCta.tsx` |
| `BigNumber` … `Disclaimer` (1313–1500) | `components/hud/` |
| `SceneVisual` (1505) | `viz/coffee/SceneCoffee.tsx` |
| `WordsIn` (1786) | `components/ui/WordsIn.tsx` |
| `SceneBackdrop` (1809) | `components/ui/SceneBackdrop.tsx` |
| `SceneIllustration` (1873) | `viz/registry.ts` |
| `audioSrcOf` (1922) | `lib/audio.ts` |
| `Bedah` (1932) | `compositions/Bedah.tsx` |
| `SceneContent` (2011) | `compositions/SceneContent.tsx` |

## Lampiran B — Perintah cepat

```bash
npm start                                  # Remotion Studio
npm run build                              # render Shorts -> out/video.mp4
npx remotion render src/index.ts <Id> out/<Id>.mp4
npx tsc --noEmit
```

Id komposisi: `Shorts`, `Kacamata`, `Pedas`, `makanan-pedas`, `Crypto`, `Sunscreen`, `kopi-bab`.
