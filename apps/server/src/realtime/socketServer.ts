import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import type { ServerEnv } from '../config/env.js';
import type { PersistentStore } from '../store/persistentStore.js';
import { RoomManager } from './roomManager.js';

export function attachSocketServer(
  httpServer: HttpServer,
  env: ServerEnv,
  store: PersistentStore
): { io: Server; roomManager: RoomManager } {
  const io = new Server(httpServer, {
    cors: {
      origin: env.NODE_ENV === 'development' ? true : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true
    },
    pingInterval: 10000,
    pingTimeout: 5000
  });

  const roomManager = new RoomManager(io, store);

  io.on('connection', (socket) => {
    socket.emit('system:connected', {
      socketId: socket.id,
      serverTime: Date.now()
    });

    socket.on('ping:check', (clientTime: unknown, ack?: (payload: { serverTime: number; echo: unknown }) => void) => {
      if (typeof ack === 'function') {
        ack({ serverTime: Date.now(), echo: clientTime });
      }
    });

    roomManager.attachHandlers(socket);
  });

  return { io, roomManager };
}
