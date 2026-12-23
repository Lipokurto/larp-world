const { spawn } = require('child_process');
const path = require('path');

const root = path.join(__dirname, '..');
const children = [];

function start(command, args, useShell) {
  const child = spawn(command, args, {
    cwd: root,
    stdio: 'inherit',
    shell: useShell,
    env: process.env,
  });

  children.push(child);
  return child;
}

function stop() {
  for (const child of children) {
    if (!child.killed) {
      child.kill();
    }
  }
}

const mock = start(process.execPath, [path.join(__dirname, 'mock-api.js')], false);
const app = start(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'start:dev:app'], process.platform === 'win32');

mock.on('exit', (code) => {
  if (code) {
    stop();
    process.exit(code);
  }
});

app.on('exit', (code) => {
  stop();
  process.exit(code || 0);
});

process.on('SIGINT', () => {
  stop();
  process.exit(0);
});

process.on('SIGTERM', () => {
  stop();
  process.exit(0);
});
