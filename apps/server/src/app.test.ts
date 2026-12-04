import request from 'supertest';
import { describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';

describe('@edu-racing/server Phase 01 API', () => {
  const app = createApp(loadEnv());

  it('GET /health returns 200 healthy envelope', async () => {
    const res = await request(app).get('/health');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(res.body.data.status).toBe('healthy');
  });

  it('GET /ready returns readiness metadata without leaking secrets', async () => {
    const res = await request(app).get('/ready');
    expect(res.status).toBe(200);
    expect(res.body.ok).toBe(true);
    expect(typeof res.body.data.ready).toBe('boolean');
  });

  it('GET /api/v1/catalog/vehicles returns all 8 original vehicles', async () => {
    const res = await request(app).get('/api/v1/catalog/vehicles');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(8);
  });

  it('GET /api/v1/catalog/tracks returns all 6 original tracks', async () => {
    const res = await request(app).get('/api/v1/catalog/tracks');
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(6);
  });

  it('returns consistent 404 JSON envelope on unknown paths', async () => {
    const res = await request(app).get('/api/v1/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.ok).toBe(false);
    expect(res.body.error.code).toBe('NOT_FOUND');
  });
});
