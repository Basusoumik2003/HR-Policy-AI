import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import { useApp } from '../../contexts/AppContext';

export const ToastNotifications: React.FC = () => {
  const { toasts, dismissToast } = useApp();

  return (
    <div
      aria-live="polite"
      className="fixed bottom-5 right-5 z-[1400] flex flex-col gap-2 max-w-sm w-[calc(100vw-2.5rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((toast) => {
          const icon =
            toast.severity === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#238653] shrink-0" />
            ) : toast.severity === 'warning' || toast.severity === 'error' ? (
              <AlertCircle
                className={`w-4 h-4 shrink-0 ${
                  toast.severity === 'error' ? 'text-[#C74646]' : 'text-[#C58A24]'
                }`}
              />
            ) : (
              <Info className="w-4 h-4 text-[#08482D] shrink-0" />
            );

          return (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 16, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              transition={{ duration: 0.2 }}
              className="pointer-events-auto bg-white border border-[#D4E2C2] rounded-2xl px-4 py-3 flex items-center gap-3 shadow-sm"
            >
              {icon}
              <span className="text-[13.5px] font-medium text-[#101410] flex-1 leading-snug">
                {toast.message}
              </span>
              <button
                type="button"
                aria-label="Dismiss notification"
                onClick={() => dismissToast(toast.id)}
                className="p-1 rounded-full text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#101410] transition-colors"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
};
