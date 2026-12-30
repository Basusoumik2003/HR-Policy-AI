import { createHash, createHmac, randomBytes, scrypt as scryptCallback, timingSafeEqual } from 'node:crypto';
import { promisify } from 'node:util';
import { config } from './config.js';

const scrypt = promisify(scryptCallback);
const ACCESS = 'access';
const REFRESH = 'refresh';

function base64Url(value: string | Buffer): string {
  return Buffer.from(value).toString('base64url');
}

export async function hashPassword(password: string): Promise<string> {
  const salt = randomBytes(16).toString('hex');
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  return `scrypt:${salt}:${derivedKey.toString('hex')}`;
}

export async function verifyPassword(password: string, encoded: string): Promise<boolean> {
  const [algorithm, salt, key] = encoded.split(':');
  if (algorithm !== 'scrypt' || !salt || !key) return false;
  const derivedKey = (await scrypt(password, salt, 64)) as Buffer;
  const expected = Buffer.from(key, 'hex');
  return expected.length === derivedKey.length && timingSafeEqual(expected, derivedKey);
}

export interface TokenClaims { sub: string; email: string; role: string; type: typeof ACCESS | typeof REFRESH; exp: number; iat: number; }

export function signToken(input: Omit<TokenClaims, 'iat' | 'exp'>, ttlSeconds: number, secret: string): string {
  const now = Math.floor(Date.now() / 1000);
  const header = base64Url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const payload = base64Url(JSON.stringify({ ...input, iat: now, exp: now + ttlSeconds }));
  const body = `${header}.${payload}`;
  const signature = base64Url(createHmac('sha256', secret).update(body).digest());
  return `${body}.${signature}`;
}

export function verifyToken(token: string, secret: string, expectedType: TokenClaims['type']): TokenClaims {
  const [header, payload, signature] = token.split('.');
  if (!header || !payload || !signature) throw new Error('Malformed token');
  const expectedSignature = createHmac('sha256', secret).update(`${header}.${payload}`).digest();
  const actualSignature = Buffer.from(signature, 'base64url');
  if (actualSignature.length !== expectedSignature.length || !timingSafeEqual(actualSignature, expectedSignature)) throw new Error('Invalid token');
  const claims = JSON.parse(Buffer.from(payload, 'base64url').toString()) as TokenClaims;
  if (claims.type !== expectedType || !claims.sub || claims.exp <= Math.floor(Date.now() / 1000)) throw new Error('Expired or invalid token');
  return claims;
}

export function createAccessToken(user: { id: string; email: string; role: string }): string {
  return signToken({ sub: user.id, email: user.email, role: user.role, type: ACCESS }, config.ACCESS_TOKEN_TTL_SECONDS, config.JWT_ACCESS_SECRET);
}

export function createRefreshToken(user: { id: string; email: string; role: string }): string {
  return signToken({ sub: user.id, email: user.email, role: user.role, type: REFRESH }, config.REFRESH_TOKEN_TTL_DAYS * 86400, config.JWT_REFRESH_SECRET);
}

export function hashRefreshToken(token: string): string {
  return createHash('sha256').update(token).digest('hex');
}
