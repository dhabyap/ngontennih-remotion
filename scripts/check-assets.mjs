#!/usr/bin/env node
/** Verify that audio files referenced by TypeScript data and engagement presets exist,
 *  detect zero-byte orphan audio files, and warn when CARITAU_BASE topics lack .words.json. */
import {readdir, readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const publicDir = path.join(root, 'public');
const sourceFiles = [];

const walk = async (dir, acc) => {
  try {
    for (const entry of await readdir(dir, {withFileTypes: true})) {
      const absolute = path.join(dir, entry.name);
      if (entry.isDirectory()) await walk(absolute, acc);
      else acc.push(absolute);
    }
  } catch {
    // ignore missing dir
  }
};

const allSrc = [];
await walk(srcDir, allSrc);
for (const f of allSrc) {
  if (/\.tsx?$/.test(f)) sourceFiles.push(f);
}

const errors = [];
const warnings = [];

for (const file of sourceFiles) {
  const source = await readFile(file, 'utf8');
  const usesCaritauBase = /\bCARITAU_BASE\b/.test(source) || /\bwordSync\s*:\s*true\b/.test(source);
  for (const match of source.matchAll(/audio_file:\s*['"]([^'"]+)['"]/g)) {
    const relative = match[1].replace(/^\/+/, '');
    const target = path.join(publicDir, relative);
    try {
      const info = await stat(target);
      if (!info.isFile() || info.size === 0) errors.push(`${path.relative(root, file)} -> ${relative} (empty or not a file)`);
    } catch {
      errors.push(`${path.relative(root, file)} -> ${relative} (missing)`);
    }
    if (usesCaritauBase) {
      const wordsRel = relative.replace(/\.mp3$/i, '.words.json');
      try {
        const wInfo = await stat(path.join(publicDir, wordsRel));
        if (!wInfo.isFile() || wInfo.size === 0) warnings.push(`${path.relative(root, file)} -> ${wordsRel} (empty)`);
      } catch {
        warnings.push(`${path.relative(root, file)} -> ${wordsRel} missing (jalankan python3 scripts/tts.py)`);
      }
    }
  }
}

const presets = await readFile(path.join(srcDir, 'engage', 'presets.ts'), 'utf8');
for (const match of presets.matchAll(/:\s*'((?:sfx|bgm)\/[^']+)'/g)) {
  const relative = match[1];
  const target = path.join(publicDir, relative);
  try {
    const info = await stat(target);
    if (!info.isFile() || info.size === 0) errors.push(`src/engage/presets.ts -> ${relative} (empty or not a file)`);
  } catch {
    errors.push(`src/engage/presets.ts -> ${relative} (missing)`);
  }
}

const publicAudio = [];
await walk(path.join(publicDir, 'audio'), publicAudio);
for (const file of publicAudio) {
  if (/\.mp3$/i.test(file)) {
    const info = await stat(file);
    if (info.size === 0) {
      errors.push(`${path.relative(root, file)} (zero-byte audio file in public/audio)`);
    }
  }
}

if (warnings.length) {
  process.stdout.write(`Warnings (${warnings.length}):\n`);
  for (const w of warnings) process.stdout.write(`- ${w}\n`);
}

if (errors.length) {
  process.stderr.write(`Asset check failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):\n`);
  for (const error of errors) process.stderr.write(`- ${error}\n`);
  process.exit(1);
}

process.stdout.write(`Asset check passed: ${sourceFiles.length} source files scanned; all referenced audio assets exist.\n`);
