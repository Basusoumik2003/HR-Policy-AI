import type { UserRole } from '../types';

const AUTH_API_URL = (import.meta.env.VITE_AUTH_API_URL || 'http://localhost:4001').replace(/\/$/, '');
const ACCESS_TOKEN_KEY = 'hr_policy_access_token';
const REFRESH_TOKEN_KEY = 'hr_policy_refresh_token';

export interface AuthUserResponse {
  id: string;
  email: string;
  name: string;
  role: UserRole;
  status: 'active' | 'inactive';
  emailVerified: boolean;
  createdAt: string;
}

interface AuthResponse { user: AuthUserResponse; tokens: { accessToken: string; refreshToken: string; expiresIn: number } }

export class AuthApiError extends Error {
  constructor(message: string, public readonly code = 'AUTH_REQUEST_FAILED') { super(message); }
}

async function request<T>(path: string, init: RequestInit = {}, token?: string): Promise<T> {
  let response: Response;
  try {
    response = await fetch(`${AUTH_API_URL}${path}`, {
      ...init,
      headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}), ...init.headers },
    });
  } catch {
    throw new AuthApiError('Authentication service is unavailable. Please try again.');
  }

  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: { code?: string; message?: string } } | null;
    throw new AuthApiError(body?.error?.message || 'Authentication request failed.', body?.error?.code);
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

function saveTokens(response: AuthResponse) {
  window.localStorage.setItem(ACCESS_TOKEN_KEY, response.tokens.accessToken);
  window.localStorage.setItem(REFRESH_TOKEN_KEY, response.tokens.refreshToken);
}

export function getAccessToken() { return window.localStorage.getItem(ACCESS_TOKEN_KEY); }
function getRefreshToken() { return window.localStorage.getItem(REFRESH_TOKEN_KEY); }
export function clearTokens() { window.localStorage.removeItem(ACCESS_TOKEN_KEY); window.localStorage.removeItem(REFRESH_TOKEN_KEY); }

export async function login(email: string, password: string) {
  const response = await request<AuthResponse>('/api/v1/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
  saveTokens(response);
  return response.user;
}

export async function restoreSession() {
  const accessToken = getAccessToken();
  if (accessToken) {
    try { return await request<{ user: AuthUserResponse }>('/api/v1/auth/me', {}, accessToken).then((response) => response.user); } catch { /* try refresh below */ }
  }

  const refreshToken = getRefreshToken();
  if (!refreshToken) return null;
  try {
    const response = await request<AuthResponse>('/api/v1/auth/refresh', { method: 'POST', body: JSON.stringify({ refreshToken }) });
    saveTokens(response);
    return response.user;
  } catch {
    clearTokens();
    return null;
  }
}

export async function logout() {
  const refreshToken = getRefreshToken();
  try {
    if (refreshToken) await request<void>('/api/v1/auth/logout', { method: 'POST', body: JSON.stringify({ refreshToken }) });
  } finally { clearTokens(); }
}
