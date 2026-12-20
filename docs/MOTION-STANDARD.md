# Motion Standard — Ngontennih

Standar dasar untuk motion edukasi vertikal 9:16. Target 30 fps; seluruh animasi harus deterministik dan mengikuti durasi VO.

## Prinsip

1. Satu scene memiliki satu gerak utama. Efek lain hanya mendukung.
2. Event visual baru muncul setidaknya setiap ±2 detik; jangan membiarkan shot lama diam tanpa alasan.
3. Hook menghadirkan gerak dan suara dalam 15 frame pertama.
4. Kamera mengikuti bagian objek yang sedang dibahas, bukan berputar berdasarkan nomor scene.
5. Gunakan gerak cepat lalu settle. Hindari overshoot besar dan easing yang sama untuk semua elemen.
6. Jangan menambah gerak yang mengurangi keterbacaan caption atau menggeser elemen keluar safe area.
7. Audio tetap sumber kebenaran durasi scene. Jangan memotong VO demi animasi.

## Motion kit

| Primitif | Fungsi | Gunakan untuk |
|---|---|---|
| `Enter` | Masuk rise/scale/fade dengan easing bersama (`immediate` untuk cover frame 0) | Subjudul, label, kartu pendukung |
| `Exit` | Keluar cepat (`EASE.exit`, `DUR.exit`) sebelum cut | Penutup scene tanpa linear fade |
| `Slam` | Masuk berarah dengan squash/settle (`immediate` untuk cover frame 0) | Hook atau satu payoff utama |
| `Camera` | Keyframe kamera ternormalisasi 0–1; zoom logaritmik + fallback otomatis | Ilustrasi & scene mekanisme |
| `WordPop` | Reveal kata dengan stagger rapat | Headline pendek |
| `Counter` | Count-up `tabular-nums` (`id-ID`) yang selesai sebelum VO habis | Angka kunci / statistik |
| `LineDraw` | Reveal garis SVG (`pathLength=1`) | Label penunjuk & konektor |
| `EASE` / `DUR` | Token easing dan timing | Semua primitif motion |

Semua primitif menerima waktu dalam frame. Tidak menggunakan `Math.random()`.

## Opt-in dan kompatibilitas

Motion baru tidak otomatis mengubah semua video. Aktifkan lewat `meta.fx.motion` dan konfigurasi per beat lewat `beat.motion`. Tanpa dua konfigurasi tersebut, judul, kamera, dan karaoke tetap memakai jalur lama.

Contoh:

```ts
fx: {
  ...ENGAGE_ON,
  motion: {enter: true, camera: true, wordPop: true},
}
```

Untuk kamera, isi keyframe `at` dari 0 sampai 1. Nilai `zoom` disarankan berada pada rentang 1.0–1.10 agar ilustrasi tidak terpotong berlebihan. Label overlay di dalam ilustrasi minimal berjarak 76 px dari tepi kiri/kanan dan 130 px dari atas area ilustrasi, supaya tidak terpotong zoom/translasi dan tidak tertutup badge seri di kiri atas.

```ts
motion: {
  title: 'rise',
  camera: [
    {at: 0, zoom: 1.02, x: 0, y: 0},
    {at: 1, zoom: 1.10, x: -8, y: -5},
  ],
}
```

## Status implementasi

- **Base v2 (`CARITAU_BASE`)**: sudah siap di `src/engage/presets.ts`, `src/compositions/Bedah.tsx`, `src/compositions/SceneContent.tsx`, `src/compositions/EditorialTransition.tsx`, `src/lib/timing.ts`, `src/theme/layout.ts` (`ZONES_TIKTOK_ID`), `scripts/tts.py` (`WordBoundary` `.words.json` + `-14 LUFS`), `scripts/judge.mjs`, dan `scripts/new-topic.mjs`.
- **Primitif `src/motion/`**: lengkap (`Enter`, `Exit`, `Slam`, `Camera`, `WordPop`, `Counter`, `LineDraw`, `Stagger`, `ChapterCounter`, `glitchCut`, `EASE`, `DUR`).
- **Rhythm kit (pelajaran referensi Claude Shorts)**: aktif opt-in lewat `fx.motion.glitch` (hard cut + glitch di batas babak: akhir hook, masuk `kenapa_penting`/`pilihan_kita`, masuk `cta`/`disclaimer`) dan `fx.motion.chapters` (counter `01 / 09` di kanan atas; otomatis geser kiri 216 px jika `brandHandle` ada). Keduanya aktif di `Magnet` dan `CARITAU_BASE`. Balapan `ChapterCounter` dan `@caritau.ai` sudah dicek tidak bertabrakan di frame Kopi.
- **Kompatibilitas topik lama**: `Kacamata` (tanpa `fx`) dan `Cegukan` (`ENGAGE_ON`) terverifikasi identik byte-per-byte (`sha256sum`) dengan sebelum update. `Magnet` mendapat perbaikan overlap pada `FieldBreakTransition` & `MagnetBackdrop`.

## Rhythm kit — kapan pakai

| Primitif | Flag | Kapan | Catatan |
|---|---|---|---|
| `glitchCut` | `fx.motion.glitch` | Hanya di **batas babak** (bukan tiap cut) | Durasi tetap mengikuti `transFrames`; hard cut terjadi di ±45% transisi, band glitch memudar ≤5 frame. Jangan pakai di dalam satu rangkaian mekanisme. |
| `ChapterCounter` | `fx.motion.chapters` | Video dengan >5 scene / seri bernomor | Posisi kanan atas, satu baris dengan `SeriesBadge`; sembunyi jika tidak ada tempat. |
| `Stagger` | — | Daftar pill/kartu/label | `delay = delay + index * step` (default step 3 frame). Jangan stagger lebih dari 6 item. |

Aturan dari referensi: **cut keras di batas babak, gerak halus di dalam babak** — kontras ini yang membuat ritme terasa "meledak lalu tenang".

## Pemeriksaan visual

- Hook: gerak pertama dan SFX mulai paling lambat frame 15.
- Tidak ada judul/caption yang tertutup UI TikTok atau terpotong frame.
- Kamera tidak memotong bagian ilustrasi penting.
- Headline terbaca saat diam pada frame 15 dan frame tengah.
- Caption tetap terbaca di frame kata nonaktif.
- Scene terakhir tidak menutupi atau merusak transisi ke scene berikutnya.

## Motion v2 (zip `ngontennih-remotion-motion-v2`)

Sudah diintegrasikan: `src/compositions/BreathTransitions.tsx` (transisi irisZoom/dolly/snap untuk Cegukan), `src/viz/cegukan/HikFade.tsx` & `NumberSlam.tsx` terdaftar di registry (`kenja_penting` → HikFade, `pilihan_kita` → NumberSlam), kata ber-timestamp via `public/audio/cegukan/*.words.json` (di-load lewat `fx.wordSync` di cegukan), helper `tween`/`counterValue`/`slamState`/`wordFrame` diekspor dari `src/motion`. `scripts/align_words.py` disalin untuk estimasi kata tanpa edge-tts.
