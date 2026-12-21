# Rencana Enhancement `ngontennih-remotion` untuk TikTok & Pasar Indonesia

Tanggal: 19 Des 2026
Target akun: `@caritau.ai` (saat ini: 1 follower, 11 likes, 3 video awal, bio masih kosong, display name `AI tester`)
Lingkup audit: `src/`, `scripts/`, `public/`, `docs/`, plus still render `out/Kacamata.png`, `out/magnet_v4_100.png`, `out/magnet_v4_1500.png`, `out/magnet_v4_1700.png`.

---

## 1. Diagnosis Utama (Kenapa Belum Optimal untuk TikTok Indonesia)

Fondasi teknis Remotion sudah kuat (modular `Bedah.tsx`, `src/motion/`, `src/engage/`, `ThreeCanvas` 3D, `check-assets.mjs`), tetapi ada **4 kesenjangan besar** antara hasil render saat ini dengan kebutuhan distribusi TikTok Indonesia:

1. **Identitas & CTA masih nyangkut ke referensi `kitabedah.id`**, belum ke akun `@caritau.ai`:
   - Video memakai badge `BEDAH #01` / `BEDAH #03`, sedangkan akun TikTok bernama `@caritau.ai` (`AI tester`, tanpa bio).
   - `src/magnet.ts:152` memakai CTA `CATAT NOMOR 3` (artefak katalog situs `kitabedah.id`), padahal `@caritau.ai` belum punya situs katalog bernomor.
   - `src/kacamata.ts:147,169` menyebut `"Link pilihan kita ada di bawah"` dengan `link_shopee: ''`, padahal akun baru di TikTok belum punya akses link bio/Keranjang Kuning dan caption TikTok tidak bisa diklik.
2. **Standar produksi 3 konten awal belum seragam**:
   - `Kacamata` (`src/kacamata.ts`): belum mengaktifkan `ENGAGE_ON` (tanpa karaoke, tanpa BGM, `with_sfx: false`, tanpa `SeriesBadge`), belum memakai `src/motion/`, masih memakai copy `"Gue"`.
   - `Cegukan` (`src/cegukan.ts`): sudah `ENGAGE_ON`, tapi belum memakai `src/motion/` dan masih memakai copy `"kamu"`.
   - `Magnet` (`src/magnet.ts`): sudah paling maju (`ENGAGE_ON` + `motion` v1 + 3D), tapi masih membawa bug visual overlap dan duplikasi teks.
3. **Bug visual & UX di frame hasil render** (terdeteksi dari inspeksi `out/*.png`):
   - **Teks duplikat di frame yang sama**: di `magnet_v4_100.png`, `subtext` (`Kecil, tapi nempelnya kenceng`) tampil bersamaan dengan `Karaoke` (`KECIL, TAPI NEMPELNYA KENCENG.`). Di `magnet_v4_1500.png`, pesan `"tipis kuat"` muncul 3x sekaligus (Card B, `subtext`, `Karaoke`).
   - **Transisi menabrak kartu HUD**: `FieldBreakTransition.tsx:47-74` menggambar 5 garis medan terang tepat di tengah layar (`y = 384..696`) di atas `Compare` (`magnet_v4_1500.png`) dan `Disclaimer` (`magnet_v4_1700.png`).
   - **Alignment `WordPop` di akhir**: di `magnet_v4_1700.png`, headline `CATAT NOMOR 3` tampak geser ke kiri sebelum kata `3` selesai animasi masuk.
   - **Kontras kata karaoke non-aktif rendah**: `rgba(244,247,251,0.32)` / `0.48` (`src/engage/Karaoke.tsx:91`) terlalu gelap di layar HP outdoor atau brightness rendah.
   - **Safe area atas terlalu mepet**: `SeriesBadge` di `top: 130` (`src/engage/SeriesBadge.tsx:14`) berisiko bertabrakan dengan header TikTok Indonesia (`Shop | Mengikuti | Untuk Anda | Search`) + status bar/Dynamic Island.
   - **Ketidakkonsistenan angka di `Kacamata.png`**: `BigNumber` menampilkan angka berjalan `913.703.810+` sementara caption langsung menyebut `Lebih dari 1 miliar`.
4. **Retensi & sinkronisasi untuk algoritma TikTok Indonesia**:
   - Durasi video masih 58–64 detik (`Cegukan`, `Magnet`); untuk akun baru, video 30–45 detik jauh lebih mudah mengejar *completion rate* dan *rewatch/loop*.
   - `Karaoke.tsx:12-32` masih memakai estimasi panjang huruf (`buildWords`), belum membaca `WordBoundary` asli dari `edge-tts`.
   - `HEAD=14`, `TAIL=18`, `AUDIO_LEAD=6` (`src/lib/timing.ts:5-11`) membuat jeda antar scene terasa terputus, bukan satu aliran cerita.

---

## 2. Daftar Pekerjaan Enhancement (Terstruktur)

### A. Branding, Positioning & Profil TikTok `@caritau.ai` (Non-kode + Template)

| # | Item | Kondisi Sekarang | Target Enhancement |
|---|---|---|---|
| A1 | Profil & Bio `@caritau.ai` | Nama `AI tester`, bio kosong | Ubah display name jadi `Cari Tau · Sains & Benda`, isi bio 2 baris jelas (apa isi akun + jadwal/seri) + link/ajakan follow |
| A2 | Penamaan Seri di Video | `BEDAH #01`, `BEDAH #03` (`SeriesBadge.tsx:36`) | Konsistenkan dengan akun: mis. `CARI TAHU #01` atau `BEDAH #01 · @caritau.ai` (opsi diputuskan sebelum eksekusi) |
| A3 | Playlist & Cover Grid | Belum ada cover khusus | Buat komponen `CoverFrame` / aturan frame 0 agar grid profil TikTok punya judul 3–5 kata yang terbaca tanpa terpotong |
| A4 | Watermark / Sisa File Lama | `Shorts.tsx:280` masih `@ngontennih_bot`; `public/audio/caritau/s02.mp3` 0 byte | Bersihkan aset yatim (`public/audio/caritau/`), seragamkan watermark opsional ke `@caritau.ai` |

---

### B. Strategi Konten, Hook & Copywriting Pasar Indonesia

| # | Item | Masalah Saat Ini | Perbaikan Spesifik |
|---|---|---|---|
| B1 | Formula Hook <0,5 dtk | Hook masih deskriptif/sopan (`Nempel di kulkas?`, `Kenapa tubuh bilang "hik"?`) | Pakai pola **konflik / mitos vs fakta / taruhan nyata** dalam 6–9 kata pertama. Contoh: `"Coba tempel magnet ke panci — nggak nempel kan?"` atau `"Kacamata ternyata NGGAK menyembuhkan mata minus."` |
| B2 | Persona & Gaya Bahasa | Campur-aduk: `Kacamata` pakai `"Gue"`, `Cegukan` & `Magnet` pakai `"kamu"` | Kunci 1 gaya bahasa untuk semua episode `@caritau.ai` (disarankan **santai-cerdas `"kamu"` / `"kita"`**, ramah untuk audiens umum Indonesia & Search/FYP) |
| B3 | CTA Native TikTok Indonesia | Pakai `"Catat nomor 3"` / `"Link di bawah"` | Ganti dengan CTA pendorong sinyal algoritma TikTok: **(1) Save** (`"Save biar nggak lupa"`), **(2) Komentar 2 pilihan** (`"Pernah cegukan pas momen apa? Komen!"`), **(3) Loop ke detik 0** |
| B4 | Anti-Duplikasi Teks Layar | `Title`, `Subtext`, `HUD Card`, dan `Karaoke` mengulang kalimat yang sama | Terapkan pembagian peran ketat: **Title** = anchor konsep (2–4 kata), **Visual/HUD** = data/perbandingan, **Karaoke** = transkrip VO. Saat `fx.karaoke` aktif, sembunyikan `subtext` yang mengulang VO |
| B5 | SEO Pencarian TikTok ID | Judul & caption belum dioptimasi keyword pencarian | Sertakan kata kunci yang sering dicari di TikTok Indonesia (`cara kerja...`, `kenapa...`, `mitos atau fakta...`, `tips pilih...`) di awal VO, teks layar, dan caption upload |
| B6 | Bank Topik Batch #04–#10 | Baru ada 3 topik (`Kacamata`, `Cegukan`, `Magnet`) | Siapkan antrean topik yang selaras dengan nama `@caritau.ai` dan tren ID (dari `docs/RESEARCH-tema-topik-tiktok.md` + niche AI):<br>1. `#04` **Cara Kerja Sunscreen** (kenapa wajib reapply 2 jam?)<br>2. `#05` **Kenapa Kopi Bikin Melek** (reseptor adenosin)<br>3. `#06` **Cara Cek Foto/Video AI vs Asli dalam 20 Detik** *(sangat relevan dengan `@caritau.ai`)*<br>4. `#07` **Kenapa Power Bank 10.000 mAh Nggak Bisa Ngecas HP 5.000 mAh 2x Penuh?**<br>5. `#08` **Kenapa Ban F1 Harus Dipanaskan Sebelum Balap?** (tren `#F1`)<br>6. `#09` **Kenapa Manga Dicetak Hitam Putih?** (tren `#Manga`)<br>7. `#10` **Kenapa AC 1 PK Tagihan Listriknya Bisa Beda Jauh?** |

---

### C. Sinkronisasi Audio, VO & Pacing (Prioritas Tinggi)

| # | Item | Bukti Kode | Perbaikan |
|---|---|---|---|
| C1 | Word Timestamps Asli (`WordBoundary`) | `scripts/tts.py`, `src/engage/Karaoke.tsx:12-32` | Modifikasi `scripts/tts.py` memakai Python `edge_tts.Communicate(...).stream()` untuk menangkap event `WordBoundary` (`offset`, `duration`) → simpan `public/audio/<slug>/sXX.words.json`. Update `Karaoke.tsx` membaca file JSON ini (dengan fallback `buildWords` jika belum ada) |
| C2 | Post-Processing Audio | `public/audio/*/sXX.mp3` mentah dari TTS | Tambah langkah normalisasi di pipeline audio: trim keheningan awal/akhir (`silenceremove`), high-pass 80 Hz, normalisasi loudness target `-14 LUFS`, agar VO terdengar padat & seragam di speaker HP |
| C3 | Ketatkan Ritme & Pacing | `src/lib/timing.ts:5-11` (`TRANSITION_FRAMES=14`, `TAIL=18`, `AUDIO_LEAD=6`) | Buat token timing adaptif (opt-in untuk topik baru/v2): `TRANSITION_FRAMES` 8–10, `TAIL` 6–10, `AUDIO_LEAD` 3–4, plus opsi `scene_type` hook lebih singkat sehingga total video turun dari 58–64 dtk ke **35–45 dtk** |
| C4 | Volume BGM Dinamis | `src/engage/Layers.tsx:21-35` (`BGM_VOLUME = 0.08` datar) | Pastikan BGM tidak bertabrakan dengan VO namun terasa mengisi saat jeda transisi; pertimbangkan variasi BGM selain `chill_loop.wav` tunggal |

---

### D. Perbaikan Visual, Safe Area & Motion (`src/`)

| # | Item | Bukti Kode / Still | Perbaikan |
|---|---|---|---|
| D1 | Perbaiki `FieldBreakTransition` overlap | `src/compositions/FieldBreakTransition.tsx:47-74`, `out/magnet_v4_1500.png`, `1700.png` | Fade out overlay garis medan saat `p > 0.85` dan `p < 0.15`, kurangi opacity garis saat masuk ke scene non-ilustrasi (`Compare`/`Disclaimer`), atau batasi klipping overlay agar tidak memotong teks kartu |
| D2 | Safe Area TikTok Indonesia | `src/engage/SeriesBadge.tsx:14` (`top: 130`), `src/theme/layout.ts:8-13` | Geser `SeriesBadge` ke `top: 156` (atau `160`), pastikan `ZONES.visual.top` memberi ruang lega terhadap badge dan header `Mengikuti / Untuk Anda / Shop`, serta cek jarak `ZONES.caption` (`bottom: 230`) terhadap caption 2–3 baris + Search anchor TikTok (`Cari: ...`) |
| D3 | Kontras Karaoke Non-Aktif | `src/engage/Karaoke.tsx:91` (`0.32` / `0.48`) | Naikkan opacity kata belum aktif ke `0.62–0.68` + perkuat text shadow/outline agar kata berikutnya tetap terbaca jelas di HP gelap |
| D4 | Fix Visual `WordPop` Alignment | `out/magnet_v4_1700.png` (`CATAT NOMOR 3`), `src/motion/WordPop.tsx` | Gunakan `opacity: 0.001` atau render semua kata dalam layout final sejak frame 0 (tanpa mengubah layout width saat kata belum muncul) supaya posisi baris tengah tidak bergeser selama stagger |
| D5 | Lengkapi Primitif `src/motion/` | `docs/EVALUASI-motion-vs-pasaran-tiktok.md` & `src/motion/` baru punya `Enter`, `Slam`, `Camera`, `WordPop` | Tambahkan `Counter.tsx` (count-up sinkron dengan VO sebelum scene habis — sekaligus fix `BigNumber` di `Kacamata` agar selesai tepat waktu), `LineDraw.tsx`, dan `Exit.tsx` |
| D6 | Samakan Kontras Objek 3D/2D vs Background | `out/magnet_v4_100.png` (kulkas gelap menyatu ke bg) | Tambahkan rim-light / outline halus pada objek gelap (`Fridge`) dan turunkan intensitas `MagnetBackdrop` saat menampilkan HUD card (`Compare`, `Checklist`, `Disclaimer`) |
| D7 | Upgrade `Kacamata` & `Cegukan` (Opsional v2) | `src/kacamata.ts`, `src/cegukan.ts` | Migrasikan keduanya memakai `ENGAGE_ON` + `motion` kit + word timestamps + CTA baru (tanpa merusak kompatibilitas flag opt-in) agar 3 video di `@caritau.ai` setara kualitasnya |

---

### E. Quality Control & Otomasi (`scripts/`)

| # | Item | Kondisi Sekarang | Perbaikan |
|---|---|---|---|
| E1 | Skrip Juri Otomatis (`scripts/judge.mjs`) | Sudah didesain di `docs/EVALUASI-motion-vs-pasaran-tiktok.md:223-245`, tapi file belum ada | Buat `scripts/judge.mjs`: render still frame kunci (`5, 15, tiap cut, tengah scene, akhir`) → gabung contact sheet → simpan ke `out/judge/<slug>/` untuk evaluasi rubrik 10 kriteria (target rata-rata ≥4,0) |
| E2 | Validasi Word Timestamps & Durasi | `scripts/check-assets.mjs` baru cek keberadaan file mp3/wav | Tambah cek panjang durasi total komposisi (peringatkan jika >48 detik) dan keberadaan `*.words.json` |
| E3 | Checklist Pre-Publish TikTok | Belum ada template metadata upload | Tambah file template metadata per video (Judul Cover, Caption SEO, 3–5 Hashtag lokal ID, Pertanyaan Pin Komentar) |

---

## 3. Urutan Eksekusi yang Disarankan (Bertahap)

| Fase | Fokus Utama | Output Konkret | Target Dampak |
|---|---|---|---|
| **Fase 1: Perbaikan Fondasi Teknis (P0)** | Word timestamps (`tts.py` + `Karaoke.tsx`), fix `FieldBreakTransition`, kontras karaoke, safe area `SeriesBadge`, anti-duplikasi `subtext` vs `Karaoke`, fix `WordPop` alignment | Render `Magnet` v5 yang sinkron per kata, bersih tanpa overlap, dan bebas teks duplikat | Kualitas visual & keterbacaan naik drastis |
| **Fase 2: Standar `@caritau.ai` & Pacing (P0–P1)** | Penamaan seri `@caritau.ai`, CTA native TikTok (Save/Comment/Loop), perketat `HEAD`/`TAIL` (target 35–45 dtk), audio trimming + `-14 LUFS`, tambah `Counter`/`Exit` di `src/motion/`, buat `scripts/judge.mjs` | Template produksi standar siap pakai untuk episode #04+ + upgrade `Kacamata` & `Cegukan` | Retensi & *completion rate* lebih tinggi; 3 video awal seragam |
| **Fase 3: Paket Konten Batch #04–#06 (P1)** | Produksi 3 topik baru yang dekat dengan pasar TikTok ID & identitas `@caritau.ai` (mis. `#04 Cek Foto AI vs Asli`, `#05 Sunscreen`, `#06 Kopi`) dengan cover frame & metadata SEO | 3 video baru siap upload + jadwal posting konsisten | Pertumbuhan awal akun (`@caritau.ai`) & testing topik paling viral |
| **Fase 4: Iterasi Berbasis Data TikTok (P2)** | Evaluasi retention graph 3 detik pertama, average watch time, dan rasio Save/Share dari video #01–#06 | Penyesuaian formula hook & panjang scene di `MOTION-STANDARD.md` | Optimasi berkelanjutan berbasis metrik nyata |

---

## 4. Keputusan yang Perlu Dicek Bersama Sebelum Eksekusi

Sebelum mulai mengubah kode atau naskah, ada 4 hal yang perlu diputuskan:

1. **Nama Seri di Badge Video (`SeriesBadge.tsx`)**: mau tetap `BEDAH #01`, ganti ke `CARI TAHU #01`, atau `CARI TAHU #01 · @caritau.ai`?
2. **Gaya Bahasa & Sapaan VO**: mau dikunci ke `"kamu / kita"` (lebih luas & ramah Search/edukasi umum) atau `"gue / lo"` (lebih santai khas anak muda)?
3. **Prioritas Video Lama vs Video Baru**: mau **perbaiki & re-render 3 video lama dulu** (`Kacamata`, `Cegukan`, `Magnet`) dengan pipeline baru, atau **perbaiki fondasi lalu langsung gas bikin episode #04** (`Cek Foto AI` / `Sunscreen` / `Kopi`)?
4. **Target Afiliasi**: untuk saat ini (akun masih 1 follower), apakah segmen `Pilihan Kita` / `ProductCard` dihapus sementara (fokus 100% retensi, Save, Share, Follow) atau tetap dipertahankan sebagai edukasi tips memilih tanpa "link di bawah"?

---

## 5. Bagaimana Ini Menjadi "Base" Otomatis untuk Setiap Topik Baru

Ya — semua perbaikan teknis di fase 1–2 diletakkan di **lapisan engine bersama** agar topik baru (`src/<topik>.ts`) otomatis mewarisi standar baru tanpa mengulang setup manual:

- **Preset tunggal (`ENGAGE_V2` / `CARITAU_BASE` di `src/engage/presets.ts`)**: topik baru cukup menulis `fx: CARITAU_BASE` di `META` untuk otomatis mengaktifkan karaoke word-sync, stiker, shake/impact, SFX, BGM, `SeriesBadge` safe-area baru, `Enter`/`Slam`/`WordPop`, anti-duplikasi `subtext`, dan timing ketat (35–45 dtk).
- **Zero-edit file bersama untuk topik standar**: `Bedah.tsx` (`TRANSITIONS`), `SceneContent.tsx` (`fxHits`/`fxCues`), dan `theme/tokens.ts` (`ACCENTS`) diberi fallback generik untuk `hook`, `masalah`, `bagian_1..5`, `kenapa_penting`, `cta` sehingga topik baru **tidak perlu** mendaftarkan key custom kecuali memang punya ilustrasi/transisi unik (seperti `FieldBreakTransition` di Magnet).
- **Pipeline otomatis (`scripts/tts.py` + `check-assets.mjs` + `judge.mjs`)**: jalankan untuk `<slug>` mana pun langsung menghasilkan `.mp3` ternormalisasi `-14 LUFS`, `.words.json` untuk sinkronisasi karaoke, validasi durasi/aset, dan contact sheet QC.
- **Keamanan topik lama**: sesuai aturan di `BASE.md`, `Kacamata` (tanpa `fx`) dan `Cegukan` (`ENGAGE_ON` lama) tetap identik sampai diputuskan untuk di-upgrade ke preset baru.
