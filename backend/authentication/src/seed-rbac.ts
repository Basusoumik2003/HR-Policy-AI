import 'dotenv/config';
import { pool } from './db.js';
import { createTeam, createUser, findUserByEmail } from './repository.js';
import { hashPassword } from './security.js';

const required = (name: string) => {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`${name} is required`);
  return value;
};

async function getOrCreateUser(input: { name: string; email: string; password: string; role: 'hr_admin' | 'super_admin' }) {
  const email = input.email.toLowerCase();
  const existing = await findUserByEmail(email);
  if (existing) return { id: existing.id, created: false };
  const user = await createUser({ name: input.name, email, passwordHash: await hashPassword(input.password), role: input.role });
  return { id: user.id, created: true };
}

async function main() {
  const superAdmin = await getOrCreateUser({ name: required('SEED_SUPER_ADMIN_NAME'), email: required('SEED_SUPER_ADMIN_EMAIL'), password: required('SEED_SUPER_ADMIN_PASSWORD'), role: 'super_admin' });
  const hrAdmin = await getOrCreateUser({ name: required('SEED_HR_ADMIN_NAME'), email: required('SEED_HR_ADMIN_EMAIL'), password: required('SEED_HR_ADMIN_PASSWORD'), role: 'hr_admin' });
  const teamName = process.env.SEED_TEAM_NAME?.trim() || 'HR Operations';
  const teamSlug = process.env.SEED_TEAM_SLUG?.trim() || 'hr-operations';
  const existingTeam = await pool.query('SELECT id FROM teams WHERE slug = $1 LIMIT 1', [teamSlug]);
  if (!existingTeam.rows[0]) await createTeam({ name: teamName, slug: teamSlug, description: 'Default HR administration team', createdBy: hrAdmin.id });
  console.log(JSON.stringify({ superAdmin: { email: required('SEED_SUPER_ADMIN_EMAIL'), created: superAdmin.created }, hrAdmin: { email: required('SEED_HR_ADMIN_EMAIL'), created: hrAdmin.created }, team: teamSlug }, null, 2));
}

main().catch((error) => { console.error(error); process.exitCode = 1; }).finally(() => pool.end());
