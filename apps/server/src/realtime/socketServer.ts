import type { Server as HttpServer } from 'node:http';
import { Server } from 'socket.io';
import type { ServerEnv } from '../config/env.js';

export function attachSocketServer(httpServer: HttpServer, env: ServerEnv): Server {
  const io = new Server(httpServer, {
    cors: {
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true
    },
    pingInterval: 10000,
    pingTimeout: 5000
  });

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
  });

  return io;
}
