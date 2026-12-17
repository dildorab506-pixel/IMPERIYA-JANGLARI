import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import express from 'express';
import { WebSocketServer, WebSocket } from 'ws';
import type {
  ChatChannel,
  ChatMessage,
  DuelPlayerInfo,
  DuelRoomState,
  OnlinePlayerSummary,
} from './src/types/game.js';

function resolveServerPort(): number {
  const portArgIndex = process.argv.findIndex((arg) => arg === '--port' || arg.startsWith('--port='));
  if (portArgIndex !== -1) {
    const arg = process.argv[portArgIndex];
    const raw = arg.includes('=') ? arg.split('=')[1] : process.argv[portArgIndex + 1];
    const parsed = Number(raw);
    if (Number.isFinite(parsed) && parsed > 0) return parsed;
  }
  const envPort = Number(process.env.PORT);
  const nginxPort = Number(process.env.NGINX_PORT);
  const defaultAppPort = Number(process.env.DEFAULT_APP_PORT || 3000);
  if (Number.isFinite(envPort) && envPort > 0 && envPort !== nginxPort) {
    return envPort;
  }
  return Number.isFinite(defaultAppPort) && defaultAppPort > 0 ? defaultAppPort : 3000;
}

const PORT = resolveServerPort();
const isProduction = process.env.NODE_ENV === 'production';
const AUTH_STORE_FILE = '/tmp/imperiya-auth-store.json';

interface StoredAccount {
  id: string;
  email: string;
  name: string;
  armyName: string;
  passwordSalt: string;
  passwordHash: string;
  isGoogleLinked: boolean;
  playerCode: string;
  createdAt: number;
}

interface SessionRecord {
  token: string;
  email: string;
  accountId: string;
  createdAt: number;
}

interface ConnectedClient {
  ws: WebSocket;
  playerCode: string;
  info: DuelPlayerInfo;
  roomId: string | null;
}

interface RoomRecord {
  roomId: string;
  status: 'waiting' | 'countdown' | 'active' | 'finished';
  countdown: number;
  countdownTimer: ReturnType<typeof setInterval> | null;
  hostCode: string;
  guestCode: string | null;
  hostReady: boolean;
  guestReady: boolean;
  hostInfo: DuelPlayerInfo;
  guestInfo: DuelPlayerInfo | null;
}

// =========================================================================
// 1. PERSISTENT ACCOUNT STORE & 3-ATTEMPTS-PER-HOUR RATE LIMITER
// =========================================================================
const accountsByEmail = new Map<string, StoredAccount>();
const sessionsByToken = new Map<string, SessionRecord>();
// Tracks timestamps of failed login attempts over a rolling 60-minute window
const failedAttemptsByKey = new Map<string, number[]>();
const MAX_FAILED_ATTEMPTS_PER_HOUR = 3;
const RATE_LIMIT_WINDOW_MS = 60 * 60 * 1000;

function loadAuthStore() {
  try {
    if (fs.existsSync(AUTH_STORE_FILE)) {
      const raw = JSON.parse(fs.readFileSync(AUTH_STORE_FILE, 'utf8'));
      if (Array.isArray(raw.accounts)) {
        for (const acc of raw.accounts) {
          if (acc && typeof acc.email === 'string') {
            accountsByEmail.set(acc.email.toLowerCase(), acc);
          }
        }
      }
    }
  } catch {
    // ignore corrupt temp store
  }
}

function saveAuthStore() {
  try {
    fs.writeFileSync(
      AUTH_STORE_FILE,
      JSON.stringify({ accounts: Array.from(accountsByEmail.values()) }),
      'utf8'
    );
  } catch {
    // ignore disk failure
  }
}

loadAuthStore();

function hashPassword(password: string, salt?: string) {
  const useSalt = salt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, useSalt, 64).toString('hex');
  return { salt: useSalt, hash: derived };
}

function verifyPassword(password: string, salt: string, expectedHash: string): boolean {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  if (a.length !== b.length) return false;
  return crypto.timingSafeEqual(a, b);
}

function pruneFailures(key: string, now: number): number[] {
  const existing = failedAttemptsByKey.get(key) || [];
  const valid = existing.filter((ts) => now - ts < RATE_LIMIT_WINDOW_MS);
  if (valid.length === 0) failedAttemptsByKey.delete(key);
  else failedAttemptsByKey.set(key, valid);
  return valid;
}

function getRateLimitStatus(email: string, ip: string) {
  const now = Date.now();
  const emailKey = `email:${email.toLowerCase()}`;
  const ipKey = `ip:${ip}`;
  const emailFailures = pruneFailures(emailKey, now);
  const ipFailures = pruneFailures(ipKey, now);

  const count = Math.max(emailFailures.length, ipFailures.length);
  if (count >= MAX_FAILED_ATTEMPTS_PER_HOUR) {
    const oldest = Math.min(
      emailFailures[0] || now,
      ipFailures[0] || now
    );
    const retryAfterMs = Math.max(1000, RATE_LIMIT_WINDOW_MS - (now - oldest));
    return {
      blocked: true,
      attemptsUsed: count,
      attemptsLeft: 0,
      retryAfterMinutes: Math.ceil(retryAfterMs / 60000),
      lockedUntil: now + retryAfterMs,
    };
  }
  return {
    blocked: false,
    attemptsUsed: count,
    attemptsLeft: MAX_FAILED_ATTEMPTS_PER_HOUR - count,
    retryAfterMinutes: 0,
    lockedUntil: 0,
  };
}

function recordFailedAttempt(email: string, ip: string) {
  const now = Date.now();
  for (const key of [`email:${email.toLowerCase()}`, `ip:${ip}`]) {
    const list = pruneFailures(key, now);
    list.push(now);
    failedAttemptsByKey.set(key, list);
  }
}

function clearFailures(email: string, ip: string) {
  failedAttemptsByKey.delete(`email:${email.toLowerCase()}`);
  failedAttemptsByKey.delete(`ip:${ip}`);
}

function createPlayerCode(): string {
  return `EMP-${Math.floor(1000 + Math.random() * 9000)}`;
}

// =========================================================================
// 2. EXPRESS APP & AUTH ROUTES
// =========================================================================
async function bootstrap() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  const getClientIp = (req: express.Request) => {
    const xff = req.headers['x-forwarded-for'];
    if (typeof xff === 'string' && xff.length > 0) return xff.split(',')[0].trim();
    return req.socket.remoteAddress || 'unknown';
  };

  app.post('/api/auth/register', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const name = String(req.body?.name || '').trim().slice(0, 14);
    const armyName = String(req.body?.armyName || 'Temir Qanot').trim().slice(0, 20);
    const preferredCode = String(req.body?.playerCode || '').trim();

    if (!email || !email.includes('@') || email.length > 120) {
      return res.status(400).json({ error: 'INVALID_EMAIL', message: 'Valid email is required.' });
    }
    if (password.length < 6 || password.length > 128) {
      return res.status(400).json({ error: 'WEAK_PASSWORD', message: 'Password must be at least 6 characters.' });
    }
    if (accountsByEmail.has(email)) {
      return res.status(409).json({ error: 'EMAIL_EXISTS', message: 'This email is already registered.' });
    }

    const { salt, hash } = hashPassword(password);
    const account: StoredAccount = {
      id: `acc_${crypto.randomUUID().slice(0, 8)}`,
      email,
      name: name || email.split('@')[0].slice(0, 14) || 'Commander',
      armyName: armyName || 'Temir Qanot',
      passwordSalt: salt,
      passwordHash: hash,
      isGoogleLinked: false,
      playerCode: /^EMP-\d{4}$/.test(preferredCode) ? preferredCode : createPlayerCode(),
      createdAt: Date.now(),
    };
    accountsByEmail.set(email, account);
    saveAuthStore();

    const token = crypto.randomBytes(32).toString('hex');
    sessionsByToken.set(token, { token, email, accountId: account.id, createdAt: Date.now() });

    return res.status(201).json({
      token,
      user: {
        id: account.id,
        email: account.email,
        name: account.name,
        armyName: account.armyName,
        isGoogleLinked: account.isGoogleLinked,
        playerCode: account.playerCode,
      },
    });
  });

  app.post('/api/auth/login', (req, res) => {
    const email = String(req.body?.email || '').trim().toLowerCase();
    const password = String(req.body?.password || '');
    const ip = getClientIp(req);

    if (!email || !password) {
      return res.status(400).json({ error: 'MISSING_FIELDS', message: 'Email and password are required.' });
    }

    const rate = getRateLimitStatus(email, ip);
    if (rate.blocked) {
      return res.status(429).json({
        error: 'RATE_LIMITED',
        attemptsLeft: 0,
        retryAfterMinutes: rate.retryAfterMinutes,
        lockedUntil: rate.lockedUntil,
      });
    }

    const account = accountsByEmail.get(email);
    if (!account || !account.passwordHash || !verifyPassword(password, account.passwordSalt, account.passwordHash)) {
      recordFailedAttempt(email, ip);
      const updatedRate = getRateLimitStatus(email, ip);
      if (updatedRate.blocked) {
        return res.status(429).json({
          error: 'RATE_LIMITED',
          attemptsLeft: 0,
          retryAfterMinutes: updatedRate.retryAfterMinutes,
          lockedUntil: updatedRate.lockedUntil,
        });
      }
      return res.status(401).json({
        error: 'INVALID_CREDENTIALS',
        attemptsLeft: updatedRate.attemptsLeft,
      });
    }

    clearFailures(email, ip);
    const token = crypto.randomBytes(32).toString('hex');
    sessionsByToken.set(token, { token, email, accountId: account.id, createdAt: Date.now() });

    return res.json({
      token,
      user: {
        id: account.id,
        email: account.email,
        name: account.name,
        armyName: account.armyName,
        isGoogleLinked: account.isGoogleLinked,
        playerCode: account.playerCode,
      },
    });
  });

  // Verify Google Firebase ID Token on server via Identity Toolkit REST API
  app.post('/api/auth/google', async (req, res) => {
    const idToken = String(req.body?.idToken || '');
    const preferredCode = String(req.body?.playerCode || '').trim();
    if (!idToken) {
      return res.status(400).json({ error: 'MISSING_TOKEN' });
    }

    try {
      const cfgPath = path.resolve(process.cwd(), 'firebase-applet-config.json');
      const firebaseCfg = JSON.parse(fs.readFileSync(cfgPath, 'utf8'));
      const verifyResp = await fetch(
        `https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${firebaseCfg.apiKey}`,
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ idToken }),
        }
      );

      if (!verifyResp.ok) {
        return res.status(401).json({ error: 'INVALID_GOOGLE_TOKEN' });
      }
      const data = await verifyResp.json() as {
        users?: { email?: string; displayName?: string; photoUrl?: string; localId?: string }[];
      };
      const googleUser = data.users?.[0];
      if (!googleUser?.email) {
        return res.status(401).json({ error: 'GOOGLE_EMAIL_UNAVAILABLE' });
      }

      const email = googleUser.email.toLowerCase();
      let account = accountsByEmail.get(email);
      if (!account) {
        account = {
          id: `g_${googleUser.localId?.slice(0, 10) || crypto.randomUUID().slice(0, 8)}`,
          email,
          name: (googleUser.displayName || email.split('@')[0]).slice(0, 14),
          armyName: 'Temir Qanot',
          passwordSalt: '',
          passwordHash: '',
          isGoogleLinked: true,
          playerCode: /^EMP-\d{4}$/.test(preferredCode) ? preferredCode : createPlayerCode(),
          createdAt: Date.now(),
        };
        accountsByEmail.set(email, account);
      } else {
        account.isGoogleLinked = true;
      }
      saveAuthStore();

      const token = crypto.randomBytes(32).toString('hex');
      sessionsByToken.set(token, { token, email, accountId: account.id, createdAt: Date.now() });

      return res.json({
        token,
        user: {
          id: account.id,
          email: account.email,
          name: account.name,
          armyName: account.armyName,
          isGoogleLinked: true,
          playerCode: account.playerCode,
          photoUrl: googleUser.photoUrl || null,
        },
      });
    } catch (err) {
      console.error('Google token check failed:', err);
      return res.status(500).json({ error: 'GOOGLE_VERIFY_ERROR' });
    }
  });

  app.get('/api/auth/me', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    const session = sessionsByToken.get(token);
    if (!session) return res.status(401).json({ error: 'UNAUTHORIZED' });
    const account = accountsByEmail.get(session.email);
    if (!account) return res.status(401).json({ error: 'UNAUTHORIZED' });
    return res.json({
      user: {
        id: account.id,
        email: account.email,
        name: account.name,
        armyName: account.armyName,
        isGoogleLinked: account.isGoogleLinked,
        playerCode: account.playerCode,
      },
    });
  });

  app.post('/api/auth/logout', (req, res) => {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : '';
    if (token) sessionsByToken.delete(token);
    return res.json({ ok: true });
  });

  // Global synchronized clock anchored to 08:00 Uzbekistan Time (Asia/Tashkent = UTC+5 => 03:00:00 UTC)
  app.get('/api/time', (_req, res) => {
    const DAY_MS = 86_400_000;
    const RESET_UTC_MS = 3 * 3_600_000; // 03:00:00 UTC === 08:00:00 UZT (UTC+5)
    const now = Date.now();
    const cycleIndex = Math.floor((now - RESET_UTC_MS) / DAY_MS);
    const nextResetAt = (cycleIndex + 1) * DAY_MS + RESET_UTC_MS;
    const cycleDate = new Date(cycleIndex * DAY_MS + 12 * 3_600_000);
    const cycleKey = cycleDate.toISOString().slice(0, 10);
    return res.json({
      now,
      offsetMinutes: 300,
      timezone: 'Asia/Tashkent',
      resetHourUzt: 8,
      cycleIndex,
      cycleKey,
      nextResetAt,
      msRemaining: Math.max(0, nextResetAt - now),
    });
  });

  // =========================================================================
  // 3. HTTP SERVER + REAL-TIME WEBSOCKET MULTIPLAYER & GLOBAL CHAT
  // =========================================================================
  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws' });

  const clientsByCode = new Map<string, ConnectedClient>();
  const roomsById = new Map<string, RoomRecord>();
  const matchmakingQueue: string[] = [];

  const chatMessages: ChatMessage[] = [
    {
      id: 'sys_welcome',
      channel: 'global',
      sender: 'Imperiya Xabarchisi',
      text: "⚔️ Global sarkardalar tarmog'i faol! ID kodingizni ulashing va 1v1 janglarga chorlang.",
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      flag: '👑',
      isSystem: true,
    },
  ];

  function safeSend(ws: WebSocket, event: string, payload: unknown) {
    if (ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: event, payload }));
    }
  }

  function broadcastAll(event: string, payload: unknown) {
    const raw = JSON.stringify({ type: event, payload });
    for (const client of clientsByCode.values()) {
      if (client.ws.readyState === WebSocket.OPEN) {
        client.ws.send(raw);
      }
    }
  }

  function buildOnlineList(): OnlinePlayerSummary[] {
    return Array.from(clientsByCode.values()).map((c) => ({
      playerCode: c.playerCode,
      name: c.info.name,
      armyName: c.info.armyName,
      armyBanner: c.info.armyBanner,
      level: c.info.level,
      commanderName: c.info.commanderName,
      swordName: c.info.swordName,
      inDuel: Boolean(c.roomId),
    }));
  }

  function broadcastPresence() {
    broadcastAll('presence:update', buildOnlineList());
  }

  function toRoomState(room: RoomRecord): DuelRoomState {
    return {
      roomId: room.roomId,
      status: room.status,
      countdown: room.countdown,
      host: { ...room.hostInfo, ready: room.hostReady },
      guest: room.guestInfo ? { ...room.guestInfo, ready: room.guestReady } : null,
    };
  }

  function emitRoomState(room: RoomRecord) {
    const state = toRoomState(room);
    const hostClient = clientsByCode.get(room.hostCode);
    if (hostClient) safeSend(hostClient.ws, 'duel:room_state', state);
    if (room.guestCode) {
      const guestClient = clientsByCode.get(room.guestCode);
      if (guestClient) safeSend(guestClient.ws, 'duel:room_state', state);
    }
  }

  function stopCountdown(room: RoomRecord) {
    if (room.countdownTimer) {
      clearInterval(room.countdownTimer);
      room.countdownTimer = null;
    }
    if (room.status === 'countdown') {
      room.status = 'waiting';
      room.countdown = 3;
    }
  }

  function maybeStartCountdown(room: RoomRecord) {
    if (!room.guestCode || !room.guestInfo) return;
    if (room.hostReady && room.guestReady && room.status === 'waiting') {
      room.status = 'countdown';
      room.countdown = 3;
      emitRoomState(room);

      room.countdownTimer = setInterval(() => {
        if (!room.hostReady || !room.guestReady || !room.guestCode) {
          stopCountdown(room);
          emitRoomState(room);
          return;
        }
        room.countdown -= 1;
        if (room.countdown <= 0) {
          if (room.countdownTimer) {
            clearInterval(room.countdownTimer);
            room.countdownTimer = null;
          }
          room.status = 'active';
          room.countdown = 0;
          emitRoomState(room);
          const hostClient = clientsByCode.get(room.hostCode);
          const guestClient = clientsByCode.get(room.guestCode);
          if (hostClient) safeSend(hostClient.ws, 'duel:launch', { roomId: room.roomId, role: 'host', state: toRoomState(room) });
          if (guestClient) safeSend(guestClient.ws, 'duel:launch', { roomId: room.roomId, role: 'guest', state: toRoomState(room) });
        } else {
          emitRoomState(room);
        }
      }, 1000);
    } else if ((!room.hostReady || !room.guestReady) && room.status === 'countdown') {
      stopCountdown(room);
      emitRoomState(room);
    }
  }

  function leaveCurrentRoom(playerCode: string) {
    const client = clientsByCode.get(playerCode);
    if (!client || !client.roomId) return;
    const room = roomsById.get(client.roomId);
    client.roomId = null;
    if (!room) return;

    stopCountdown(room);

    if (room.hostCode === playerCode) {
      if (room.guestCode) {
        const guest = clientsByCode.get(room.guestCode);
        if (guest) {
          guest.roomId = null;
          safeSend(guest.ws, 'duel:room_closed', { roomId: room.roomId, reason: 'host_left' });
        }
      }
      roomsById.delete(room.roomId);
    } else if (room.guestCode === playerCode) {
      room.guestCode = null;
      room.guestInfo = null;
      room.guestReady = false;
      room.hostReady = false;
      room.status = 'waiting';
      emitRoomState(room);
    }
    broadcastPresence();
  }

  function generateRoomId(): string {
    let id = '';
    do {
      id = `DUEL-${Math.floor(1000 + Math.random() * 9000)}`;
    } while (roomsById.has(id));
    return id;
  }

  function removeFromQueue(code: string) {
    const idx = matchmakingQueue.indexOf(code);
    if (idx !== -1) matchmakingQueue.splice(idx, 1);
  }

  wss.on('connection', (ws) => {
    let boundCode: string | null = null;

    ws.on('message', (raw) => {
      let msg: { type: string; payload?: Record<string, any> };
      try {
        msg = JSON.parse(String(raw));
      } catch {
        return;
      }
      const payload = msg.payload || {};

      if (msg.type === 'player:register') {
        const info = payload.info as DuelPlayerInfo;
        if (!info || !info.playerCode) return;
        const code = String(info.playerCode).trim().toUpperCase();

        // Replace previous socket if same playerCode reconnected
        const prev = clientsByCode.get(code);
        if (prev && prev.ws !== ws) {
          prev.ws = ws;
          prev.info = info;
          boundCode = code;
        } else {
          boundCode = code;
          clientsByCode.set(code, { ws, playerCode: code, info, roomId: null });
        }

        const current = clientsByCode.get(code)!;
        current.info = info;
        safeSend(ws, 'chat:history', chatMessages.slice(-80));
        if (current.roomId && roomsById.has(current.roomId)) {
          const room = roomsById.get(current.roomId)!;
          if (room.hostCode === code) room.hostInfo = info;
          if (room.guestCode === code) room.guestInfo = info;
          emitRoomState(room);
        }
        broadcastPresence();
        return;
      }

      if (!boundCode) return;
      const client = clientsByCode.get(boundCode);
      if (!client) return;

      // Update profile info dynamically if attached
      if (msg.type === 'player:update_info' && payload.info) {
        client.info = payload.info as DuelPlayerInfo;
        if (client.roomId && roomsById.has(client.roomId)) {
          const room = roomsById.get(client.roomId)!;
          if (room.hostCode === boundCode) room.hostInfo = client.info;
          if (room.guestCode === boundCode) room.guestInfo = client.info;
          emitRoomState(room);
        }
        broadcastPresence();
      }

      // ================= GLOBAL CHAT =================
      else if (msg.type === 'chat:send') {
        const text = String(payload.text || '').trim().slice(0, 320);
        const channel: ChatChannel =
          payload.channel === 'alliance' || payload.channel === 'duels' ? payload.channel : 'global';
        if (!text) return;

        const chatItem: ChatMessage = {
          id: `msg_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          channel,
          sender: client.info.name,
          playerCode: client.playerCode,
          commanderName: client.info.commanderName,
          swordName: client.info.swordName,
          senderRole: 'player',
          text,
          time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          flag: client.info.armyBanner || '🛡️',
          replyTo: payload.replyTo || undefined,
          duelRoomId: payload.duelRoomId ? String(payload.duelRoomId) : undefined,
          reactions: {},
        };
        chatMessages.push(chatItem);
        if (chatMessages.length > 150) chatMessages.shift();
        broadcastAll('chat:message', chatItem);
      }

      else if (msg.type === 'chat:react') {
        const msgId = String(payload.messageId || '');
        const emoji = String(payload.emoji || '').slice(0, 6);
        const target = chatMessages.find((m) => m.id === msgId);
        if (!target || !emoji) return;
        target.reactions = target.reactions || {};
        const list = target.reactions[emoji] || [];
        if (list.includes(client.playerCode)) {
          target.reactions[emoji] = list.filter((c) => c !== client.playerCode);
        } else {
          target.reactions[emoji] = [...list, client.playerCode];
        }
        broadcastAll('chat:reaction_update', { messageId: msgId, reactions: target.reactions });
      }

      else if (msg.type === 'chat:typing') {
        broadcastAll('chat:typing', {
          playerCode: client.playerCode,
          name: client.info.name,
          isTyping: Boolean(payload.isTyping),
        });
      }

      // ================= MULTIPLAYER DUEL LOBBY =================
      else if (msg.type === 'duel:create_room') {
        removeFromQueue(boundCode);
        leaveCurrentRoom(boundCode);

        const roomId = generateRoomId();
        const room: RoomRecord = {
          roomId,
          status: 'waiting',
          countdown: 3,
          countdownTimer: null,
          hostCode: boundCode,
          guestCode: null,
          hostReady: false,
          guestReady: false,
          hostInfo: client.info,
          guestInfo: null,
        };
        roomsById.set(roomId, room);
        client.roomId = roomId;
        emitRoomState(room);
        broadcastPresence();
      }

      else if (msg.type === 'duel:challenge_id') {
        const targetCode = String(payload.targetCode || '').trim().toUpperCase();
        if (!targetCode || targetCode === boundCode) {
          safeSend(ws, 'duel:error', { code: 'INVALID_TARGET' });
          return;
        }
        const targetClient = clientsByCode.get(targetCode);
        if (!targetClient) {
          safeSend(ws, 'duel:error', { code: 'PLAYER_OFFLINE', targetCode });
          return;
        }

        removeFromQueue(boundCode);
        leaveCurrentRoom(boundCode);

        const roomId = generateRoomId();
        const room: RoomRecord = {
          roomId,
          status: 'waiting',
          countdown: 3,
          countdownTimer: null,
          hostCode: boundCode,
          guestCode: null,
          hostReady: false,
          guestReady: false,
          hostInfo: client.info,
          guestInfo: null,
        };
        roomsById.set(roomId, room);
        client.roomId = roomId;
        emitRoomState(room);

        safeSend(targetClient.ws, 'duel:invite_received', {
          roomId,
          from: client.info,
        });
        broadcastPresence();
      }

      else if (msg.type === 'duel:join_room') {
        const inputId = String(payload.roomId || '').trim().toUpperCase();
        removeFromQueue(boundCode);

        // Allow passing EITHER a Room ID (DUEL-1234) OR a Player ID (EMP-1234) directly!
        let room = roomsById.get(inputId);
        if (!room) {
          const hostByPlayerCode = clientsByCode.get(inputId);
          if (hostByPlayerCode && hostByPlayerCode.playerCode !== boundCode) {
            if (hostByPlayerCode.roomId && roomsById.has(hostByPlayerCode.roomId)) {
              room = roomsById.get(hostByPlayerCode.roomId);
            } else {
              // Automatically create a live duel room pairing both players when entering Player ID!
              leaveCurrentRoom(boundCode);
              const newRoomId = generateRoomId();
              room = {
                roomId: newRoomId,
                status: 'waiting',
                countdown: 3,
                countdownTimer: null,
                hostCode: hostByPlayerCode.playerCode,
                guestCode: boundCode,
                hostReady: false,
                guestReady: false,
                hostInfo: hostByPlayerCode.info,
                guestInfo: client.info,
              };
              roomsById.set(newRoomId, room);
              hostByPlayerCode.roomId = newRoomId;
              client.roomId = newRoomId;
              emitRoomState(room);
              broadcastPresence();
              return;
            }
          }
        }

        if (!room) {
          safeSend(ws, 'duel:error', { code: 'ROOM_NOT_FOUND', roomId: inputId });
          return;
        }
        if (room.hostCode === boundCode) {
          emitRoomState(room);
          return;
        }
        if (room.guestCode && room.guestCode !== boundCode) {
          safeSend(ws, 'duel:error', { code: 'ROOM_FULL', roomId: room.roomId });
          return;
        }

        leaveCurrentRoom(boundCode);
        room.guestCode = boundCode;
        room.guestInfo = client.info;
        room.guestReady = false;
        room.status = 'waiting';
        client.roomId = room.roomId;
        emitRoomState(room);
        broadcastPresence();
      }

      else if (msg.type === 'duel:queue_join') {
        if (client.roomId) leaveCurrentRoom(boundCode);
        removeFromQueue(boundCode);

        const waitingCode = matchmakingQueue.find((c) => c !== boundCode && clientsByCode.has(c));
        if (waitingCode) {
          removeFromQueue(waitingCode);
          const hostClient = clientsByCode.get(waitingCode)!;
          const roomId = generateRoomId();
          const room: RoomRecord = {
            roomId,
            status: 'waiting',
            countdown: 3,
            countdownTimer: null,
            hostCode: waitingCode,
            guestCode: boundCode,
            hostReady: false,
            guestReady: false,
            hostInfo: hostClient.info,
            guestInfo: client.info,
          };
          roomsById.set(roomId, room);
          hostClient.roomId = roomId;
          client.roomId = roomId;
          emitRoomState(room);
          broadcastPresence();
        } else {
          matchmakingQueue.push(boundCode);
          safeSend(ws, 'duel:queue_waiting', { position: matchmakingQueue.length });
        }
      }

      else if (msg.type === 'duel:queue_leave') {
        removeFromQueue(boundCode);
      }

      else if (msg.type === 'duel:toggle_ready') {
        if (!client.roomId) return;
        const room = roomsById.get(client.roomId);
        if (!room) return;

        if (room.hostCode === boundCode) {
          room.hostReady = typeof payload.ready === 'boolean' ? payload.ready : !room.hostReady;
        } else if (room.guestCode === boundCode) {
          room.guestReady = typeof payload.ready === 'boolean' ? payload.ready : !room.guestReady;
        }
        emitRoomState(room);
        maybeStartCountdown(room);
      }

      else if (msg.type === 'duel:leave_room') {
        removeFromQueue(boundCode);
        leaveCurrentRoom(boundCode);
      }

      // ================= LIVE PVP BATTLE SYNC =================
      else if (msg.type === 'duel:sync') {
        if (!client.roomId) return;
        const room = roomsById.get(client.roomId);
        if (!room || room.status !== 'active') return;
        const opponentCode = room.hostCode === boundCode ? room.guestCode : room.hostCode;
        if (!opponentCode) return;
        const oppClient = clientsByCode.get(opponentCode);
        if (oppClient) {
          safeSend(oppClient.ws, 'duel:sync', payload);
        }
      }

      else if (msg.type === 'duel:finish') {
        if (!client.roomId) return;
        const room = roomsById.get(client.roomId);
        if (!room) return;
        stopCountdown(room);
        room.status = 'waiting';
        room.countdown = 3;
        room.hostReady = false;
        room.guestReady = false;
        const opponentCode = room.hostCode === boundCode ? room.guestCode : room.hostCode;
        if (opponentCode) {
          const oppClient = clientsByCode.get(opponentCode);
          if (oppClient) safeSend(oppClient.ws, 'duel:opponent_result', payload);
        }
        emitRoomState(room);
        broadcastPresence();
      }
    });

    ws.on('close', () => {
      if (boundCode) {
        const current = clientsByCode.get(boundCode);
        if (current && current.ws === ws) {
          removeFromQueue(boundCode);
          leaveCurrentRoom(boundCode);
          clientsByCode.delete(boundCode);
          broadcastPresence();
        }
      }
    });
  });

  // =========================================================================
  // 4. VITE DEV MIDDLEWARE / PRODUCTION STATIC HANDLER
  // =========================================================================
  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vitePromise = createViteServer({
      server: {
        middlewareMode: true,
        allowedHosts: true,
        ...(process.env.DISABLE_HMR === 'true' ? { hmr: false, ws: false } : {}),
      },
      appType: 'spa',
    });
    vitePromise.catch((err) => {
      console.error('Vite dev server initialization error:', err);
    });
    app.use(async (req, res, next) => {
      try {
        const vite = await vitePromise;
        return vite.middlewares(req, res, next);
      } catch (err) {
        return next(err);
      }
    });
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.on('error', (err) => {
    console.error('HTTP server error:', err);
  });

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Imperiya Janglari 3D server running on http://0.0.0.0:${PORT}`);
  });
}

bootstrap().catch((err) => {
  console.error('Fatal server bootstrap error:', err);
  process.exit(1);
});
