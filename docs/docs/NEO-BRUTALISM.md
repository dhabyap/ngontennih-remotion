# NEO-BRUTALISM — panduan gaya (aktif lewat `fx.neo: true`)

Referensi implementasi: topik **Kucing** (`src/kucing.ts`). Topik lain tidak berubah (cek still sebelum/sesudah).

## Bahasa visual
- Warna solid datar (palet per scene di `NEO_PALETTES`), **tanpa blur, glow, atau gradient**.
- Border hitam 4–8px, shadow offset keras (`6–18px`, tanpa blur), sudut tajam, miring 1–3° seperti stiker.
- Teks HITAM di atas kertas/warna terang. Teks terang hanya di atas blok hitam.
- Gerak: masuk cepat dan mengendap (Enter/Slam), tidak goyang terus-menerus.

## Komponen (`src/viz/neo/NeoOverlay.tsx`)
`NeoBackdrop` · `NeoTitleBlock` · `NeoSubtitle` · `NeoChapter` · `NeoProgress` · `NeoCallout` · `NeoChain` · `NeoVolume` · `NeoCompare` · `NeoNumber` · `NeoChecklist`
Karaoke neo: prop `neo` di `src/engage/Karaoke.tsx` (kata = blok kertas, kata aktif = blok warna).
Transisi: `src/compositions/NeoTransition.tsx` (tirai blok 6 anak tangga).
3D: `KucingIllustration.tsx` memakai toon 3 tingkat + kontur hitam (inverted hull) lewat `cloneWithMaterials`.

## Cara memakai di topik baru
`fx: {...CARITAU_BASE, neo: true}`. Visual generik `BigNumber` (dengan `to`) dan `Checklist` otomatis menjadi versi neo. `Checklist` boleh punya `burst: 'KOMEN 👇'`.
