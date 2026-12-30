import React, { useMemo, useState } from 'react';
import Switch from '@mui/material/Switch';
import { ChevronDown, ChevronUp, Lock, ShieldCheck } from 'lucide-react';
import { PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../contexts/AppContext';
import { PERMISSIONS_CATALOG } from '../../mocks/users.mock';
import { UserRole } from '../../types';
import { formatRoleLabel } from '../../utils/formatters';

const ROLES: { key: UserRole; desc: string }[] = [
  {
    key: 'employee',
    desc: 'Self-service access to the AI HR Assistant, cited policies, and personal tickets.',
  },
  {
    key: 'hr_admin',
    desc: 'Operational management of HR documents, approvals, queries, and employee tickets.',
  },
  {
    key: 'super_admin',
    desc: 'Unrestricted governance over roles, security audit trails, and AI pipeline settings.',
  },
];

export const AdminRolesPage: React.FC = () => {
  const { currentRole, rolePermissions, toggleRolePermission, users } = useApp();
  const canEdit = currentRole === 'super_admin';

  const groupedByModule = useMemo(() => {
    const groups: Record<string, typeof PERMISSIONS_CATALOG> = {};
    PERMISSIONS_CATALOG.forEach((perm) => {
      if (!groups[perm.module]) groups[perm.module] = [];
      groups[perm.module].push(perm);
    });
    return Object.entries(groups);
  }, []);

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    if (PERMISSIONS_CATALOG[0]?.module) {
      initial[PERMISSIONS_CATALOG[0].module] = true;
    }
    return initial;
  });

  const toggleModule = (mod: string) => {
    setExpandedModules((prev) => ({ ...prev, [mod]: !prev[mod] }));
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Roles & Permissions"
        subtitle="Define granular role-based access control across Employee, HR Admin, and Super Admin portals."
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Roles & Permissions' },
        ]}
      />

      {!canEdit ? (
        <div className="rounded-[12px] bg-[#FDF4E3] border border-[#F0DCB3] px-4 py-3 flex items-start sm:items-center gap-2.5 text-[13.5px] text-[#7D5511]">
          <Lock className="w-4 h-4 shrink-0 text-[#9A6B16] mt-0.5 sm:mt-0" />
          <span>
            <strong>Read-only view:</strong> Switch to <strong>Super Admin</strong> in the top bar
            to modify role permissions.
          </span>
        </div>
      ) : (
        <div className="rounded-[12px] bg-[#EAF2DF] border border-[#CFE0B9] px-4 py-3 flex items-start sm:items-center gap-2.5 text-[13.5px] text-[#08482D]">
          <ShieldCheck className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
          <span>
            <strong>Super Admin Governance Mode:</strong> Permission changes take effect immediately
            and are logged in Audit Logs.
          </span>
        </div>
      )}

      {/* Role Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {ROLES.map((r) => {
          const count = users.filter((u) => u.role === r.key).length;
          const grantedCount = Object.values(rolePermissions[r.key] || {}).filter(Boolean).length;
          return (
            <div key={r.key} className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5 h-full flex flex-col">
              <div className="flex items-center justify-between gap-2">
                <h2 className="font-display font-bold text-heading-md text-[#101410]">
                  {formatRoleLabel(r.key)}
                </h2>
                <span className="text-[12px] font-semibold text-[#08482D] bg-[#EAF2DF] px-2.5 py-0.5 rounded-full tabular-nums shrink-0">
                  {count} users
                </span>
              </div>
              <p className="text-[13px] text-[#5E5E61] mt-2 leading-relaxed">{r.desc}</p>
              <p className="text-[12px] font-medium text-[#08482D] mt-3 tabular-nums">
                {grantedCount} / {PERMISSIONS_CATALOG.length} capabilities enabled
              </p>
            </div>
          );
        })}
      </div>

      {/* Desktop & Tablet Permissions Matrix Table */}
      <div className="hidden md:block bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[#FAFBF7] border-b border-[#E3E9DD] text-[12px] font-semibold uppercase tracking-[0.03em] text-[#5E5E61]">
                <th className="px-5 py-3">Capability</th>
                <th className="px-4 py-3">Module</th>
                <th className="px-4 py-3 text-center">Employee</th>
                <th className="px-4 py-3 text-center">HR Admin</th>
                <th className="px-4 py-3 text-center">Super Admin</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF1E9]">
              {PERMISSIONS_CATALOG.map((perm) => (
                <tr key={perm.key} className="hover:bg-[#F2F6EC] transition-colors duration-150">
                  <td className="px-5 py-3.5">
                    <p className="text-[14px] font-semibold text-[#101410]">{perm.label}</p>
                    <p className="text-[12px] text-[#5E5E61]">{perm.description}</p>
                  </td>
                  <td className="px-4 py-3.5 text-[13px] text-[#5E5E61]">{perm.module}</td>
                  {(['employee', 'hr_admin', 'super_admin'] as UserRole[]).map((roleKey) => {
                    const checked = Boolean(rolePermissions[roleKey]?.[perm.key]);
                    const lockSuperCore = roleKey === 'super_admin' && perm.key === 'manage_roles';
                    return (
                      <td key={roleKey} className="px-4 py-3.5 text-center">
                        <Switch
                          size="small"
                          checked={checked}
                          disabled={!canEdit || lockSuperCore}
                          onChange={() => toggleRolePermission(roleKey, perm.key)}
                          slotProps={{
                            input: {
                              'aria-label': `${perm.label} for ${formatRoleLabel(roleKey)}`,
                            },
                          }}
                        />
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Expandable Grouped Permissions */}
      <div className="md:hidden space-y-3">
        {groupedByModule.map(([moduleName, perms]) => {
          const isOpen = Boolean(expandedModules[moduleName]);
          return (
            <section
              key={moduleName}
              className="bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden"
            >
              <button
                type="button"
                onClick={() => toggleModule(moduleName)}
                aria-expanded={isOpen}
                className="w-full px-4 py-3.5 flex items-center justify-between gap-3 text-left bg-[#FAFBF7] hover:bg-[#F2F6EC] transition-colors duration-150 min-h-[52px]"
              >
                <div>
                  <h3 className="font-display font-bold text-heading-xs text-[#101410]">
                    {moduleName}
                  </h3>
                  <p className="text-[12px] text-[#5E5E61] tabular-nums">
                    {perms.length} {perms.length === 1 ? 'capability' : 'capabilities'}
                  </p>
                </div>
                {isOpen ? (
                  <ChevronUp className="w-5 h-5 text-[#08482D] shrink-0" />
                ) : (
                  <ChevronDown className="w-5 h-5 text-[#5E5E61] shrink-0" />
                )}
              </button>

              {isOpen && (
                <div className="divide-y divide-[#EDF1E9]">
                  {perms.map((perm) => (
                    <div key={perm.key} className="p-4 space-y-3">
                      <div>
                        <p className="text-[14px] font-semibold text-[#101410]">{perm.label}</p>
                        <p className="text-[12.5px] text-[#5E5E61] mt-0.5">{perm.description}</p>
                      </div>
                      <div className="space-y-1.5 pt-1">
                        {(['employee', 'hr_admin', 'super_admin'] as UserRole[]).map((roleKey) => {
                          const checked = Boolean(rolePermissions[roleKey]?.[perm.key]);
                          const lockSuperCore =
                            roleKey === 'super_admin' && perm.key === 'manage_roles';
                          return (
                            <div
                              key={roleKey}
                              className="flex items-center justify-between gap-3 py-1 px-2.5 rounded-[10px] bg-[#FAFBF7] border border-[#EDF1E9]"
                            >
                              <span className="text-[13px] font-medium text-[#101410]">
                                {formatRoleLabel(roleKey)}
                              </span>
                              <Switch
                                size="small"
                                checked={checked}
                                disabled={!canEdit || lockSuperCore}
                                onChange={() => toggleRolePermission(roleKey, perm.key)}
                                slotProps={{
                                  input: {
                                    'aria-label': `${perm.label} for ${formatRoleLabel(roleKey)}`,
                                  },
                                }}
                              />
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
};
