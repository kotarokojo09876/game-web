import { mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import request from 'supertest';
import { afterAll, describe, expect, it } from 'vitest';
import { createApp } from './app.js';
import { loadEnv } from './config/env.js';
import { PersistentStore } from './store/persistentStore.js';

describe('@edu-racing/server Full API, Kurmer Seeds, Security & Persistence', () => {
  const tempDir = mkdtempSync(join(tmpdir(), 'erc-test-'));
  const storePath = join(tempDir, 'store.json');
  const store = new PersistentStore(storePath);
  const env = loadEnv();
  const app = createApp(env, { store });

  afterAll(() => {
    rmSync(tempDir, { recursive: true, force: true });
  });

  it('GET /health and /ready return valid health metadata', async () => {
    const h = await request(app).get('/health');
    expect(h.status).toBe(200);
    expect(h.body.ok).toBe(true);
    const r = await request(app).get('/ready');
    expect(r.status).toBe(200);
    expect(r.body.data.persistentLocalStore).toBe(true);
  });

  it('serves all 8 vehicles and 6 tracks', async () => {
    const v = await request(app).get('/api/v1/catalog/vehicles');
    expect(v.status).toBe(200);
    expect(v.body.data).toHaveLength(8);
    const t = await request(app).get('/api/v1/catalog/tracks');
    expect(t.status).toBe(200);
    expect(t.body.data).toHaveLength(6);
  });

  it('serves full SMA English Kurmer 2025/2026 topics for Kelas X, XI, XII and strips answer keys', async () => {
    const treeRes = await request(app).get('/api/v1/curriculum/tree');
    expect(treeRes.status).toBe(200);
    const { gradeLevels, topics } = treeRes.body.data as {
      gradeLevels: Array<{ id: string; name: string }>;
      topics: Array<{ id: string; gradeLevelId: string; title: string; questionCount: number }>;
    };

    const gX = gradeLevels.find((g) => g.name === 'Kelas X')!;
    const gXI = gradeLevels.find((g) => g.name === 'Kelas XI')!;
    const gXII = gradeLevels.find((g) => g.name === 'Kelas XII')!;

    expect(topics.filter((t) => t.gradeLevelId === gX.id).length).toBeGreaterThanOrEqual(6);
    expect(topics.filter((t) => t.gradeLevelId === gXI.id).length).toBe(5);
    expect(topics.filter((t) => t.gradeLevelId === gXII.id).length).toBe(4);

    // Check automatic question loading for a Kelas XII topic & zero answer key leakage
    const hortatoryTopic = topics.find((t) => t.title.includes('Hortatory'))!;
    const playQRes = await request(app).get(`/api/v1/curriculum/play-questions?topicId=${hortatoryTopic.id}`);
    expect(playQRes.status).toBe(200);
    expect(playQRes.body.data.questions.length).toBeGreaterThanOrEqual(5);
    for (const q of playQRes.body.data.questions) {
      expect(q.correctAnswer).toBeUndefined();
      expect(q.explanation).toBeUndefined();
      for (const opt of q.options) {
        expect(opt.isCorrect).toBeUndefined();
      }
    }
  });

  it('enforces RBAC: blocks unauthenticated and student access to teacher/admin endpoints', async () => {
    const noAuth = await request(app).get('/api/v1/teacher/overview');
    expect(noAuth.status).toBe(401);

    const stuLogin = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'student@eduracing.local', password: 'Student123!' });
    expect(stuLogin.status).toBe(200);
    const stuToken = stuLogin.body.data.token as string;

    const stuOnTeacher = await request(app)
      .get('/api/v1/teacher/overview')
      .set('Authorization', `Bearer ${stuToken}`);
    expect(stuOnTeacher.status).toBe(403);
  });

  it('supports No-Redeployment game publishing, data persistence across store reload, and certificate verification', async () => {
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'teacher@eduracing.local', password: 'Teacher123!' });
    expect(login.status).toBe(200);
    const token = login.body.data.token as string;

    const createRes = await request(app)
      .post('/api/v1/teacher/games')
      .set('Authorization', `Bearer ${token}`)
      .send({
        title: 'Dynamic No-Redeploy Test Game',
        description: 'Persists without rebuild',
        educationLevelId: 'a0000000-0000-4000-8000-000000000005',
        gradeLevelId: 'b0000000-0000-4000-8000-000000000010',
        subjectId: 'c0000000-0000-4000-8000-000000000001',
        topicId: 'd0000000-0000-4000-8000-000000000001',
        questionBankId: 'e0000000-0000-4000-8000-000000000001',
        trackId: 'tropical-coast',
        vehicleId: 'neon-falcon',
        laps: 2,
        assessmentRules: {
          academicWeight: 70,
          raceWeight: 30,
          masteryThreshold: 75,
          randomizeQuestions: true,
          randomizeAnswers: true,
          showFeedback: true,
          showExplanation: true,
          equalPerformanceMode: true,
          academicOnlyMode: false
        },
        visibility: 'public',
        status: 'published'
      });
    expect(createRes.status).toBe(201);
    const createdGameId = createRes.body.data.id as string;

    // Reload PersistentStore from disk to verify persistence across server restarts
    const reloadedStore = new PersistentStore(storePath);
    const reloadedApp = createApp(env, { store: reloadedStore });
    const gamesRes = await request(reloadedApp).get('/api/v1/games');
    expect(gamesRes.status).toBe(200);
    expect(gamesRes.body.data.some((g: { id: string }) => g.id === createdGameId)).toBe(true);

    // Submit solo answers -> verify server scoring & certificate issuance
    const submitRes = await request(reloadedApp)
      .post('/api/v1/solo/submit')
      .send({
        gameConfigId: createdGameId,
        nickname: 'Tester Siswa',
        finishRank: 1,
        totalRacers: 4,
        completionRatio: 1,
        idempotencyKey: 'solo-test-key-001',
        answers: [
          { questionId: 'f0000000-0000-4000-8000-000000000001', answer: 'a', responseTimeMs: 1200 },
          { questionId: 'f0000000-0000-4000-8000-000000000002', answer: 'a', responseTimeMs: 1400 }
        ]
      });
    expect(submitRes.status).toBe(200);
    expect(submitRes.body.data.academicScore).toBe(100);
    expect(submitRes.body.data.passedMastery).toBe(true);
    const certCode = submitRes.body.data.certificateCode as string;
    expect(certCode).toMatch(/^ERC-/);

    const verifyCert = await request(reloadedApp).get(`/api/v1/certificates/verify/${certCode}`);
    expect(verifyCert.status).toBe(200);
    expect(verifyCert.body.data.studentName).toBe('Tester Siswa');
  });

  it('Smart Import flags missing keys without fabricating answers', async () => {
    const login = await request(app)
      .post('/api/v1/auth/login')
      .send({ email: 'teacher@eduracing.local', password: 'Teacher123!' });
    const token = login.body.data.token as string;

    const res = await request(app)
      .post('/api/v1/teacher/import/preview')
      .set('Authorization', `Bearer ${token}`)
      .send({
        format: 'csv',
        rawText: [
          'Valid question?,Opt1,Opt2,Opt3,Opt4,A,Good explanation,Grammar',
          'Missing key question?,Opt1,Opt2,Opt3,Opt4,,No key,Grammar'
        ].join('\n')
      });

    expect(res.status).toBe(200);
    expect(res.body.data.questions).toHaveLength(1);
    expect(res.body.data.issues.some((i: { severity: string }) => i.severity === 'error')).toBe(true);
  });
});
