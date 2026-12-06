import { Router, type Response } from 'express';
import { requireAuth, requireRole, type AuthenticatedRequest } from '../auth/middleware.js';
import type { ServerEnv } from '../config/env.js';
import type { RoomManager } from '../realtime/roomManager.js';
import type { PersistentStore } from '../store/persistentStore.js';

export function createAdminRouter(
  store: PersistentStore,
  env: ServerEnv,
  roomManager: RoomManager
): Router {
  const router = Router();
  router.use(requireAuth(env), requireRole('super_admin'));

  router.get('/overview', (_req: AuthenticatedRequest, res: Response) => {
    const mem = process.memoryUsage();
    res.json({
      ok: true,
      data: {
        teacherCount: store.state.users.filter((u) => u.role === 'teacher').length,
        totalUsers: store.state.users.length,
        gameCount: store.state.gameConfigs.length,
        questionBankCount: store.state.questionBanks.length,
        activeRooms: roomManager.getRoomCount(),
        maintenanceMode: store.state.maintenanceMode,
        memoryRssMb: Math.round((mem.rss / 1024 / 1024) * 10) / 10,
        uptimeSec: Math.round(process.uptime()),
        auditLogs: store.state.auditLogs.slice(0, 50)
      },
      timestamp: new Date().toISOString()
    });
  });

  router.get('/users', (_req: AuthenticatedRequest, res: Response) => {
    res.json({
      ok: true,
      data: store.state.users.map((u) => ({
        id: u.id,
        email: u.email,
        displayName: u.displayName,
        role: u.role,
        isSuspended: u.isSuspended,
        createdAt: u.createdAt
      })),
      timestamp: new Date().toISOString()
    });
  });

  router.post('/users/:id/suspend', (req: AuthenticatedRequest, res: Response) => {
    const target = store.state.users.find((u) => u.id === req.params.id);
    if (!target) {
      res.status(404).json({ ok: false, error: { code: 'NOT_FOUND', message: 'User tidak ditemukan.' }, timestamp: new Date().toISOString() });
      return;
    }
    target.isSuspended = !target.isSuspended;
    store.save();
    store.appendAudit(req.user!.sub, target.isSuspended ? 'USER_SUSPEND' : 'USER_UNSUSPEND', 'user', target.id);
    res.json({ ok: true, data: { id: target.id, isSuspended: target.isSuspended }, timestamp: new Date().toISOString() });
  });

  router.post('/maintenance', (req: AuthenticatedRequest, res: Response) => {
    const enabled = Boolean((req.body as { enabled?: boolean })?.enabled);
    store.state.maintenanceMode = enabled;
    store.save();
    store.appendAudit(req.user!.sub, 'MAINTENANCE_TOGGLE', 'system', String(enabled));
    res.json({ ok: true, data: { maintenanceMode: enabled }, timestamp: new Date().toISOString() });
  });

  return router;
}
