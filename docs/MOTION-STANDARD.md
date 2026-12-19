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
| `Enter` | Masuk rise/scale/fade dengan easing bersama | Subjudul, label, kartu pendukung |
| `Slam` | Masuk berarah dengan squash/settle | Hook atau satu payoff utama |
| `Camera` | Keyframe kamera ternormalisasi 0–1; zoom diinterpolasi logaritmik | Ilustrasi yang memiliki bagian spesifik untuk diikuti |
| `WordPop` | Reveal kata dengan stagger rapat | Headline pendek |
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

- Motion kit v1 sudah diintegrasikan secara opt-in di komposisi Magnet saja.
- Kacamata dan Cegukan tidak mengaktifkan `meta.fx.motion`, sehingga tetap di jalur visual sebelumnya.
- Timing karaoke masih menggunakan estimasi panjang kata. Sinkronisasi `WordBoundary` asli dari TTS belum termasuk di versi ini; jangan mengklaim presisi per frame.
- Diverifikasi 19 Des 2026: `npm run typecheck` dan `npm run check:assets` lolos; still `Kacamata` dan `Cegukan` identik byte-per-byte dengan sebelum integrasi (jalur lama tidak berubah); `Magnet` dirender ulang penuh dengan kamera semantik. Label overlay magnet digeser ke 76 px dari tepi dan 130 px dari atas, dan zoom kamera dibatasi 1.10, karena zoom 1.12 + translasi memotong label.

## Pemeriksaan visual

- Hook: gerak pertama dan SFX mulai paling lambat frame 15.
- Tidak ada judul/caption yang tertutup UI TikTok atau terpotong frame.
- Kamera tidak memotong bagian ilustrasi penting.
- Headline terbaca saat diam pada frame 15 dan frame tengah.
- Caption tetap terbaca di frame kata nonaktif.
- Scene terakhir tidak menutupi atau merusak transisi ke scene berikutnya.
