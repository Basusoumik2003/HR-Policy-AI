import React, { useState } from 'react';
import Button from '@mui/material/Button';
import { Bell, CheckCheck } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { PageHeader } from '../../components/common/PageHeader';
import { useApp } from '../../contexts/AppContext';
import { formatRelativeTime } from '../../utils/formatters';

export const EmployeeNotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread'>('all');
  const navigate = useNavigate();

  const scoped = notifications.filter(
    (n) => n.recipientScope === 'employee' || n.recipientScope === 'all'
  );
  const visible = filter === 'unread' ? scoped.filter((n) => !n.read) : scoped;

  return (
    <div className="space-y-6">
      <PageHeader
        title="Notifications"
        subtitle="Stay updated on HR ticket replies and newly published company policy revisions."
        breadcrumbs={[
          { label: 'Employee', to: '/employee/dashboard' },
          { label: 'Notifications' },
        ]}
        actions={
          <Button
            variant="outlined"
            startIcon={<CheckCheck className="w-4 h-4" />}
            onClick={() => markAllNotificationsRead('employee')}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Mark all read
          </Button>
        }
      />

      <div className="flex items-center gap-2">
        {(['all', 'unread'] as const).map((tab) => (
          <button
            key={tab}
            type="button"
            onClick={() => setFilter(tab)}
            className={`h-9 px-4 rounded-full text-[13px] font-medium capitalize transition-colors duration-150 ${
              filter === tab
                ? 'bg-[#08482D] text-white'
                : 'bg-white border border-[#E3E9DD] text-[#5E5E61] hover:border-[#CFD9C6] hover:text-[#101410]'
            }`}
          >
            {tab}
          </button>
        ))}
      </div>

      {visible.length === 0 ? (
        <EmptyState
          title="No unread notifications"
          description="You are completely caught up on HR announcements and support ticket updates."
          icon={<Bell className="w-5 h-5" />}
        />
      ) : (
        <div className="bg-white border border-[#E3E9DD] rounded-[14px] divide-y divide-[#EDF1E9] overflow-hidden">
          {visible.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                markNotificationRead(item.id);
                navigate(item.linkTo);
              }}
              className={`w-full text-left p-4 hover:bg-[#F2F6EC] transition-colors duration-150 flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-4 ${
                item.read ? 'opacity-80' : 'bg-[#FAFBF7]'
              }`}
            >
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-[14.5px] font-semibold text-[#101410] break-anywhere">
                    {item.title}
                  </p>
                  {!item.read && (
                    <span className="px-2 py-0.5 rounded-full bg-[#DAE7C7] text-[#08482D] text-[11px] font-semibold shrink-0">
                      Unread
                    </span>
                  )}
                </div>
                <p className="text-[13.5px] text-[#5E5E61] mt-1 leading-relaxed break-anywhere">
                  {item.message}
                </p>
              </div>
              <span className="text-[12px] text-[#5E5E61] tabular-nums shrink-0">
                {formatRelativeTime(item.timestamp)}
              </span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
};
