import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { TRACKS, VEHICLES, type ApiResponse } from '@edu-racing/shared';
import type { ServerEnv } from './config/env.js';
import type { RoomManager } from './realtime/roomManager.js';
import { createAdminRouter } from './routes/adminRoutes.js';
import { createAuthRouter } from './routes/authRoutes.js';
import { createCurriculumRouter } from './routes/curriculumRoutes.js';
import { createTeacherRouter } from './routes/teacherRoutes.js';
import { PersistentStore } from './store/persistentStore.js';

export interface AppContext {
  app: ReturnType<typeof express>;
  store: PersistentStore;
}

export function createApp(
  env: ServerEnv,
  options?: { store?: PersistentStore; getRoomManager?: () => RoomManager | undefined }
): ReturnType<typeof express> {
  const app = express();
  const store = options?.store ?? new PersistentStore();

  app.use(helmet());
  app.use(
    cors({
      origin: env.NODE_ENV === 'development' ? true : env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true
    })
  );
  app.use(express.json({ limit: '2mb' }));

  app.use(
    '/api',
    rateLimit({
      windowMs: 60_000,
      max: 240,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.get('/health', (_req: Request, res: Response) => {
    const body: ApiResponse<{ status: string; service: string; uptimeSec: number; maintenanceMode: boolean }> = {
      ok: true,
      data: {
        status: 'healthy',
        service: 'edu-racing-championship-api',
        uptimeSec: Math.round(process.uptime()),
        maintenanceMode: store.state.maintenanceMode
      },
      timestamp: new Date().toISOString()
    };
    res.json(body);
  });

  app.get('/ready', (_req: Request, res: Response) => {
    const dbConfigured = Boolean(env.DATABASE_URL || env.SUPABASE_URL);
    const body: ApiResponse<{
      ready: boolean;
      databaseConfigured: boolean;
      persistentLocalStore: boolean;
      aiConfigured: boolean;
    }> = {
      ok: true,
      data: {
        ready: true,
        databaseConfigured: dbConfigured,
        persistentLocalStore: true,
        aiConfigured: Boolean(env.GEMINI_API_KEY)
      },
      timestamp: new Date().toISOString()
    };
    res.json(body);
  });

  app.get('/api/v1/catalog/vehicles', (_req: Request, res: Response) => {
    res.json({ ok: true, data: VEHICLES, timestamp: new Date().toISOString() });
  });

  app.get('/api/v1/catalog/tracks', (_req: Request, res: Response) => {
    res.json({ ok: true, data: TRACKS, timestamp: new Date().toISOString() });
  });

  app.get('/api/v1/rooms/public', (_req: Request, res: Response) => {
    res.json({
      ok: true,
      data: options?.getRoomManager?.()?.getPublicRooms() ?? [],
      timestamp: new Date().toISOString()
    });
  });

  app.use('/api/v1/auth', createAuthRouter(store, env));
  app.use('/api/v1', createCurriculumRouter(store, env));
  app.use('/api/v1/teacher', createTeacherRouter(store, env));
  app.use('/api/v1/admin', (req, res, next) => {
    const rm = options?.getRoomManager?.();
    if (!rm) {
      res.status(503).json({ ok: false, error: { code: 'NOT_READY', message: 'Realtime manager unavailable.' }, timestamp: new Date().toISOString() });
      return;
    }
    return createAdminRouter(store, env, rm)(req, res, next);
  });

  // Serve built SPA in production single-container deployments (Dockerfile / Render / Railway)
  const webDist = resolve(process.cwd(), '../web/dist');
  const rootWebDist = resolve(process.cwd(), 'apps/web/dist');
  const staticDir = existsSync(webDist) ? webDist : existsSync(rootWebDist) ? rootWebDist : null;
  if (env.NODE_ENV === 'production' && staticDir) {
    app.use(express.static(staticDir));
    app.get(/^(?!\/api|\/health|\/ready|\/socket\.io).*/, (_req: Request, res: Response) => {
      res.sendFile(resolve(staticDir, 'index.html'));
    });
  }

  app.use((_req: Request, res: Response) => {
    const body: ApiResponse<never> = {
      ok: false,
      error: {
        code: 'NOT_FOUND',
        message: 'Requested endpoint was not found.'
      },
      timestamp: new Date().toISOString()
    };
    res.status(404).json(body);
  });

  app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
    console.error('[API_ERROR]', err.message);
    const body: ApiResponse<never> = {
      ok: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: 'An unexpected server error occurred.'
      },
      timestamp: new Date().toISOString()
    };
    res.status(500).json(body);
  });

  return app;
}
