# PANDUAN VIDEO — pelajaran dari video TikTok referensi

Dokumen ini WAJIB dibaca/diikuti sebelum membuat atau mengubah video di project ini.
Sumber: 5 video TikTok yang dianalisis (frame + motion energy + cut) — lihat tabel di bawah.
Kalau membuat video baru, gate checklist di bagian akhir harus lolos semua.

## 1. Dua mode ritme (pilih salah satu, jangan campur asal)

| Mode | Durasi | Ciri | Contoh referensi |
|---|---|---|---|
| **A. Montage cepat** (default untuk akun ini) | 35–45 dtk | Cut tiap 2–3 dtk, satu ide per shot, 12–21 shot | velg (39 dtk, ±21 shot), obat nyamuk (35 dtk) |
| **B. Long-take kamera** | 60–95 dtk | Hampir tanpa hard cut; kamera push-in/pan/zoom menyusuri objek, teks mengalir | kloset TOTO (77 dtk), rumah Belanda (95 dtk) |

Data motion energy (10 fps): velg mean 10.6 · obat nyamuk 7.1 (dinamis, banyak cut) vs kloset 4.95 (median 2.4) · rumah Belanda 2.85 · tutorial Claude 1.48 (tenang, gerak teks/UI). Jangan buat video 35 dtk dengan energi long-take, dan jangan buat video 90 dtk dengan cut tiap 2 dtk.

## 2. Gaya visual wajib

1. **3D CGI bersih / 2.5D cutaway** — objek glossy, DOF tipis, lighting studio; latar netral (abu/krem/biru gelap) supaya 1 warna aksen menonjol. (Kita Bedah: 3D fotoreal + aksen kuning; Bedah Arsitektur: diorama papercraft + label kuning/merah/biru; @hai_zyyyy: kartu flat cream + oranye.)
2. **Cutaway / cross-section** — bagian dalam produk dibedah lalu kamera push-in/pan menyusuri saluran (leher angsa kloset, rangka atap, mesin pres velg). Ini inti "bedah", bukan sekadar teks di layar.
3. **Maskot / karakter** — stiker 2D atau 3D (gumpalan biru menangis di saluran kloset, tokoh oranye kepanasan, maskot topi oranye @hai_zyyyy). Fungsinya: personifikasi masalah & eskalasi (1 maskot → berlipat jadi banyak).
4. **Label dengan leader line** — label kecil (huruf kapital, pill/teks) dengan garis penunjuk ke objek: "leher angsa", "glazing", "DINDING TEBAL", "LOTENG TINGGI". Warna label = kategori (kuning fitur, merah panas, biru angin/air).
5. **Badge "ILUSTRASI"** — jujur ketika adegan adalah rekaan/visualisasi, bukan rekaman produk asli.
6. **Stempel / stamp slam** — "EFEK TROPIS!", "JUARA ADEM!", "CEPAT" muncul dengan efek hantam miring (slamState + rotate) untuk punchline.
7. **Kartu ringkasan** — kartu putih "CEPAT"/"KESIMPULAN" (checklist/silang) muncul di akhir sebagai payoff praktis.

## 3. Teks & subtitle

1. **Subtitle karaoke satu klausa per frame**, bold sans (putih + outline/shadow gelap), kata kunci di-highlight **blok warna solid** (kuning/oranye) — bukan cuma teks berwarna. Ikuti word timings dari `.words.json` per kata.
2. **Judul hook** besar, huruf kapital, 2 baris maks, di kiri atas (mis. "KENAPA KUCING NANGIS PAS KITA KERJA?", "Velg penyok dipres: aman?").
3. **Bahasa kolokial**: kamu, kita, nggak, gampang, udah, emang, makanya. Kalimat pendek 2 baris.
4. **Angka konkret** muncul sebagai banner punch-in: "75–137 batang", "45° vs 30°", "hemat 20–30%", "sekitar sejuta", "10+ tahun". Angka = bukti; selalu ada minimal 1 angka di video.
5. **Chapter bar** untuk video tutorial/berseri: "01 Safe zone / 02 Suara dulu / 03 Animasikan" (tab aktif di-highlight).
6. **Label serif/kecil ALL CAPS** untuk spec/istilah teknis; highlight kata kunci dengan aksen brand.

## 4. Struktur & retensi (urutan beat)

1. **Hook 0–2 dtk**: pertanyaan provokatif + visual objek 3D langsung bergerak (jangan mulai dari kartu kosong).
2. **Masalah / sebab**: satu penyebab konkret (lubang jalan → velg penyok; adenosin → ngantuk).
3. **Mekanisme / bedah**: cutaway + kamera menyusuri bagian dalam; label leader-line.
4. **Eskalasi konsekuensi**: analogi (kawat ditekuk patah), angka menaik, maskot berlipat, "batas aman" dilewati.
5. **Biaya / solusi / brand**: "beli baru sekitar sejuta", "glazing sampai dalam leher angsa", "ganti pakai kelambu".
6. **Aturan / ringkasan**: kartu "CEPAT" / "KESIMPULAN".
7. **CTA + loop**: ending yang kembali ke framing hook (velg loop ke frame 1) atau cliffhanger "Makanya," untuk seri.

## 5. Aturan teknis project (Remotion)

- Format 1080×1920 @30 fps. Default mode A: 35–45 dtk (`CARITAU_BASE` + pacing `tight`); mode B: 60–95 dtk + camera keyframes.
- Safe area TikTok ID: top 164, bottom 1570, left 48, right 940. Judul di zona atas, caption di zona bawah (di bawah 1340), tombol UI kanan jangan tertutup.
- 3D: `ThreeCanvas` (@remotion/three) + asset `.glb` di `public/assets/<topic>/` (generate dengan script, lihat `scripts/make-kucing-assets.mjs`). Wajib `GLTFLoader` + `delayRender()`/`continueRender()` (jangan `useLoader`+Suspense — frame bisa terambil sebelum GLB siap).
- Animasi node GLB: mata kedip, mulut meong, telinga, ekor, kepala bob/tilt, ring suara expand, laptop glow, mahkota berputar — amplitudo harus cukup besar supaya terlihat di sampel setiap 0,5 dtk.
- Kamera: push-in/pan halus (mis. zoom 1.0→1.1, x ±10); di mode B jadikan gerak kamera sebagai pengganti cut.
- Transisi: hard cut di batas babak (glitch/editorial opsional), jangan crossfade semua scene.
- Audio: TTS `python3 scripts/tts.py <slug>` (loudnorm -14 LUFS, mp3 + .words.json); `fx.wordSync: true` untuk karaoke; BGM pelan, SFX di momen hantaman (`pop`/`tick`/`impact`/`ding`/`hik`).
- Verifikasi: `npm run typecheck`, `npm run check:assets`, render 5 still (hook, masalah, bagian, payoff, CTA) + minimal 1 clip 3–5 dtk dicek frame-to-frame; full render ke `out/<Topik>.mp4`.

## 6. Checklist gate (harus lolos sebelum dianggap selesai)

- [ ] Hook 0–2 dtk: pertanyaan provokatif + visual 3D/objek bergerak.
- [ ] Minimal 1 **cutaway / animasi 3D nyata** (bukan cuma kartu teks statis) — cek dengan strip frame 0,5 dtk.
- [ ] Minimal 1 **maskot/karakter** atau personifikasi masalah.
- [ ] Minimal 1 **label leader-line** atau callout ke objek.
- [ ] Subtitle karaoke: kata kunci di-highlight blok solid; bahasa kolokial.
- [ ] Minimal 1 **angka konkret** / perbandingan.
- [ ] Ada kartu ringkasan/aturan atau stamp punchline.
- [ ] Ending: CTA jelas / loop-friendly / cliffhanger.
- [ ] Ritme sesuai mode (cut 2–3 dtk ATAU long-take dengan kamera bergerak).
- [ ] Teks tidak menabrak safe area TikTok; caption terbaca; tidak ada teks dobel.
- [ ] `typecheck` + `check:assets` lolos; `judge` / still + clip dicek visual.

## 7. Referensi yang dianalisis (20 Des 2026)

| Video | Durasi | Format | Ciri utama |
|---|---|---|---|
| kitabedah — kloset TOTO (`7720592375097101575`) | 76,8 dtk | 720×1280 30fps | 3D CGI + cutaway leher angsa, maskot biru menangis, label leader-line, subtitle highlight kuning, satu long-take kamera |
| kitabedah — velg penyok (`7720860635700972821`) | 39,2 dtk | 576×1024 30fps | Montage cepat ±21 shot, 3D CGI fotoreal, isometrik pop-in, analogi kawat, kartu "CEPAT", ending loop |
| kitabedah — obat nyamuk bakar (`7718386377737391412`) | 35,3 dtk | 576×1024 30fps | 3D kamar malam, partikel debu/smoke, banner angka 75–137, badge ILUSTRASI, kartu KESIMPULAN/kelambu |
| @hai_zyyyy — tutorial bikin video Claude (`7704196957178203412`) | 64,1 dtk | 720×1280 30fps | Gaya deck/kartu flat cream+oranye, maskot topi oranye, chapter bar 01–03, safe zone, suara dulu → timing kata, "SKILL" reuse |
| @bedah.arsitektur — rumah tua Belanda (`7706711079199493397`) | 94,8 dtk | 576×1024 30fps | Diorama papercraft 3D, cutaway dinding/atap, label kuning/merah/biru, stempel "JUARA ADEM!", data 45° vs 30°, cliffhanger "Makanya," |

## 8. Base diorama 3D (dipakai mulai topik Kunci — jadikan standar next project)

Topik **Kunci** adalah template base untuk video berikutnya: ruangan diorama 3D konsisten + kunci/objek ditempatkan di permukaan nyata.

**Resep base:**
1. **Asset script**: `scripts/make-<slug>-assets.mjs` (pola sama seperti `scripts/make-kucing-assets.mjs` & `scripts/make-kunci-assets.mjs`) memakai `GLTFExporter` dengan polyfill `FileReader`, mengekspor `public/assets/<slug>/*.glb` — minimal: objek utama, maskot, properti ruangan (`room.glb`), papan/rack/label pendukung.
2. **Loader**: `GLTFLoader` + `staticFile('assets/<slug>/x.glb')` di-cache per module + `delayRender()`/`continueRender()` di `useEffect` (JANGAN `useLoader`/`<Suspense>` di Remotion — frame bisa terambil sebelum GLB siap).
3. **Transform via `<group position rotation scale>`** R3F, BUKAN mutasi root GLB (mutasi root terbukti tidak ikut ter-update tiap frame; mutasi node anak seperti mata/mulut boleh).
4. **Ruangan diorama**: lantai papan + dinding krem + plint + karpet + pintu + meja konsol + lampu + jendela (nama node `window`, `lamp`, `door`, `handle`, `screen` supaya bisa di-toggle/dianimasi). Semua scene memakai ruangan yang sama; fokus kamera digeser via `shiftX` + `scale = baseZoom*(1+0.08*progress)`.
5. **Penempatan fisik**: objek berdiri di meja/nampan, tergantung di hook/pintu, masuk saku/tas — bukan melayang. Sertakan bayangan/ring pulsa di sekitar objek untuk menandai aksi.
6. **Overlay HTML di atas canvas**: badge `ILUSTRASI`, callout leader-line SVG (`Callout`), kartu angka (`4 / HAL SEKALIGUS`), stempel miring (`Stamp` RESET!/PENUH!).
7. **Registry**: tambahkan `<slug>Map` untuk semua `scene_type` topik (termasuk `cta`), dan pastikan `SceneContent` mengirim `beatId` untuk topik tsb.

Checklist tambahan untuk base diorama: semua scene masih satu ruangan/tema; objek tidak melayang; minimal 1 callout leader-line + 1 angka/stempel; kamera fokus per scene; `typecheck` + `check:assets` lolos; render penuh `out/<Topik>.mp4`.
