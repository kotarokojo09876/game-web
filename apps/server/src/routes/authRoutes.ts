import { randomUUID } from 'node:crypto';
import { Router, type Response } from 'express';
import { z } from 'zod';
import type { ApiResponse } from '@edu-racing/shared';
import { hashPassword, signSessionToken, verifyPassword } from '../auth/cryptoAuth.js';
import { requireAuth, type AuthenticatedRequest } from '../auth/middleware.js';
import type { ServerEnv } from '../config/env.js';
import type { PersistentStore } from '../store/persistentStore.js';

const LoginSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6)
});

const RegisterSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6).max(100),
  displayName: z.string().trim().min(2).max(80),
  role: z.enum(['teacher', 'student']).default('student')
});

export function createAuthRouter(store: PersistentStore, env: ServerEnv): Router {
  const router = Router();

  router.post('/login', (req, res: Response) => {
    const parsed = LoginSchema.safeParse(req.body);
    if (!parsed.success) {
      const body: ApiResponse<never> = {
        ok: false,
        error: { code: 'VALIDATION_ERROR', message: 'Invalid email or password format.' },
        timestamp: new Date().toISOString()
      };
      res.status(400).json(body);
      return;
    }

    const emailNorm = parsed.data.email.trim().toLowerCase();
    const user = store.state.users.find((u) => u.email.toLowerCase() === emailNorm);
    if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
      const body: ApiResponse<never> = {
        ok: false,
        error: { code: 'INVALID_CREDENTIALS', message: 'Email atau password tidak sesuai.' },
        timestamp: new Date().toISOString()
      };
      res.status(401).json(body);
      return;
    }

    if (user.isSuspended) {
      const body: ApiResponse<never> = {
        ok: false,
        error: { code: 'ACCOUNT_SUSPENDED', message: 'Akun Anda sedang ditangguhkan oleh administrator.' },
        timestamp: new Date().toISOString()
      };
      res.status(403).json(body);
      return;
    }

    const token = signSessionToken(
      {
        sub: user.id,
        role: user.role,
        displayName: user.displayName,
        workspaceId: user.workspaceId
      },
      env.JWT_SECRET,
      env.SESSION_TTL_SECONDS
    );

    store.appendAudit(user.id, 'AUTH_LOGIN', 'user', user.id);

    res.json({
      ok: true,
      data: {
        token,
        user: {
          id: user.id,
          email: user.email,
          displayName: user.displayName,
          role: user.role,
          workspaceId: user.workspaceId,
          coins: user.coins,
          xp: user.xp,
          unlockedAchievements: user.unlockedAchievements
        }
      },
      timestamp: new Date().toISOString()
    });
  });

  router.post('/register', (req, res: Response) => {
    const parsed = RegisterSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({
        ok: false,
        error: { code: 'VALIDATION_ERROR', message: 'Lengkapi email, nama, dan password minimal 6 karakter.' },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const emailNorm = parsed.data.email.trim().toLowerCase();
    if (store.state.users.some((u) => u.email.toLowerCase() === emailNorm)) {
      res.status(409).json({
        ok: false,
        error: { code: 'EMAIL_EXISTS', message: 'Email sudah terdaftar.' },
        timestamp: new Date().toISOString()
      });
      return;
    }

    const userId = randomUUID();
    const workspaceId = parsed.data.role === 'teacher' ? randomUUID() : null;
    const newUser = {
      id: userId,
      email: emailNorm,
      passwordHash: hashPassword(parsed.data.password),
      displayName: parsed.data.displayName,
      role: parsed.data.role,
      workspaceId,
      isSuspended: false,
      coins: 100,
      xp: 0,
      unlockedAchievements: [],
      createdAt: new Date().toISOString()
    };

    store.state.users.push(newUser);
    store.save();
    store.appendAudit(userId, 'AUTH_REGISTER', 'user', userId);

    const token = signSessionToken(
      {
        sub: newUser.id,
        role: newUser.role,
        displayName: newUser.displayName,
        workspaceId: newUser.workspaceId
      },
      env.JWT_SECRET,
      env.SESSION_TTL_SECONDS
    );

    res.status(201).json({
      ok: true,
      data: {
        token,
        user: {
          id: newUser.id,
          email: newUser.email,
          displayName: newUser.displayName,
          role: newUser.role,
          workspaceId: newUser.workspaceId,
          coins: newUser.coins,
          xp: newUser.xp,
          unlockedAchievements: newUser.unlockedAchievements
        }
      },
      timestamp: new Date().toISOString()
    });
  });

  router.get('/me', requireAuth(env), (req: AuthenticatedRequest, res: Response) => {
    const user = store.state.users.find((u) => u.id === req.user?.sub);
    if (!user) {
      res.status(404).json({
        ok: false,
        error: { code: 'NOT_FOUND', message: 'User not found.' },
        timestamp: new Date().toISOString()
      });
      return;
    }
    res.json({
      ok: true,
      data: {
        id: user.id,
        email: user.email,
        displayName: user.displayName,
        role: user.role,
        workspaceId: user.workspaceId,
        coins: user.coins,
        xp: user.xp,
        unlockedAchievements: user.unlockedAchievements
      },
      timestamp: new Date().toISOString()
    });
  });

  return router;
}
