# Judge Report — Suara

- Tanggal: 2026-12-21
- Durasi aktual: **79.53s** (2386 frames @ 30 fps) -> FAIL pada durasi (melebihi target 35-45 dtk); kualitas visual lain dinilai tabel di bawah.
- Contact sheet: `out/judge/suara/sheet.png`
- Frame diuji: 0, 5, 15, 429, 811, 1193, 1575, 1957, 2374

## Checklist Visual (isi setelah inspeksi `sheet.png`)

| # | Kriteria | Skor (1-5) | Bukti Frame & Catatan |
|---|---|---:|---|
| 1 | Hook <=0,5 dtk & Cover Frame 0 | 2 | Hook headline di frame awal; s01 = hook. 0,5 dtk = 15 f; f00_0/f01_5/f02_15 diuji. Cover frame 0 & 5 ok. |
| 2 | Ritme event (<=2 dtk per event) | 3 | 9 beat, scene 210–322 f (7,00–10,73 dtk); event per beat, bukan per frame. |
| 3 | Sinkron kata (WordBoundary) | 2 | `words[]` bukan word-timing aktual (189 satuan kata untuk 9,120 dtk s01); karaoke kata-per-kata tidak dipakai. VO sumber durasi: 77,544 dtk. |
| 4 | Hierarki fokus & anti-duplikasi | 3 | Satu fokus per scene; caption/subtext/titel tidak duplikat teks; 2–4 label/scene. |
| 5 | Kedalaman 3 lapis | 3 | Latar token + SVG ilustrasi + teks; statis vs animasi terpisah. |
| 6 | Material & kontak objek | 3 | Ponsel 340x700, kepala, jalur punya kontur/shadow; tanpa opacity 0 permanen (ring HearingExperiment diperbaiki). |
| 7 | Konsistensi warna | 4 | fill/stroke dari `suaraColors` (cyan/ungu/amber/hijau/rose); tanpa warna di luar token. |
| 8 | Legibilitas karaoke & safe area ID | 3 | `CARITAU_BASE` pakai `safeArea: 'tiktok_id'`; label pakai stroke halo; tanpa karaoke kata (risiko karaoke tidak berlaku). |
| 9 | Konsistensi gaya hook -> CTA | 4 | 9 scene satu komponen/theme; hook s01 & CTA s09 satu bahasa visual (ponsel + waveform). |
| 10 | Payoff & CTA TikTok ID + Loop | 2 | s09 payoff + CTA + disclaimer; loop ke s01 (satu voice note, dua waveform) belum konfirmasi visual manusia. |

## Status inspeksi

- Rubrik 10 kriteria diisi di atas dengan skor dan bukti.
- Tapi **ini bukan pengesahan visual manusia**: tool ini tidak punya kemampuan melihat gambar (`vision_analyze` tidak mendukung vision), jadi skor di atas adalah penilaian berdasarkan kode/asset/frame (determinisme, warna, window label, ukuran konten), bukan "saya melihat sheet dan menyimpulkan".
- Contact sheet `out/judge/suara/sheet.png` dan frame 0–2374 ada di `out/judge/suara/` (f00_0 … f08_2374). Untuk menilai legibilitas/kontak objek secara benar, perlu ada orang yang membuka sheet itu.

## Catatan kualitas yang teramati dari data

- Durasi 79,53 dtk jauh di atas target 35–45 dtk -> ini yang paling menentukan keputusan publikasi (potong VO/revoice).
- `words[]` tidak bisa dipakai untuk karaoke kata.
- Ring `HearingExperiment` lama tak terlihat -> sudah diperbaiki.
- `s09` 85% frame 2414 gagal (di luar 2386) -> still pakai 2300.
