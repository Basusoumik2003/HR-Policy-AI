import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ChevronDown, ShieldCheck, User, UserCog } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';
import { UserRole } from '../../types';

interface RoleSwitcherProps {
  compact?: boolean;
}

const ROLES: {
  role: UserRole;
  label: string;
  short: string;
  icon: React.ReactNode;
  target: string;
}[] = [
  {
    role: 'employee',
    label: 'Employee',
    short: 'Employee',
    icon: <User className="w-3.5 h-3.5" />,
    target: '/employee/dashboard',
  },
  {
    role: 'hr_admin',
    label: 'Teams',
    short: 'Teams',
    icon: <UserCog className="w-3.5 h-3.5" />,
    target: '/admin/dashboard',
  },
  {
    role: 'super_admin',
    label: 'Super Admin',
    short: 'Super Admin',
    icon: <ShieldCheck className="w-3.5 h-3.5" />,
    target: '/admin/dashboard',
  },
];

export const RoleSwitcher: React.FC<RoleSwitcherProps> = ({ compact = false }) => {
  const { currentRole, isAdminAccount, switchRole } = useApp();
  const navigate = useNavigate();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!dropdownOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setDropdownOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDropdownOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [dropdownOpen]);

  const handleSelect = (role: UserRole, target: string) => {
    setDropdownOpen(false);
    if (role === currentRole) return;
    switchRole(role);
    navigate(target);
  };

  if (!isAdminAccount) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-[#EAF2DF] border border-[#CFE0B9] text-[#08482D] text-xs font-semibold whitespace-nowrap">
        <User className="w-3.5 h-3.5" />
        <span>Employee</span>
      </span>
    );
  }

  if (compact) {
    const activeRole = ROLES.find((r) => r.role === currentRole) || ROLES[0];
    return (
      <div ref={dropdownRef} className="relative">
        <button
          type="button"
          onClick={() => setDropdownOpen((o) => !o)}
          aria-label={`Switch portal role (currently ${activeRole.label})`}
          aria-haspopup="listbox"
          aria-expanded={dropdownOpen}
          className="h-9 sm:h-10 px-3 rounded-full bg-[#EAF2DF] border border-[#CFE0B9] hover:border-[#08482D]/40 text-[#08482D] text-xs font-semibold inline-flex items-center gap-1.5 whitespace-nowrap transition-colors duration-150"
        >
          {activeRole.icon}
          <span className="max-w-[92px] truncate">{activeRole.short}</span>
          <ChevronDown className="w-3.5 h-3.5 shrink-0" />
        </button>

        {dropdownOpen && (
          <div
            role="listbox"
            aria-label="Select portal role"
            className="absolute right-0 mt-2 w-48 bg-white border border-[#E3E9DD] rounded-[14px] p-1.5 z-50 shadow-[0_12px_32px_rgba(16,20,16,0.1)]"
          >
            {ROLES.map((item) => {
              const active = currentRole === item.role;
              return (
                <button
                  key={item.role}
                  type="button"
                  role="option"
                  aria-selected={active}
                  onClick={() => handleSelect(item.role, item.target)}
                  className={`w-full text-left px-3 py-2 rounded-[9px] text-[13px] font-medium flex items-center justify-between gap-2 transition-colors duration-150 ${
                    active
                      ? 'bg-[#EAF2DF] text-[#08482D] font-semibold'
                      : 'text-[#101410] hover:bg-[#F2F6EC]'
                  }`}
                >
                  <span className="inline-flex items-center gap-2">
                    {item.icon}
                    <span>{item.label}</span>
                  </span>
                  {active && <Check className="w-3.5 h-3.5 text-[#08482D]" />}
                </button>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Portal role switcher"
      className="inline-flex items-center p-1 rounded-full bg-[#EAF2DF] border border-[#CFE0B9] gap-0.5"
    >
      {ROLES.map((item) => {
        const active = currentRole === item.role;
        return (
          <button
            key={item.role}
            type="button"
            onClick={() => handleSelect(item.role, item.target)}
            className={`inline-flex items-center gap-1.5 rounded-full font-medium transition-all duration-150 whitespace-nowrap px-3 py-1.5 text-xs ${
              active
                ? 'bg-[#08482D] text-white'
                : 'text-[#08482D] hover:bg-[#DAE7C7]/75'
            }`}
          >
            {item.icon}
            <span>{item.label}</span>
          </button>
        );
      })}
    </div>
  );
};
