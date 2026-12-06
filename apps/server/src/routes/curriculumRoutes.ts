import { randomBytes, randomUUID } from 'node:crypto';
import { Router, type Response } from 'express';
import { z } from 'zod';
import {
  calculateAcademicScore,
  calculateChampionshipScore,
  evaluateAnswer,
  normalizeRaceScore,
  sanitizeQuestionForPlayer
} from '@edu-racing/question-engine';
import { optionalAuth, requireAuth, type AuthenticatedRequest } from '../auth/middleware.js';
import type { ServerEnv } from '../config/env.js';
import type { PersistentStore } from '../store/persistentStore.js';

const SoloSubmitSchema = z.object({
  gameConfigId: z.string().min(1),
  assignmentId: z.string().nullable().optional(),
  nickname: z.string().trim().min(1).max(60).default('Pemain Solo'),
  finishRank: z.number().int().min(1).nullable(),
  totalRacers: z.number().int().min(1).default(1),
  completionRatio: z.number().min(0).max(1).default(1),
  idempotencyKey: z.string().min(6).max(100),
  answers: z.array(
    z.object({
      questionId: z.string().uuid(),
      answer: z.unknown(),
      responseTimeMs: z.number().int().nonnegative().default(0)
    })
  )
});

const processedSoloKeys = new Set<string>();

export function createCurriculumRouter(store: PersistentStore, env: ServerEnv): Router {
  const router = Router();

  router.get('/curriculum/tree', (_req, res: Response) => {
    const state = store.state;
    res.json({
      ok: true,
      data: {
        educationLevels: state.educationLevels,
        gradeLevels: state.gradeLevels,
        subjects: state.subjects,
        topics: state.topics.map((t) => {
          const bank = state.questionBanks.find((b) => b.topicId === t.id && !b.isArchived);
          const game = state.gameConfigs.find((g) => g.topicId === t.id && g.status === 'published');
          return {
            ...t,
            questionBankId: bank?.id ?? null,
            questionCount: bank?.questions.length ?? 0,
            publishedGameId: game?.id ?? null,
            recommendedTrackId: game?.trackId ?? 'neon-metropolis'
          };
        })
      },
      timestamp: new Date().toISOString()
    });
  });

  // Automatically loads sanitized questions when student/teacher clicks a Grade or Topic
  router.get('/curriculum/play-questions', (req, res: Response) => {
    const gradeLevelId = typeof req.query.gradeLevelId === 'string' ? req.query.gradeLevelId : undefined;
    const topicId = typeof req.query.topicId === 'string' ? req.query.topicId : undefined;
    const gameConfigId = typeof req.query.gameConfigId === 'string' ? req.query.gameConfigId : undefined;
    const questionBankId = typeof req.query.questionBankId === 'string' ? req.query.questionBankId : undefined;

    let bank = questionBankId
      ? store.state.questionBanks.find((b) => b.id === questionBankId && !b.isArchived)
      : undefined;

    if (!bank && gameConfigId) {
      const game = store.state.gameConfigs.find((g) => g.id === gameConfigId);
      if (game) {
        bank = store.state.questionBanks.find((b) => b.id === game.questionBankId && !b.isArchived);
      }
    }

    if (!bank && topicId) {
      bank = store.state.questionBanks.find((b) => b.topicId === topicId && !b.isArchived);
    }

    if (!bank && gradeLevelId) {
      bank = store.state.questionBanks.find((b) => b.gradeLevelId === gradeLevelId && !b.isArchived);
    }

    if (!bank) {
      res.status(404).json({
        ok: false,
        error: { code: 'BANK_NOT_FOUND', message: 'Bank soal untuk kelas/materi ini belum tersedia.' },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const sanitized = bank.questions.map(sanitizeQuestionForPlayer);
    res.json({
      ok: true,
      data: {
        questionBankId: bank.id,
        title: bank.title,
        version: bank.version,
        questions: sanitized
      },
      timestamp: new Date().toISOString()
    });
  });

  // Public + Permitted Game Library
  router.get('/games', optionalAuth(env), (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user?.sub;
    const workspaceId = req.user?.workspaceId;
    const visible = store.state.gameConfigs.filter((g) => {
      if (g.visibility === 'public' && g.status === 'published') return true;
      if (userId && (g.authorId === userId || (workspaceId && g.workspaceId === workspaceId))) {
        return true;
      }
      return false;
    });

    res.json({
      ok: true,
      data: visible,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/games/:id', optionalAuth(env), (req: AuthenticatedRequest, res: Response) => {
    const game = store.state.gameConfigs.find((g) => g.id === req.params.id);
    if (!game) {
      res.status(404).json({
        ok: false,
        error: { code: 'GAME_NOT_FOUND', message: 'Konfigurasi game tidak ditemukan.' },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const isOwner = req.user && (game.authorId === req.user.sub || game.workspaceId === req.user.workspaceId);
    if (game.visibility === 'private' && !isOwner && req.user?.role !== 'super_admin') {
      res.status(403).json({
        ok: false,
        error: { code: 'FORBIDDEN', message: 'Game ini bersifat privat.' },
        timestamp: new Date().toISOString()
      });
      return;
    }

    res.json({ ok: true, data: game, timestamp: new Date().toISOString() });
  });

  // Server-side Solo & Homework answer evaluation + idempotent reward + certificate issuance
  router.post('/solo/submit', optionalAuth(env), (req: AuthenticatedRequest, res: Response) => {
    const parsed = SoloSubmitSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: { code: 'VALIDATION_ERROR', message: 'Format pengiriman hasil balapan tidak valid.' },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const { gameConfigId, assignmentId, nickname, finishRank, totalRacers, completionRatio, idempotencyKey, answers } =
      parsed.data;

    const game =
      store.state.gameConfigs.find((g) => g.id === gameConfigId) ??
      store.state.gameConfigs[0];
    const bank = store.state.questionBanks.find((b) => b.id === game?.questionBankId);
    if (!game || !bank) {
      res.status(404).json({
        ok: false,
        error: { code: 'NOT_FOUND', message: 'Materi/bank soal tidak ditemukan.' },
        timestamp: new Date().toISOString()
      });
      return;
    }

    // Server deadline & max-attempt validation for Homework mode
    if (assignmentId) {
      const assignment = store.state.assignments.find((a) => a.id === assignmentId);
      if (!assignment) {
        res.status(404).json({
          ok: false,
          error: { code: 'ASSIGNMENT_NOT_FOUND', message: 'Tugas tidak ditemukan.' },
          timestamp: new Date().toISOString()
        });
        return;
      }
      if (Date.now() > new Date(assignment.dueAt).getTime()) {
        res.status(400).json({
          ok: false,
          error: { code: 'DEADLINE_EXPIRED', message: 'Batas waktu pengumpulan tugas telah berakhir.' },
          timestamp: new Date().toISOString()
        });
        return;
      }
      const priorAttempts = store.state.matchResults.filter(
        (m) => m.assignmentId === assignmentId && (req.user ? m.userId === req.user.sub : m.nickname === nickname)
      ).length;
      if (priorAttempts >= assignment.maxAttempts) {
        res.status(400).json({
          ok: false,
          error: { code: 'MAX_ATTEMPTS_REACHED', message: 'Batas jumlah percobaan tugas telah habis.' },
          timestamp: new Date().toISOString()
        });
        return;
      }
    }

    // Evaluate answers against real answer keys on server
    const seenQ = new Set<string>();
    const evaluations = [];
    const feedbackList = [];
    let assignedWeight = 0;

    for (const item of answers) {
      if (seenQ.has(item.questionId)) continue;
      seenQ.add(item.questionId);
      const q = bank.questions.find((qq) => qq.id === item.questionId);
      if (!q) continue;
      assignedWeight += q.weight;
      const ev = evaluateAnswer(q, item.answer);
      evaluations.push({
        ...ev,
        responseTimeMs: item.responseTimeMs,
        submittedOptionId: typeof item.answer === 'string' ? item.answer : undefined
      });
      feedbackList.push({
        questionId: q.id,
        isCorrect: ev.isCorrect,
        creditRatio: ev.creditRatio,
        explanation: game.assessmentRules.showExplanation ? q.explanation : undefined
      });
    }

    const academicScore = calculateAcademicScore(evaluations, assignedWeight || 1);
    const raceScore = normalizeRaceScore(finishRank, totalRacers, completionRatio);
    const championshipScore = calculateChampionshipScore(academicScore, raceScore, game.assessmentRules);
    const passedMastery = academicScore >= game.assessmentRules.masteryThreshold;

    const alreadyProcessed = processedSoloKeys.has(idempotencyKey);
    processedSoloKeys.add(idempotencyKey);

    let certificateCode: string | null = null;
    if (!alreadyProcessed) {
      const resultId = randomUUID();
      const sessionId = randomUUID();
      store.state.matchResults.push({
        id: resultId,
        sessionId,
        assignmentId: assignmentId ?? null,
        gameConfigId: game.id,
        classroomId: null,
        userId: req.user?.sub ?? null,
        nickname: req.user?.displayName ?? nickname,
        teamId: null,
        academicScore,
        raceScore,
        championshipScore,
        finishRank,
        passedMastery,
        answers: evaluations.map((e) => ({
          questionId: e.questionId,
          isCorrect: e.isCorrect,
          creditRatio: e.creditRatio,
          earnedWeight: e.earnedWeight,
          maxWeight: e.maxWeight,
          responseTimeMs: e.responseTimeMs,
          submittedOptionId: e.submittedOptionId
        })),
        recordedAt: new Date().toISOString()
      });

      // Award coins, XP & achievements idempotently for logged-in user
      if (req.user) {
        const user = store.state.users.find((u) => u.id === req.user?.sub);
        if (user) {
          user.coins += passedMastery ? 60 : 25;
          user.xp += Math.round(academicScore + 20);
          if (!user.unlockedAchievements.includes('first-race')) {
            user.unlockedAchievements.push('first-race');
          }
          if (academicScore === 100 && !user.unlockedAchievements.includes('perfect-score')) {
            user.unlockedAchievements.push('perfect-score');
          }
          if (academicScore >= 90 && !user.unlockedAchievements.includes('grammar-champion')) {
            user.unlockedAchievements.push('grammar-champion');
          }
        }
      }

      // Auto-issue certificate only when mastery criteria is met
      if (passedMastery) {
        certificateCode = `ERC-${randomBytes(4).toString('hex').toUpperCase()}`;
        const subject = store.state.subjects.find((s) => s.id === game.subjectId)?.name ?? 'Bahasa Inggris';
        const topic = store.state.topics.find((t) => t.id === game.topicId)?.title ?? game.title;
        store.state.certificates.push({
          id: randomUUID(),
          certificateCode,
          userId: req.user?.sub ?? null,
          studentName: req.user?.displayName ?? nickname,
          schoolName: store.state.brandings[0]?.schoolName ?? 'SMA Merdeka Nusantara',
          teacherName: game.authorName,
          subjectName: subject,
          topicName: topic,
          competitionName: game.title,
          academicScore,
          championshipScore,
          issuedAt: new Date().toISOString()
        });
      }

      store.save();
    }

    res.json({
      ok: true,
      data: {
        academicScore,
        raceScore,
        championshipScore,
        passedMastery,
        certificateCode,
        feedback: feedbackList
      },
      timestamp: new Date().toISOString()
    });
  });

  // Public Student Assignments / Leaderboard / Certificate Verification
  router.get('/assignments/public', (_req, res: Response) => {
    res.json({
      ok: true,
      data: store.state.assignments,
      timestamp: new Date().toISOString()
    });
  });

  router.get('/leaderboard', (_req, res: Response) => {
    const top = [...store.state.matchResults]
      .sort((a, b) => b.championshipScore - a.championshipScore)
      .slice(0, 30)
      .map((r) => ({
        id: r.id,
        nickname: r.nickname,
        academicScore: r.academicScore,
        raceScore: r.raceScore,
        championshipScore: r.championshipScore,
        passedMastery: r.passedMastery,
        recordedAt: r.recordedAt
      }));
    res.json({ ok: true, data: top, timestamp: new Date().toISOString() });
  });

  router.get('/certificates/verify/:code', (req, res: Response) => {
    const cert = store.state.certificates.find(
      (c) => c.certificateCode.toUpperCase() === req.params.code?.toUpperCase()
    );
    if (!cert) {
      res.status(404).json({
        ok: false,
        error: { code: 'CERTIFICATE_NOT_FOUND', message: 'Kode sertifikat tidak ditemukan.' },
        timestamp: new Date().toISOString()
      });
      return;
    }
    res.json({ ok: true, data: cert, timestamp: new Date().toISOString() });
  });

  router.get('/student/summary', requireAuth(env), (req: AuthenticatedRequest, res: Response) => {
    const userId = req.user!.sub;
    const user = store.state.users.find((u) => u.id === userId);
    const myResults = store.state.matchResults.filter((r) => r.userId === userId);
    const myCertificates = store.state.certificates.filter((c) => c.userId === userId);
    res.json({
      ok: true,
      data: {
        profile: user
          ? {
              displayName: user.displayName,
              coins: user.coins,
              xp: user.xp,
              unlockedAchievements: user.unlockedAchievements
            }
          : null,
        results: myResults,
        certificates: myCertificates
      },
      timestamp: new Date().toISOString()
    });
  });

  return router;
}
