import { createHmac, timingSafeEqual } from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { config } from './config.js';

export interface AuthUser { id: string; email: string; role: 'employee' | 'hr_admin' | 'super_admin'; }
export interface AuthenticatedRequest extends Request { user?: AuthUser; }

export function requireAuth(req: AuthenticatedRequest, res: Response, next: NextFunction) {
  try {
    const value = req.header('authorization'); if (!value?.startsWith('Bearer ')) return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Bearer token required' } });
    const token = value.slice(7); const [header, payload, signature] = token.split('.'); if (!header || !payload || !signature) throw new Error('Malformed token');
    const expected = createHmac('sha256', config.JWT_ACCESS_SECRET).update(`${header}.${payload}`).digest(); const actual = Buffer.from(signature, 'base64url');
    if (actual.length !== expected.length || !timingSafeEqual(actual, expected)) throw new Error('Invalid token');
    const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as { sub?: string; id?: string; email: string; role: AuthUser['role']; type: string; exp: number };
    if (claims.type !== 'access' || claims.exp <= Math.floor(Date.now() / 1000)) throw new Error('Expired token');
    const userId = claims.sub || claims.id;
    if (!userId) throw new Error('Token subject missing');
    req.user = { id: userId, email: claims.email, role: claims.role }; return next();
  } catch { return res.status(401).json({ error: { code: 'UNAUTHORIZED', message: 'Access token is invalid or expired' } }); }
}

export function requireAdmin(req: AuthenticatedRequest, res: Response, next: NextFunction) { if (req.user?.role !== 'hr_admin' && req.user?.role !== 'super_admin') return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Admin permission required' } }); return next(); }
