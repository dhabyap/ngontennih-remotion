# Evaluasi Video "Magnet Nempel di Kulkas" vs Referensi kitabedah.id

Tanggal evaluasi: 18 Des 2026
Referensi: https://kitabedah.id/ (katalog 26 benda, halaman `/kulkas`, `/power-bank`, `/panduan`)
File video: `out/magnet.mp4`, `out/magnet-enhanced.mp4`, `out/magnet-v3.mp4`
Sumber topik: `src/magnet.ts`, `src/viz/magnet/MagnetIllustration.tsx`, `src/viz/magnet/MagnetBackdrop.tsx`
Audio: `public/audio/magnet/s01.mp3` – `s08.mp3` (pocket-tts)

---

## 1. Kesimpulan singkat

**Belum sesuai penuh dengan kitabedah.id.** Video magnet kita sudah punya bentuk dasar yang benar (pertanyaan sehari-hari → bedah mekanisme → penutup), dan secara produksi terlihat "mahal" (3D, transisi, SFX, karaoke). Tapi dibanding kitabedah, video kita masih terasa seperti **video edukasi sains generik**, belum seperti **"benda dibedah"** yang konkret, berbasis data, dan berorientasi keputusan menonton.

| Aspek | Skor vs kitabedah | Ringkas |
|---|---:|---|
| Format "benda dibedah" | 40% | Topik kita fenomena (magnet), bukan benda yang dibedah (kulkas/magnet kulkas). Tidak ada "Yang kita bedah" per bagian. |
| Hook | 55% | Sudah berupa pertanyaan, tapi belum spesifik/berkonflik seperti "Kulkas sama ukuran, kok ada yang tagihannya bengkak?" |
| Struktur | 60% | Sudah ada hook → masalah → 4 bagian → kenapa penting → CTA. Belum ada "Pilihan kita" dan katalog/nomor. |
| Riset & sumber | 35% | Tidak ada angka, pengukuran, sumber, atau label "resmi/media/dimodelkan". |
| Visual | 50% | 3D menarik & halus, tapi masih dekoratif; belum isometrik terukur, label bagian, dan kode warna yang konsisten. |
| VO / audio | 35% | Belum natural: TTS per scene, referensi suara sintetis, prosodi datar, karaoke tidak sinkron ke audio asli. |
| CTA & trust | 20% | Tidak ada katalog nomor, "ketik nomor di situs", link pilihan, disclosure afiliasi. |
| Pacing | 60% | 64 detik vs target kitabedah ~40 detik; ada potensi jeda mati di head/tail/transisi. |

---

## 2. Apa yang dilakukan kitabedah.id (referensi)

Dari halaman katalog, `/kulkas`, `/power-bank`, dan `/panduan`:

**Pola hook**
- Selalu konkret, biasanya menyebut benda + situasi + konflik:
  - "Kulkas sama ukuran, kok ada yang tagihannya bengkak?"
  - "Kok power bank 10.000 mAh cuma ngecas HP 5.000 mAh sekali lebih dikit?"
  - "Setang dikunci ke kanan, kata polisi maling cuma butuh 5 detik: alarm, atau gembok cakram puluhan ribu, mana yang bikin motormu nggak kebawa?"
- Tanpa basa-basi "Pernah nggak sih…?" — langsung ke masalah.

**Struktur halaman/video per benda**
1. Nomor katalog + nama benda + kategori (mis. No. 06 · Kulkas · Dapur)
2. Hook pertanyaan
3. "Yang kita bedah" — daftar bagian bernomor (untuk kulkas: label hemat energi, karet pintu, dinding busa, kompresor, kondensor, kabel & colokan)
4. "Kenapa penting" — satu paragraf punchline (mis. "Dua kulkas seukuran bisa beda tagihan hampir dua kali lipat…")
5. "Pilihan kita" — rekomendasi + alasan memilih + harga/rating + link afiliasi
6. Disclosure: "Link afiliasi: harganya sama buat kamu, kami dapat komisi kecil. Merek nggak bisa bayar buat masuk pilihan."
7. Nomor katalog di akhir + "Bedah lainnya"

**Panduan produksi (dari `/panduan`)**
- Film ~40 detik, **10 beat, tanpa jeda mati**.
- Riset dulu sebelum nulis; tiap angka diberi tingkat: resmi, dari media, atau dimodelkan.
- Gambar isometrik diukur dari foto produk asli, dibelah; warna jadi kode: **merah = panas/listrik, biru = magnet, kuning = bagian ini** (dan hijau = aman/hangat).
- Tanpa logo merek, "nggak kelihatan kayak gambar AI".
- Narasi: **seluruh naskah direkam/di-generate sekali jalan** supaya narator konsisten; versi manusia: rekam utuh 3 kali, pilih terbaik, rapikan jeda.
- Teks karaoke, gerakan nempel ke kata, efek suara, musik.
- AI juri menilai hasil, lalu diperbaiki.

---

## 3. Apa yang sudah cocok dari video magnet kita

- Sudah berupa pertanyaan sehari-hari dan berbahasa Indonesia kasual.
- Sudah ada alur: hook → masalah → bagian 1–4 → kenapa penting → CTA.
- Sudah ada karaoke, stiker, SFX, BGM, badge seri (`no_katalog: 3`).
- Sudah ada nomor katalog di meta (`no_katalog: 3`) walaupun tidak muncul sebagai ajakan "ketik nomor".
- Visual 3D magnet, pintu kulkas, domain, garis medan, debu besi sudah menunjukkan mekanisme (bukan cuma teks di layar).
- Ada transisi bertema medan magnet ("putus lalu menyambung") yang relevan dengan topik.

---

## 4. Kekurangan detail

### 4.1 Topik & format "benda dibedah"
- Kitabedah membedah **benda** (kulkas, power bank, gembok cakram) dan menyebut bagian-bagiannya satu per satu. Video kita membedah **fenomena** (kenapa magnet nempel), jadi tidak ada "bagian benda" yang bisa dihitung/ditunjuk.
- Belum ada judul format "Magnet kulkas, dibedah" atau nomor katalog yang tampil konsisten di video.
- Belum ada "Yang kita bedah" (daftar bagian) di awal; penonton tidak diberi peta isi video.

### 4.2 Hook
- Hook kita: "Pernah nempelin magnet di pintu kulkas? Kok bisa nempel, padahal kulkasnya bukan magnet."
  Masih generik dan tanpa taruhan/angka.
- Hook kitabedah: spesifik, ada konflik/angka ("Kulkas sama ukuran, kok ada yang tagihannya bengkak?", "10.000 mAh kok cuma ngecas 5.000 mAh sekali lebih dikit?").
- Belum ada "stakes" (kenapa ini penting buat penonton) di 3 detik pertama.

### 4.3 Struktur
- Video kita 8 beat: hook, masalah, 4 bagian, kenapa penting, CTA. Kitabedah ~10 beat dengan ritme lebih rapat.
- **Tidak ada "Pilihan kita"** — beat `pilihan_kita` tidak dipakai; video langsung ke CTA. Ini bagian penting kitabedah (rekomendasi + alasan + link + disclosure).
- Tidak ada CTA katalog: "Lihat nomor di video? Ketik di sini." / nomor benda.
- Tidak ada disclosure afiliasi/trust statement.

### 4.4 Riset & angka
- Naskah magnet tidak memuat angka, satuan, sumber, atau hasil pengukuran. Semua kualitatif ("jutaan domain", "lebih mudah lewat baja").
- Tidak ada label sumber (resmi/media/dimodelkan) seperti di kitabedah.
- Contoh yang bisa ditambah (perlu riset/verifikasi dulu):
  - tebal pelat baja pintu kulkas (mis. sekitar 0,5–1 mm);
  - gaya tarik magnet kulkas / magnet neodymium kecil (mis. mampu menahan beban sekian kg);
  - penurunan gaya tarik terhadap jarak (undang-undang gaya magnet turun cepat saat jarak nambah);
  - suhu Curie besi (~770 °C) sebagai fakta penguat sifat feromagnetik;
  - data "berapa banyak magnet kulkas yang lemah setelah lapisan cat tebal" (butuh sumber).

### 4.5 Visual
- Kitabedah: ilustrasi isometrik dari foto produk asli, bagian dipotong, label bagian, garis penunjuk, **warna jadi kode** (merah panas, biru magnet, kuning bagian ini), kamera tenang, gerakan mengikuti kata.
- Video kita: 3D bagus dan halus, tapi:
  - lebih terasa "dekoratif/neon" (glow, partikel, orbit ring, conic sweep) dibanding "menjelaskan";
  - belum ada label bagian yang menunjuk objek (mis. panah "pelat baja", "domain", "lapisan cat");
  - warna accent per scene belum punya makna fisik yang konsisten (kadang merah, biru, kuning, teal hanya variasi estetis);
  - belum ada angka yang muncul di layar saat disebut (mis. "0,5 mm", "±770 °C");
  - latar magnetik (loop, partikel) bisa bersaing dengan objek utama; kitabedah cenderung bersih dan fokus ke benda.
- Kamera: sway sudah dibatasi ±1,2°, tetapi masih ada gerakan partikel/debu yang cukup ramai; untuk "kamera tenang" ala kitabedah, kurangi lagi gerakan latar saat ada teks penting.

### 4.6 Pacing & jeda
- Durasi 64 detik vs target kitabedah ~40 detik.
- `HEAD = 14` frame, `TAIL = 18` frame, `AUDIO_LEAD = 6` frame; transisi 14 frame. Total overhead per beat cukup besar; riskan terasa ada "jeda mati" di antar scene.
- Karena VO tiap scene dibuat terpisah, awal/akhir tiap potongan bisa punya jeda hening yang terasa terputus.

### 4.7 CTA & katalog
- Tidak ada ajakan "ketik nomor X di situs" dan tidak ada nomor katalog besar di akhir.
- Badge seri sudah ada (`no_katalog: 3`), tapi belum dimanfaatkan sebagai CTA.
- Tidak ada link/pilihan produk (kalau memang ingin ada; kalau video edukasi murni, boleh tanpa, tapi harus konsisten).

---

## 5. Analisa VO & audio (kenapa belum natural)

### 5.1 Kondisi saat ini
- Setiap beat di-generate terpisah oleh **pocket-tts** (8 panggilan terpisah) dengan file referensi suara `/tmp/ref_ardi.wav` yang berasal dari potongan VO cegukan (suara sintetis ArdiNeural).
- Hasilnya: suara generasi kedua (sintetis dari sintetis) → kualitas turun, prosodi datar, intonasi seragam, tidak ada napas, penekanan kata lemah.
- Naskah ditulis seperti bahasa tulis ("feromagnetik", "menyejajarkan diri", "terkumpul", "menyebar sembarangan") → sulit diucapkan natural oleh TTS kecil.
- Kalimat panjang (20–30 kata) dalam satu tarikan; TTS sering kehilangan ritme.
- Karaoke (`Karaoke.tsx`) menghitung timing kata berdasarkan panjang huruf, **bukan timestamp audio asli** → nyala kata bisa tidak sinkron dengan suara.
- Tidak ada post-processing audio: loudness belum dinormalisasi, tidak ada EQ/compressor/de-esser, tidak ada room tone; BGM hanya loop tetap.
- Setiap scene mulai dengan keheningan `AUDIO_LEAD=6` frame dan berakhir `TAIL=18` frame tanpa ambience → terasa "ganti klip", bukan satu narasi utuh.

### 5.2 Cara kitabedah membuat suara natural
- **Satu narator, satu panggilan/sekali jalan** untuk seluruh naskah → intonasi & energi konsisten.
- Versi manusia: **rekam utuh 3 kali, pilih yang terbaik, rapikan jeda**.
- Naskah ditulis untuk telinga, bukan untuk mata.
- Teks karaoke mengikuti ucapan (bukan hanya panjang kata).
- Video ~40 detik, 10 beat, tanpa jeda mati.

### 5.3 Rekomendasi agar VO kita natural
1. **Ganti metode generasi**: generate seluruh naskah dalam satu panggilan TTS (bukan per scene), lalu potong berdasarkan deteksi hening. Kalau tetap per scene, pakai setelan pitch/rate/volume yang identik dan referensi suara yang sama, lalu sambung dengan crossfade.
2. **Pilih TTS yang lebih natural**:
   - opsi termudah: `edge-tts` voice `id-ID-ArdiNeural` (sama seperti cegukan), ketika layanan edge-tts stabil;
   - opsi lebih bagus: Azure Neural TTS / ElevenLabs Multilingual v2 / Google Chirp3 HD voice Indonesia;
   - opsi terbaik: rekam manusia (3 take), terutama untuk hook dan punchline.
3. **Jangan pakai hasil TTS sebagai referensi pocket-tts** (hindari generasi kedua). Kalau tetap pakai pocket-tts, gunakan rekaman suara manusia asli sebagai referensi.
4. **Tulis ulang naskah untuk diucapkan**: kalimat pendek (5–12 kata per klausa), kata sehari-hari, hindari istilah teknis panjang, beri koma/titik yang jelas, gunakan "Nah," "Jadi," "Coba," secukupnya, satu ide per kalimat.
5. **Atur jeda**: tambahkan jeda 150–300 ms di koma, 300–500 ms di titik; hilangkan jeda mati antar scene (perkecil `TAIL`, mulai VO lebih awal, atau jembatani dengan room tone/musik).
6. **Post-processing**: normalisasi loudness (≈ -14 LUFS), high-pass 80 Hz, compressor ringan, de-esser, BGM dinaikkan hanya di jeda (ducking -18 s/d -22 dB di bawah VO), SFX jangan lebih keras dari VO.
7. **Sinkron karaoke**: ambil word timestamps dari TTS (atau forced alignment) dan pakai untuk `Karaoke`; jangan estimasi dari panjang huruf.
8. **Uji A/B**: buat dua versi VO (mis. pocket-tts vs edge-tts/Azure), potong 15 detik pertama, bandingkan mana yang terdengar seperti "orang ngobrol".

### 5.4 Contoh naskah VO yang lebih natural (gaya kitabedah)

> s01: "Nempel magnet di pintu kulkas? Kecil, tapi nempelnya kenceng banget. Padahal kulkasnya sendiri bukan magnet. Kok bisa? Ini rahasianya."
>
> s02: "Tapi magnet nggak nempel ke semua logam. Coba ke aluminium atau tembaga — biasanya nggak lengket. Yang bisa ditarik cuma besi, nikel, dan kobalt. Pintu kulkas kebetulan baja."
>
> s03: "Di dalam baja kulkas ada jutaan domain magnet kecil. Awalnya arahnya acak. Begitu magnet dideketin, domain-domain itu ikut menyejajarkan diri."
>
> s04: "Hasilnya, baja kulkas berubah jadi magnet sementara. Di titik yang deket magnet, muncul kutub yang berlawanan."
>
> s05: "Kutub yang berlawanan saling tarik. Itu sebabnya magnet nempel kuat — dan makin gede magnetnya, makin susah dilepas."
>
> s06: "Garis medan magnet juga lebih gampang jalan lewat baja daripada lewat udara. Jadi medannya ngumpul di pintu kulkas."
>
> s07: "Tapi nggak semua kulkas sama. Lapisan cat atau plastik yang terlalu tebal, atau baja yang terlalu tipis, bikin tarikan magnet melemah. Makanya ada magnet kulkas yang cuma kuat di bagian tertentu."
>
> s08: "Sekarang kamu tahu kenapa magnet bisa nempel di kulkas. Coba cek di rumah: magnet kamu paling kuat nempel di bagian mana? Tulis di komentar."

Perubahan gaya: kalimat lebih pendek, kata lebih lisan (kenceng, dideketin, gampang, ngumpul, gede), tidak ada istilah yang bikin TTS tersandung.

---

## 6. Checklist perbaikan berikutnya (urut prioritas)

1. **Riset angka & sumber** untuk magnet/kulkas (tebal baja, kekuatan magnet, penurunan gaya terhadap jarak, suhu Curie) → tulis di beat sebagai angka + sumber.
2. **Rewrite naskah** dengan rumus kitabedah: hook konkret → "yang kita bedah" → mekanisme → "kenapa penting" → "pilihan kita" → CTA katalog.
3. **Tambahkan beat "Pilihan kita"** (mis. magnet kulkas yang kuat vs magnet hias; tips memilih) + disclosure bila ada link.
4. **Ganti hook** jadi lebih spesifik dan punya taruhan, mis. "Magnet kecil di pintu kulkas bisa nahan kertas. Tapi coba tempel di aluminium — nggak nempel. Kok bisa?"
5. **Regenerate VO** dengan satu panggilan TTS natural (ArdiNeural/Azure/ElevenLabs) atau rekaman manusia; satu naskah utuh, lalu potong per scene; normalkan loudness.
6. **Rapikan timing**: kurangi `TAIL`/`HEAD` untuk magnet, pastikan tidak ada jeda mati, transisi tidak lebih lama dari lead VO.
7. **Sinkronkan karaoke** dengan timestamp kata audio.
8. **Visual**: tambahkan label bagian + garis penunjuk, angka di layar saat disebut, kode warna bermakna (biru = kutub S/medan, merah = kutub N/panas), kurangi partikel dekoratif saat teks penting.
9. **Tambahkan CTA katalog & nomor**: tampilkan nomor seri besar di akhir + ajakan "ketik nomor di situs" (mengikuti pola kitabedah).
10. **A/B test** dua versi (VO lama vs VO baru) dan minta penilaian "juri AI"/teman sebelum final.

---

## 7. Catatan file terkait

- `src/magnet.ts` — naskah & beat topik magnet.
- `src/viz/magnet/MagnetIllustration.tsx` — ilustrasi 3D & animasi.
- `src/viz/magnet/MagnetBackdrop.tsx` — latar magnetik.
- `src/compositions/FieldBreakTransition.tsx` — transisi "field break".
- `src/engage/Karaoke.tsx` — timing karaoke (masih estimasi panjang kata).
- `scripts/pocket-tts.sh` — generator VO pocket-tts.
- `public/audio/magnet/` — 8 file VO saat ini.
- `out/magnet.mp4`, `out/magnet-enhanced.mp4`, `out/magnet-v3.mp4` — hasil render.

---

## 8. Status perbaikan (v4 — diimplementasikan)

Perbaikan yang sudah dieksekusi setelah evaluasi ini:

- **Naskah di-rewrite gaya kitabedah**: hook lebih konkret ("Coba tempel magnet di pintu kulkas. Kecil, tapi nempelnya kenceng. Padahal kulkasnya bukan magnet. Kok bisa?"), kalimat lebih pendek, kata lebih lisan (kenceng, dideketin, gede, ngumpul, gampang).
- **Struktur 9 beat**: hook → masalah → 4 bagian mekanisme → kenapa penting → **Pilihan kita** (`magnet_pilihan_kita`, visual Compare) → CTA katalog ("Catat nomor 3").
- **VO diganti ke edge-tts `id-ID-ArdiNeural`** (neural voice natural, satu suara untuk semua scene), rate +25%, naskah dipangkas agar lebih padat (~58 detik total audio).
- **Beat & transisi baru**: `magnet_pilihan_kita` ditambahkan ke union/ACCENTS/transisi fieldBreak.
- File video final: `out/magnet-final.mp4`.
