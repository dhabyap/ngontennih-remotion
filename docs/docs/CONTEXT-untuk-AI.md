# CONTEXT — Panduan Cepat untuk AI yang Membaca Project Ini

Dokumen ini dibuat supaya AI (Claude/ChatGPT/dll.) bisa langsung paham struktur project tanpa membaca semua file. Baca ini dulu, lalu ikuti urutan baca di bagian 8.

> **WAJIB sebelum membuat/mengubah video:** baca [`docs/PANDUAN-VIDEO-REFERENSI.md`](./PANDUAN-VIDEO-REFERENSI.md) — pelajaran dari 5 video TikTok referensi (kitabedah, bedah.arsitektur, @hai_zyyyy). Semua video baru harus lolos checklist gate di dokumen itu.

## 1. Project ini apa

`ngontennih-remotion` — video vertikal 9:16 (1080×1920, 30 fps) untuk TikTok/Shorts berbahasa Indonesia, dibuat sepenuhnya dengan **Remotion + React + TypeScript**. Format konten: "Bedah" — membedah cara kerja benda/fenomena sehari-hari dalam ±45–60 detik.

Topik yang sudah jadi (3):
| Komposisi | File data | Ilustrasi | Status |
|---|---|---|---|
| `Kacamata` | `src/kacamata.ts` | `src/viz/eye/*` (SVG 2D) | selesai |
| `Cegukan` | `src/cegukan.ts` | `src/viz/cegukan/*` (SVG anatomi) | selesai |
| `Magnet` | `src/magnet.ts` | `src/viz/magnet/*` (three.js 3D) | selesai |

## 2. Stack & perintah

- Remotion 4.0.541, React 18, TypeScript, three.js (`@remotion/three`), `@remotion/transitions`, `edge-tts` (VO).
- `npm ci` → `npm start` (Studio) · `npm run typecheck` · `npx remotion render src/index.ts <Id> out/<nama>.mp4`
- Render 1 still: `npx remotion still src/index.ts <Id> out/frame.png --frame=N`
- Generator aset SFX/BGM: `python3 scripts/make_assets.py`

## 3. Arsitektur (alur data)

```
src/Root.tsx             daftar <Composition>, calculateMetadata = calcBedah
   └─ src/compositions/Bedah.tsx        orchestrator: TransitionSeries + audio per scene
        └─ SceneContent.tsx             shell 1 scene: backdrop, ilustrasi, judul, karaoke, FX
             ├─ viz/registry.ts         topik + scene_type -> komponen ilustrasi
             ├─ engage/*                karaoke, stiker, badge, SFX, BGM, impact
             └─ components/hud/*        BigNumber, Compare, Checklist, ProductCard, dll.
```

Data per video: `meta` + `beats[]` (`src/content/types.ts`). Satu beat = satu scene, berisi `voiceover`, `text`, `subtext`, `caption`, `icon`, `scene_type`, `audio_file`.

Durasi scene = `HEAD(14) + durasi audio + TAIL(18)` frame, lalu dikurangi overlap transisi 14 frame (`src/lib/timing.ts`). **VO adalah sumber kebenaran durasi** — jangan mengubah durasi tanpa mengganti audio.

## 4. Peta file penting

| File | Isi |
|---|---|
| `src/Root.tsx` | Registrasi komposisi; `calcBedah` membaca durasi audio asli |
| `src/compositions/Bedah.tsx` | Peta transisi `from>to`, audio per scene, BGM |
| `src/compositions/SceneContent.tsx` | Shell scene, kamera, `fxHits`/`fxCues`, progress bar |
| `src/compositions/FieldBreakTransition.tsx` | Transisi kustom magnet ("medan putus lalu menyambung") |
| `src/engage/presets.ts` | `ENGAGE_ON`, nama file SFX/BGM, `TIKTOK_SAFE` |
| `src/engage/impact.ts` | `impactAt`, `shakeOffset` (deterministik) |
| `src/engage/Karaoke.tsx` | Caption kata-per-kata (timing masih estimasi panjang kata) |
| `src/theme/tokens.ts` | Semua warna + `ACCENTS` per `scene_type` |
| `src/theme/layout.ts` | Zona layout (visual, judul, caption, progress) |
| `src/motion/` | Motion primitives opt-in: Enter, Slam, Camera, WordPop, easing/timing |
| `src/viz/registry.ts` | Pemetaan topik + scene_type → komponen |
| `scripts/make_assets.py` | Sintesis SFX & loop BGM (tanpa sampel pihak ketiga) |
| `scripts/pocket-tts.sh` | Generator VO alternatif (pocket-tts) |

## 5. Aturan emas (WAJIB dipatuhi)

1. **Jangan ubah topik lain.** Topik baru = file data baru + `<Composition>` baru di `Root.tsx`. Perubahan di file bersama harus **aditif dan opt-in** (tanpa `meta.fx`, tampilan harus identik).
2. **Voiceover = sumber kebenaran.** Ubah teks VO → wajib generate ulang `public/audio/<slug>/sXX.mp3`.
3. **Semua warna lewat `theme/tokens.ts`, posisi lewat `theme/layout.ts`.** Jangan hardcode hex/angka.
4. **Path audio wajib lewat `audioSrcOf`** (`src/lib/audio.ts`), folder per `slug`.
5. **Safe area TikTok**: `TIKTOK_SAFE` (x 40–940, y 130–1590). UI menutup ±140px kanan, ±330px bawah, ±120px atas.
6. **Deterministik**: jangan `Math.random()` di render; pakai fungsi sinus/seed.

## 6. Kit engagement

`ENGAGE_ON` (`src/engage/presets.ts`) mengaktifkan karaoke, stiker, shake, SFX, BGM, badge. Hit & SFX per scene diatur di `fxHits`/`fxCues` (`SceneContent.tsx`). Volume: BGM 0.08, SFX 0.42, VO 1.0 — VO harus selalu paling jelas.

## 7. Kondisi kualitas saat ini (jujur)

Sudah: struktur hook → mekanisme → payoff → CTA, karaoke, badge seri, 3D magnet, transisi bertema.

Belum: transisi masih preset library (wipe/slide/fade/flip/clockWipe, seragam 14 frame), easing hampir tidak dipakai (4× `Easing.*` di seluruh `src/`), kamera hanya 4 preset `index % 4`, timing karaoke estimasi panjang huruf (bukan timestamp TTS), semua scene berdurasi seragam, motion 3D cenderung dekoratif.

Analisis lengkap + rencana perbaikan: `docs/EVALUASI-motion-vs-pasaran-tiktok.md`.
Evaluasi konten vs referensi kitabedah: `docs/EVALUASI-magnet-vs-kitabedah.md`.
Riset tema & topik: `docs/RESEARCH-tema-topik-tiktok.md`.

## 8. Urutan baca yang disarankan

1. `docs/CONTEXT-untuk-AI.md` (file ini)
2. `BASE.md` — panduan menambah topik
3. `src/content/types.ts` — kontrak data
4. `src/lib/timing.ts` + `src/lib/audio.ts` — durasi & path audio
5. `src/compositions/Bedah.tsx` → `SceneContent.tsx`
6. `src/magnet.ts` (contoh topik terlengkap) + `src/viz/magnet/MagnetIllustration.tsx`
7. `docs/EVALUASI-motion-vs-pasaran-tiktok.md` — diagnosis dan roadmap peningkatan motion
8. `docs/MOTION-STANDARD.md` — motion kit v1 yang sudah diimplementasikan dan batasannya
9. `docs/EVALUASI-magnet-vs-kitabedah.md` — kalau tugasnya struktur/naskah

## 9. Yang TIDAK ada di zip ini

- `node_modules/` (2 GB), `.git/` (23 MB) — tidak relevan untuk review.
- `out/` (156 MB) — hasil render MP4/PNG. Sebagai gantinya ada `preview/*.jpg` (frame kunci, 540×960).
- `package-lock.json` disertakan supaya versi dependensi bisa diverifikasi.

## 10. Status base & motion kit

Base TikTok Indonesia (`CARITAU_BASE`) dan motion kit lengkap sudah terpasang di engine bersama:
- `src/engage/presets.ts` (`CARITAU_BASE`, `TIKTOK_ID_SAFE`), `src/theme/layout.ts` (`ZONES_TIKTOK_ID`), `src/lib/timing.ts` (`pacing: 'tight'` 35–45 dtk).
- `src/motion/` (`Enter`, `Exit`, `Slam`, `WordPop`, `Camera`, `Counter`, `LineDraw`).
- `src/compositions/EditorialTransition.tsx` + fallback transisi/kamera/SFX otomatis di `Bedah.tsx` & `SceneContent.tsx`.
- `scripts/tts.py` (stream `edge-tts` `WordBoundary` → `sXX.words.json` + trim silence + `-14 LUFS`), `scripts/judge.mjs` (contact sheet & laporan rubrik), `scripts/new-topic.mjs` (scaffold topik baru).
- `Kacamata` dan `Cegukan` terverifikasi tetap identik byte-per-byte (`sha256sum`); topik baru cukup memakai `fx: CARITAU_BASE`.

## 11. Neo-brutalism (Kucing)
Mode `fx.neo` sudah lengkap (judul, subjudul, karaoke, angka, checklist, progress, transisi, 3D toon+kontur). Panduan: `docs/NEO-BRUTALISM.md`.
