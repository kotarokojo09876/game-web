import 'dotenv/config';
import { createServer } from 'node:http';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { attachSocketServer } from './realtime/socketServer.js';

const env = loadEnv();
const app = createApp(env);
const httpServer = createServer(app);
attachSocketServer(httpServer, env);

httpServer.listen(env.PORT, () => {
  console.log(`[Edu Racing API] listening on http://localhost:${env.PORT}`);
});
