import React from 'react';
import { COLORS } from '../../theme/colors';
import { formatDocStatus } from '../../utils/formatters';

interface StatusBadgeProps {
  status: string;
  size?: 'sm' | 'md';
}

const STATUS_STYLE_MAP: Record<string, { bg: string; text: string; border: string }> = {
  // Positive / Published / Approved / Active / Success
  PUBLISHED: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  APPROVED: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  COMPLETED: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  RESOLVED: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  ACTIVE: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  SUCCESS: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  ANSWERED: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  HELPFUL: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  REVIEWED: { bg: COLORS.successBg, text: COLORS.success, border: '#C7E6D5' },
  LOW: { bg: COLORS.mintLight, text: COLORS.primary, border: COLORS.mintBorder },

  // Pending / Processing / Warning / In Progress
  PENDING_APPROVAL: { bg: COLORS.warningBg, text: '#9A6B16', border: '#F0DCB3' },
  'PENDING REVIEW': { bg: COLORS.warningBg, text: '#9A6B16', border: '#F0DCB3' },
  PROCESSING: { bg: COLORS.warningBg, text: '#9A6B16', border: '#F0DCB3' },
  RUNNING: { bg: COLORS.warningBg, text: '#9A6B16', border: '#F0DCB3' },
  'IN PROGRESS': { bg: COLORS.warningBg, text: '#9A6B16', border: '#F0DCB3' },
  MEDIUM: { bg: COLORS.warningBg, text: '#9A6B16', border: '#F0DCB3' },
  OPEN: { bg: COLORS.mintLight, text: COLORS.primary, border: COLORS.mintBorder },
  'TICKET CREATED': { bg: COLORS.mintLight, text: COLORS.primary, border: COLORS.mintBorder },

  // Danger / Rejected / Urgent / Escalated / Failed
  REJECTED: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  FAILED: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  DENIED: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  URGENT: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  HIGH: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  ESCALATED: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  UNANSWERED: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  'NOT HELPFUL': { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },
  FLAGGED: { bg: COLORS.dangerBg, text: COLORS.danger, border: '#F2C7C7' },

  // Neutral / Draft / Archived / Closed
  DRAFT: { bg: COLORS.surfaceMuted, text: COLORS.muted, border: COLORS.border },
  ARCHIVED: { bg: COLORS.surfaceMuted, text: COLORS.muted, border: COLORS.border },
  CLOSED: { bg: COLORS.surfaceMuted, text: COLORS.muted, border: COLORS.border },
  INACTIVE: { bg: COLORS.surfaceMuted, text: COLORS.muted, border: COLORS.border },
  PENDING: { bg: COLORS.surfaceMuted, text: COLORS.muted, border: COLORS.border },
  NONE: { bg: COLORS.surfaceMuted, text: COLORS.muted, border: COLORS.border },
};

export const StatusBadge: React.FC<StatusBadgeProps> = ({ status, size = 'sm' }) => {
  const normalized = status.toUpperCase();
  const palette = STATUS_STYLE_MAP[normalized] || {
    bg: COLORS.mintLight,
    text: COLORS.primary,
    border: COLORS.mintBorder,
  };

  const label = status.includes('_') ? formatDocStatus(status) : status;

  return (
    <span
      style={{
        backgroundColor: palette.bg,
        color: palette.text,
        borderColor: palette.border,
      }}
      className={`inline-flex items-center rounded-full border font-medium whitespace-nowrap shrink-0 leading-none ${
        size === 'sm' ? 'px-2.5 py-1 text-xs' : 'px-3 py-1.5 text-[13px]'
      }`}
    >
      {label}
    </span>
  );
};
