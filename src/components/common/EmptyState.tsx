import React from 'react';
import { Inbox } from 'lucide-react';

interface EmptyStateProps {
  title: string;
  description: string;
  note?: string;
  icon?: React.ReactNode;
  action?: React.ReactNode;
}

export const EmptyState: React.FC<EmptyStateProps> = ({
  title,
  description,
  note,
  icon,
  action,
}) => {
  return (
    <div className="bg-white border border-[#E3E9DD] rounded-[14px] py-12 px-6 text-center flex flex-col items-center justify-center">
      <div className="w-12 h-12 rounded-2xl bg-[#EAF2DF] text-[#08482D] flex items-center justify-center mb-3.5">
        {icon || <Inbox className="w-5 h-5" />}
      </div>
      <h3 className="font-display font-bold text-heading-sm text-[#101410]">{title}</h3>
      <p className="text-[14px] text-[#5E5E61] mt-1 max-w-md leading-relaxed">{description}</p>
      {note && (
        <span className="font-note text-[22px] text-[#08482D] mt-2 inline-block">{note}</span>
      )}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
};
