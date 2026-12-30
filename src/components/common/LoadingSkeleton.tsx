import React from 'react';

interface LoadingSkeletonProps {
  rows?: number;
  variant?: 'table' | 'cards' | 'chat';
}

export const LoadingSkeleton: React.FC<LoadingSkeletonProps> = ({
  rows = 4,
  variant = 'table',
}) => {
  if (variant === 'cards') {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: rows }).map((_, i) => (
          <div
            key={i}
            className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5 animate-pulse"
          >
            <div className="h-3.5 w-24 bg-[#EDF1E9] rounded mb-3" />
            <div className="h-7 w-16 bg-[#DAE7C7]/70 rounded mb-2" />
            <div className="h-3 w-32 bg-[#F2F6EC] rounded" />
          </div>
        ))}
      </div>
    );
  }

  if (variant === 'chat') {
    return (
      <div className="space-y-3 py-2 animate-pulse">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-full bg-[#DAE7C7]" />
          <div className="flex-1 max-w-xl bg-white border border-[#E3E9DD] rounded-[14px] p-4 space-y-2.5">
            <div className="h-3.5 bg-[#EDF1E9] rounded w-3/4" />
            <div className="h-3.5 bg-[#EDF1E9] rounded w-full" />
            <div className="h-3.5 bg-[#F2F6EC] rounded w-1/2" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden animate-pulse">
      <div className="h-10 bg-[#FAFBF7] border-b border-[#E3E9DD]" />
      {Array.from({ length: rows }).map((_, i) => (
        <div
          key={i}
          className="h-13 px-4 flex items-center gap-4 border-b border-[#EDF1E9] last:border-b-0"
        >
          <div className="h-3.5 bg-[#EDF1E9] rounded w-1/4" />
          <div className="h-3.5 bg-[#F2F6EC] rounded w-1/5" />
          <div className="h-3.5 bg-[#F2F6EC] rounded w-1/6" />
          <div className="h-5 bg-[#DAE7C7]/60 rounded-full w-20 ml-auto" />
        </div>
      ))}
    </div>
  );
};
