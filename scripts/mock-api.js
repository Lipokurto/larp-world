const http = require('http');
const fs = require('fs');
const path = require('path');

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

loadEnvFile(path.join(__dirname, '..', '.env.dev'));

const hostUrl = process.env.REACT_APP_HOST || 'http://localhost:3306';
const port = Number(new URL(hostUrl).port || 3306);

const player = {
  vk_id: '10001',
  last_name: 'Иванов',
  first_name: 'Иван',
  mid_name: 'Иванович',
  char_name: 'Ивар',
  role: 'Воин',
  location_id: 1,
  player_request: true,
  payment: '1',
  photo_check: '1',
  status: 'PLAYER',
  story_link: '',
  achivments: [],
};

const locations = [
  { id: 1, name: 'Центральный квартал', type: 'CITY', game_year: 2027 },
  { id: 2, name: 'Ремесленный квартал', type: 'CITY', game_year: 2027 },
  { id: 3, name: 'Лагерь Мидленд', type: 'CAMP', game_year: 2027 },
];

const buildings = [
  { id: 1, type: 'Кузница', class: '1', sign: false },
];

const achivments = [
  { id: 1, label: 'Первый бой', status: '1', about: false },
];

function send(res, status, body) {
  const payload = JSON.stringify(body);

  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET,POST,DELETE,OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type',
  });
  res.end(payload);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    const chunks = [];

    req.on('data', (chunk) => {
      chunks.push(chunk);
    });
    req.on('end', () => {
      const raw = Buffer.concat(chunks).toString('utf8');

      if (!raw) {
        resolve({});
        return;
      }

      try {
        resolve(JSON.parse(raw));
      } catch (error) {
        reject(error);
      }
    });
    req.on('error', reject);
  });
}

const server = http.createServer(async (req, res) => {
  const url = new URL(req.url, `http://localhost:${port}`);

  if (req.method === 'OPTIONS') {
    send(res, 204, {});
    return;
  }

  try {
    if (req.method === 'GET' && url.pathname === '/api/info') {
      const vkId = url.searchParams.get('vk_id');

      if (vkId && vkId !== player.vk_id) {
        send(res, 404, { error: 'Пользователь не найден' });
        return;
      }

      send(res, 200, player);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/get-locations-list') {
      send(res, 200, locations);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/get-buildings-list') {
      send(res, 200, buildings);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/get-achivments-list') {
      send(res, 200, achivments);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/videos') {
      send(res, 200, []);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/get-rules') {
      send(res, 200, [
        { type: 'common', version: 'dev', link: '' },
        { type: 'battle', version: 'dev', link: '' },
        { type: 'vote', version: 'dev', link: '' },
      ]);
      return;
    }

    if (req.method === 'GET' && url.pathname === '/api/players-table') {
      send(res, 200, [player]);
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/edit-player') {
      const body = await readBody(req);
      player.last_name = body.last_name || player.last_name;
      player.first_name = body.first_name || player.first_name;
      player.mid_name = body.mid_name || player.mid_name;
      send(res, 200, player);
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/edit-player-char') {
      const body = await readBody(req);
      player.char_name = body.char_name || player.char_name;
      player.role = body.role || player.role;
      player.location_id = body.location_id || player.location_id;
      send(res, 200, player);
      return;
    }

    if (req.method === 'POST' && url.pathname === '/api/achivments-edit') {
      const body = await readBody(req);
      const achivmentId = Number(body.achivment_id);

      if (achivmentId && !player.achivments.some((item) => item.achivment_id === achivmentId)) {
        player.achivments.push({ achivment_id: achivmentId });
      }

      send(res, 200, player);
      return;
    }

    if (req.method === 'DELETE' && url.pathname === '/api/achivment-delete') {
      const body = await readBody(req);
      const achivmentId = Number(body.achivment_id);
      player.achivments = player.achivments.filter((item) => item.achivment_id !== achivmentId);
      send(res, 200, player);
      return;
    }

    send(res, 404, { error: 'Не найдено' });
  } catch (error) {
    send(res, 400, { error: 'Некорректный запрос' });
  }
});

server.listen(port, () => {
  console.log(`Mock API: http://localhost:${port}`);
  console.log('Кабинет: Иванов Иван Иванович');
});
