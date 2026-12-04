import cors from 'cors';
import express, { type NextFunction, type Request, type Response } from 'express';
import rateLimit from 'express-rate-limit';
import helmet from 'helmet';
import { TRACKS, VEHICLES, type ApiResponse } from '@edu-racing/shared';
import type { ServerEnv } from './config/env.js';

export function createApp(env: ServerEnv) {
  const app = express();

  app.use(helmet());
  app.use(
    cors({
      origin: env.CORS_ORIGIN.split(',').map((o) => o.trim()),
      credentials: true
    })
  );
  app.use(express.json({ limit: '1mb' }));

  app.use(
    '/api',
    rateLimit({
      windowMs: 60_000,
      max: 120,
      standardHeaders: true,
      legacyHeaders: false
    })
  );

  app.get('/health', (_req: Request, res: Response) => {
    const body: ApiResponse<{ status: string; service: string; uptimeSec: number }> = {
      ok: true,
      data: {
        status: 'healthy',
        service: 'edu-racing-championship-api',
        uptimeSec: Math.round(process.uptime())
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
      aiConfigured: boolean;
    }> = {
      ok: true,
      data: {
        ready: true,
        databaseConfigured: dbConfigured,
        aiConfigured: Boolean(env.GEMINI_API_KEY)
      },
      timestamp: new Date().toISOString()
    };
    res.json(body);
  });

  app.get('/api/v1/catalog/vehicles', (_req: Request, res: Response) => {
    const body: ApiResponse<typeof VEHICLES> = {
      ok: true,
      data: VEHICLES,
      timestamp: new Date().toISOString()
    };
    res.json(body);
  });

  app.get('/api/v1/catalog/tracks', (_req: Request, res: Response) => {
    const body: ApiResponse<typeof TRACKS> = {
      ok: true,
      data: TRACKS,
      timestamp: new Date().toISOString()
    };
    res.json(body);
  });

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
    // Never leak stack traces or secrets to clients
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
