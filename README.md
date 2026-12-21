# Ngontennih — Remotion Shorts

Project video vertikal 9:16 untuk membuat Shorts/TikTok dengan Remotion. Branch ini minimal: ada komposisi `Shorts` dan `Kacamata` (Bedah).

Repo: https://github.com/dhabyap/ngontennih-remotion

## Persyaratan

- Node.js 20 LTS atau lebih baru (disarankan Node.js 22 LTS).
- npm, disertakan bersama Node.js.
- Git untuk clone repo.
- macOS Apple Silicon (M1/M2/M3), Windows 10/11, atau Linux 64-bit.
- Ruang disk cukup untuk dependensi, aset audio, dan hasil render.

Jangan instal `node_modules` dari OS lain. Instal ulang dependensi pada setiap komputer.

## Setup di MacBook Air M1

1. Instal Node.js LTS dari https://nodejs.org/ dan pilih macOS Apple Silicon / ARM64. Alternatif jika Homebrew tersedia:

   ```bash
   brew install node@22
   ```

2. Buka Terminal dan clone repo:

   ```bash
   mkdir -p ~/Projects
   cd ~/Projects
   git clone https://github.com/dhabyap/ngontennih-remotion.git
   cd ngontennih-remotion
   ```

   Repo private. Jika Git meminta akses, autentikasi ke GitHub dengan akun yang diberi akses. Jangan masukkan token ke URL atau file project.

3. Instal dependensi dan jalankan Remotion Studio:

   ```bash
   npm ci
   npm start
   ```

   Buka URL lokal yang tampil di Terminal (umumnya `http://localhost:3000`) dan pilih komposisi dari daftar.

4. Render video contoh `Shorts`:

   ```bash
   npm run build
   ```

   Output: `out/video.mp4`.

## Setup di Windows

1. Instal Node.js LTS dari https://nodejs.org/ dan Git dari https://git-scm.com/download/win.
2. Di PowerShell atau Git Bash, jalankan:

   ```powershell
   git clone https://github.com/dhabyap/ngontennih-remotion.git
   cd ngontennih-remotion
   npm ci
   npm start
   ```

3. Buka URL lokal yang tampil. Render dengan `npm run build`; output ada di `out/video.mp4`.

## Setup di Linux

1. Instal Node.js 20+ LTS, npm, Git, dan library sistem yang diperlukan Chromium/Remotion. Gunakan package manager distribusi atau nvm.
2. Jalankan:

   ```bash
   git clone https://github.com/dhabyap/ngontennih-remotion.git
   cd ngontennih-remotion
   npm ci
   npm start
   ```

3. Buka URL lokal yang tampil. Render dengan `npm run build`; output ada di `out/video.mp4`.

## Perintah dan komposisi

```bash
npm start       # Jalankan Remotion Studio
npm run build   # Render Shorts ke out/video.mp4
npm run typecheck  # Cek tipe TypeScript tanpa render
npm run check:assets # Cek semua referensi file audio
```

Contoh render komposisi lain:

```bash
npx remotion render src/index.ts Kacamata out/kacamata.mp4
```

Nama komposisi terdaftar di `src/Root.tsx`. File audio yang diperlukan harus tersedia di `public/audio/`.

## Catatan lintas OS

- Gunakan Node.js ARM64 native di Mac M1; jangan campur instalasi Node ARM64 dan Intel/Rosetta.
- Jalankan `npm ci` berdasarkan `package-lock.json` di tiap OS. Jangan salin `node_modules` dari Windows/Linux ke Mac.
- Gunakan npm sebagai package manager standar repo ini; `package-lock.json` adalah lockfile yang dipakai oleh `npm ci`.
- Audio di `public/audio/` adalah aset project dan ikut Git. Cache, log, backup, `node_modules`, dan output render sementara tidak ikut Git.
- `edge-tts` perlu internet saat dipakai membuat suara. Audio yang sudah ada bisa dipakai tanpa membuat ulang.
- Generator VO Indonesia untuk konten berikutnya: `scripts/pocket-tts.sh <referensi-suara-dewasa.wav> "Teks Bahasa Indonesia" <output.wav>`. Skrip memakai `uvx --python 3.12 pocket-tts` dan config `anak10thn/pocket-tts-indonesian` yang dipatok ke revisi `17257664e384561c957b02ac92edd1a24807f0e5`; `uv` akan mengunduh dependency/model saat pertama digunakan. Siapkan rekaman referensi suara dewasa yang jelas, satu pembicara, tanpa musik/noise; hanya gunakan suara yang Anda punya izin untuk gunakan. Contoh: `scripts/pocket-tts.sh voice/adult.wav "Selamat pagi, semoga hari Anda menyenangkan." out.wav`. Output WAV perlu dikonversi ke MP3 dan direferensikan dari beat jika ingin dipakai di komposisi Remotion. `pocket-tts-js` bukan paket yang digunakan; jalur ini memakai Python `pocket-tts`.
- Jika render gagal karena `Permission denied` di file temporary, pastikan ruang disk cukup dan user punya izin tulis ke folder temporary; tutup render lama sebelum mengulang.
- Simpan hasil render akhir di lokal atau layanan penyimpanan, bukan repo.

## Struktur penting

- `src/` — komposisi dan logika video.
- `src/compositions/` — orchestrator `Bedah` dan shell scene (`Bedah.tsx`, `SceneContent.tsx`).
- `src/motion/` — motion kit opt-in (`Enter`, `Slam`, `Camera`, `WordPop`, easing/timing tokens).
- `src/viz/` — ilustrasi topik (`eye/`) plus registry.
- `src/content/types.ts` — kontrak data Bedah.
- `public/audio/` — aset audio contoh (kacamata).
- `out/` — hasil render lokal, diabaikan Git.

## Motion kit (v1)

Motion primitives live in `src/motion/` and are enabled per topic through `meta.fx.motion`. The current integration is limited to Magnet; Kacamata and Cegukan keep their existing rendering path. See `docs/MOTION-STANDARD.md` for usage, keyframe conventions, and current limitations. Karaoke still estimates word timing from text length; exact TTS word-boundary sync is not implemented yet.

## Troubleshooting

- `node`/`npm` tidak ditemukan: instal Node.js LTS, buka ulang terminal, lalu cek `node --version` dan `npm --version`.
- `npm ci` gagal: pastikan `package-lock.json` tidak diubah, hapus `node_modules`, lalu ulangi `npm ci`.
- Chromium gagal di Linux: instal library yang disebutkan pesan error.
- Audio tidak terdengar: pastikan file ada di `public/audio/` dan audio aktif di komposisi.
- GitHub meminta akses: repo private; login dengan akun yang punya izin.

## Referensi

- Remotion fundamentals: https://www.remotion.dev/docs/the-fundamentals
- Remotion rendering: https://www.remotion.dev/docs/render
- Node.js: https://nodejs.org/
