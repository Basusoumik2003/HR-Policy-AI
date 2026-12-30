import express from 'express';
import { ZodError } from 'zod';
import authRoutes from './routes.js';
import rbacRoutes from './rbac.routes.js';
import { config } from './config.js';

export const app = express();
app.disable('x-powered-by');
app.use(express.json({ limit: '32kb' }));
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', config.AUTH_CORS_ORIGIN);
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(204);
  return next();
});
app.get('/health', (_req, res) => res.json({ service: 'authentication', status: 'ok', timestamp: new Date().toISOString() }));
app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/rbac', rbacRoutes);
app.use((_req, res) => res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Route not found' } }));
app.use((error: unknown, _req: express.Request, res: express.Response, _next: express.NextFunction) => {
  if (error instanceof ZodError) return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Request data is invalid', details: error.flatten().fieldErrors } });
  if ((error as { code?: string })?.code === '23505') return res.status(409).json({ error: { code: 'ALREADY_EXISTS', message: 'A record with those values already exists' } });
  console.error(error);
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
});
