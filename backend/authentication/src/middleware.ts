import type { NextFunction, Request, Response } from 'express';
import { config } from './config.js';
import { verifyToken } from './security.js';
import { findUserById } from './repository.js';
import type { AuthUser } from './types.js';

export interface AuthenticatedRequest extends Request { user?: AuthUser; }

export async function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const authorization = req.header('authorization');
    if (!authorization?.startsWith('Bearer ')) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Bearer token required' } });
    const claims = verifyToken(authorization.slice(7), config.JWT_ACCESS_SECRET, 'access');
    const user = await findUserById(claims.sub);
    if (!user || user.status !== 'active') return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'User is not active' } });
    req.user = user;
    return next();
  } catch { return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Access token is invalid or expired' } }); }
}

export function requireRole(...roles: AuthUser['role'][]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user || !roles.includes(req.user.role)) return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Insufficient role for this action' } });
    return next();
  };
}

export function requirePermission(permission: string) {
  return async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    if (!req.user) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Authentication required' } });
    if (req.user.role === 'super_admin') return next();
    try {
      const { query } = await import('./db.js');
      const result = await query<{ allowed: boolean }>(
        `SELECT EXISTS (
          SELECT 1 FROM rbac_role_permissions
          WHERE role = $1 AND permission_key = $2
        ) AS allowed`,
        [req.user.role, permission]
      );
      if (!result.rows[0]?.allowed) return res.status(403).json({ error: { code: 'FORBIDDEN', message: `Missing permission: ${permission}` } });
      return next();
    } catch (error) { return next(error); }
  };
}
