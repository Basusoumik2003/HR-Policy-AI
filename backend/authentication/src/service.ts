import { config } from './config.js';
import { createAccessToken, createRefreshToken, hashPassword, hashRefreshToken, verifyPassword, verifyToken } from './security.js';
import { consumeRefreshToken, createUser, findUserByEmail, findUserById, revokeRefreshToken, saveRefreshToken, updateLastLogin } from './repository.js';
import type { AuthTokens, AuthUser, UserRole } from './types.js';

export class AuthError extends Error {
  constructor(public readonly code: string, message: string, public readonly status = 400) { super(message); }
}

function normalizeEmail(email: string) { return email.trim().toLowerCase(); }

function issueTokens(user: AuthUser): AuthTokens {
  const accessToken = createAccessToken(user);
  const refreshToken = createRefreshToken(user);
  return { accessToken, refreshToken, expiresIn: config.ACCESS_TOKEN_TTL_SECONDS };
}

async function persistRefreshToken(userId: string, refreshToken: string) {
  const expiresAt = new Date(Date.now() + config.REFRESH_TOKEN_TTL_DAYS * 86400000);
  await saveRefreshToken(userId, hashRefreshToken(refreshToken), expiresAt);
}

export async function register(input: { email: string; password: string; name: string; role?: UserRole }) {
  const email = normalizeEmail(input.email);
  if (await findUserByEmail(email)) throw new AuthError('EMAIL_IN_USE', 'An account with this email already exists', 409);
  const user = await createUser({ email, name: input.name.trim(), passwordHash: await hashPassword(input.password), role: 'employee' });
  const tokens = issueTokens(user);
  await persistRefreshToken(user.id, tokens.refreshToken);
  return { user, tokens };
}

export async function login(input: { email: string; password: string }) {
  const userRow = await findUserByEmail(normalizeEmail(input.email));
  if (!userRow || !(await verifyPassword(input.password, userRow.password_hash))) throw new AuthError('INVALID_CREDENTIALS', 'Invalid email or password', 401);
  if (userRow.status !== 'active') throw new AuthError('ACCOUNT_INACTIVE', 'This account is inactive', 403);
  await updateLastLogin(userRow.id);
  const user = await findUserById(userRow.id);
  if (!user) throw new AuthError('USER_NOT_FOUND', 'User account was not found', 404);
  const tokens = issueTokens(user);
  await persistRefreshToken(user.id, tokens.refreshToken);
  return { user, tokens };
}

export async function refresh(refreshToken: string) {
  let claims;
  try { claims = verifyToken(refreshToken, config.JWT_REFRESH_SECRET, 'refresh'); } catch { throw new AuthError('INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired', 401); }
  const userId = await consumeRefreshToken(hashRefreshToken(refreshToken));
  if (!userId || userId !== claims.sub) throw new AuthError('INVALID_REFRESH_TOKEN', 'Refresh token is invalid or expired', 401);
  const user = await findUserById(userId);
  if (!user || user.status !== 'active') throw new AuthError('ACCOUNT_INACTIVE', 'This account is inactive', 403);
  const tokens = issueTokens(user);
  await persistRefreshToken(user.id, tokens.refreshToken);
  return { user, tokens };
}

export async function logout(refreshToken: string) { await revokeRefreshToken(hashRefreshToken(refreshToken)); }
