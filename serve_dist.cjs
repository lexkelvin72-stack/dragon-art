const http = require('http');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
const { DatabaseSync } = require('node:sqlite');

const PORT = 4000;
const DIST = path.join(__dirname, 'dist');
const DB_PATH = path.join(__dirname, 'dragonart.db');

// Inicializa Banco de Dados SQLite Real
const db = new DatabaseSync(DB_PATH);
db.exec(`
  PRAGMA journal_mode = WAL;
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    email TEXT UNIQUE NOT NULL,
    password_hash TEXT NOT NULL,
    display_name TEXT NOT NULL,
    avatar_url TEXT,
    experience_level TEXT DEFAULT 'iniciante',
    badge TEXT DEFAULT 'leaf',
    created_at INTEGER NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    created_at INTEGER NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS projects (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    name TEXT NOT NULL,
    width INTEGER NOT NULL,
    height INTEGER NOT NULL,
    thumbnail TEXT,
    data_json TEXT NOT NULL,
    updated_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS idx_projects_user ON projects(user_id, updated_at DESC);
`);

function hashPassword(password) {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPassword(password, storedHash) {
  const parts = String(storedHash || '').split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(keyHex, 'hex');
  if (derived.length !== keyBuf.length) return false;
  return crypto.timingSafeEqual(derived, keyBuf);
}

function createSession(userId) {
  const token = crypto.randomBytes(32).toString('hex');
  const now = Date.now();
  const expiresAt = now + 30 * 24 * 60 * 60 * 1000;
  db.prepare('INSERT INTO sessions (token, user_id, created_at, expires_at) VALUES (?, ?, ?, ?)')
    .run(token, userId, now, expiresAt);
  return { token, expiresAt };
}

function getAuthUser(req) {
  const authHeader = req.headers.authorization || '';
  const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
  if (!token) return null;
  const row = db.prepare(`
    SELECT u.id, u.email, u.display_name, u.avatar_url, u.experience_level, u.badge, u.created_at, u.updated_at, s.expires_at
    FROM sessions s
    JOIN users u ON u.id = s.user_id
    WHERE s.token = ?
  `).get(token);
  if (!row || row.expires_at < Date.now()) {
    if (row) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
    return null;
  }
  return { token, user: row };
}

function readJsonBody(req) {
  return new Promise((resolve, reject) => {
    let body = '';
    let size = 0;
    req.on('data', (chunk) => {
      size += chunk.length;
      if (size > 25 * 1024 * 1024) {
        reject(new Error('Payload muito grande'));
        req.destroy();
        return;
      }
      body += chunk;
    });
    req.on('end', () => {
      if (!body) return resolve({});
      try {
        resolve(JSON.parse(body));
      } catch {
        reject(new Error('JSON inválido'));
      }
    });
    req.on('error', reject);
  });
}

function sendJson(res, status, data) {
  res.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Access-Control-Allow-Origin': '*',
    'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  });
  res.end(JSON.stringify(data));
}

function formatUserResponse(u) {
  return {
    id: u.id,
    email: u.email,
    user_metadata: {
      display_name: u.display_name,
      avatar_url: u.avatar_url || null,
      experience_level: u.experience_level || 'iniciante',
      badge: u.badge || 'leaf',
    },
  };
}

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.webp': 'image/webp',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.json': 'application/json; charset=utf-8',
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.woff2': 'font/woff2'
};

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') {
    res.writeHead(204, {
      'Access-Control-Allow-Origin': '*',
      'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
      'Access-Control-Allow-Headers': 'Content-Type, Authorization',
    });
    res.end();
    return;
  }

  const reqUrl = new URL(req.url, `http://localhost:${PORT}`);
  const reqPath = decodeURIComponent(reqUrl.pathname);

  // API Routes
  if (reqPath.startsWith('/api/')) {
    try {
      if (req.method === 'GET' && reqPath === '/api/health') {
        return sendJson(res, 200, { ok: true, db: 'sqlite' });
      }

      if (req.method === 'POST' && reqPath === '/api/auth/register') {
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');
        const displayName = String(body.display_name || 'Artista Pixel').trim() || 'Artista Pixel';

        if (!email || !email.includes('@')) {
          return sendJson(res, 400, { error: 'Informe um e-mail válido.' });
        }
        if (password.length < 6) {
          return sendJson(res, 400, { error: 'A senha precisa ter pelo menos 6 caracteres.' });
        }

        const existing = db.prepare('SELECT id FROM users WHERE email = ?').get(email);
        if (existing) {
          return sendJson(res, 409, { error: 'Este e-mail já está cadastrado. Clique em Entrar.' });
        }

        const userId = crypto.randomUUID();
        const now = Date.now();
        const passwordHash = hashPassword(password);
        db.prepare(`
          INSERT INTO users (id, email, password_hash, display_name, avatar_url, experience_level, badge, created_at, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
        `).run(
          userId,
          email,
          passwordHash,
          displayName,
          body.avatar_url || null,
          body.experience_level || 'iniciante',
          body.badge || 'leaf',
          now,
          now
        );

        const userRow = db.prepare('SELECT * FROM users WHERE id = ?').get(userId);
        const sessionInfo = createSession(userId);
        return sendJson(res, 201, {
          user: formatUserResponse(userRow),
          session: { access_token: sessionInfo.token, expires_at: sessionInfo.expiresAt, user: formatUserResponse(userRow) }
        });
      }

      if (req.method === 'POST' && reqPath === '/api/auth/login') {
        const body = await readJsonBody(req);
        const email = String(body.email || '').trim().toLowerCase();
        const password = String(body.password || '');

        if (!email || !password) {
          return sendJson(res, 400, { error: 'Preencha e-mail e senha.' });
        }

        const userRow = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
        if (!userRow || !verifyPassword(password, userRow.password_hash)) {
          return sendJson(res, 401, { error: 'E-mail ou senha incorretos.' });
        }

        const sessionInfo = createSession(userRow.id);
        return sendJson(res, 200, {
          user: formatUserResponse(userRow),
          session: { access_token: sessionInfo.token, expires_at: sessionInfo.expiresAt, user: formatUserResponse(userRow) }
        });
      }

      if (req.method === 'GET' && reqPath === '/api/auth/me') {
        const auth = getAuthUser(req);
        if (!auth) return sendJson(res, 401, { error: 'Sessão expirada ou não autenticado.' });
        const user = formatUserResponse(auth.user);
        return sendJson(res, 200, { user, session: { access_token: auth.token, user } });
      }

      if (req.method === 'POST' && reqPath === '/api/auth/logout') {
        const authHeader = req.headers.authorization || '';
        const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7).trim() : '';
        if (token) db.prepare('DELETE FROM sessions WHERE token = ?').run(token);
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === 'DELETE' && reqPath === '/api/auth/account') {
        const auth = getAuthUser(req);
        if (!auth) return sendJson(res, 401, { error: 'Não autenticado.' });
        db.prepare('DELETE FROM projects WHERE user_id = ?').run(auth.user.id);
        db.prepare('DELETE FROM sessions WHERE user_id = ?').run(auth.user.id);
        db.prepare('DELETE FROM users WHERE id = ?').run(auth.user.id);
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === 'PUT' && reqPath === '/api/auth/profile') {
        const auth = getAuthUser(req);
        if (!auth) return sendJson(res, 401, { error: 'Não autenticado.' });
        const body = await readJsonBody(req);
        const displayName = body.display_name !== undefined ? String(body.display_name).trim() : auth.user.display_name;
        const avatarUrl = body.avatar_url !== undefined ? body.avatar_url : auth.user.avatar_url;
        const badge = body.badge !== undefined ? body.badge : auth.user.badge;
        const exp = body.experience_level !== undefined ? body.experience_level : auth.user.experience_level;
        const now = Date.now();
        db.prepare(`
          UPDATE users SET display_name = ?, avatar_url = ?, badge = ?, experience_level = ?, updated_at = ?
          WHERE id = ?
        `).run(displayName || auth.user.display_name, avatarUrl, badge, exp, now, auth.user.id);
        const updated = db.prepare('SELECT * FROM users WHERE id = ?').get(auth.user.id);
        return sendJson(res, 200, { user: formatUserResponse(updated) });
      }

      if (req.method === 'PUT' && reqPath === '/api/auth/password') {
        const auth = getAuthUser(req);
        if (!auth) return sendJson(res, 401, { error: 'Não autenticado.' });
        const body = await readJsonBody(req);
        const newPassword = String(body.password || '');
        if (newPassword.length < 6) {
          return sendJson(res, 400, { error: 'A nova senha deve ter no mínimo 6 caracteres.' });
        }
        const passwordHash = hashPassword(newPassword);
        db.prepare('UPDATE users SET password_hash = ?, updated_at = ? WHERE id = ?')
          .run(passwordHash, Date.now(), auth.user.id);
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === 'GET' && reqPath === '/api/projects') {
        const auth = getAuthUser(req);
        if (!auth) return sendJson(res, 401, { error: 'Não autenticado.' });
        const rows = db.prepare('SELECT data_json FROM projects WHERE user_id = ? ORDER BY updated_at DESC').all(auth.user.id);
        const projects = rows.map(r => {
          try { return JSON.parse(r.data_json); } catch { return null; }
        }).filter(Boolean);
        return sendJson(res, 200, { projects });
      }

      if (req.method === 'POST' && reqPath === '/api/projects') {
        const auth = getAuthUser(req);
        if (!auth) return sendJson(res, 401, { error: 'Não autenticado.' });
        const body = await readJsonBody(req);
        const project = body.project;
        if (!project || !project.id) {
          return sendJson(res, 400, { error: 'Dados de projeto inválidos.' });
        }
        db.prepare(`
          INSERT INTO projects (id, user_id, name, width, height, thumbnail, data_json, updated_at)
          VALUES (?, ?, ?, ?, ?, ?, ?, ?)
          ON CONFLICT(id) DO UPDATE SET
            name = excluded.name,
            width = excluded.width,
            height = excluded.height,
            thumbnail = excluded.thumbnail,
            data_json = excluded.data_json,
            updated_at = excluded.updated_at
        `).run(
          String(project.id),
          auth.user.id,
          String(project.name || 'Sem Título'),
          Number(project.width || 16),
          Number(project.height || 16),
          project.thumbnail || null,
          JSON.stringify(project),
          Number(project.updatedAt || Date.now())
        );
        return sendJson(res, 200, { ok: true });
      }

      if (req.method === 'DELETE' && reqPath.startsWith('/api/projects/')) {
        const auth = getAuthUser(req);
        if (!auth) return sendJson(res, 401, { error: 'Não autenticado.' });
        const projectId = reqPath.slice('/api/projects/'.length);
        db.prepare('DELETE FROM projects WHERE id = ? AND user_id = ?').run(projectId, auth.user.id);
        return sendJson(res, 200, { ok: true });
      }

      return sendJson(res, 404, { error: 'Endpoint não encontrado.' });
    } catch (err) {
      return sendJson(res, 500, { error: err?.message || 'Erro interno do servidor.' });
    }
  }

  // Static files + SPA fallback + Range streaming (for full MP3 playback)
  let filePath = path.join(DIST, reqPath === '/' ? 'index.html' : reqPath);
  if (!fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
    filePath = path.join(DIST, 'index.html');
  }

  const stat = fs.statSync(filePath);
  const ext = path.extname(filePath).toLowerCase();
  const contentType = MIME[ext] || 'application/octet-stream';
  const range = req.headers.range;

  if (range) {
    const parts = range.replace(/bytes=/, '').split('-');
    const start = parseInt(parts[0], 10);
    const end = parts[1] ? parseInt(parts[1], 10) : stat.size - 1;
    const chunkSize = end - start + 1;
    res.writeHead(206, {
      'Content-Range': `bytes ${start}-${end}/${stat.size}`,
      'Accept-Ranges': 'bytes',
      'Content-Length': chunkSize,
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
    });
    fs.createReadStream(filePath, { start, end }).pipe(res);
  } else {
    res.writeHead(200, {
      'Content-Length': stat.size,
      'Accept-Ranges': 'bytes',
      'Content-Type': contentType,
      'Access-Control-Allow-Origin': '*',
    });
    fs.createReadStream(filePath).pipe(res);
  }
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Servidor DragonArt + SQLite ativo na porta ${PORT}`);
});
