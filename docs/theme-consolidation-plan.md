# Rencana Konsolidasi Styling Base

Status: **draft untuk review** — belum dieksekusi, belum ada perubahan kode.
Konteks: issue #1 (T1–T8 sudah merge). Fokus: menata warna/layout/tema agar satu sumber kebenaran.

## 1. Tujuan

- Satu folder `src/theme/` sebagai sumber warna, layout, dan tema per topik.
- Tahap tokenisasi pertama: **visual identik** (hanya refactor, tidak ada desain baru).
- Perubahan visual hanya pada tahap yang disengaja (mis. F03 pedas).
- Tidak mengubah naskah, VO, caption, durasi, atau upgrade dependency.

## 2. Kondisi sekarang

Sudah terpusat:

- `src/theme/tokens.ts` — `colors`, `FONT`, `alpha`, `ACCENTS` (accent per scene_type).
- `src/theme/themes.ts` — `baseTheme`, `cryptoTheme`, `sunscreenTheme`, `themeForTopic`.
- `src/theme/layout.ts` — `FRAME`, `ZONES`, `FONT_SCALE`.

Masih tersebar:

- ±172 referensi hex di luar file tema. Contoh: `SceneContent.tsx` 2 (`#C7D0DE`, `#0F1622`); HUD `ProductCard`/`Compare` (`#0D1420`); `Shorts.tsx` 18; banyak di `src/viz/**` (pedas, kopi, crypto, sunscreen, eye).
- Hardcode layout di `SceneContent`: partikel `% 1080`/`% 1920`, `maxHeight: 300` pada caption.
- HUD punya angka tetap (`maxWidth`, `minHeight`, padding) yang belum terhubung ke `ZONES`.
- `Shorts.tsx` punya 12 tema sendiri dan tidak memakai base theme Bedah.
- Pedas belum punya tema (F03 masih keputusan desain); `ACCENTS` punya entri `pedas_*` yang belum dipakai.
- Ilustrasi banyak memakai warna identitas/gradien, bukan hanya `accent`.

## 3. Target struktur

```
src/theme/
  tokens.ts   warna semantik (bg, ink, muted, good, bad, caption, surface, progressTrack), alpha, FONT
  layout.ts   FRAME, ZONES, FONT_SCALE, skala angka HUD (jangan dipaksakan kalau tidak perlu)
  themes.ts   type Theme, baseTheme, cryptoTheme, sunscreenTheme, (pedasTheme nanti), themeForTopic
  index.ts    re-export supaya importer tidak perlu tahu file internal
```

Kebijakan:

- Komponen tidak menulis hex langsung; pakai token atau prop `accent`.
- `Theme` tetap `{name, bg, ink, accentByScene}`; field baru hanya kalau ada kebutuhan nyata.
- Ilustrasi dibagi dua: **themeable** (pakai `accent`) vs **identity color** (warna khas ilustrasi, boleh tetap hardcode dengan catatan). Jangan memaksa semua lewat token.
- `Shorts` dipertimbangkan terpisah; jangan diikat ke tema Bedah.

## 4. Tahap (satu PR per tahap)

### Tahap 0 — Baseline
- Tangkap still acuan 7 komposisi di beberapa frame per topik + simpan SHA256 (di luar Git, sebagai artifact).
- Catat durasi dan pastikan `npm run typecheck` lolos.
- Output: daftar frame acuan + hash (bukan file binary di repo).

### Tahap 1 — Tokenisasi `SceneContent`
- Ganti `#C7D0DE` → `colors.caption`, `#0F1622` → `colors.progressTrack`.
- Partikel: pakai `width`/`height` dari `useVideoConfig()` (bukan `1080`/`1920`).
- `maxHeight: 300` → token atau prop dengan nilai default sama.
- Acceptance: hash still identik pada frame acuan; tsc 0; transisi/durasi tidak berubah.

### Tahap 2 — Tokenisasi HUD
- `#0D1420` → `colors.surface`.
- Angka tetap HUD (mis. `maxWidth`, `minHeight`, padding) → `layout.ts` atau props, nilai default sama.
- Acceptance: hash still identik; tsc 0.

### Tahap 3 — Audit warna ilustrasi
- Klasifikasi ±172 hex: themeable vs identity.
- Themeable: ganti ke token/`accent`. Identity: dokumentasikan alasannya, biarkan.
- Bisa dipecah: 3a audit/dokumentasi (tanpa kode), 3b selective tokenisasi.
- Acceptance: hanya frame yang sengaja berubah; sisa identik.

### Tahap 4 — Tema pedas (F03)
- Butuh keputusan palet dulu (merah/orange vs base).
- Tambah `pedasTheme` di `themes.ts`, passing di `Root.tsx`.
- Opsional: akcent ilustrasi pedas ikut.
- Acceptance: visual sesuai keputusan, tsc 0, QA frame.

### Tahap 5 — `Shorts` (keputusan scope)
- Opsi A: biarkan tema sendiri (paling rendah risiko).
- Opsi B: pindah ke `src/theme/themes/shorts.ts` dengan tipe tema sendiri.
- Jangan memaksakan skema tema Bedah ke template Shorts.

### Tahap 6 — Pembersihan
- `ACCENTS.pedas_*`: hapus atau pakai (tergantung keputusan F03).
- Pastikan `index.ts` tidak membuka pintu import yang membingungkan.
- Update README bila ada perintah/struktur baru.

## 5. Kriteria penerimaan (setiap PR)

- `npm run typecheck`: 0 error.
- Tahap tokenisasi: hash still acuan identik; tidak ada perubahan durasi/transisi.
- Tahap visual: frame berubah sesuai rencana, frame lain identik.
- Tidak ada mojibake; tidak ada perubahan naskah/VO; tanpa upgrade dependency.
- Satu fokus per PR; diff kecil dan bisa direvert mudah.

## 6. Risiko

- Warna identitas SVG bisa berubah kalau dipaksa token → klasifikasi dulu, QA per frame.
- Override tema crypto/sunscreen bisa kena efek samping token global → uji semua tema.
- `Shorts` berbeda besar; menggabung bisa bikin coupling aneh.
- F03 butuh keputusan produk/desain, bukan tehnis.
- Banyak file berubah sekaligus sulit diaudit → karena itu per tahap.

## 7. File yang berubah (perkiraan)

- Tahap 1: `tokens.ts`, `SceneContent.tsx` (mungkin `layout.ts`).
- Tahap 2: `tokens.ts`, `layout.ts`, `components/hud/ProductCard.tsx`, `components/hud/Compare.tsx` (lainnya kalau perlu).
- Tahap 3: audit + beberapa file `viz/**` (daftar pasti setelah audit).
- Tahap 4: `themes.ts`, `Root.tsx`, `viz/pedas/*` (opsional).
- Tahap 5: `Shorts.tsx` atau `theme/themes/shorts.ts` (tergantung opsi).
- Tidak disentuh: `content/*.ts` (naskah), `lib/audio.ts`, `lib/timing.ts`.

## 8. Pertanyaan pembuka

1. Pedas (F03): palet merah/orange atau tetap base?
2. `Shorts`: ikut ditaruh di `src/theme/` atau biarkan tema sendiri?
3. Ilustrasi: identity color boleh hardcode, atau semua harus lewat token?
4. Target look: kontras lebih tinggi, dark lebih pekat, atau warna brand spesifik?
5. Cakupan: mulai dari `SceneContent` + HUD dulu, atau masuk viz juga?

## 9. Cara kerja

- File ini dicheck dulu; setelah disepakati, buat branch per tahap + PR, tidak langsung ke `main`.
- Baseline frame/hash disimpan sebagai artifact lokal, bukan binary di repo.
- Setiap tahap bisa direvert terpisah.