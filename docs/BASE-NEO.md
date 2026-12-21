# BASE NEO — Standar Video Baru

Gaya **neo-brutalism** (Kucing) adalah base code untuk semua video yang
dibuat mulai sekarang. Video lama (Kacamata, Cegukan, Magnet, Kopi, Kunci)
tetap seperti dulu.

## Cara memulai video baru
```
node scripts/new-topic.mjs <slug> "<Judul>" [no_katalog] [kategori]
```
- Topik baru otomatis dapat `fx: {...CARITAU_BASE, neo: true}` — backdrop
  solid, kartu teks neo, transisi `neoWipe`.
- Matikan neo per topik dengan mengubah `fx: CARITAU_BASE` di file
  `src/<slug>.ts`.

## Alur kerja standar
1. Edit naskah (`src/<slug>.ts`): voiceover pendek, 1 kalimat = 1 scene,
   hindari tanda titik berulang (bikin jeda 0.8s).
2. Generate VO:
   ```
   python3 scripts/tts.py <slug> --rate=+4%..+12%
   ```
   - `--rate` dipilih agar total VO **35–45 detik**.
   - `--per-scene` kalau ada 1 scene yang terus gagal koneksi.
   - Retry otomatis 5x sudah aktif di `scripts/tts.py`
     (`_stream_words`).
3. typecheck + check:assets:
   ```
   npm run typecheck && npm run check:assets
   ```
4. Render:
   ```
   npx remotion render src/index.ts <Id> out/<Id>.mp4
   ```
5. Verifikasi durasi & QC:
   ```
   ffprobe -v error -show_entries format=duration -of csv=p=0 out/<Id>.mp4
   npm run judge -- <Id>
   ```

## Komponen neo (src/viz/neo/NeoOverlay.tsx)
| Komponen | Fungsi |
|---|---|
| `NeoBackdrop` | grid + silang + garis per-palet; `flat` untuk scene angka |
| `NeoTitleBlock` | kartu judul neo (pelat solid + shadow offset) |
| `NeoSubtitle` | subtext dalam kartu neo |
| `NeoChapter` | counter neo |
| `NeoProgress` | progress bar neo |
| `NeoNumber` | angka besar neo (dipakai `BigNumber` generic saat `neo:true`) |
| `NeoChecklist` | checklist neo + `burst` (mis. `'KOMEN 👇'`) |
| `NeoCallout/Chain/Compare/Volume` | diagram neo opsional |
| `NeoSparkles` | partikel deterministik di backdrop |

Transisi: `src/compositions/NeoTransition.tsx` (`neoWipe`) — aktif otomatis
ketika `meta.fx.neo === true`.

## Aturan ketat (jangan dilanggar)
1. Teks harus selalu terbaca di backdrop apa pun. Solusi:
   - Judul & caption = pelat solid `#0B0B0B` + teks `#FFFFFF`.
   - Di luar pelat, teks pakai `inkForScene(index)` + `themeIsLightScene`
     (gelap di backdrop terang, terang di backdrop gelap).
2. Jangan pakai `Math.random()` di render (gunakan deterministik,
   mis. NeoSparkles pakai sinus).
3. Semua durasi = durasi audio (VO). Jangan menggeser beat tanpa
   ganti audio.
4. Zona aman TikTok: `ZONES_TIKTOK_ID` di `src/theme/layout.ts`
   (visual `top 110 h 810`, judul `top 1000`, caption `top 1340`).
5. Scene angka (BigNumber): `reveal(0, 0.22)` supaya count selesai di
   0.22 progress (tidak "masih berjalan" di tengah scene).

## Checklist QC (wajib sebelum rilis)
- [ ] Total durasi 35–45 detik.
- [ ] Semua teks terbaca (zona caption `verylight = 0%` di backdrop terang,
      atau pakai pelat hitam).
- [ ] Scene angka: angka final sudah stabil (bukan masih counting).
- [ ] Transisi antar scene: `neoWipe` berjalan, tidak ada frame pudar.
- [ ] Karaoke: kata aktif = warna scene, kata non-aktif = `inkForScene`.
- [ ] typecheck & check:assets lulus.
- [ ] Render `out/<Id>.mp4` berhasil.

## Thumbnail & deskripsi (setiap video)
Semua video baru **wajib** punya thumbnail + deskripsi, dibuat otomatis:

### Thumbnail
- Komponen: `src/compositions/Thumbnail.tsx` → `NeoThumbnail` (`src/viz/neo/NeoOverlay.tsx`).
- Daftar otomatis oleh `new-topic.mjs` sebagai `<Composition id="<Slug>-Thumb">`
  (1080×1350, rasio 4:5 — id pakai hyphen, bukan underscore).
- Palet ikut `no_katalog % 7` (sama dengan scene). Judul dari `meta.thumbnail_title`
  (maks 6 kata, kapital); kalau kosong pakai `meta.judul`.
- Export PNG:
  ```
  npx remotion still src/index.ts <Slug>-Thumb out/<slug>-thumb.png
  ```

### Deskripsi + hashtag
- Isi di `src/<slug>.ts`: `description` (1 kalimat hook + 2 kalimat rangkuman,
  maks 150 karakter sebelum hashtag) dan `hashtags: string[]`.
- Generate file siap tempel:
  ```
  node scripts/generate-meta.mjs <slug>      # satu topik
  node scripts/generate-meta.mjs            # semua topik
  ```
  → `public/desc/<slug>.txt` (deskripsi) + `public/desc/<slug>-hashtag.txt` (baris #hashtag).
- Copy-paste dua file itu ke caption TikTok/Shorts.

## Template file topik
Lihat `src/kucing.ts` sebagai referensi: 7 beat (hook → masalah →
3 bagian → angka kunci → CTA), `fx: {...CARITAU_BASE, neo: true}`,
sfx per scene, `visual` opsional (BigNumber / Checklist / dll).
