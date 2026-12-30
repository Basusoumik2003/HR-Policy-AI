CREATE TABLE IF NOT EXISTS rbac_permissions (
  key VARCHAR(80) PRIMARY KEY,
  description VARCHAR(240) NOT NULL
);

CREATE TABLE IF NOT EXISTS rbac_role_permissions (
  role VARCHAR(32) NOT NULL CHECK (role IN ('employee', 'hr_admin', 'super_admin')),
  permission_key VARCHAR(80) NOT NULL REFERENCES rbac_permissions(key) ON DELETE CASCADE,
  PRIMARY KEY (role, permission_key)
);

CREATE TABLE IF NOT EXISTS teams (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name VARCHAR(120) NOT NULL,
  slug VARCHAR(140) NOT NULL UNIQUE,
  description VARCHAR(500) NOT NULL DEFAULT '',
  created_by UUID NOT NULL REFERENCES auth_users(id),
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS team_members (
  team_id UUID NOT NULL REFERENCES teams(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth_users(id) ON DELETE CASCADE,
  membership_role VARCHAR(16) NOT NULL DEFAULT 'member' CHECK (membership_role IN ('owner', 'admin', 'member')),
  joined_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (team_id, user_id)
);

CREATE INDEX IF NOT EXISTS team_members_user_idx ON team_members(user_id);

INSERT INTO rbac_permissions (key, description) VALUES
  ('manage_users', 'Create, update, deactivate, and reactivate users'),
  ('manage_roles', 'Assign platform roles and manage role permissions'),
  ('manage_teams', 'Create teams and manage team membership'),
  ('view_audit_logs', 'View security and governance audit logs')
ON CONFLICT (key) DO NOTHING;

INSERT INTO rbac_role_permissions (role, permission_key)
SELECT 'hr_admin', key FROM rbac_permissions WHERE key IN ('manage_users', 'manage_teams', 'view_audit_logs')
ON CONFLICT DO NOTHING;

INSERT INTO rbac_role_permissions (role, permission_key)
SELECT 'super_admin', key FROM rbac_permissions
ON CONFLICT DO NOTHING;
