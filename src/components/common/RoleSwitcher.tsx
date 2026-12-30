import React from 'react';
import { ShieldCheck, User, UserCog } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { formatRoleLabel } from '../../utils/formatters';

export const RoleSwitcher: React.FC<{ compact?: boolean }> = () => {
  const { currentUser, isAdminAccount } = useApp();
  const Icon = isAdminAccount ? (currentUser.role === 'super_admin' ? ShieldCheck : UserCog) : User;
  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF2DF] border border-[#CFE0B9] text-[#08482D] text-xs font-semibold whitespace-nowrap">
      <Icon className="w-3.5 h-3.5" />
      <span>{formatRoleLabel(currentUser.role)}</span>
    </span>
  );
};
