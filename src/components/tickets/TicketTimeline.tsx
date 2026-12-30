import React from 'react';
import { Lock, Paperclip } from 'lucide-react';
import { TicketTimelineItem } from '../../types';
import { formatDateTime } from '../../utils/formatters';
import { UserAvatar } from '../common/UserAvatar';

interface TicketTimelineProps {
  items: TicketTimelineItem[];
  showInternalNotes?: boolean;
}

export const TicketTimeline: React.FC<TicketTimelineProps> = ({
  items,
  showInternalNotes = false,
}) => {
  const visibleItems = showInternalNotes
    ? items
    : items.filter((item) => !item.isInternalNote);

  return (
    <div className="space-y-3">
      {visibleItems.map((item) => {
        if (item.authorRole === 'System') {
          return (
            <div
              key={item.id}
              className="text-center text-xs text-[#6F7570] py-1.5 px-3 bg-[#F2F6EC] rounded-full w-fit mx-auto"
            >
              {item.content} · <span className="tabular-nums">{formatDateTime(item.timestamp)}</span>
            </div>
          );
        }

        const isInternal = Boolean(item.isInternalNote);

        return (
          <div
            key={item.id}
            className={`rounded-[12px] border p-4 ${
              isInternal
                ? 'bg-[#FDF4E3] border-[#F0DCB3]'
                : item.authorRole === 'HR Admin'
                ? 'bg-[#FAFBF7] border-[#CFE0B9]'
                : 'bg-white border-[#E3E9DD]'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1.5 sm:gap-2 mb-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <UserAvatar
                  name={item.author}
                  size={28}
                  color={
                    isInternal
                      ? '#C58A24'
                      : item.authorRole === 'HR Admin'
                      ? '#08482D'
                      : '#486E58'
                  }
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-semibold text-[#101410]">
                      {item.author}
                    </span>
                    <span className="text-xs font-medium text-[#6F7570]">
                      {item.authorRole}
                    </span>
                    {isInternal && (
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#C58A24]/15 text-[#9A6B16] text-[11px] font-semibold">
                        <Lock className="w-3 h-3" />
                        HR Internal Note
                      </span>
                    )}
                  </div>
                </div>
              </div>
              <span className="text-xs text-[#6F7570] tabular-nums shrink-0 pl-9 sm:pl-0">
                {formatDateTime(item.timestamp)}
              </span>
            </div>

            <p className="text-sm text-[#101410] leading-relaxed whitespace-pre-line break-anywhere sm:pl-9">
              {item.content}
            </p>

            {item.attachment && (
              <div className="mt-2.5 sm:pl-9">
                <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-[10px] bg-white border border-[#E3E9DD] text-xs text-[#08482D] font-medium max-w-full">
                  <Paperclip className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">{item.attachment.name}</span>
                  <span className="text-[#6F7570] tabular-nums shrink-0">
                    ({item.attachment.size})
                  </span>
                </div>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
};
