# BASE — panduan buat AI lain yang menambah topik "Bedah"

Format: video vertikal 1080x1920, 30 fps, target TikTok/Shorts. Referensi implementasi: topik **Cegukan** (`src/cegukan.ts`).

## Aturan emas
1. **Jangan ubah topik lain.** Tambah topik = file baru + `<Composition>` baru di `Root.tsx`. File bersama (`SceneContent.tsx`, `Bedah.tsx`, `registry.ts`, `types.ts`) hanya boleh diubah secara aditif dan **opt-in** (tanpa `meta.fx` tampilan harus tetap persis sama).
2. **Voiceover = sumber kebenaran.** Durasi scene mengikuti panjang audio. Ubah teks `voiceover` = wajib generate ulang `public/audio/<slug>/sXX.mp3`.
3. Semua warna lewat `theme/tokens.ts`, semua posisi lewat `theme/layout.ts`. Jangan hardcode hex/angka di komponen.
4. Path audio selalu lewat `audioSrcOf` (folder per `slug`).

## Cara bikin topik baru yang engaging (checklist)
1. Jalankan `npm run new:topic -- <slug> "<Judul>" <no_katalog> "<Kategori>"` (atau salin template dengan `fx: CARITAU_BASE`).
2. `CARITAU_BASE` otomatis mengaktifkan: karaoke sinkron kata (`WordBoundary`), stiker emoji, shake/flash/punch-in, SFX, BGM, `SeriesBadge` (`CARI TAHU #xx` + `@caritau.ai`), safe area TikTok Indonesia (`ZONES_TIKTOK_ID`), anti-duplikasi `subtext`, cover frame 0, transisi editorial (`EditorialTransition`), pacing ketat (target 35–45 dtk), dan motion kit (`Enter`, `Exit`, `Slam`, `WordPop`, `Camera`).
3. Edit naskah di `src/<slug>.ts` (format `hook` → `masalah` → `bagian_1..n` → `kenapa_penting` → `cta`), lalu generate VO + `.words.json`: `python3 scripts/tts.py <slug>`.
4. Kalau butuh ilustrasi khusus: taruh di `src/viz/<topik>/` dan daftarkan di `viz/registry.ts` hanya untuk topik itu.
5. Validasi sebelum render: `npm run typecheck && npm run check:assets`, lalu `npm run judge -- <CompositionId>`.

## Resep struktur 9 scene (±45–60 detik)
| Scene | Fungsi | Aturan |
|---|---|---|
| Hook | Tahan jempol di 3 detik pertama | Kata/angka raksasa + pertanyaan relatable. Event visual **dan** suara di <0,5 detik. Beri "open loop" (janji payoff di akhir). |
| 2–6 mekanisme | Jelaskan 1 ide per scene | Satu visual bergerak per scene, ≤ 20 kata VO, ada event visual baru tiap ±2 detik. |
| Angka kunci | Payoff open loop | `BigNumber` dengan `to` (count-up), bukan teks biasa. |
| CTA | Komen, simpan, kirim | Pertanyaan **gampang dijawab** + 2–3 pilihan cepat. Jangan "like & subscribe" generik. |

Video harus nyambung looping: scene terakhir mengalir balik ke hook.

## Kit engagement (`src/engage/`)
| File | Isi |
|---|---|
| `presets.ts` | `ENGAGE_ON`, nama file SFX/BGM, volume, `TIKTOK_SAFE` |
| `Karaoke.tsx` | Caption kata-per-kata dari `voiceover` (maks 4 kata/chunk, kata aktif menyala) |
| `StickerPop.tsx` | Stiker emoji pop + melayang |
| `SeriesBadge.tsx` | Badge `BEDAH #xx · kategori` |
| `Layers.tsx` | `SfxLayer`, `BgmLayer`, `ImpactLayer` (shake + flash + punch-in) |
| `impact.ts` | `impactAt`, `shakeOffset` (deterministik, tanpa random) |

Hit dan SFX per scene diatur di `fxHits` dan `fxCues` (`compositions/SceneContent.tsx`). Tambah hit untuk scene baru di sana, dan beri guard `scene_type` topik kamu.

## Asset default (`public/`)
`sfx/`: `hik` (khas cegukan), `whoosh`, `pop`, `tick`, `ding`, `impact`, `riser` · `bgm/chill_loop.wav` (loop 8 bar, mulus).
Semua disintesis lewat `scripts/make_assets.py` (tanpa sample pihak ketiga, aman lisensi). Mau suara lain: ganti file dengan nama sama, atau ubah `SFX_FILE` di `presets.ts`.
Mixing: BGM 0.08, SFX 0.42, VO 1.0. VO harus selalu paling jelas.

## Layout TikTok (zona aman)
UI TikTok menutup ±140px kanan, ±330px bawah, ±120px atas. Elemen penting di dalam `TIKTOK_SAFE` (x 40–940, y 130–1590). Judul di y≈1000, karaoke di y≈1340.

## Sebelum render
- `npx tsc --noEmit` bersih untuk file yang kamu ubah.
- Render 1 still per scene (`npx remotion still src/index.ts <Id> out.png --frame=N`), cek teks tidak terpotong dan tidak menimpa badge/stiker.
- Render ulang topik lain (mis. `Kacamata`) dan pastikan tidak berubah.
- Klaim medis/sains: pakai bahasa hati-hati dan cantumkan batas "kapan ke dokter".

## Pola animasi "bedah" (referensi: `viz/cegukan/BodyCutaway.tsx`)
Satu diagram anatomi dipakai di semua scene mekanisme; yang pindah adalah **kamera**, bukan kartu.
- `STOPS` = posisi kamera (zoom + titik fokus) per `beat.id`. Awal scene = akhir scene sebelumnya, jadi antar scene terasa satu perjalanan masuk ke dalam benda. Zoom diinterpolasi di skala log, ditambah dorongan maju pelan supaya tidak pernah diam.
- Tebal garis dibagi skala kamera (`sw()`), jadi garis tetap terbaca di semua zoom.
- Label garis penunjuk digambar di ruang layar (tidak ikut zoom), ditarik bertahap (`pathLength` + `strokeDashoffset`), bagian yang dibahas menyala, sisanya redup (`focus`).
- Rantai sebab-akibat (`CHAIN`) menyala berurutan mengikuti fase siklus (`cyclePhase` di `viz/cegukan/timing.ts`) sehingga sinkron dengan shake dan SFX.
- Tepi zona visual diberi mask gradien supaya tidak terpotong keras.
- `beatId` dikirim ke ilustrasi hanya untuk topik yang membutuhkannya (opsional di `IllustrationProps`).
Topik benda (mis. kacamata, kulkas): ganti siluet tubuh dengan potongan benda, atur `STOPS`, `STAGES`, `CHAIN` sesuai bagian dalamnya.

## Catatan perubahan (enhance Cegukan)
Animasi: `viz/cegukan/BodyCutaway.tsx` menggantikan `Diaphragm.tsx` untuk scene mekanisme (file lama tidak dihapus, tidak lagi terdaftar). `theme/tokens.ts` +warna `stomach`.
Baru: `src/engage/*`, `src/viz/cegukan/{HikHook,CtaCard,timing}.tsx|ts`, `public/sfx`, `public/bgm`, `scripts/make_assets.py`.
Diubah (semua opt-in/khusus cegukan): `content/types.ts` (+`FxConfig`, `meta.fx`), `cegukan.ts` (`fx`, scene angka 48 jadi count-up, visual hook pindah ke `HikHook`), `viz/registry.ts` (hook & CTA cegukan), `viz/cegukan/Diaphragm.tsx` (partikel udara, timing dibagi), `compositions/SceneContent.tsx`, `compositions/Bedah.tsx` (BGM).


## Motion kit

Untuk topik baru, gunakan `fx: CARITAU_BASE` di `META` agar semua standar gerak, word-sync (`sXX.words.json`), safe area TikTok Indonesia, pacing ketat, dan transisi editorial otomatis aktif. Primitif tersedia di `src/motion/` (`Enter`, `Exit`, `Slam`, `WordPop`, `Camera`, `Counter`, `LineDraw`). Detail standar dan batasan ada di `docs/MOTION-STANDARD.md`.
