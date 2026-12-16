#!/usr/bin/env node
// Direct render using Remotion's renderMedia API - patch BEFORE any requires
const path = require('path');
const Module = require('module');

const base = 'C:\\Users\\dhaby\\ngontennih-bot\\remotion\\node_modules\\.pnpm';

const aliases = {
  'remotion': 'remotion@4.0.541_react-dom@18.3.1_react@18.3.1__react@18.3.1\\node_modules\\remotion',
  '@remotion/renderer': '@remotion+renderer@4.0.541__8bb64a7db6bcd70c6f0ebc7ae8d4dcef\\node_modules\\@remotion\\renderer',
  '@remotion/bundler': '@remotion+bundler@4.0.541_p_dd90406e626aebe1c5caa75449c698aa\\node_modules\\@remotion\\bundler',
  '@remotion/media-utils': '@remotion+media-utils@4.0.5_067d94182f27cf9b0755924006ae64e2\\node_modules\\@remotion\\media-utils',
  '@remotion/paths': '@remotion+paths@4.0.541_rea_c10fcf10c189f9e6e7cc37c6b8c6d9c0\\node_modules\\@remotion\\paths',
  '@remotion/licensing': '@remotion+licensing@4.0.541\\node_modules\\@remotion\\licensing',
  '@remotion/sdk': '@remotion+sdk@4.0.541_react_ddcac4d44744dbdfba0cc3931b52612a\\node_modules\\@remotion\\sdk',
  '@remotion/streaming': '@remotion+streaming@4.0.541\\node_modules\\@remotion\\streaming',
  '@remotion/studio': '@remotion+studio@4.0.541_re_37f9b410a051a35661eaba3f896bb035\\node_modules\\@remotion\\studio',
  '@remotion/studio-shared': '@remotion+studio-shared@4.0_262414f149f671a630014d9340656350\\node_modules\\@remotion\\studio-shared',
  '@remotion/studio-server': '@remotion+studio-server@4.0_c3eb26a82dc32d37fb13c0867ff5ee09\\node_modules\\@remotion\\studio-server',
  '@remotion/studio-protocol': '@remotion+studio-protocol@4.0.541\\node_modules\\@remotion\\studio-protocol',
  '@remotion/timeline-utils': '@remotion+timeline-utils@4._22acdb5828e0c76e291323b2400e93f7\\node_modules\\@remotion\\timeline-utils',
  '@remotion/zod-types': '@remotion+zod-types@4.0.541_2cd384af823f8868da12da39f1022566\\node_modules\\@remotion\\zod-types',
  '@remotion/captions': '@remotion+captions@4.0.541\\node_modules\\@remotion\\captions',
  '@remotion/openai-whisper': '@remotion+openai-whisper@4.0.541\\node_modules\\@remotion\\openai-whisper',
  '@remotion/elevenlabs': '@remotion+elevenlabs@4.0.541\\node_modules\\@remotion\\elevenlabs',
  '@remotion/media': '@remotion+media@4.0.541_rea_6e8275c6b7879cfeadcd412f72650640\\node_modules\\@remotion\\media',
  '@remotion/web-renderer': '@remotion+web-renderer@4.0._724f7fc5e71d83090afa67333e0647da\\node_modules\\@remotion\\web-renderer',
  '@remotion/codemods': '@remotion+codemods@4.0.541__a1c00b35747f5d047f5c0d72a7c84e1f\\node_modules\\@remotion\\codemods',
  '@remotion/compositor-win32-x64-msvc': '@remotion+compositor-win32-x64-msvc@4.0.541\\node_modules\\@remotion\\compositor-win32-x64-msvc',
  '@remotion/player': '@remotion+player@4.0.541_re_9b1f75a66613d46fc6eafa263d2ef111\\node_modules\\@remotion\\player',
  '@remotion/shapes': '@remotion+shapes@4.0.541_re_05aee08d59845eea58c352ba58a3c02d\\node_modules\\@remotion\\shapes',
  '@remotion/three': '@remotion+three@4.0.541_@re_1502c816fb381ed7d493df3490229554\\node_modules\\@remotion\\three',
  '@remotion/transitions': '@remotion+transitions@4.0.5_9e0fb5da16a7827d6611578ee02da8b4\\node_modules\\@remotion\\transitions',
  '@remotion/cli': '@remotion+cli@4.0.541_postc_927fc9c60bf32d3526a84988d9efb65f\\node_modules\\@remotion\\cli',
  'execa': 'execa@5.1.1\\node_modules\\execa',
  'strip-final-newline': 'strip-final-newline@2.0.0\\node_modules\\strip-final-newline',
  'npm-run-path': 'npm-run-path@4.0.1\\node_modules\\npm-run-path',
  'react': 'react@18.2.0\\node_modules\\react',
  'react-dom': 'react-dom@18.2.0\\node_modules\\react-dom',
};

const pkgMap = Object.entries(aliases).map(([name, relPath]) => ({
  name,
  path: path.resolve(base, relPath),
}));

const originalResolve = Module._resolveFilename;
Module._resolveFilename = function (request, parent, ...args) {
  for (const { name, path: realPath } of pkgMap) {
    if (request === name || request.startsWith(name + '/')) {
      const sub = request.slice(name.length);
      return originalResolve.call(this, path.join(realPath, sub), parent, ...args);
    }
  }
  return originalResolve.call(this, request, parent, ...args);
};

// NOW require the modules after patching
const {renderMedia, selectComposition} = require('@remotion/renderer');
const {bundle} = require('@remotion/bundler');

async function main() {
  const entryPoint = path.resolve('C:\\Users\\dhaby\\ngontennih-bot\\remotion\\src\\index.ts');
  const compositionId = 'Pedas';
  const outputLocation = path.resolve('C:\\Users\\dhaby\\ngontennih-bot\\remotion\\out\\pedas.mp4');

  console.log('Bundling...');
  const bundled = await bundle(entryPoint, {
    webpackOverride: (config) => config,
  });

  console.log('Selecting composition...');
  const comp = await selectComposition({
    serveUrl: bundled,
    id: compositionId,
    inputProps: {},
  });

  console.log('Rendering...');
  await renderMedia({
    composition: comp,
    serveUrl: bundled,
    outputLocation,
    codec: 'h264',
    onProgress: (p) => console.log(`Progress: ${(p * 100).toFixed(1)}%`),
  });

  console.log('Done!');
}

main().catch(console.error);
