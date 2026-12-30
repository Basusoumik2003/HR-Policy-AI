import { getAccessToken } from './auth.api';
import type { UserRole } from '../types';

const RBAC_API_URL = (import.meta.env.VITE_AUTH_API_URL || 'http://localhost:4001').replace(/\/$/, '');

export interface RbacUser { id: string; email: string; name: string; role: UserRole; status: 'active' | 'inactive'; emailVerified: boolean; createdAt: string; }
export interface Team { id: string; name: string; slug: string; description: string; createdBy: string; memberCount: number; createdAt: string; }
export type RolePermissionMap = Record<UserRole, string[]>;

async function request<T>(path: string, init: RequestInit = {}): Promise<T> {
  const token = getAccessToken();
  const response = await fetch(`${RBAC_API_URL}${path}`, { ...init, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}`, ...init.headers } });
  if (!response.ok) {
    const body = (await response.json().catch(() => null)) as { error?: { message?: string } } | null;
    throw new Error(body?.error?.message || 'RBAC request failed');
  }
  return response.status === 204 ? (undefined as T) : ((await response.json()) as T);
}

export const rbacApi = {
  listUsers: () => request<{ users: RbacUser[] }>('/api/v1/rbac/users'),
  createUser: (input: { name: string; email: string; password: string; role: UserRole }) => request<{ user: RbacUser }>('/api/v1/rbac/users', { method: 'POST', body: JSON.stringify(input) }),
  updateUserRole: (id: string, role: UserRole) => request<{ user: RbacUser }>(`/api/v1/rbac/users/${id}/role`, { method: 'PATCH', body: JSON.stringify({ role }) }),
  updateUserStatus: (id: string, status: 'active' | 'inactive') => request<{ user: RbacUser }>(`/api/v1/rbac/users/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
  listTeams: () => request<{ teams: Team[] }>('/api/v1/rbac/teams'),
  listPermissions: () => request<{ permissions: RolePermissionMap }>('/api/v1/rbac/permissions'),
  createTeam: (input: { name: string; slug: string; description?: string }) => request<{ team: Team }>('/api/v1/rbac/teams', { method: 'POST', body: JSON.stringify(input) }),
  listTeamMembers: (teamId: string) => request(`/api/v1/rbac/teams/${teamId}/members`),
  addTeamMember: (teamId: string, userId: string, membershipRole: 'admin' | 'member' = 'member') => request(`/api/v1/rbac/teams/${teamId}/members`, { method: 'POST', body: JSON.stringify({ userId, membershipRole }) }),
  removeTeamMember: (teamId: string, userId: string) => request<void>(`/api/v1/rbac/teams/${teamId}/members/${userId}`, { method: 'DELETE' }),
  updatePermission: (role: UserRole, permission: string, enabled: boolean) => request<void>(`/api/v1/rbac/permissions/${role}/${permission}`, { method: 'PUT', body: JSON.stringify({ enabled }) }),
};
