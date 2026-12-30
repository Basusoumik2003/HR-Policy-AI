import React, { useEffect, useRef, useState } from 'react';
import { ChevronDown, LogOut, Menu, RotateCcw, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { formatRoleLabel } from '../../utils/formatters';
import { BrandLogo } from '../common/BrandLogo';
import { RoleSwitcher } from '../common/RoleSwitcher';
import { UserAvatar } from '../common/UserAvatar';
import { NotificationDropdown } from './NotificationDropdown';

interface AppHeaderProps {
  portalScope: 'employee' | 'admin';
  portalLabel: string;
  onOpenMobileMenu: () => void;
}

export const AppHeader: React.FC<AppHeaderProps> = ({
  portalScope,
  portalLabel,
  onOpenMobileMenu,
}) => {
  const { currentUser, currentRole, logout, resetDemoData } = useApp();
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!menuOpen) return;
    const close = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    document.addEventListener('mousedown', close);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', close);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [menuOpen]);

  return (
    <header className="sticky top-0 z-30 h-16 bg-[#F5F8EF]/95 backdrop-blur-sm border-b border-[#E3E9DD] px-4 sm:px-6 flex items-center justify-between gap-2 sm:gap-3">
      <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
        <button
          type="button"
          onClick={onOpenMobileMenu}
          aria-label="Open navigation menu"
          className="lg:hidden w-10 h-10 rounded-full bg-white border border-[#E3E9DD] inline-flex items-center justify-center text-[#101410] hover:border-[#CFD9C6] hover:bg-[#FAFBF7] transition-colors duration-150 shrink-0"
        >
          <Menu className="w-[18px] h-[18px]" />
        </button>

        <div className="lg:hidden min-w-0">
          <BrandLogo size="sm" />
        </div>

        <div className="hidden lg:flex items-center gap-2 text-[13px] text-[#5E5E61] truncate">
          <span className="font-semibold text-[#08482D] whitespace-nowrap">{portalLabel}</span>
          <span aria-hidden="true" className="text-[#9AA396]">·</span>
          <span className="truncate">{currentUser.department}</span>
        </div>
      </div>

      <div className="flex items-center gap-2 shrink-0">
        <div className="hidden md:block">
          <RoleSwitcher />
        </div>
        <div className="md:hidden">
          <RoleSwitcher compact />
        </div>

        <NotificationDropdown scope={portalScope} />

        <div ref={menuRef} className="relative">
          <button
            type="button"
            onClick={() => setMenuOpen((o) => !o)}
            aria-label={`Account menu for ${currentUser.name}`}
            aria-expanded={menuOpen}
            className="inline-flex items-center gap-2 p-1 sm:pl-1.5 sm:pr-2.5 rounded-full bg-white border border-[#E3E9DD] hover:border-[#CFD9C6] hover:bg-[#FAFBF7] transition-colors duration-150 min-h-[40px]"
          >
            <UserAvatar
              name={currentUser.name}
              photoURL={currentUser.photoURL}
              color={currentUser.avatarColor}
              size={30}
            />
            <div className="hidden sm:block text-left leading-tight">
              <p className="text-[13px] font-semibold text-[#101410] whitespace-nowrap">
                {currentUser.name}
              </p>
              <p className="text-[11px] text-[#6F7570] whitespace-nowrap">
                {formatRoleLabel(currentRole)}
              </p>
            </div>
            <ChevronDown className="w-3.5 h-3.5 text-[#6F7570] hidden sm:block" />
          </button>

          {menuOpen && (
            <div className="absolute right-0 mt-2 w-56 max-w-[calc(100vw-24px)] bg-white border border-[#E3E9DD] rounded-[14px] p-1.5 z-50 shadow-[0_12px_32px_rgba(16,20,16,0.1)]">
              <div className="px-3 py-2 border-b border-[#EDF1E9] mb-1">
                <p className="text-[13px] font-semibold text-[#101410] truncate">
                  {currentUser.name}
                </p>
                <p className="text-xs text-[#6F7570] truncate">{currentUser.email}</p>
              </div>
              {portalScope === 'employee' && (
                <button
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    navigate('/employee/profile');
                  }}
                  className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] font-medium text-[#101410] hover:bg-[#F2F6EC] transition-colors duration-150 flex items-center gap-2"
                >
                  <User className="w-4 h-4 text-[#08482D]" />
                  My Profile
                </button>
              )}
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  resetDemoData();
                }}
                className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] font-medium text-[#5E5E61] hover:bg-[#F2F6EC] hover:text-[#101410] transition-colors duration-150 flex items-center gap-2"
              >
                <RotateCcw className="w-4 h-4" />
                Refresh Workspace
              </button>
              <button
                type="button"
                onClick={async () => {
                  setMenuOpen(false);
                  await logout();
                  navigate('/login');
                }}
                className="w-full text-left px-3 py-2 rounded-[9px] text-[13px] font-medium text-[#C74646] hover:bg-[#FCEAEA] transition-colors duration-150 flex items-center gap-2"
              >
                <LogOut className="w-4 h-4" />
                Sign out
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
