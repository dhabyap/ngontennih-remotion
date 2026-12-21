#!/usr/bin/env node
/**
 * Render key frames dari sebuah komposisi Remotion, buat contact sheet via ffmpeg,
 * dan tulis template laporan QC rubrik 10 kriteria di docs/judgments/<slug>-auto.md.
 *
 * Pakai:
 *   node scripts/judge.mjs <CompositionId> [--frames=0,5,15,...]
 */
import {execFileSync} from 'node:child_process';
import {mkdirSync, writeFileSync} from 'node:fs';
import path from 'node:path';
import {fileURLToPath} from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const compId = args.find((a) => !a.startsWith('--'));

if (!compId) {
  console.error('Pakai: node scripts/judge.mjs <CompositionId> [--frames=0,5,15,...]');
  process.exit(1);
}

const framesArg = args.find((a) => a.startsWith('--frames='));
const slug = compId.toLowerCase();

const run = (cmd, cmdArgs) =>
  execFileSync(cmd, cmdArgs, {cwd: root, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe']});

// 1. Ambil metadata durasi aktual komposisi
let durationFrames = 1200;
let fps = 30;
try {
  const raw = run('npx', ['remotion', 'compositions', 'src/index.ts']);
  const comps = [];
  for (const line of raw.split('\n')) {
    const m = line.trim().match(/^(\S+)\s+(\d+)\s+\d+x\d+\s+(\d+)\s+\(/);
    if (m) comps.push({id: m[1], fps: Number(m[2]), durationInFrames: Number(m[3])});
  }
  const found = comps.find((c) => c.id === compId);
  if (!found) {
    console.error(`Komposisi "${compId}" tidak ditemukan. Tersedia: ${comps.map((c) => c.id).join(', ')}`);
    process.exit(1);
  }
  durationFrames = found.durationInFrames;
  fps = found.fps || 30;
} catch (err) {
  console.warn('Gagal membaca metadata via remotion compositions, pakai default.', err?.message ?? '');
}

const durationSec = +(durationFrames / fps).toFixed(2);
const defaultFrames = [
  0,
  5,
  15,
  Math.round(durationFrames * 0.18),
  Math.round(durationFrames * 0.34),
  Math.round(durationFrames * 0.5),
  Math.round(durationFrames * 0.66),
  Math.round(durationFrames * 0.82),
  Math.max(0, durationFrames - 12),
];

const frames = framesArg
  ? framesArg
      .slice('--frames='.length)
      .split(',')
      .map((n) => Math.max(0, Math.min(durationFrames - 1, Number(n.trim()))))
      .filter((n) => Number.isFinite(n))
  : Array.from(new Set(defaultFrames)).sort((a, b) => a - b);

const outDir = path.join(root, 'out', 'judge', slug);
mkdirSync(outDir, {recursive: true});

console.log(`Rendering ${frames.length} stills untuk ${compId} (${durationFrames} frames / ${durationSec}s @ ${fps}fps)...`);
const stillPaths = [];
for (let i = 0; i < frames.length; i++) {
  const f = frames[i];
  const outPng = path.join(outDir, `f${String(i).padStart(2, '0')}_${f}.png`);
  run('npx', ['remotion', 'still', 'src/index.ts', compId, outPng, `--frame=${f}`]);
  stillPaths.push({frame: f, path: outPng});
  console.log(`  [${i + 1}/${frames.length}] frame ${f} -> ${path.relative(root, outPng)}`);
}

// 2. Gabung jadi contact sheet 3 kolom via ffmpeg
const sheetPath = path.join(outDir, 'sheet.png');
const cols = 3;
const rows = Math.ceil(stillPaths.length / cols);
try {
  const inputs = stillPaths.flatMap((s) => ['-i', s.path]);
  const scaled = stillPaths
    .map((_, i) => `[${i}:v]scale=360:640[v${i}]`)
    .join(';');
  const stackInputs = stillPaths.map((_, i) => `[v${i}]`).join('');
  const filter = `${scaled};${stackInputs}xstack=inputs=${stillPaths.length}:layout=${stillPaths
    .map((_, i) => `${(i % cols) * 360}_${Math.floor(i / cols) * 640}`)
    .join('|')}:fill=black[out]`;
  execFileSync('ffmpeg', ['-y', '-v', 'error', ...inputs, '-filter_complex', filter, '-map', '[out]', sheetPath], {
    cwd: root,
  });
  console.log(`Contact sheet: ${path.relative(root, sheetPath)} (${cols}x${rows})`);
} catch (err) {
  console.warn('Gagal membuat contact sheet via ffmpeg:', err?.message ?? '');
}

// 3. Tulis laporan telemetry + rubrik ke docs/judgments/<slug>-auto.md
const judgmentDir = path.join(root, 'docs', 'judgments');
mkdirSync(judgmentDir, {recursive: true});
const reportPath = path.join(judgmentDir, `${slug}-auto.md`);
const paceNote =
  durationSec <= 45
    ? 'PASS (ideal TikTok ID 35-45 dtk)'
    : durationSec <= 50
      ? 'WARN (agak panjang, target <=45 dtk)'
      : 'FAIL (terlalu panjang untuk akun baru, target 35-45 dtk)';

const report = `# Judge Report — ${compId}

- Tanggal: ${new Date().toISOString().slice(0, 10)}
- Durasi aktual: **${durationSec}s** (${durationFrames} frames @ ${fps} fps) -> ${paceNote}
- Contact sheet: \`${path.relative(root, sheetPath)}\`
- Frame diuji: ${frames.join(', ')}

## Checklist Visual (isi setelah inspeksi \`sheet.png\`)

| # | Kriteria | Skor (1-5) | Bukti Frame & Catatan |
|---|---|---:|---|
| 1 | Hook <=0,5 dtk & Cover Frame 0 | | Cek frame 0, 5, 15 |
| 2 | Ritme event (<=2 dtk per event) | | |
| 3 | Sinkron kata (WordBoundary) | | Cek \`sXX.words.json\` |
| 4 | Hierarki fokus & anti-duplikasi | | Pastikan tidak ada copy kembar |
| 5 | Kedalaman 3 lapis | | |
| 6 | Material & kontak objek | | |
| 7 | Konsistensi warna | | |
| 8 | Legibilitas karaoke & safe area ID | | Cek tepi atas >=160px, bawah >=350px |
| 9 | Konsistensi gaya hook -> CTA | | |
| 10 | Payoff & CTA TikTok ID + Loop | | |
`;

writeFileSync(reportPath, report);
console.log(`Report template: ${path.relative(root, reportPath)}`);
