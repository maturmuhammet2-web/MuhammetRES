import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { randomInt, randomUUID } from 'node:crypto';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, 'data');
const STATS_FILE = path.join(DATA_DIR, 'stats.json');

const rooms = new Map();
const profiles = new Map(); // normalizedName -> { id, name, elo, wins, losses, draws, trophies: [], updatedAt }

const PORT = Number(process.env.PORT || 3000);
const ROOM_TTL_MS = 6 * 60 * 60 * 1000;
const MAX_BODY = 16 * 1024;
const STARTING_ELO = 1200;
const ELO_K = 32;

const TIME_CONTROLS = {
  bullet: { id: 'bullet', label: '1+0', initialSec: 60, incrementSec: 0 },
  blitz3: { id: 'blitz3', label: '3+2', initialSec: 180, incrementSec: 2 },
  blitz5: { id: 'blitz5', label: '5+0', initialSec: 300, incrementSec: 0 },
  rapid10: { id: 'rapid10', label: '10+0', initialSec: 600, incrementSec: 0 },
  unlimited: { id: 'unlimited', label: 'Süresiz', initialSec: 0, incrementSec: 0 }
};

function createClock(controlId) {
  const tc = TIME_CONTROLS[controlId] || TIME_CONTROLS.unlimited;
  const initialMs = tc.initialSec * 1000;
  return {
    control: tc.id,
    label: tc.label,
    initialMs,
    incrementMs: tc.incrementSec * 1000,
    whiteMs: initialMs,
    blackMs: initialMs,
    activeColor: null,
    lastTickAt: null,
    expiredColor: null
  };
}

function syncClock(room) {
  const c = room.clock;
  if (!c || c.control === 'unlimited' || !c.activeColor || !c.lastTickAt || c.expiredColor) return;
  const now = Date.now();
  const elapsed = Math.max(0, now - c.lastTickAt);
  c.lastTickAt = now;
  const key = c.activeColor === 'white' ? 'whiteMs' : 'blackMs';
  c[key] = Math.max(0, c[key] - elapsed);
  if (c[key] <= 0) {
    c.expiredColor = c.activeColor;
    c.activeColor = null;
    room.status = 'timeout';
  }
}

function publicClock(room) {
  syncClock(room);
  const c = room.clock;
  if (!c) return null;
  return {
    control: c.control,
    label: c.label,
    initialMs: c.initialMs,
    incrementMs: c.incrementMs,
    whiteMs: Math.round(c.whiteMs),
    blackMs: Math.round(c.blackMs),
    activeColor: c.activeColor,
    expiredColor: c.expiredColor
  };
}

function loadProfiles() {
  try {
    if (!fs.existsSync(STATS_FILE)) return;
    const raw = fs.readFileSync(STATS_FILE, 'utf8');
    const data = JSON.parse(raw);
    if (Array.isArray(data.profiles)) {
      for (const p of data.profiles) {
        if (p && p.name) {
          profiles.set(normName(p.name), {
            id: p.id || randomUUID(),
            name: String(p.name).slice(0, 24),
            elo: Number.isFinite(p.elo) ? Math.round(p.elo) : STARTING_ELO,
            wins: Number.isFinite(p.wins) ? p.wins : 0,
            losses: Number.isFinite(p.losses) ? p.losses : 0,
            draws: Number.isFinite(p.draws) ? p.draws : 0,
            trophies: Array.isArray(p.trophies) ? p.trophies : [],
            updatedAt: p.updatedAt || Date.now()
          });
        }
      }
    }
  } catch (err) {
    console.warn('Profil verileri okunamadı:', err.message);
  }
}

function saveProfiles() {
  try {
    fs.mkdirSync(DATA_DIR, { recursive: true });
    const payload = { profiles: Array.from(profiles.values()) };
    fs.writeFileSync(STATS_FILE, JSON.stringify(payload, null, 2), 'utf8');
  } catch (err) {
    console.warn('Profil verileri kaydedilemedi:', err.message);
  }
}

function normName(name) {
  return String(name || 'Misafir').trim().toLocaleLowerCase('tr-TR').slice(0, 24) || 'misafir';
}

function cleanDisplayName(name) {
  return String(name || 'Misafir').trim().slice(0, 24) || 'Misafir';
}

function getOrCreateProfile(name) {
  const display = cleanDisplayName(name);
  const key = normName(display);
  let profile = profiles.get(key);
  if (!profile) {
    profile = {
      id: randomUUID(),
      name: display,
      elo: STARTING_ELO,
      wins: 0,
      losses: 0,
      draws: 0,
      trophies: [],
      updatedAt: Date.now()
    };
    profiles.set(key, profile);
    saveProfiles();
  }
  return profile;
}

function computeRank(key) {
  const sorted = Array.from(profiles.entries()).sort((a, b) => {
    if (b[1].elo !== a[1].elo) return b[1].elo - a[1].elo;
    return b[1].wins - a[1].wins;
  });
  const idx = sorted.findIndex(([k]) => k === key);
  return idx >= 0 ? idx + 1 : sorted.length + 1;
}

function publicProfile(profile) {
  const total = profile.wins + profile.losses + profile.draws;
  const winRate = total > 0 ? Math.round((profile.wins / total) * 100) : 0;
  return {
    id: profile.id,
    name: profile.name,
    elo: profile.elo,
    wins: profile.wins,
    losses: profile.losses,
    draws: profile.draws,
    games: total,
    winRate,
    rank: computeRank(normName(profile.name)),
    trophies: profile.trophies,
    trophyCount: profile.trophies.length,
    updatedAt: profile.updatedAt
  };
}

function updateElo(whiteName, blackName, result) {
  // result: 'white' | 'black' | 'draw'
  const w = getOrCreateProfile(whiteName);
  const b = getOrCreateProfile(blackName);
  const expectedW = 1 / (1 + Math.pow(10, (b.elo - w.elo) / 400));
  const expectedB = 1 - expectedW;

  let scoreW = 0.5;
  let scoreB = 0.5;
  if (result === 'white') {
    scoreW = 1; scoreB = 0;
    w.wins++; b.losses++;
  } else if (result === 'black') {
    scoreW = 0; scoreB = 1;
    w.losses++; b.wins++;
  } else {
    w.draws++; b.draws++;
  }

  const deltaW = Math.round(ELO_K * (scoreW - expectedW));
  const deltaB = Math.round(ELO_K * (scoreB - expectedB));
  w.elo = Math.max(100, w.elo + deltaW);
  b.elo = Math.max(100, b.elo + deltaB);
  w.updatedAt = Date.now();
  b.updatedAt = Date.now();
  saveProfiles();

  return {
    white: { ...publicProfile(w), delta: deltaW },
    black: { ...publicProfile(b), delta: deltaB }
  };
}

function send(res, status, data) {
  res.writeHead(status, {
    'content-type': 'application/json; charset=utf-8',
    'access-control-allow-origin': '*',
    'access-control-allow-methods': 'GET, POST, OPTIONS',
    'access-control-allow-headers': 'content-type, authorization'
  });
  res.end(JSON.stringify(data));
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = '';
    req.on('data', chunk => {
      raw += chunk;
      if (raw.length > MAX_BODY) reject(new Error('İstek çok büyük.'));
    });
    req.on('end', () => {
      try { resolve(JSON.parse(raw || '{}')); }
      catch { reject(new Error('Geçersiz JSON.')); }
    });
    req.on('error', reject);
  });
}

function removeExpiredRooms() {
  const now = Date.now();
  for (const [id, room] of rooms) if (now - room.updatedAt > ROOM_TTL_MS) rooms.delete(id);
}

function makeRoomCode() {
  for (let i = 0; i < 100; i++) {
    const code = String(randomInt(0, 1_000_000)).padStart(6, '0');
    if (!rooms.has(code)) return code;
  }
  throw new Error('Şu anda yeni oda oluşturulamıyor.');
}

function publicState(room) {
  return {
    fen: room.fen,
    moves: room.moves,
    status: room.status,
    players: room.players.length,
    version: room.version,
    clock: publicClock(room),
    playerNames: room.players.map(p => ({ color: p.color, name: p.name, elo: p.elo }))
  };
}

function listOpenRooms() {
  const list = [];
  for (const [code, room] of rooms) {
    if (room.status === 'waiting' && room.players.length === 1) {
      const host = room.players[0];
      const tc = room.clock || TIME_CONTROLS.unlimited;
      list.push({
        room: code,
        hostName: host.name,
        hostElo: host.elo,
        timeControl: tc.control || tc.id || 'unlimited',
        timeLabel: tc.label || 'Süresiz',
        isPublic: room.isPublic !== false,
        createdAt: room.createdAt || room.updatedAt,
        updatedAt: room.updatedAt
      });
    }
  }
  return list.sort((a, b) => b.updatedAt - a.updatedAt);
}

loadProfiles();

const server = http.createServer(async (req, res) => {
  if (req.method === 'OPTIONS') return send(res, 204, {});
  removeExpiredRooms();
  const url = new URL(req.url, 'http://localhost');
  try {
    if (req.method === 'GET' && url.pathname === '/health') {
      return send(res, 200, {
        ok: true,
        name: 'satranc-multiplayer-server',
        openRooms: listOpenRooms().length,
        players: profiles.size
      });
    }

    // --- Açık Lobi & Hızlı Eşleşme ---
    if (req.method === 'GET' && url.pathname === '/api/lobby') {
      const openRooms = listOpenRooms().filter(r => r.isPublic);
      return send(res, 200, { ok: true, rooms: openRooms, count: openRooms.length });
    }

    if (req.method === 'POST' && url.pathname === '/api/lobby/quick-match') {
      const body = await readBody(req);
      const name = cleanDisplayName(body.playerName || body.name || 'Misafir');
      const requestedTc = body.timeControl && TIME_CONTROLS[body.timeControl] ? body.timeControl : null;
      const profile = getOrCreateProfile(name);
      const candidates = listOpenRooms()
        .filter(r => r.isPublic && normName(r.hostName) !== normName(name) && (!requestedTc || r.timeControl === requestedTc))
        .sort((a, b) => Math.abs(a.hostElo - profile.elo) - Math.abs(b.hostElo - profile.elo));

      if (candidates.length > 0) {
        const picked = candidates[0];
        const room = rooms.get(picked.room);
        if (room && room.players.length < 2) {
          const token = randomUUID();
          room.players.push({ token, color: 'black', name: profile.name, elo: profile.elo });
          room.status = 'playing';
          if (room.clock && room.clock.control !== 'unlimited') {
            room.clock.activeColor = 'white';
            room.clock.lastTickAt = Date.now();
          }
          room.updatedAt = Date.now();
          room.version++;
          return send(res, 200, {
            matched: true,
            room: picked.room,
            token,
            color: 'black',
            status: 'playing',
            timeControl: picked.timeControl,
            timeLabel: picked.timeLabel,
            opponent: { name: picked.hostName, elo: picked.hostElo },
            state: publicState(room)
          });
        }
      }

      // Uygun açık oda yoksa yeni bekleme odası oluştur
      const roomCode = makeRoomCode();
      const token = randomUUID();
      const clock = createClock(requestedTc || 'unlimited');
      rooms.set(roomCode, {
        players: [{ token, color: 'white', name: profile.name, elo: profile.elo }],
        fen: typeof body.fen === 'string' ? body.fen : null,
        moves: [],
        status: 'waiting',
        isPublic: true,
        clock,
        version: 0,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      return send(res, 201, {
        matched: false,
        room: roomCode,
        token,
        color: 'white',
        status: 'waiting',
        timeControl: clock.control,
        timeLabel: clock.label,
        clock: publicClock(rooms.get(roomCode))
      });
    }

    // --- ELO, Profil, Liderlik Tablosu & Turnuva Kupaları ---
    if (req.method === 'GET' && url.pathname === '/api/profile') {
      const name = url.searchParams.get('name');
      if (!name) return send(res, 400, { error: 'Oyuncu adı (name) gerekli.' });
      const profile = getOrCreateProfile(name);
      return send(res, 200, { ok: true, profile: publicProfile(profile) });
    }

    if (req.method === 'GET' && url.pathname === '/api/leaderboard') {
      const limitRaw = Number(url.searchParams.get('limit') || 50);
      const limit = Math.max(1, Math.min(100, Number.isFinite(limitRaw) ? limitRaw : 50));
      const list = Array.from(profiles.values())
        .sort((a, b) => {
          if (b.elo !== a.elo) return b.elo - a.elo;
          return b.wins - a.wins;
        })
        .slice(0, limit)
        .map((p, i) => ({ ...publicProfile(p), rank: i + 1 }));
      return send(res, 200, { ok: true, leaderboard: list, total: profiles.size });
    }

    if (req.method === 'POST' && url.pathname === '/api/match-result') {
      const body = await readBody(req);
      const whiteName = cleanDisplayName(body.white);
      const blackName = cleanDisplayName(body.black);
      const result = body.result;
      if (!['white', 'black', 'draw'].includes(result)) {
        return send(res, 400, { error: "result 'white', 'black' veya 'draw' olmalı." });
      }
      if (normName(whiteName) === normName(blackName)) {
        return send(res, 400, { error: 'İki farklı oyuncu adı gerekli.' });
      }
      const updated = updateElo(whiteName, blackName, result);
      return send(res, 200, { ok: true, ...updated });
    }

    if (req.method === 'POST' && url.pathname === '/api/tournaments/champion') {
      const body = await readBody(req);
      const name = cleanDisplayName(body.playerName || body.name);
      const title = String(body.title || 'Turnuva Şampiyonu').trim().slice(0, 60);
      const profile = getOrCreateProfile(name);
      const trophy = {
        id: randomUUID(),
        title,
        awardedAt: Date.now()
      };
      profile.trophies.push(trophy);
      profile.updatedAt = Date.now();
      saveProfiles();
      return send(res, 200, { ok: true, trophy, profile: publicProfile(profile) });
    }

    // --- Mevcut Oda Yönetimi (geriye dönük uyumlu) ---
    if (req.method === 'POST' && url.pathname === '/rooms') {
      const body = await readBody(req);
      const room = makeRoomCode();
      const token = randomUUID();
      const hostName = cleanDisplayName(body.playerName || body.name || 'Misafir');
      const profile = getOrCreateProfile(hostName);
      const clock = createClock(body.timeControl || 'unlimited');
      rooms.set(room, {
        players: [{ token, color: 'white', name: profile.name, elo: profile.elo }],
        fen: typeof body.fen === 'string' ? body.fen : null,
        moves: [],
        status: 'waiting',
        isPublic: body.isPublic !== false,
        clock,
        version: 0,
        createdAt: Date.now(),
        updatedAt: Date.now()
      });
      return send(res, 201, {
        room,
        token,
        color: 'white',
        status: 'waiting',
        timeControl: clock.control,
        timeLabel: clock.label,
        clock: publicClock(rooms.get(room))
      });
    }

    if (req.method === 'POST' && url.pathname === '/join') {
      const body = await readBody(req);
      const roomCode = String(body.room || '').trim();
      const room = rooms.get(roomCode);
      if (!/^\d{6}$/.test(roomCode) || !room) return send(res, 404, { error: 'Oda bulunamadı.' });
      if (room.players.length >= 2) return send(res, 409, { error: 'Oda dolu.' });
      const token = randomUUID();
      const guestName = cleanDisplayName(body.playerName || body.name || 'Misafir');
      const profile = getOrCreateProfile(guestName);
      room.players.push({ token, color: 'black', name: profile.name, elo: profile.elo });
      room.status = 'playing';
      if (room.clock && room.clock.control !== 'unlimited') {
        room.clock.activeColor = 'white';
        room.clock.lastTickAt = Date.now();
      }
      room.updatedAt = Date.now(); room.version++;
      return send(res, 200, { room: roomCode, token, color: 'black', state: publicState(room) });
    }

    const match = url.pathname.match(/^\/rooms\/(\d{6})\/(state|move|leave)$/);
    if (!match) return send(res, 404, { error: 'Adres bulunamadı.' });
    const [, code, action] = match;
    const room = rooms.get(code);
    if (!room) return send(res, 404, { error: 'Oda bulunamadı veya süresi doldu.' });
    const token = url.searchParams.get('token');
    const player = room.players.find(p => p.token === token);
    if (!player) return send(res, 403, { error: 'Oyuncu anahtarı geçersiz.' });

    if (req.method === 'GET' && action === 'state') {
      room.updatedAt = Date.now();
      return send(res, 200, publicState(room));
    }
    if (req.method === 'POST' && action === 'move') {
      const body = await readBody(req);
      syncClock(room);
      if (room.status === 'timeout') {
        return send(res, 409, { error: 'Süre doldu!', expiredColor: room.clock.expiredColor, clock: publicClock(room) });
      }
      if (room.status !== 'playing' || room.players.length !== 2) return send(res, 409, { error: 'İkinci oyuncu bekleniyor.' });
      if (!body.move || typeof body.move !== 'object' || typeof body.fen !== 'string') return send(res, 400, { error: 'Hamle ve FEN bilgisi gerekli.' });
      const expected = room.moves.length ? (room.moves.at(-1).color === 'white' ? 'black' : 'white') : 'white';
      if (player.color !== expected) return send(res, 409, { error: 'Şu anda sıra rakipte.' });
      const now = Date.now();
      room.moves.push({ move: body.move, fen: body.fen, color: player.color, at: now });
      room.fen = body.fen;
      if (room.clock && room.clock.control !== 'unlimited') {
        const movedKey = player.color === 'white' ? 'whiteMs' : 'blackMs';
        room.clock[movedKey] += room.clock.incrementMs;
        room.clock.activeColor = player.color === 'white' ? 'black' : 'white';
        room.clock.lastTickAt = now;
      }
      room.version++; room.updatedAt = now;
      return send(res, 200, { ok: true, version: room.version, clock: publicClock(room) });
    }
    if (req.method === 'POST' && action === 'leave') {
      room.players = room.players.filter(p => p.token !== token);
      room.status = 'waiting'; room.updatedAt = Date.now();
      if (room.players.length === 0) rooms.delete(code);
      return send(res, 200, { ok: true });
    }
    return send(res, 405, { error: 'Bu istek yöntemi desteklenmiyor.' });
  } catch (error) {
    return send(res, 400, { error: error.message || 'İstek işlenemedi.' });
  }
});

server.listen(PORT, '0.0.0.0', () => console.log(`Satranç sunucusu ${PORT} portunda çalışıyor.`));
