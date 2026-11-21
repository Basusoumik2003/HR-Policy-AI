import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  page: number;
  pageSize: number;
  total: number;
  onPageChange: (nextPage: number) => void;
}

export const Pagination: React.FC<PaginationProps> = ({
  page,
  pageSize,
  total,
  onPageChange,
}) => {
  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const start = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const end = Math.min(total, page * pageSize);

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between gap-3 px-4 py-3 border-t border-[#E3E9DD] bg-[#FAFBF7] rounded-b-[14px] text-[13px] text-[#5E5E61]">
      <span className="tabular-nums">
        Showing <strong className="font-semibold text-[#101410]">{start}–{end}</strong> of{' '}
        <strong className="font-semibold text-[#101410]">{total}</strong>
      </span>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          disabled={page <= 1}
          onClick={() => onPageChange(page - 1)}
          className="h-8 px-2.5 rounded-full border border-[#E3E9DD] bg-white text-[#101410] inline-flex items-center gap-1 disabled:opacity-40 hover:border-[#08482D] transition-colors"
        >
          <ChevronLeft className="w-3.5 h-3.5" />
          Prev
        </button>
        <span className="px-2.5 font-medium text-[#101410] tabular-nums">
          {page} / {totalPages}
        </span>
        <button
          type="button"
          disabled={page >= totalPages}
          onClick={() => onPageChange(page + 1)}
          className="h-8 px-2.5 rounded-full border border-[#E3E9DD] bg-white text-[#101410] inline-flex items-center gap-1 disabled:opacity-40 hover:border-[#08482D] transition-colors"
        >
          Next
          <ChevronRight className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
};
