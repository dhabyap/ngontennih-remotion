#!/usr/bin/env node
/** Verify that audio files referenced by TypeScript data and engagement presets exist. */
import {readdir, readFile, stat} from 'node:fs/promises';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const srcDir = path.join(root, 'src');
const publicDir = path.join(root, 'public');
const sourceFiles = [];

const walk = async (dir) => {
  for (const entry of await readdir(dir, {withFileTypes: true})) {
    const absolute = path.join(dir, entry.name);
    if (entry.isDirectory()) await walk(absolute);
    else if (/\.tsx?$/.test(entry.name)) sourceFiles.push(absolute);
  }
};

const errors = [];
await walk(srcDir);

for (const file of sourceFiles) {
  const source = await readFile(file, 'utf8');
  for (const match of source.matchAll(/audio_file:\s*['"]([^'"]+)['"]/g)) {
    const relative = match[1].replace(/^\/+/, '');
    const target = path.join(publicDir, relative);
    try {
      const info = await stat(target);
      if (!info.isFile() || info.size === 0) errors.push(`${path.relative(root, file)} -> ${relative} (empty or not a file)`);
    } catch {
      errors.push(`${path.relative(root, file)} -> ${relative} (missing)`);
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

if (errors.length) {
  process.stderr.write(`Asset check failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):\n`);
  for (const error of errors) process.stderr.write(`- ${error}\n`);
  process.exit(1);
}

process.stdout.write(`Asset check passed: ${sourceFiles.length} source files scanned; all referenced audio assets exist.\n`);
