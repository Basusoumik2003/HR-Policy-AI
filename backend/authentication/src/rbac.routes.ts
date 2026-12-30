import { Router } from 'express';
import { z } from 'zod';
import { requireAuth, requirePermission, type AuthenticatedRequest } from './middleware.js';
import { addTeamMember, countUsersByRole, createTeam, listRolePermissions, listTeamMembers, listTeams, listUsers, removeTeamMember, setRolePermission, updateUserRole, updateUserStatus } from './repository.js';
import { createUser } from './repository.js';
import { hashPassword } from './security.js';
import type { UserRole } from './types.js';

const router = Router();
const idSchema = z.string().uuid();
const roleSchema = z.object({ role: z.enum(['employee', 'hr_admin', 'super_admin']) });
const statusSchema = z.object({ status: z.enum(['active', 'inactive']) });
const teamSchema = z.object({ name: z.string().trim().min(2).max(120), slug: z.string().trim().min(2).max(140).regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/), description: z.string().trim().max(500).default('') });
const memberSchema = z.object({ userId: idSchema, membershipRole: z.enum(['admin', 'member']).default('member') });
const permissionSchema = z.object({ enabled: z.boolean() });
const createUserSchema = z.object({ name: z.string().trim().min(2).max(120), email: z.string().email().max(320), password: z.string().min(8).max(128), role: z.enum(['employee', 'hr_admin', 'super_admin']).default('employee') });

router.use(requireAuth);

router.get('/permissions', requirePermission('manage_roles'), async (_req, res, next) => {
  try { return res.json({ permissions: await listRolePermissions() }); } catch (error) { return next(error); }
});

router.put('/permissions/:role/:permission', requirePermission('manage_roles'), async (req, res, next) => {
  try {
    const role = z.enum(['employee', 'hr_admin', 'super_admin']).parse(req.params.role);
    const permission = z.string().min(1).max(80).parse(req.params.permission);
    const { enabled } = permissionSchema.parse(req.body);
    if (role === 'super_admin' && permission === 'manage_roles' && !enabled) return res.status(409).json({ error: { code: 'CORE_PERMISSION', message: 'Super Admin role must retain manage_roles' } });
    await setRolePermission(role, permission, enabled);
    return res.status(204).send();
  } catch (error) { return next(error); }
});

router.get('/users', requirePermission('manage_users'), async (_req, res, next) => {
  try { return res.json({ users: await listUsers() }); } catch (error) { return next(error); }
});

router.post('/users', requirePermission('manage_users'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const input = createUserSchema.parse(req.body);
    if (input.role !== 'employee' && req.user?.role !== 'super_admin') return res.status(403).json({ error: { code: 'FORBIDDEN', message: 'Only Super Admins can create elevated accounts' } });
    const user = await createUser({ name: input.name, email: input.email.trim().toLowerCase(), passwordHash: await hashPassword(input.password), role: input.role });
    return res.status(201).json({ user });
  } catch (error) { return next(error); }
});

router.patch('/users/:id/role', requirePermission('manage_roles'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = idSchema.parse(req.params.id);
    const { role } = roleSchema.parse(req.body);
    if (id === req.user?.id) return res.status(409).json({ error: { code: 'SELF_ROLE_CHANGE', message: 'You cannot change your own role' } });
    const targetUsers = await listUsers();
    const target = targetUsers.find((user) => user.id === id);
    if (!target) return res.status(404).json({ error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
    if (target.role === 'super_admin' && role !== 'super_admin' && await countUsersByRole('super_admin') <= 1) return res.status(409).json({ error: { code: 'LAST_SUPER_ADMIN', message: 'The last Super Admin cannot be demoted' } });
    const user = await updateUserRole(id, role as UserRole);
    return user ? res.json({ user }) : res.status(404).json({ error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
  } catch (error) { return next(error); }
});

router.patch('/users/:id/status', requirePermission('manage_users'), async (req: AuthenticatedRequest, res, next) => {
  try {
    const id = idSchema.parse(req.params.id);
    const { status } = statusSchema.parse(req.body);
    if (id === req.user?.id && status === 'inactive') return res.status(409).json({ error: { code: 'SELF_DEACTIVATION', message: 'You cannot deactivate your own account' } });
    const user = await updateUserStatus(id, status);
    return user ? res.json({ user }) : res.status(404).json({ error: { code: 'USER_NOT_FOUND', message: 'User not found' } });
  } catch (error) { return next(error); }
});

router.get('/teams', requirePermission('manage_teams'), async (_req, res, next) => {
  try { return res.json({ teams: await listTeams() }); } catch (error) { return next(error); }
});

router.post('/teams', requirePermission('manage_teams'), async (req: AuthenticatedRequest, res, next) => {
  try { return res.status(201).json({ team: await createTeam({ ...teamSchema.parse(req.body), createdBy: req.user!.id }) }); } catch (error) { return next(error); }
});

router.get('/teams/:teamId/members', requirePermission('manage_teams'), async (req, res, next) => {
  try { return res.json({ members: await listTeamMembers(idSchema.parse(req.params.teamId)) }); } catch (error) { return next(error); }
});

router.post('/teams/:teamId/members', requirePermission('manage_teams'), async (req, res, next) => {
  try { return res.status(201).json({ membership: await addTeamMember(idSchema.parse(req.params.teamId), memberSchema.parse(req.body).userId, memberSchema.parse(req.body).membershipRole) }); } catch (error) { return next(error); }
});

router.delete('/teams/:teamId/members/:userId', requirePermission('manage_teams'), async (req, res, next) => {
  try { await removeTeamMember(idSchema.parse(req.params.teamId), idSchema.parse(req.params.userId)); return res.status(204).send(); } catch (error) { return next(error); }
});

export default router;
