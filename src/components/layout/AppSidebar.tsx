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
  // Prevent background scrolling and support Escape key when mobile drawer is open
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
              className="w-10 h-10 rounded-full text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center shrink-0"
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
                className="p-2 rounded-lg text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] transition-colors shrink-0"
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
              className="p-2.5 rounded-lg text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] transition-colors"
            >
              <PanelLeftOpen className="w-4 h-4" />
            </button>
          </div>
        )}

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-5" aria-label="Main navigation">
          {sections.map((section, sIdx) => (
            <div key={section.title || sIdx}>
              {section.title && !isCompact && (
                <p className="px-3 mb-1.5 text-[11px] font-semibold tracking-[0.06em] text-[#7B827A]">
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
                      `flex items-center rounded-[11px] text-[14px] font-medium transition-colors whitespace-nowrap min-h-[44px] ${
                        isCompact
                          ? 'justify-center p-2.5'
                          : 'justify-between px-3 py-2.5 gap-2.5'
                      } ${
                        isActive
                          ? 'bg-[#DAE7C7]/75 text-[#08482D] font-semibold'
                          : 'text-[#4B504C] hover:bg-[#F5F8EF] hover:text-[#101410]'
                      }`
                    }
                  >
                    <span className="inline-flex items-center gap-2.5 min-w-0">
                      <span className="shrink-0">{item.icon}</span>
                      {!isCompact && <span className="truncate">{item.label}</span>}
                    </span>
                    {!isCompact && typeof item.badge === 'number' && item.badge > 0 && (
                      <span className="px-2 py-0.5 rounded-full bg-[#08482D] text-white text-[11px] font-semibold tabular-nums shrink-0">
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
      {/* Desktop persistent collapsible sidebar */}
      <aside
        className={`hidden lg:block shrink-0 transition-all duration-200 ${
          collapsed ? 'w-[76px]' : 'w-[264px]'
        }`}
      >
        <div className="sticky top-0 dvh-screen">{renderSidebarBody(false)}</div>
      </aside>

      {/* Mobile & Tablet slide-over drawer */}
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
          <div className="relative w-[290px] max-w-[86vw] dvh-screen z-10 shadow-lg">
            {renderSidebarBody(true)}
          </div>
        </div>
      )}
    </>
  );
};
