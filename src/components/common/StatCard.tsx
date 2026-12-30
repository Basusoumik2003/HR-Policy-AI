import React from 'react';
import { motion } from 'framer-motion';
import { COLORS } from '../../theme/colors';

interface StatCardProps {
  label: string;
  value: string | number;
  helper?: string;
  icon: React.ReactNode;
  accent?: 'primary' | 'success' | 'warning' | 'danger';
  onClick?: () => void;
}

const ACCENT_MAP = {
  primary: { bg: COLORS.mintLight, color: COLORS.primary },
  success: { bg: COLORS.successBg, color: COLORS.success },
  warning: { bg: COLORS.warningBg, color: COLORS.warning },
  danger: { bg: COLORS.dangerBg, color: COLORS.danger },
};

export const StatCard: React.FC<StatCardProps> = ({
  label,
  value,
  helper,
  icon,
  accent = 'primary',
  onClick,
}) => {
  const tone = ACCENT_MAP[accent];

  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
      onClick={onClick}
      role={onClick ? 'button' : undefined}
      tabIndex={onClick ? 0 : undefined}
      onKeyDown={
        onClick
          ? (e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
      className={`bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5 flex items-start justify-between gap-3 h-full transition-all duration-200 ${
        onClick
          ? 'cursor-pointer hover:border-[#CFD9C6] hover:bg-[#FAFBF7] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)] active:scale-[0.99] focus-visible:outline-2 focus-visible:outline-[#08482D]'
          : ''
      }`}
    >
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-[#5E5E61] truncate">{label}</p>
        <p className="font-display font-bold text-heading-kpi text-[#101410] tabular-nums mt-1.5">
          {value}
        </p>
        {helper && <p className="text-xs text-[#6F7570] mt-1 truncate">{helper}</p>}
      </div>
      <div
        style={{ backgroundColor: tone.bg, color: tone.color }}
        className="w-10 h-10 rounded-[10px] flex items-center justify-center shrink-0"
      >
        {icon}
      </div>
    </motion.div>
  );
};
