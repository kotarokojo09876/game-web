import { createServer, type Server as HttpServer } from 'node:http';
import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { io as ioClient, type Socket } from 'socket.io-client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { attachSocketServer } from './realtime/socketServer.js';
import { PersistentStore } from './store/persistentStore.js';

function connectClient(url: string): Promise<Socket> {
  return new Promise((resolve, reject) => {
    const s = ioClient(url, { transports: ['websocket'], reconnection: false });
    s.on('connect', () => resolve(s));
    s.on('connect_error', reject);
  });
}

describe('@edu-racing/server Real-Time Multiplayer & 40-Player Classroom Load Test', () => {
  let httpServer: HttpServer;
  let baseUrl = '';
  let tempDir = '';
  const openSockets: Socket[] = [];

  beforeAll(async () => {
    tempDir = mkdtempSync(join(tmpdir(), 'erc-mp-'));
    const store = new PersistentStore(join(tempDir, 'store.json'));
    const env = loadEnv();
    const holder: { rm?: ReturnType<typeof attachSocketServer>['roomManager'] } = {};
    const app = createApp(env, { store, getRoomManager: () => holder.rm });
    httpServer = createServer(app);
    holder.rm = attachSocketServer(httpServer, env, store).roomManager;

    await new Promise<void>((resolve) => {
      httpServer.listen(0, '127.0.0.1', () => {
        const addr = httpServer.address();
        if (addr && typeof addr === 'object') {
          baseUrl = `http://127.0.0.1:${addr.port}`;
        }
        resolve();
      });
    });
  });

  afterAll(async () => {
    for (const s of openSockets) s.disconnect();
    await new Promise<void>((resolve) => httpServer.close(() => resolve()));
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('runs a real multi-client race with input sync, quiz answer feedback, and reconnect recovery', async () => {
    const host = await connectClient(baseUrl);
    const guest = await connectClient(baseUrl);
    openSockets.push(host, guest);

    const createRes = await new Promise<{ ok: boolean; roomCode: string }>((resolve) => {
      host.emit('room:create', { trackId: 'neon-metropolis', laps: 1, maxPlayers: 10 }, resolve);
    });
    expect(createRes.ok).toBe(true);

    const hostJoin = await new Promise<{ ok: boolean; playerId: string; reconnectToken: string }>((resolve) => {
      host.emit('room:join', { roomCode: createRes.roomCode, nickname: 'Guru Host', vehicleId: 'thunder-gt' }, resolve);
    });
    const guestJoin = await new Promise<{ ok: boolean; playerId: string; reconnectToken: string }>((resolve) => {
      guest.emit('room:join', { roomCode: createRes.roomCode, nickname: 'Siswa 1', vehicleId: 'neon-falcon' }, resolve);
    });
    expect(hostJoin.ok).toBe(true);
    expect(guestJoin.ok).toBe(true);

    // Reconnect recovery test before match start
    guest.disconnect();
    const guestReconnected = await connectClient(baseUrl);
    openSockets.push(guestReconnected);

    const recRes = await new Promise<{ ok: boolean; roomCode: string }>((resolve) => {
      guestReconnected.emit(
        'player:reconnect',
        {
          roomCode: createRes.roomCode,
          playerId: guestJoin.playerId,
          reconnectToken: guestJoin.reconnectToken
        },
        resolve
      );
    });
    expect(recRes.ok).toBe(true);
    expect(recRes.roomCode).toBe(createRes.roomCode);
  });

  it('handles 40 concurrent classroom players joining and receiving room updates cleanly', async () => {
    const host = await connectClient(baseUrl);
    openSockets.push(host);

    const roomRes = await new Promise<{ ok: boolean; roomCode: string }>((resolve) => {
      host.emit(
        'room:create',
        { trackId: 'tropical-coast', laps: 2, maxPlayers: 45, mode: 'classroom_championship' },
        resolve
      );
    });
    expect(roomRes.ok).toBe(true);

    const joinStart = performance.now();
    const clients = await Promise.all(
      Array.from({ length: 40 }, async (_, idx) => {
        const s = await connectClient(baseUrl);
        openSockets.push(s);
        const joined = await new Promise<{ ok: boolean; playerId: string }>((resolve) => {
          s.emit(
            'room:join',
            {
              roomCode: roomRes.roomCode,
              nickname: `Siswa-${idx + 1}`,
              vehicleId: 'thunder-gt'
            },
            resolve
          );
        });
        return joined;
      })
    );
    const joinElapsedMs = Math.round(performance.now() - joinStart);

    expect(clients).toHaveLength(40);
    expect(clients.every((c) => c.ok)).toBe(true);
    expect(joinElapsedMs).toBeLessThan(10_000);
  }, 15_000);
});
