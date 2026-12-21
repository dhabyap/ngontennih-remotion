#!/usr/bin/env node
/**
 * Generate meta unggah (deskripsi + hashtag) dan mockup thumbnail
 * untuk satu topik, atau semua topik.
 *
 * Pakai:
 *   node scripts/generate-meta.mjs <slug>        # satu topik
 *   node scripts/generate-meta.mjs               # semua topik Bedah
 *
 * Hasil:
 *   public/desc/<slug>.txt     — deskripsi siap copy-paste ke TikTok/Shorts
 *   public/desc/<slug>-hashtag.txt — baris hashtag siap tempel di caption
 *
 * Thumbnail: komposisi `<Slug>_Thumb` di Root.tsx sudah dibuat oleh
 * new-topic.mjs. Export PNG-nya:
 *   npx remotion still src/index.ts <Slug>_Thumb out/<slug>-thumb.png
 */
import {existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const descDir = path.join(root, 'public', 'desc');

/**
 * Extract field string/number/array-of-string dari file topik.
 * Regex sederhana yang aman karena format BedahMeta konsisten.
 */
// Helper: ambil field string / array-of-string dari isi file BedahMeta.
// Format BedahMeta konsisten sehingga regex cukup, tidak perlu parse TS penuh.
const extractField = (code, name, type) => {
  if (type === 'string') {
    // Ambil blok dari `name :` sampai baris field berikutnya, lalu
    // ekstrak semua string literal per baris (aman untuk konkatenasi '...' + '...').
    const blockRe = new RegExp(name + '\\s*:\\s*([\\s\\S]*?)(?=\\n  [a-zA-Z_]+:|\\n;|\\n})');
    const m = blockRe.exec(code);
    if (!m) return undefined;
    const NL = String.fromCharCode(10);
    const parts = [];
    for (const line of m[1].split(NL)) {
      const quotes = line.match(/'([^']*)'/g);
      if (quotes) for (const q of quotes) parts.push(q.slice(1, -1));
    }
    if (parts.length === 0) return undefined;
    return parts.join(' ').replace(/\s+/g, ' ').trim();
  }
  if (type === 'array') {
    const re = new RegExp(name + '\\s*:\\s*\\[([\\s\\S]*?)\\]');
    const m = re.exec(code);
    if (!m) return undefined;
    const inner = m[1];
    return [...inner.matchAll(/\'([^\']+?)\'/g)].map((x) => x[1]);
  }
  return undefined;
};

const slugArg = process.argv[2];

let slugs = [];
if (slugArg) {
  slugs = [slugArg];
} else {
  slugs = readdirSync(srcDir)
    .filter((f) => f.endsWith('.ts') && f !== 'content' && f !== 'Root.tsx' && f !== 'index.ts')
    .map((f) => f.replace(/\.ts$/, ''));
}

mkdirSync(descDir, {recursive: true});

for (const slug of slugs) {
  const file = path.join(srcDir, `${slug}.ts`);
  if (!existsSync(file)) {
    console.error(`Tidak ada src/${slug}.ts`);
    continue;
  }
  const code = readFileSync(file, 'utf8');
  const desc = extractField(code, 'description', 'string') ?? '';
  const hashtags = extractField(code, 'hashtags', 'array') ?? [];

  const descFile = path.join(descDir, `${slug}.txt`);
  const tagFile = path.join(descDir, `${slug}-hashtag.txt`);
  writeFileSync(descFile, desc + '\n');
  writeFileSync(tagFile, hashtags.map((h) => `#${h}`).join(' ') + '\n');

  const compId = slug.charAt(0).toUpperCase() + slug.slice(1);
  console.log(
    [
      `${slug}:`,
      `  deskripsi -> public/desc/${slug}.txt`,
      `  hashtag   -> public/desc/${slug}-hashtag.txt (${hashtags.length} tag)`,
      `  thumbnail : npx remotion still src/index.ts ${compId}-Thumb out/${slug}-thumb.png`,
    ].join('\n'),
  );
}
