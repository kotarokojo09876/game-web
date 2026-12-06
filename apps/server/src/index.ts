import 'dotenv/config';
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import type { RoomManager } from './realtime/roomManager.js';
import { attachSocketServer } from './realtime/socketServer.js';
import { PersistentStore } from './store/persistentStore.js';

const env = loadEnv();
const store = new PersistentStore();
const holder: { roomManager?: RoomManager } = {};
const app = createApp(env, { store, getRoomManager: () => holder.roomManager });
const httpServer = createServer(app);
holder.roomManager = attachSocketServer(httpServer, env, store).roomManager;

httpServer.listen(env.PORT, () => {
  console.log(`[Edu Racing API] listening on http://localhost:${env.PORT}`);
});
