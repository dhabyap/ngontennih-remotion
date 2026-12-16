const {renderMedia, selectComposition} = require('@remotion/renderer');
const {bundle} = require('@remotion/bundler');
const path = require('path');

async function main() {
  const entryPoint = path.resolve('C:\\Users\\dhaby\\ngontennih-bot\\remotion\\src\\index-test.ts');
  const compositionId = 'Test';
  const outputLocation = path.resolve('C:\\Users\\dhaby\\ngontennih-bot\\remotion\\out\\test.mp4');

  console.log('Bundling...');
  const bundled = await bundle({
    entryPoint,
    onProgress: (p) => console.log(`Bundle progress: ${(p * 100).toFixed(1)}%`),
    ignoreRegisterRootWarning: true,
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
  });

  console.log('Done!');
}

main().catch(err => {
  console.error('FULL ERROR:');
  console.error(err);
  if (err.stack) console.error(err.stack);
  process.exit(1);
});
