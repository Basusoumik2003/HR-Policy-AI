import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useApp } from '../../contexts/AppContext';
import { formatRelativeTime } from '../../utils/formatters';

interface NotificationDropdownProps {
  scope: 'employee' | 'admin';
}

export const NotificationDropdown: React.FC<NotificationDropdownProps> = ({ scope }) => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement | null>(null);
  const navigate = useNavigate();

  const scoped = notifications.filter(
    (n) => n.recipientScope === scope || n.recipientScope === 'all'
  );
  const unreadCount = scoped.filter((n) => !n.read).length;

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

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-label={`Notifications (${unreadCount} unread)`}
        aria-expanded={open}
        className="relative w-10 h-10 rounded-full bg-white border border-[#E3E9DD] text-[#101410] hover:border-[#CFD9C6] hover:bg-[#FAFBF7] inline-flex items-center justify-center transition-colors duration-150"
      >
        <Bell className="w-4 h-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-[#08482D] text-white text-[11px] font-semibold inline-flex items-center justify-center tabular-nums">
            {unreadCount}
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 6, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.98 }}
            transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
            className="fixed inset-x-3 top-[68px] sm:absolute sm:inset-x-auto sm:top-auto sm:right-0 sm:mt-2 sm:w-[360px] max-w-[calc(100vw-24px)] bg-white border border-[#E3E9DD] rounded-[16px] overflow-hidden z-50 shadow-[0_12px_32px_rgba(16,20,16,0.1)]"
          >
            <div className="px-4 py-3 border-b border-[#E3E9DD] flex items-center justify-between gap-2 bg-[#FAFBF7]">
              <span className="font-display font-bold text-heading-xs text-[#101410]">
                Notifications
              </span>
              {unreadCount > 0 && (
                <button
                  type="button"
                  onClick={() => markAllNotificationsRead(scope)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#08482D] hover:underline py-1"
                >
                  <CheckCheck className="w-3.5 h-3.5" />
                  Mark all read
                </button>
              )}
            </div>

            <div className="max-h-[min(320px,55dvh)] overflow-y-auto divide-y divide-[#EDF1E9]">
              {scoped.length === 0 ? (
                <p className="py-8 px-4 text-center text-[13px] text-[#5E5E61]">
                  You are all caught up.
                </p>
              ) : (
                scoped.slice(0, 6).map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(item.id);
                      setOpen(false);
                      navigate(item.linkTo);
                    }}
                    className={`w-full text-left px-4 py-3 hover:bg-[#F2F6EC] transition-colors duration-150 flex items-start gap-2.5 ${
                      item.read ? 'opacity-75' : 'bg-[#FAFBF7]'
                    }`}
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[13px] font-semibold text-[#101410] truncate">
                          {item.title}
                        </p>
                        {!item.read && (
                          <span className="text-[11px] font-semibold text-[#08482D] shrink-0">
                            New
                          </span>
                        )}
                      </div>
                      <p className="text-[13px] text-[#5E5E61] mt-0.5 line-clamp-2 leading-snug">
                        {item.message}
                      </p>
                      <p className="text-xs text-[#6F7570] mt-1 tabular-nums">
                        {formatRelativeTime(item.timestamp)}
                      </p>
                    </div>
                  </button>
                ))
              )}
            </div>

            {scope === 'employee' && (
              <div className="px-4 py-2.5 border-t border-[#E3E9DD] bg-[#FAFBF7] text-center">
                <button
                  type="button"
                  onClick={() => {
                    setOpen(false);
                    navigate('/employee/notifications');
                  }}
                  className="text-[13px] font-semibold text-[#08482D] hover:underline py-1"
                >
                  View all notifications
                </button>
              </div>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
