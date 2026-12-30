import { Router } from 'express';
import { z } from 'zod';
import { AuthError, login, logout, refresh, register } from './service.js';
import { requireAuth, type AuthenticatedRequest } from './middleware.js';

const router = Router();
const credentials = z.object({ email: z.string().email().max(320), password: z.string().min(8).max(128) });
const registerSchema = credentials.extend({ name: z.string().trim().min(2).max(120) });
const refreshSchema = z.object({ refreshToken: z.string().min(20) });

function handleError(error: unknown, res: import('express').Response) {
  if (error instanceof z.ZodError) return res.status(422).json({ error: { code: 'VALIDATION_ERROR', message: 'Request data is invalid', details: error.flatten().fieldErrors } });
  if (error instanceof AuthError) return res.status(error.status).json({ error: { code: error.code, message: error.message } });
  console.error(error);
  return res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'An unexpected error occurred' } });
}

router.post('/register', async (req, res) => { try { return res.status(201).json(await register(registerSchema.parse(req.body))); } catch (error) { return handleError(error, res); } });
router.post('/login', async (req, res) => { try { return res.json(await login(credentials.parse(req.body))); } catch (error) { return handleError(error, res); } });
router.post('/refresh', async (req, res) => { try { return res.json(await refresh(refreshSchema.parse(req.body).refreshToken)); } catch (error) { return handleError(error, res); } });
router.post('/logout', async (req, res) => { try { const body = refreshSchema.parse(req.body); await logout(body.refreshToken); return res.status(204).send(); } catch (error) { return handleError(error, res); } });
router.get('/me', requireAuth, (req: AuthenticatedRequest, res) => res.json({ user: req.user }));

export default router;
