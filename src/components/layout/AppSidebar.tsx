import React, { useEffect } from 'react';
import { NavLink } from 'react-router-dom';
import { PanelLeftClose, PanelLeftOpen, X } from 'lucide-react';
import { BrandLogo } from '../common/BrandLogo';

export interface SidebarNavItem {
  label: string;
  to: string;
  icon: React.ReactNode;
  badge?: number;
  end?: boolean;
}

export interface SidebarSection {
  title?: string;
  items: SidebarNavItem[];
}

interface AppSidebarProps {
  subtitle: string;
  sections: SidebarSection[];
  footer?: React.ReactNode;
  collapsed?: boolean;
  onToggleCollapse?: () => void;
  mobileOpen: boolean;
  onCloseMobile: () => void;
}

export const AppSidebar: React.FC<AppSidebarProps> = ({
  subtitle,
  sections,
  footer,
  collapsed = false,
  onToggleCollapse,
  mobileOpen,
  onCloseMobile,
}) => {
  useEffect(() => {
    if (!mobileOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile();
    };
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [mobileOpen, onCloseMobile]);

  const renderSidebarBody = (isMobileDrawer: boolean) => {
    const isCompact = !isMobileDrawer && collapsed;

    return (
      <div className="flex flex-col h-full bg-white border-r border-[#E3E9DD]">
        <div
          className={`h-16 px-4 border-b border-[#E3E9DD] flex items-center shrink-0 gap-2 ${
            isCompact ? 'justify-center' : 'justify-between'
          }`}
        >
          <BrandLogo compact={isCompact} subtitle={isCompact ? undefined : subtitle} />
          {isMobileDrawer ? (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Close navigation menu"
              className="w-9 h-9 rounded-full text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center shrink-0 transition-colors duration-150"
            >
              <X className="w-4 h-4" />
            </button>
          ) : (
            onToggleCollapse &&
            !isCompact && (
              <button
                type="button"
                onClick={onToggleCollapse}
                aria-label="Collapse sidebar"
                className="w-8 h-8 rounded-[9px] text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center transition-colors duration-150 shrink-0"
              >
                <PanelLeftClose className="w-4 h-4" />
              </button>
            )
          )}
        </div>

        {isCompact && onToggleCollapse && (
          <div className="px-2 pt-2.5 flex justify-center">
            <button
              type="button"
              onClick={onToggleCollapse}
              aria-label="Expand sidebar"
              className="w-10 h-10 rounded-[10px] text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center transition-colors duration-150"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
          {sections.map((section, sIdx) => (
            <div key={section.title || sIdx}>
              {section.title && !isCompact && (
                <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-[0.06em] text-[#6F7570]">
                  {section.title}
                </p>
              )}
              <div className="space-y-1">
                {section.items.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    onClick={isMobileDrawer ? onCloseMobile : undefined}
                    title={isCompact ? item.label : undefined}
                    className={({ isActive }) =>
                      `flex items-center rounded-[10px] text-sm font-medium transition-colors duration-150 whitespace-nowrap min-h-[40px] ${
                        isCompact
                          ? 'justify-center p-2.5'
                          : 'justify-between px-3 py-2 gap-2.5'
                      } ${
                        isActive
                          ? 'bg-[#EAF2DF] text-[#08482D] font-semibold'
                          : 'text-[#5E5E61] hover:bg-[#F5F8EF] hover:text-[#101410]'
                      }`
                    }
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{item.icon}</span>
                      {!isCompact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCompact && typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#08482D] text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums shrink-0">
                        {item.badge}
                      </span>
                    )}
                  </NavLink>
                ))}
              </div>
            </div>
          ))}
        </nav>

        {footer && (
          <div className="p-3 border-t border-[#E3E9DD] shrink-0 bg-[#FAFBF7]">{footer}</div>
        )}
      </div>
    );
  };

  return (
    <>
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[72px]' : 'w-[256px]'
        }`}
      >
        <div className="sticky top-0 dvh-screen">{renderSidebarBody(false)}</div>
      </aside>

      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-[#101410]/40 backdrop-blur-[2px]"
            onClick={onCloseMobile}
            aria-hidden="true"
          />
          <div className="relative w-[280px] max-w-[85vw] dvh-screen z-10 shadow-[0_18px_48px_rgba(16,20,16,0.16)]">
            {renderSidebarBody(true)}
          </div>
        </div>
      )}
    </>
  );
};
