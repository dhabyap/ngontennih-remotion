const {spawn} = require('child_process');
const fs = require('fs');
const path = require('path');

const remotionCmd = 'C:\\Users\\dhaby\\ngontennih-bot\\remotion\\node_modules\\.bin\\remotion.CMD';
const entryPoint = 'C:\\Users\\dhaby\\ngontennih-bot\\remotion\\src\\index-test.ts';
const outputLocation = 'C:\\Users\\dhaby\\ngontennih-bot\\remotion\\out\\test.mp4';

const child = spawn('cmd', ['/c', remotionCmd, 'render', entryPoint, 'Test', outputLocation], {
  cwd: 'C:\\Users\\dhaby\\ngontennih-bot\\remotion',
  stdio: ['ignore', 'pipe', 'pipe'],
});

let stdout = '';
let stderr = '';

child.stdout.on('data', (data) => {
  stdout += data.toString();
});

child.stderr.on('data', (data) => {
  stderr += data.toString();
});

child.on('close', (code) => {
  console.log('Exit code:', code);
  fs.writeFileSync('stdout.txt', stdout);
  fs.writeFileSync('stderr.txt', stderr);
  console.log('Written to files');
});
