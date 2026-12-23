const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const root = path.join(__dirname, '..');
const children = [];

function loadEnvFile(filePath) {
  if (!fs.existsSync(filePath)) {
    return;
  }

  const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

  for (const line of lines) {
    const trimmed = line.trim();

    if (!trimmed || trimmed.startsWith('#')) {
      continue;
    }

    const separator = trimmed.indexOf('=');

    if (separator === -1) {
      continue;
    }

    const key = trimmed.slice(0, separator).trim();
    const value = trimmed.slice(separator + 1).trim();

    if (!process.env[key]) {
      process.env[key] = value;
    }
  }
}

function resolveServerDir() {
  const candidates = [
    process.env.DARK_AGES_SERVER,
    path.join(root, '..', 'SERVER'),
    path.join(root, '..', 'dark-ages-server'),
  ].filter(Boolean);

  return candidates.find((dir) => fs.existsSync(path.join(dir, 'server.js')));
}

function start(command, args, options) {
  const child = spawn(command, args, {
    cwd: options.cwd,
    stdio: 'inherit',
    shell: options.shell,
    env: options.env,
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

loadEnvFile(path.join(root, '.env.dev'));

const serverDir = resolveServerDir();

if (!serverDir) {
  console.error('Не найден сервер. Положите репозиторий dark-ages-server рядом с сайтом в папку SERVER или задайте DARK_AGES_SERVER.');
  process.exit(1);
}

if (!fs.existsSync(path.join(serverDir, '.env'))) {
  console.error(`В ${serverDir} нет файла .env. Скопируйте .env.example и заполните его.`);
  process.exit(1);
}

const hostUrl = process.env.REACT_APP_HOST || 'http://localhost:3306';
const apiPort = new URL(hostUrl).port || '3306';
const appOrigin = process.env.DARK_AGES_APP_ORIGIN || 'http://localhost:3000';

const server = start(process.execPath, ['server.js'], {
  cwd: serverDir,
  shell: false,
  env: {
    ...process.env,
    PORT: apiPort,
    SOCKET_PATH: '',
    CORS_ORIGIN: appOrigin,
    DEV_AUTH: '1',
  },
});

const app = start(process.platform === 'win32' ? 'npm.cmd' : 'npm', ['run', 'start:dev:app'], {
  cwd: root,
  shell: process.platform === 'win32',
  env: process.env,
});

console.log(`API: ${hostUrl}`);
console.log(`Сервер: ${serverDir}`);

server.on('exit', (code) => {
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
