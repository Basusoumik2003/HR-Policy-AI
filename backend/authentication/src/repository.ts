import { query } from './db.js';
import type { AuthUser, UserRole } from './types.js';

interface UserRow { id: string; email: string; name: string; role: UserRole; status: 'active' | 'inactive'; email_verified: boolean; password_hash: string; created_at: Date; }

export interface TeamRow { id: string; name: string; slug: string; description: string; created_by: string; created_at: Date; updated_at: Date; }

function toUser(row: UserRow): AuthUser {
  return { id: row.id, email: row.email, name: row.name, role: row.role, status: row.status, emailVerified: row.email_verified, createdAt: row.created_at.toISOString() };
}

export async function findUserByEmail(email: string) {
  const result = await query<UserRow>('SELECT * FROM auth_users WHERE email = $1 LIMIT 1', [email]);
  return result.rows[0];
}

export async function findUserById(id: string): Promise<AuthUser | null> {
  const result = await query<UserRow>('SELECT * FROM auth_users WHERE id = $1 LIMIT 1', [id]);
  return result.rows[0] ? toUser(result.rows[0]) : null;
}

export async function createUser(input: { email: string; passwordHash: string; name: string; role: UserRole }): Promise<AuthUser> {
  const result = await query<UserRow>(
    `INSERT INTO auth_users (email, password_hash, name, role)
     VALUES ($1, $2, $3, $4)
     RETURNING *`,
    [input.email, input.passwordHash, input.name, input.role]
  );
  return toUser(result.rows[0]);
}

export async function updateLastLogin(id: string): Promise<void> {
  await query('UPDATE auth_users SET last_login_at = NOW(), updated_at = NOW() WHERE id = $1', [id]);
}

export async function saveRefreshToken(userId: string, tokenHash: string, expiresAt: Date): Promise<void> {
  await query('INSERT INTO auth_refresh_tokens (user_id, token_hash, expires_at) VALUES ($1, $2, $3)', [userId, tokenHash, expiresAt]);
}

export async function consumeRefreshToken(tokenHash: string) {
  const result = await query<{ user_id: string }>(
    `UPDATE auth_refresh_tokens SET revoked_at = NOW()
     WHERE token_hash = $1 AND revoked_at IS NULL AND expires_at > NOW()
     RETURNING user_id`,
    [tokenHash]
  );
  return result.rows[0]?.user_id || null;
}

export async function revokeRefreshToken(tokenHash: string): Promise<void> {
  await query('UPDATE auth_refresh_tokens SET revoked_at = NOW() WHERE token_hash = $1 AND revoked_at IS NULL', [tokenHash]);
}

export async function listUsers() {
  const result = await query<UserRow>('SELECT * FROM auth_users ORDER BY created_at DESC');
  return result.rows.map(toUser);
}

export async function updateUserRole(id: string, role: UserRole): Promise<AuthUser | null> {
  const result = await query<UserRow>('UPDATE auth_users SET role = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [id, role]);
  return result.rows[0] ? toUser(result.rows[0]) : null;
}

export async function updateUserStatus(id: string, status: 'active' | 'inactive'): Promise<AuthUser | null> {
  const result = await query<UserRow>('UPDATE auth_users SET status = $2, updated_at = NOW() WHERE id = $1 RETURNING *', [id, status]);
  return result.rows[0] ? toUser(result.rows[0]) : null;
}

export async function countUsersByRole(role: UserRole) {
  const result = await query<{ count: string }>('SELECT COUNT(*)::text AS count FROM auth_users WHERE role = $1', [role]);
  return Number(result.rows[0]?.count || 0);
}

export async function listTeams() {
  const result = await query<TeamRow>(`SELECT t.*, COUNT(tm.user_id)::int AS member_count FROM teams t LEFT JOIN team_members tm ON tm.team_id = t.id GROUP BY t.id ORDER BY t.name`);
  return result.rows.map((team) => ({ id: team.id, name: team.name, slug: team.slug, description: team.description, createdBy: team.created_by, memberCount: Number((team as TeamRow & { member_count: number }).member_count), createdAt: team.created_at.toISOString() }));
}

export async function createTeam(input: { name: string; slug: string; description: string; createdBy: string }) {
  const result = await query<TeamRow>('INSERT INTO teams (name, slug, description, created_by) VALUES ($1, $2, $3, $4) RETURNING *', [input.name, input.slug, input.description, input.createdBy]);
  const team = result.rows[0];
  await query('INSERT INTO team_members (team_id, user_id, membership_role) VALUES ($1, $2, \'owner\')', [team.id, input.createdBy]);
  return { id: team.id, name: team.name, slug: team.slug, description: team.description, createdBy: team.created_by, memberCount: 1, createdAt: team.created_at.toISOString() };
}

export async function addTeamMember(teamId: string, userId: string, membershipRole: 'admin' | 'member') {
  const result = await query('INSERT INTO team_members (team_id, user_id, membership_role) VALUES ($1, $2, $3) ON CONFLICT (team_id, user_id) DO UPDATE SET membership_role = EXCLUDED.membership_role RETURNING team_id, user_id, membership_role', [teamId, userId, membershipRole]);
  return result.rows[0];
}

export async function removeTeamMember(teamId: string, userId: string) {
  await query('DELETE FROM team_members WHERE team_id = $1 AND user_id = $2 AND membership_role <> \'owner\'', [teamId, userId]);
}

export async function listTeamMembers(teamId: string) {
  const result = await query<UserRow & { membership_role: string; joined_at: Date }>(`SELECT u.*, tm.membership_role, tm.joined_at FROM team_members tm JOIN auth_users u ON u.id = tm.user_id WHERE tm.team_id = $1 ORDER BY tm.joined_at`, [teamId]);
  return result.rows.map((row) => ({ user: toUser(row), membershipRole: row.membership_role, joinedAt: row.joined_at.toISOString() }));
}

export async function listRolePermissions() {
  const result = await query<{ role: UserRole; permission_key: string }>('SELECT role, permission_key FROM rbac_role_permissions ORDER BY role, permission_key');
  return result.rows.reduce<Record<UserRole, string[]>>((permissions, row) => { permissions[row.role].push(row.permission_key); return permissions; }, { employee: [], hr_admin: [], super_admin: [] });
}

export async function setRolePermission(role: UserRole, permissionKey: string, enabled: boolean) {
  if (enabled) await query('INSERT INTO rbac_role_permissions (role, permission_key) VALUES ($1, $2) ON CONFLICT DO NOTHING', [role, permissionKey]);
  else await query('DELETE FROM rbac_role_permissions WHERE role = $1 AND permission_key = $2', [role, permissionKey]);
}
