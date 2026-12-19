#!/usr/bin/env node
/**
 * Scaffold topik baru langsung memakai CARITAU_BASE + struktur TikTok Indonesia,
 * lalu daftarkan ke src/Root.tsx.
 *
 * Pakai:
 *   node scripts/new-topic.mjs <slug> "<Judul>" [no_katalog] [kategori]
 */
import {existsSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const [slugRaw, judulRaw, noRaw, kategoriRaw] = process.argv.slice(2);

if (!slugRaw || !judulRaw) {
  console.error('Pakai: node scripts/new-topic.mjs <slug> "<Judul>" [no_katalog] [kategori]');
  process.exit(1);
}

const slug = slugRaw.toLowerCase().replace(/[^a-z0-9_]/g, '');
if (!slug) {
  console.error('Slug tidak valid.');
  process.exit(1);
}

const compId = slug.charAt(0).toUpperCase() + slug.slice(1);
const upper = slug.toUpperCase();
const noKatalog = Number(noRaw) || 4;
const kategori = kategoriRaw || 'Sains Sehari-hari';
const topicPath = path.join(root, 'src', `${slug}.ts`);

if (existsSync(topicPath)) {
  console.error(`File sudah ada: src/${slug}.ts`);
  process.exit(1);
}

const template = `import type {BedahBeat, BedahMeta} from './content/types';
import {CARITAU_BASE} from './engage';

// Target total durasi: 35-45 detik (pacing: 'tight' lewat CARITAU_BASE).
// Setelah edit voiceover, jalankan: python3 scripts/tts.py ${slug}
export const ${upper}_META: BedahMeta = {
  judul: '${judulRaw.replace(/'/g, "\\'")}',
  topic: '${slug}',
  no_katalog: ${noKatalog},
  kategori: '${kategori.replace(/'/g, "\\'")}',
  fps: 30,
  watermark: '',
  with_audio: true,
  with_sfx: true,
  slug: '${slug}',
  fx: CARITAU_BASE,
};

export const ${upper}_BEATS: BedahBeat[] = [
  {
    id: 's01',
    audio_file: 'audio/${slug}/s01.mp3',
    scene_type: 'hook',
    motion: {title: 'slam'},
    text: 'HOOK KONFLIK?',
    subtext: '', // dikosongkan agar tidak duplikat dengan karaoke
    voiceover: 'Tulis hook 1-2 kalimat pendek penuh rasa ingin tahu di sini.',
    icon: '🔍',
    sfx: 'pop',
  },
  {
    id: 's02',
    audio_file: 'audio/${slug}/s02.mp3',
    scene_type: 'masalah',
    text: 'MASALAHNYA APA',
    subtext: '',
    voiceover: 'Kenapa orang sering salah paham soal hal ini.',
    icon: '🤔',
    sfx: 'tick',
  },
  {
    id: 's03',
    audio_file: 'audio/${slug}/s03.mp3',
    scene_type: 'bagian_1',
    text: 'MEKANISME 1',
    subtext: '',
    voiceover: 'Langkah pertama cara kerjanya, pendek dan lisan.',
    icon: '⚙️',
    sfx: 'whoosh',
  },
  {
    id: 's04',
    audio_file: 'audio/${slug}/s04.mp3',
    scene_type: 'bagian_2',
    text: 'MEKANISME 2',
    subtext: '',
    voiceover: 'Langkah kedua yang bikin efeknya kerasa.',
    icon: '⚡',
    sfx: 'pop',
  },
  {
    id: 's05',
    audio_file: 'audio/${slug}/s05.mp3',
    scene_type: 'kenapa_penting',
    text: 'ANGKA KUNCI',
    subtext: 'Fakta terukur',
    voiceover: 'Sebut satu angka konkret atau dampak nyatanya.',
    icon: '📊',
    sfx: 'impact',
    visual: {component: 'BigNumber', props: {to: 100, suffix: '%', unit: 'keterangan angka'}},
  },
  {
    id: 's06',
    audio_file: 'audio/${slug}/s06.mp3',
    scene_type: 'cta',
    text: 'SAVE BIAR INGET',
    subtext: 'Komen pendapatmu',
    voiceover: 'Save video ini biar nggak lupa. Menurut kamu gimana? Tulis di komentar.',
    icon: '💬',
    sfx: 'ding',
    visual: {
      component: 'Checklist',
      props: {items: ['Save untuk nanti', 'Cek fakta utama', 'Komen topik berikutnya']},
    },
  },
];
`;

writeFileSync(topicPath, template);

// Daftarkan ke src/Root.tsx
const rootPath = path.join(root, 'src', 'Root.tsx');
let rootCode = readFileSync(rootPath, 'utf8');
const importLine = `import {${upper}_BEATS, ${upper}_META} from './${slug}';\n`;
if (!rootCode.includes(importLine.trim())) {
  rootCode = rootCode.replace(
    `import {MAGNET_BEATS, MAGNET_META} from './magnet';\n`,
    `import {MAGNET_BEATS, MAGNET_META} from './magnet';\n${importLine}`,
  );
}
const compBlock = `      <Composition
        id="${compId}"
        component={Bedah}
        durationInFrames={totalFramesFor(${upper}_BEATS, ${upper}_META.fps, ${upper}_META.fx)}
        fps={${upper}_META.fps}
        width={1080}
        height={1920}
        defaultProps={{meta: ${upper}_META, beats: ${upper}_BEATS}}
        calculateMetadata={calcBedah}
      />\n`;
if (!rootCode.includes(`id="${compId}"`)) {
  rootCode = rootCode.replace(`    </>\n`, `${compBlock}    </>\n`);
}
writeFileSync(rootPath, rootCode);

console.log(`Topik baru siap:
  - src/${slug}.ts (pakai CARITAU_BASE)
  - Terdaftar di src/Root.tsx sebagai <Composition id="${compId}">
Langkah lanjut:
  1. Edit naskah di src/${slug}.ts
  2. python3 scripts/tts.py ${slug}
  3. npm run typecheck && npm run check:assets
  4. npm run judge -- ${compId}`);
