# Evaluasi Motion vs Pasaran TikTok — Rencana Peningkatan Kualitas

Tanggal: 19 Des 2026
Ruang lingkup: `src/compositions/`, `src/engage/`, `src/lib/`, `src/viz/magnet/`, `src/components/hud/`
Video yang dinilai: `out/Cegukan.mp4`, `out/Kacamata` (still), `out/magnet-final.mp4`
Referensi pembanding: `docs/EVALUASI-magnet-vs-kitabedah.md`, `docs/RESEARCH-tema-topik-tiktok.md`

---

## 1. Ringkasan eksekutif

Motion yang ada sekarang sudah **rapi dan layak tayang (±70%)**, tapi belum terbaca sebagai konten kelas atas. Penyebabnya bukan kurang efek, melainkan:

1. **Transisi meminjam preset library** (`@remotion/transitions`) dengan durasi seragam → terasa seperti template.
2. **Easing hampir tidak dipakai** (4 pemakaian `Easing.*` di seluruh `src/`) → gerak mekanis, tidak ada snap/settle.
3. **Kamera tidak tahu isi narasi** (4 preset berputar berdasarkan `index % 4`).
4. **Hit/hantam satu resep** (satu kurva decay + shake sinus).
5. **Gerak tidak menempel ke kata** (timing karaoke dari panjang huruf, bukan timestamp TTS).
6. **Ritme seragam** (`HEAD=14`, `TAIL=18`, semua scene sama).

Karena output dirender lewat kode (bukan model difusi), "training" yang benar bukan fine-tune model, melainkan mengubah selera gerak menjadi **4 aset yang bisa dipakai berulang**:

| Aset | Bentuk | Fungsi |
|---|---|---|
| Bank referensi | `ref/` + `docs/references.md` | Few-shot konkret untuk setiap topik baru |
| Standar + rubrik | `docs/MOTION-STANDARD.md` | Mengunci aturan main dan cara menilai |
| Primitif motion | `src/motion/*` | Mengunci "rasa" di kode, bukan di prompt |
| Loop juri | `scripts/judge.mjs` + `docs/judgments/` | Menilai, memperbaiki, mengukur kenaikan |

Target terukur: rata-rata rubrik ≥4,0/5, event visual tiap ≤2 detik, hook punya event visual + suara di <0,5 detik, durasi 40–45 detik.

---

## 2. Diagnosis berbasis kode

### 2.1 Temuan utama

| # | Temuan | Bukti | Dampak | Prioritas |
|---|---|---|---|---|
| 1 | Transisi memakai preset library (wipe/slide/fade/flip/clockWipe), semua 14 frame | `src/compositions/Bedah.tsx:45-112`, `TRANSITION_FRAMES=14` di `src/lib/timing.ts` | Rasa "template"; cut tidak punya bahasa visual sendiri | P0 |
| 2 | Easing nyaris tidak dipakai; mayoritas smoothstep `t*t*(3-2*t)` dan `Math.sin` | `src/compositions/SceneContent.tsx:226-247`; total `Easing.*` di `src/` hanya 4 | Gerak linear/mekanis, tidak ada akselerasi–deselerasi yang disengaja | P0 |
| 3 | Kamera hanya 4 preset, dipilih `index % 4`, tidak terkait kata yang diucapkan | `SceneContent.tsx:232-238` | Kamera tidak mendukung narasi; tiap video terasa sama | P0 |
| 4 | Hit/hantam satu resep: `exp(-d/5)` + shake `sin(frame*2.7)` + flash radial | `src/engage/impact.ts:5-20`, `src/engage/Layers.tsx:38-69` | Tidak ada arah hantaman, squash-stretch, follow-through, secondary motion | P1 |
| 5 | Karaoke & animasi kata memakai estimasi panjang huruf | `src/engage/Karaoke.tsx:10-31` (`weights = w.length + 2 …`) | Caption meleset dari suara; gerak tidak "nempel ke kata" | P0 |
| 6 | Ritme durasi seragam untuk semua scene | `src/lib/timing.ts` (`HEAD=14`, `TAIL=18`, `AUDIO_LEAD=6`) | Tidak ada kontras cepat–tenang; hook tidak lebih padat dari penjelasan | P1 |
| 7 | Motion 3D ambient berupa loop sinus | `src/viz/magnet/MagnetIllustration.tsx` (`Math.sin(frame*0.06)`, `0.12`, `0.18`, dll.) | Terlihat dekoratif, belum menjelaskan mekanisme | P1 |
| 8 | Transisi tidak pernah lebih pendek dari lead VO; jeda mati di awal/akhir | `AUDIO_LEAD=6`, `TAIL=18` vs transisi 14 | Terasa "ganti klip", bukan satu narasi utuh | P2 |
| 9 | Stiker & badge punya animasi masuk, tapi tidak ada motion keluar/turun panggung | `src/engage/StickerPop.tsx`, `SeriesBadge.tsx` | Elemen menghilang mendadak saat cut | P2 |
| 10 | `WordsIn` menampilkan kata berdasarkan hitungan frame linear | `SceneContent.tsx:25-47` | Reveal kata tidak mengikuti irama kalimat | P2 |

### 2.2 Bukti visual (still `out/magnet_v4_*.png`)

Penilaian juri visual terhadap frame hook dan frame "Pilihan kita":

**Yang sudah benar**
- Palet gelap + aksen disiplin, badge seri, karaoke, hierarki tipografi jelas.
- Safe area TikTok dipatuhi (`.engage/presets.ts: TIKTOK_SAFE`).
- Latar garis medan magnet adalah elemen paling "mahal" dan paling relevan tematik.

**Yang membuat belum kelas atas**
- **Ruang kosong bawah tidak disengaja** (25–30% frame) — bukan komposisi, tapi sisa.
- **Pesan duplikat**: sub-headline dan caption karaoke menyampaikan kalimat yang sama.
- **Kontras kata belum aktif terlalu rendah** (`rgba(244,247,251,0.32)`) → terbaca seperti bug render pada still.
- **Objek utama kurang "juicy"**: tidak ada contact shadow, impact line, ripple, atau glow kontak saat magnet menempel.
- **Partikel satu lapisan**: semua tajam, tidak ada depth-of-field/parallax → terasa stiker, bukan ruang.
- **Gaya campur**: kulkas flat 2D vs latar gradien realistis vs 3D magnet.
- **Tidak ada angka/data di layar** saat narasi menyebut klaim.

---

## 3. Standar gerak yang diusulkan (`MOTION-STANDARD.md`)

### 3.1 Token durasi (30 fps)

| Token | Frame | Pemakaian |
|---|---|---|
| `micro` | 4–6 | Kedip highlight, tick, perubahan state |
| `enter` | 8–12 | Elemen masuk (teks, kartu, label) |
| `exit` | 6–8 | Elemen keluar (lebih cepat dari enter) |
| `transition` | 8–12 | Cut antar scene (bukan 14 seragam) |
| `hold` | ≥12 | Jeda baca minimal setelah elemen selesai masuk |

### 3.2 Easing per fungsi

| Fungsi | Kurva | Alasan |
|---|---|---|
| Masuk | `Easing.out(Easing.exp)` | Cepat lalu mengendap — terasa responsif |
| Pop / overshoot | `Easing.out(Easing.back(1.6))` | Memberi "hidup" tanpa pegas berlebihan |
| Keluar | `Easing.in(Easing.exp)` | Cepat menghilang, tidak menahan perhatian |
| Fisik (jatuh, mantul) | `spring({damping: 12, stiffness: 200, mass: 0.8})` | Hanya untuk objek yang punya massa |
| Kamera | `Easing.inOut(Easing.cubic)` + dorongan konstan kecil | Tidak pernah benar-benar diam |

### 3.3 Aturan wajib

1. **1 scene = 1 gerak utama.** Gerak lain hanya pendukung (≤30% amplitudo).
2. **Event visual baru tiap ≤2 detik** (masuk, berubah, bergerak, menyala, angka berubah).
3. **Hook**: event visual **dan** suara di <0,5 detik (15 frame), bukan 8–14 frame.
4. **Gerak mengikuti kata**, bukan frame: animasi mulai saat kata kunci diucapkan.
5. **Transisi library dilarang** kecuali match-cut; transisi harus punya makna fisik (contoh: `FieldBreakTransition` sudah benar arah ini).
6. **Tidak ada dead air**: transisi ≤ `AUDIO_LEAD` scene berikutnya.
7. **Safe area** tetap `TIKTOK_SAFE`; tidak ada teks di luar kotak.
8. **Satu warna hero per video**; aksen sekunder hanya untuk kontras, bukan dekorasi.
9. **Setiap klaim angka** yang diucapkan harus muncul di layar (`Counter`, label, atau callout).
10. **Loop**: frame terakhir harus bisa memotong mulus ke frame pertama.

---

## 4. Rubrik juri (skor 1–5 per kriteria)

| # | Kriteria | 5 = seperti apa | 1 = seperti apa |
|---|---|---|---|
| 1 | Hook 0,5 detik | Ada gerak + suara + konflik dalam 15 frame | Baru ada teks statis |
| 2 | Ritme event | Event baru tiap ≤2 dtk, tidak ada jeda mati | Ada shot >4 dtk tanpa perubahan |
| 3 | Sinkron kata | Animasi mulai tepat saat kata diucapkan (timestamp asli) | Animasi jalan sendiri, caption meleset |
| 4 | Hierarki | Satu fokus jelas per frame, kontras ukuran/berat | Semua elemen berebut |
| 5 | Kedalaman | 3 lapis (dekat blur, tengah tajam, jauh redup) + parallax | Semua elemen satu bidang tajam |
| 6 | Material objek | Ada bayangan kontak, specular, motion blur/trail | Objek datar tanpa kontak |
| 7 | Warna bermakna | Warna konsisten memetakan konsep (mis. biru = medan) | Warna hanya variasi estetis |
| 8 | Legibilitas | Caption terbaca di 1 detik, kontras cukup | Kata redup dianggap bug |
| 9 | Konsistensi gaya | Satu bahasa visual dari hook sampai CTA | Gaya campur (flat + realistis) |
| 10 | Payoff & loop | Janji hook ditepati, akhir menyambung ke awal | Berakhir tanpa penutup |

**Ambang lulus:** rata-rata ≥4,0 dan tidak ada kriteria <3. Simpan hasil di `docs/judgments/<slug>-<tanggal>.md`.

---

## 5. Program 10 hari

### Tahap 0 — Standar & rubrik (2 jam)
- Deliverable: `docs/MOTION-STANDARD.md` (isi bagian 3 di atas), rubrik di bagian 4.
- Selesai bila: setiap aturan punya contoh "benar/salah" dari video yang sudah ada.

### Tahap 1 — Bank referensi (3 jam)
- Deliverable: `ref/` (video, di-ignore Git bila besar) + `docs/references.md`.
- Format baris: `link | timestamp | teknik | kenapa berhasil | bisa ditiru dengan`.
- Target: 20–30 klip; minimal 10 edukasi Indonesia, 10 motion-design, 5 kompetitor langsung.
- Dipakai sebagai few-shot setiap kali menulis topik baru.

### Tahap 2 — Primitif motion (1–2 hari, P0)
- Deliverable: `src/motion/` berisi `easing.ts`, `Enter`, `Exit`, `Slam`, `WordPop`, `Counter`, `LineDraw`, `Camera`, `MatchCut`.
- Migrasi bertahap: topik baru wajib memakai primitif; topik lama dimigrasi hanya bila tidak mengubah tampilan (opt-in, sesuai `BASE.md`).
- Selesai bila: `npx tsc --noEmit` bersih dan render 1 still per scene topik lama identik.

### Tahap 3 — Word timestamps asli (½ hari, P0)
- `edge-tts` mengeluarkan `WordBoundary`; simpan `public/audio/<slug>/sXX.words.json`.
- `Karaoke` dan animasi kata membaca JSON tersebut; fallback ke estimasi lama bila file tidak ada.
- Selesai bila: kata menyala dalam ±1 frame dari suara pada 3 scene uji.

### Tahap 4 — Loop juri (1 hari)
- `scripts/judge.mjs`: render still di frame 5, 15, tiap cut, kata kunci, dan 2 frame terakhir → contact sheet → kirim ke model vision dengan rubrik → tulis skor + 3 perbaikan prioritas.
- Selesai bila: ada `docs/judgments/magnet-v4.md` dengan skor dasar sebelum perbaikan.

### Tahap 5 — Benchmark angka (2 jam)
- Dari 3–5 referensi, hitung cut/10 dtk, event/dtk, durasi shot, latensi hook.
- Target video kita: 40–45 dtk, hook <0,5 dtk, event ≤2 dtk, transisi ≤12 frame.

---

## 6. Spesifikasi primitif `src/motion/`

```ts
// src/motion/easing.ts
import {Easing} from 'remotion';
export const EASE = {
  enter: Easing.out(Easing.exp),
  exit: Easing.in(Easing.exp),
  pop: Easing.out(Easing.back(1.6)),
  camera: Easing.inOut(Easing.cubic),
} as const;

export const DUR = {
  micro: 5,
  enter: 10,
  exit: 7,
  transition: 10,
  hold: 12,
} as const;
```

```tsx
// src/motion/Slam.tsx — hantaman berarah + squash & stretch
// props: from ('left'|'right'|'top'|'bottom'), power (0..1), delay
// - 60% durasi: masuk cepat dengan EASE.enter
// - 40% sisanya: settle dengan overshoot kecil (back 1.2)
// - scaleX/scaleY berlawanan arah (squash 0.94 → 1.0)
```

```tsx
// src/motion/Camera.tsx — kamera mengikuti kata, bukan index
// props: keyframes: {atFrame, zoom, x, y, rotate}[]
// zoom diinterpolasi log-scale; selalu ada drift konstan 0.004/frame
// sehingga kamera tidak pernah benar-benar diam
```

```tsx
// src/motion/WordPop.tsx — reveal mengikuti timestamp kata
// props: words: {w, start, end}[], accent
// kata aktif: scale 1.12 → 1 dalam 5 frame (EASE.pop)
// kata belum aktif: opacity 0.32 (bukan 0) agar frame tetap terbaca
```

Aturan implementasi:
- Semua primitif menerima `delay` dalam frame dan tidak pernah memakai `Math.random()` (render deterministik).
- Tidak ada hex hardcode; warna lewat `theme/tokens.ts`.
- Setiap primitif punya komentar "kapan dipakai" dan "kapan jangan dipakai".

---

## 7. Word timestamps (cara teknis)

1. Generate VO dengan `edge-tts` sambil menangkap `WordBoundary` (setiap event memberi `offset` 100ns dan `duration`).
2. Konversi ke frame (`offset / 1e7 * fps`), bulatkan, simpan:
   ```json
   {"scene":"s01","fps":30,"words":[{"w":"Coba","start":6,"end":14},{"w":"tempel","start":14,"end":26}]}
   ```
3. `Karaoke` membaca file ini; bila tidak ada, pakai `buildWords` lama sebagai fallback.
4. Animasi kata kunci (pop, underline, callout) memakai `start` kata tersebut — bukan persentase scene.

Dampak: caption tidak lagi meleset, dan gerak benar-benar "nempel ke kata" seperti standar referensi.

---

## 8. Loop juri — skema `scripts/judge.mjs`

```
INPUT : slug, composition id, daftar frame kunci (default: 5, 15, tiap cut, -30, -8)
STEP 1: npx remotion still → out/judge/<slug>/f<frame>.png
STEP 2: gabung jadi contact sheet (sharp/ImageMagick)
STEP 3: kirim sheet + rubrik ke model vision, minta JSON {skor per kriteria, 3 perbaikan}
STEP 4: tulis docs/judgments/<slug>-<tanggal>.md + baris ringkas ke docs/judgments/INDEX.md
STEP 5: exit code 1 bila rata-rata <4,0 atau ada kriteria <3 (bisa dipakai di CI)
```

Contoh output yang diharapkan:

```
| Kriteria | Skor | Catatan |
|---|---:|---|
| Hook 0,5 dtk | 3 | Event pertama di frame 12 |
| Ritme event | 3 | Shot 5 diam 3,4 dtk |
| Sinkron kata | 2 | Caption meleset ±6 frame |
...
Rata-rata 3,2 → gagal ambang 4,0
Perbaikan: (1) … (2) … (3) …
```

---

## 9. Benchmark target

| Metrik | Sekarang | Target |
|---|---:|---:|
| Durasi video | 58–64 dtk | 40–45 dtk |
| Latensi event pertama | ±8–12 frame | ≤15 frame (0,5 dtk) |
| Event visual per detik | tidak terukur | ≥0,5 (1 event tiap ≤2 dtk) |
| Durasi shot rata-rata | ±6–7 dtk | 3–4 dtk |
| Transisi | 14 frame seragam | 8–12 frame, berbasis makna |
| Skor rubrik | belum ada | ≥4,0 |
| Sinkron kata | estimasi huruf | timestamp asli (±1 frame) |

---

## 10. Checklist topik baru (tambahan untuk `BASE.md`)

- [ ] Hook punya event visual + SFX di ≤15 frame.
- [ ] Setiap scene punya minimal 1 event visual tambahan setelah enter.
- [ ] Semua teks masuk memakai `<Enter>`, bukan spring ad-hoc.
- [ ] Transisi dipilih dari bahasa visual topik, bukan preset default.
- [ ] Caption memakai word timestamps (bila tersedia).
- [ ] Minimal satu angka/klaim muncul di layar saat diucapkan.
- [ ] Warna aksen konsisten memetakan konsep, bukan variasi estetis.
- [ ] Tidak ada shot >4 detik tanpa perubahan.
- [ ] Render 1 still per scene, cek safe area & kontras kata non-aktif.
- [ ] Jalankan `scripts/judge.mjs`, simpan skor sebelum/sesudah.

---

## 11. Risiko & batasan

- **Jangan merusak topik lama.** Semua perubahan shared file harus aditif dan opt-in (aturan yang sama di `BASE.md`). Migrasi topik lama hanya bila still identik.
- **Jangan mengandalkan prompt.** Instruksi "bikin lebih bagus" tidak menghasilkan perubahan konsisten; primitif + rubrik yang menghasilkan.
- **Jangan kejar efek dulu.** Menambah glow/partikel tanpa memperbaiki sinkron kata dan ritme hanya menambah "dekoratif" — masalah yang sudah tercatat di evaluasi magnet.
- **Fine-tune model bukan jalan di sini.** Output dirender dari kode. Yang layak "dilatih" hanya suara (satu voice konsisten) dan selera agent lewat docs/skill.
- **Audio tetap sumber kebenaran.** Semua timing scene mengikuti VO; jangan mengubah durasi demi efek.

---

## 12. Lampiran A — Prompt juri (siap pakai)

> Kamu adalah juri motion untuk konten edukasi vertikal 9:16 berbahasa Indonesia.
> Nilai contact sheet berikut memakai rubrik 10 kriteria (skor 1–5), dengan bukti frame.
> Jangan memuji tanpa bukti. Untuk setiap kriteria tulis: skor, bukti visual/frame, dan satu perbaikan konkret yang bisa dilakukan di Remotion (sebut komponen/properti).
> Akhiri dengan 3 perbaikan prioritas tertinggi dan estimasi kenaikan skor bila dilakukan.
> Output dalam tabel Markdown, bahasa Indonesia.

---

## 13. Lampiran B — Daftar referensi (isi manual)

| Link | Timestamp | Teknik | Kenapa berhasil | Ditiru dengan |
|---|---|---|---|---|
| `docs/REFERENSI-claude-ai-video-shorts.md` (video lokal, 58 dtk) | 0–8 dtk, 7.6 dtk, 29.6 dtk, 51 dtk | Drop-in + squash, hard cut + glitch, warna per babak, step pills, highlight wipe caption | Ritme meledak–tenang (SD/mean 2,4×), satu ide per babak, caption = naskah, meta-proof | `GlitchCut`, `Stagger`, `ChapterTint`, `StepPills`, varian `Karaoke` pill |
| | | | | |
| | | | | |

Minimal 20 baris sebelum Tahap 2 dimulai; tanpa bank referensi, primitif akan mengunci selera yang salah.
