import type { NextFunction, Request, Response } from 'express';
import type { ApiResponse, UserRole } from '@edu-racing/shared';
import { verifySessionToken, type SessionClaims } from '../auth/cryptoAuth.js';
import type { ServerEnv } from '../config/env.js';

export interface AuthenticatedRequest extends Request {
  user?: SessionClaims;
}

function sendAuthError(res: Response, status: number, code: string, message: string): void {
  const body: ApiResponse<never> = {
    ok: false,
    error: { code, message },
    timestamp: new Date().toISOString()
  };
  res.status(status).json(body);
}

export function extractBearerToken(req: Request): string | null {
  const header = req.headers.authorization;
  if (!header || !header.startsWith('Bearer ')) return null;
  return header.slice(7).trim() || null;
}

export function optionalAuth(env: ServerEnv) {
  return (req: AuthenticatedRequest, _res: Response, next: NextFunction): void => {
    const token = extractBearerToken(req);
    if (token) {
      const claims = verifySessionToken(token, env.JWT_SECRET);
      if (claims) {
        req.user = claims;
      }
    }
    next();
  };
}

export function requireAuth(env: ServerEnv) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    const token = extractBearerToken(req);
    if (!token) {
      sendAuthError(res, 401, 'UNAUTHORIZED', 'Authentication token is required.');
      return;
    }
    const claims = verifySessionToken(token, env.JWT_SECRET);
    if (!claims) {
      sendAuthError(res, 401, 'SESSION_EXPIRED', 'Session is invalid or expired.');
      return;
    }
    req.user = claims;
    next();
  };
}

export function requireRole(...roles: UserRole[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      sendAuthError(res, 401, 'UNAUTHORIZED', 'Authentication required.');
      return;
    }
    if (!roles.includes(req.user.role)) {
      sendAuthError(res, 403, 'FORBIDDEN', 'You do not have permission for this action.');
      return;
    }
    next();
  };
}
