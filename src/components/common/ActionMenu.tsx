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
        className="w-10 h-10 rounded-full border border-[#E3E9DD] bg-white hover:border-[#08482D] hover:bg-[#FAFBF7] text-[#5E5E61] hover:text-[#08482D] inline-flex items-center justify-center transition-colors shrink-0"
      >
        <MoreVertical className="w-4 h-4" />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-full mt-1.5 min-w-[180px] max-w-[calc(100vw-32px)] bg-white border border-[#E3E9DD] rounded-[12px] p-1.5 z-40 shadow-sm"
        >
          {items.map((item) => {
            const toneClass =
              item.tone === 'danger'
                ? 'text-[#C74646] hover:bg-[#FCEAEA]'
                : item.tone === 'warning'
                ? 'text-[#A66F14] hover:bg-[#FDF4E3]'
                : item.tone === 'primary'
                ? 'text-[#08482D] hover:bg-[#EAF2DF]'
                : 'text-[#101410] hover:bg-[#F5F8EF]';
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
                className={`w-full text-left px-3 py-2.5 rounded-[8px] text-[13.5px] font-medium flex items-center gap-2.5 transition-colors disabled:opacity-45 ${toneClass}`}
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
