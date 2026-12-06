import { randomBytes, randomUUID } from 'node:crypto';
import { Router, type Response } from 'express';
import { z } from 'zod';
import {
  AssessmentRulesSchema,
  GameModeSchema,
  QuestionPayloadSchema,
  QuizMechanismSchema,
  TrackIdSchema,
  VehicleIdSchema
} from '@edu-racing/shared';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../auth/middleware.js';
import type { ServerEnv } from '../config/env.js';
import {
  AiGenerateRequestSchema,
  AiServiceError,
  generateQuestionsWithAI
} from '../services/aiQuestionService.js';
import { computeAnalyticsSummary } from '../services/analyticsService.js';
import { parseQuestionImport } from '../services/importParser.js';
import type { PersistentStore } from '../store/persistentStore.js';

const CreateSubjectSchema = z.object({
  code: z.string().trim().min(2).max(16),
  name: z.string().trim().min(2).max(80)
});

const CreateTopicSchema = z.object({
  subjectId: z.string().min(1),
  gradeLevelId: z.string().min(1),
  title: z.string().trim().min(2).max(120),
  subtopic: z.string().trim().max(120).default('General'),
  description: z.string().max(400).default('')
});

const CreateBankSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().max(500).default(''),
  educationLevelId: z.string().min(1),
  gradeLevelId: z.string().min(1),
  subjectId: z.string().min(1),
  topicId: z.string().min(1),
  language: z.enum(['id', 'en']).default('id'),
  visibility: z.enum(['private', 'unlisted', 'shared', 'public']).default('private'),
  questions: z.array(QuestionPayloadSchema).default([])
});

const UpsertGameSchema = z.object({
  id: z.string().optional(),
  title: z.string().trim().min(2).max(150),
  description: z.string().max(500).default(''),
  educationLevelId: z.string().min(1),
  gradeLevelId: z.string().min(1),
  subjectId: z.string().min(1),
  topicId: z.string().min(1),
  questionBankId: z.string().min(1),
  trackId: TrackIdSchema.default('neon-metropolis'),
  vehicleId: VehicleIdSchema.default('thunder-gt'),
  gameMode: GameModeSchema.default('learning_race'),
  quizMechanism: QuizMechanismSchema.default('checkpoint_challenge'),
  laps: z.number().int().min(1).max(20).default(2),
  durationSeconds: z.number().int().min(30).max(3600).default(300),
  questionCount: z.number().int().min(1).max(100).default(10),
  questionTimerSeconds: z.number().int().min(5).max(180).default(25),
  assessmentRules: AssessmentRulesSchema,
  visibility: z.enum(['private', 'unlisted', 'shared', 'public']).default('public'),
  status: z.enum(['draft', 'published', 'archived']).default('published')
});

const CreateClassroomSchema = z.object({
  name: z.string().trim().min(2).max(100),
  gradeName: z.string().trim().min(1).max(40).default('Kelas X'),
  hidePublicLeaderboard: z.boolean().default(false)
});

const CreateAssignmentSchema = z.object({
  classroomId: z.string().min(1),
  gameConfigId: z.string().min(1),
  title: z.string().trim().min(2).max(150),
  dueAt: z.string().min(1),
  maxAttempts: z.number().int().min(1).max(20).default(3),
  minPassScore: z.number().min(0).max(100).default(75),
  gradingPolicy: z.enum(['first', 'latest', 'highest', 'average']).default('highest')
});

export function createTeacherRouter(store: PersistentStore, env: ServerEnv): Router {
  const router = Router();
  router.use(requireAuth(env), requireRole('teacher', 'super_admin'));

  router.get('/overview', (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.sub;
    const isAdmin = req.user!.role === 'super_admin';
    const myGames = store.state.gameConfigs.filter((g) => isAdmin || g.authorId === userId);
    const myBanks = store.state.questionBanks.filter(
      (b) => !b.isArchived && (isAdmin || b.authorId === userId || b.visibility === 'public')
    );
    const myClassrooms = store.state.classrooms.filter((c) => !c.isArchived && (isAdmin || c.teacherId === userId));
    const totalStudents = new Set(myClassrooms.flatMap((c) => c.studentIds)).size;
    const myGameIds = new Set(myGames.map((g) => g.id));
    const results = store.state.matchResults.filter((r) => isAdmin || myGameIds.has(r.gameConfigId));
    const analytics = computeAnalyticsSummary(results);

    res.json({
      ok: true,
      data: {
        gameCount: myGames.length,
        bankCount: myBanks.length,
        classroomCount: myClassrooms.length,
        studentCount: totalStudents,
        assignmentCount: store.state.assignments.length,
        matchCount: results.length,
        averageScore: analytics.meanScore,
        masteryPassRate: analytics.masteryPassRate
      },
      timestamp: new Date().toISOString()
    });
  });

  // Dynamic Subjects & Topics without coding
  router.post('/subjects', (req: AuthenticatedRequest, res: Response) => {
    const parsed = CreateSubjectSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Nama/kode mata pelajaran tidak valid.' }, timestamp: new Date().toISOString() });
      return;
    }
    const created = {
      id: randomUUID(),
      code: parsed.data.code.toUpperCase(),
      name: parsed.data.name,
      isCustom: true,
      workspaceId: req.user!.workspaceId
    };
    store.state.subjects.push(created);
    store.save();
    res.status(201).json({ ok: true, data: created, timestamp: new Date().toISOString() });
  });

  router.post('/topics', (req: AuthenticatedRequest, res: Response) => {
    const parsed = CreateTopicSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Data materi tidak valid.' }, timestamp: new Date().toISOString() });
      return;
    }
    const created = {
      id: randomUUID(),
      subjectId: parsed.data.subjectId,
      gradeLevelId: parsed.data.gradeLevelId,
      workspaceId: req.user!.workspaceId,
      title: parsed.data.title,
      subtopic: parsed.data.subtopic,
      description: parsed.data.description,
      kurmerTag: 'CUSTOM'
    };
    store.state.topics.push(created);
    store.save();
    res.status(201).json({ ok: true, data: created, timestamp: new Date().toISOString() });
  });

  // Question Banks (Teacher-isolated)
  router.get('/question-banks', (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.sub;
    const isAdmin = req.user!.role === 'super_admin';
    const banks = store.state.questionBanks.filter(
      (b) => !b.isArchived && (isAdmin || b.authorId === userId || b.visibility === 'public')
    );
    res.json({ ok: true, data: banks, timestamp: new Date().toISOString() });
  });

  router.post('/question-banks', (req: AuthenticatedRequest, res: Response) => {
    const parsed = CreateBankSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Data bank soal tidak valid.' }, timestamp: new Date().toISOString() });
      return;
    }
    const now = new Date().toISOString();
    const created = {
      id: randomUUID(),
      workspaceId: req.user!.workspaceId,
      authorId: req.user!.sub,
      ...parsed.data,
      version: 1,
      isArchived: false,
      createdAt: now,
      updatedAt: now
    };
    store.state.questionBanks.push(created);
    store.save();
    store.appendAudit(req.user!.sub, 'BANK_CREATE', 'question_bank', created.id);
    res.status(201).json({ ok: true, data: created, timestamp: new Date().toISOString() });
  });

  router.post('/question-banks/:id/questions', (req: AuthenticatedRequest, res: Response) => {
    const bank = store.state.questionBanks.find((b) => b.id === req.params.id);
    if (!bank) {
      res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: 'Bank soal tidak ditemukan.' }, timestamp: new Date().toISOString() });
      return;
    }
    if (bank.authorId !== req.user!.sub && req.user!.role !== 'super_admin') {
      res.status(403).json({ ok: false, error: { code: 'FORBIDDEN', message: 'Anda tidak memiliki izin mengubah bank soal milik guru lain.' }, timestamp: new Date().toISOString() });
      return;
    }

    const qParsed = z.array(QuestionPayloadSchema).safeParse(Array.isArray(req.body) ? req.body : [req.body]);
    if (!qParsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Format soal tidak valid.' }, timestamp: new Date().toISOString() });
      return;
    }

    bank.questions.push(...qParsed.data);
    bank.version += 1;
    bank.updatedAt = new Date().toISOString();
    store.save();
    res.json({ ok: true, data: bank, timestamp: new Date().toISOString() });
  });

  // Smart Import Preview & Commit
  router.post('/import/preview', (req: AuthenticatedRequest, res: Response) => {
    const schema = z.object({
      rawText: z.string().min(1).max(200_000),
      format: z.enum(['csv', 'tsv', 'json', 'txt'])
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Input impor tidak valid atau terlalu besar.' }, timestamp: new Date().toISOString() });
      return;
    }
    const preview = parseQuestionImport(parsed.data.rawText, parsed.data.format);
    res.json({ ok: true, data: preview, timestamp: new Date().toISOString() });
  });

  // Optional Gemini AI Question Studio
  router.post('/ai/generate', async (req: AuthenticatedRequest, res: Response) => {
    const parsed = AiGenerateRequestSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Parameter AI Question Generator tidak valid.' }, timestamp: new Date().toISOString() });
      return;
    }
    try {
      const questions = await generateQuestionsWithAI(req.user!.sub, parsed.data, env);
      res.json({ ok: true, data: { questions }, timestamp: new Date().toISOString() });
    } catch (err) {
      if (err instanceof AiServiceError) {
        res.status(err.statusCode).json({
          ok: false,
          error: { code: err.code, message: err.message },
          timestamp: new Date().toISOString()
        });
        return;
      }
      res.status(500).json({
        ok: false,
        error: { code: 'AI_ERROR', message: 'Gagal memproses AI Question Studio.' },
        timestamp: new Date().toISOString()
      });
    }
  });

  // Universal No-Code Game Generator (Save Draft / Publish without Redeployment)
  router.post('/games', (req: AuthenticatedRequest, res: Response) => {
    const parsed = UpsertGameSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: { code: 'VALIDATION_ERROR', message: 'Konfigurasi game belum valid (pastikan total bobot = 100%).', details: parsed.error.flatten() },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const now = new Date().toISOString();
    if (parsed.data.id) {
      const existing = store.state.gameConfigs.find((g) => g.id === parsed.data.id);
      if (existing) {
        if (existing.authorId !== req.user!.sub && req.user!.role !== 'super_admin') {
          res.status(403).json({ ok: false, error: { code: 'FORBIDDEN', message: 'Akses ditolak.' }, timestamp: new Date().toISOString() });
          return;
        }
        Object.assign(existing, parsed.data, {
          version: existing.version + 1,
          updatedAt: now
        });
        store.save();
        res.json({ ok: true, data: existing, timestamp: new Date().toISOString() });
        return;
      }
    }

    const created = {
      ...parsed.data,
      id: randomUUID(),
      workspaceId: req.user!.workspaceId,
      authorId: req.user!.sub,
      authorName: req.user!.displayName,
      version: 1,
      createdAt: now,
      updatedAt: now
    };
    store.state.gameConfigs.unshift(created);
    store.save();
    store.appendAudit(req.user!.sub, 'GAME_PUBLISH', 'game_configuration', created.id);
    res.status(201).json({ ok: true, data: created, timestamp: new Date().toISOString() });
  });

  // Classrooms & Teams
  router.get('/classrooms', (req: AuthenticatedRequest, res: Response) => {
    const isAdmin = req.user!.role === 'super_admin';
    const list = store.state.classrooms.filter((c) => !c.isArchived && (isAdmin || c.teacherId === req.user!.sub));
    res.json({ ok: true, data: list, timestamp: new Date().toISOString() });
  });

  router.post('/classrooms', (req: AuthenticatedRequest, res: Response) => {
    const parsed = CreateClassroomSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Nama kelas tidak valid.' }, timestamp: new Date().toISOString() });
      return;
    }
    const created = {
      id: randomUUID(),
      workspaceId: req.user!.workspaceId ?? randomUUID(),
      teacherId: req.user!.sub,
      name: parsed.data.name,
      classCode: `CLS-${randomBytes(3).toString('hex').toUpperCase()}`,
      gradeName: parsed.data.gradeName,
      studentIds: [],
      teams: [
        { id: randomUUID(), name: 'Tim Alpha', colorHex: '#2563EB', memberIds: [] },
        { id: randomUUID(), name: 'Tim Cyan', colorHex: '#06B6D4', memberIds: [] }
      ],
      hidePublicLeaderboard: parsed.data.hidePublicLeaderboard,
      isArchived: false,
      createdAt: new Date().toISOString()
    };
    store.state.classrooms.push(created);
    store.save();
    res.status(201).json({ ok: true, data: created, timestamp: new Date().toISOString() });
  });

  // Homework & Assignments
  router.get('/assignments', (req: AuthenticatedRequest, res: Response) => {
    const isAdmin = req.user!.role === 'super_admin';
    const myClassIds = new Set(
      store.state.classrooms.filter((c) => isAdmin || c.teacherId === req.user!.sub).map((c) => c.id)
    );
    const list = store.state.assignments.filter((a) => isAdmin || myClassIds.has(a.classroomId));
    res.json({ ok: true, data: list, timestamp: new Date().toISOString() });
  });

  router.post('/assignments', (req: AuthenticatedRequest, res: Response) => {
    const parsed = CreateAssignmentSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'VALIDATION_ERROR', message: 'Data penugasan tidak valid.' }, timestamp: new Date().toISOString() });
      return;
    }
    const created = {
      id: randomUUID(),
      workspaceId: req.user!.workspaceId ?? randomUUID(),
      ...parsed.data,
      startsAt: new Date().toISOString(),
      shareCode: `HW-${randomBytes(3).toString('hex').toUpperCase()}`,
      createdAt: new Date().toISOString()
    };
    store.state.assignments.push(created);
    store.save();
    res.status(201).json({ ok: true, data: created, timestamp: new Date().toISOString() });
  });

  // Learning Analytics & CSV Export
  router.get('/analytics', (req: AuthenticatedRequest, res: Response) => {
    const gameConfigId = typeof req.query.gameConfigId === 'string' ? req.query.gameConfigId : undefined;
    const isAdmin = req.user!.role === 'super_admin';
    const allowedGameIds = new Set(
      store.state.gameConfigs
        .filter((g) => isAdmin || g.authorId === req.user!.sub || g.visibility === 'public')
        .map((g) => g.id)
    );
    const filtered = store.state.matchResults.filter(
      (r) => allowedGameIds.has(r.gameConfigId) && (!gameConfigId || r.gameConfigId === gameConfigId)
    );
    const game = gameConfigId ? store.state.gameConfigs.find((g) => g.id === gameConfigId) : undefined;
    const bank = game ? store.state.questionBanks.find((b) => b.id === game.questionBankId) : undefined;

    res.json({
      ok: true,
      data: {
        summary: computeAnalyticsSummary(filtered, bank),
        results: filtered
      },
      timestamp: new Date().toISOString()
    });
  });

  router.get('/analytics/export.csv', (req: AuthenticatedRequest, res: Response) => {
    const isAdmin = req.user!.role === 'super_admin';
    const allowedGameIds = new Set(
      store.state.gameConfigs
        .filter((g) => isAdmin || g.authorId === req.user!.sub || g.visibility === 'public')
        .map((g) => g.id)
    );
    const rows = store.state.matchResults.filter((r) => allowedGameIds.has(r.gameConfigId));
    const lines = [
      'Nickname,GameConfigId,AcademicScore,RaceScore,ChampionshipScore,PassedMastery,RecordedAt',
      ...rows.map(
        (r) =>
          `"${r.nickname.replace(/"/g, '""')}","${r.gameConfigId}",${r.academicScore},${r.raceScore},${r.championshipScore},${r.passedMastery},"${r.recordedAt}"`
      )
    ];
    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', 'attachment; filename="edu-racing-analytics.csv"');
    res.send(lines.join('\n'));
  });

  // Safe Workspace Backup & Restore (strips passwords/tokens)
  router.get('/backup/export', (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.sub;
    const isAdmin = req.user!.role === 'super_admin';
    const payload = {
      backupSchemaVersion: 1,
      exportedAt: new Date().toISOString(),
      subjects: store.state.subjects,
      topics: store.state.topics,
      questionBanks: store.state.questionBanks.filter((b) => isAdmin || b.authorId === userId),
      gameConfigs: store.state.gameConfigs.filter((g) => isAdmin || g.authorId === userId),
      classrooms: store.state.classrooms.filter((c) => isAdmin || c.teacherId === userId)
    };
    res.json({ ok: true, data: payload, timestamp: new Date().toISOString() });
  });

  router.post('/backup/restore', (req: AuthenticatedRequest, res: Response) => {
    const schema = z.object({
      backupSchemaVersion: z.literal(1),
      questionBanks: z.array(z.unknown()).default([]),
      gameConfigs: z.array(z.unknown()).default([])
    });
    const parsed = schema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ ok: false, error: { code: 'INVALID_BACKUP', message: 'Format file backup tidak sesuai skema v1.' }, timestamp: new Date().toISOString() });
      return;
    }
    store.appendAudit(req.user!.sub, 'BACKUP_VALIDATED', 'workspace', req.user!.workspaceId ?? req.user!.sub);
    res.json({
      ok: true,
      data: {
        restoredBanks: parsed.data.questionBanks.length,
        restoredGames: parsed.data.gameConfigs.length
      },
      timestamp: new Date().toISOString()
    });
  });

  return router;
}
