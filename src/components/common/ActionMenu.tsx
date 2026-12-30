import React, { useEffect, useRef, useState } from 'react';
import { MoreVertical } from 'lucide-react';

export interface ActionMenuItem {
  label: string;
  icon?: React.ReactNode;
  onClick: () => void;
  tone?: 'default' | 'danger' | 'warning' | 'primary';
  disabled?: boolean;
}

interface ActionMenuProps {
  items: ActionMenuItem[];
  ariaLabel?: string;
}

export const ActionMenu: React.FC<ActionMenuProps> = ({
  items,
  ariaLabel = 'More actions',
}) => {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const handleOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    document.addEventListener('keydown', handleEsc);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      document.removeEventListener('keydown', handleEsc);
    };
  }, [open]);

  if (items.length === 0) return null;

  return (
    <div
      ref={containerRef}
      className="relative inline-flex"
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={ariaLabel}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
        className="w-9 h-9 rounded-full border border-[#E3E9DD] bg-white hover:border-[#CFD9C6] hover:bg-[#EDF3E4] text-[#5E5E61] hover:text-[#08482D] inline-flex items-center justify-center transition-colors duration-150 shrink-0"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1.5 min-w-[184px] max-w-[calc(100vw-32px)] bg-white border border-[#E3E9DD] rounded-[14px] p-1.5 z-40 shadow-[0_12px_32px_rgba(16,20,16,0.1)]"
        >
          {items.map((item) => {
            const toneClass =
              item.tone === 'danger'
                ? 'text-[#C74646] hover:bg-[#FCEAEA]'
                : item.tone === 'warning'
                ? 'text-[#9A6B16] hover:bg-[#FDF4E3]'
                : item.tone === 'primary'
                ? 'text-[#08482D] hover:bg-[#EDF3E4]'
                : 'text-[#101410] hover:bg-[#F2F6EC]';
            return (
              <button
                key={item.label}
                type="button"
                role="menuitem"
                disabled={item.disabled}
                onClick={() => {
                  setOpen(false);
                  item.onClick();
                }}
                className={`w-full text-left px-3 py-2 rounded-[9px] text-[13px] font-medium flex items-center gap-2.5 transition-colors duration-150 disabled:opacity-45 disabled:cursor-not-allowed ${toneClass}`}
              >
                {item.icon && <span className="shrink-0">{item.icon}</span>}
                <span className="truncate">{item.label}</span>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};
