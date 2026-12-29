import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  Bell,
  HelpCircle,
  History,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MessageSquareText,
  User,
} from 'lucide-react';
import { FormDialog } from '../components/common/FormDialog';
import { LanguageSwitcher } from '../components/common/LanguageSwitcher';
import { UserAvatar } from '../components/common/UserAvatar';
import { AppHeader } from '../components/layout/AppHeader';
import { AppSidebar, SidebarSection } from '../components/layout/AppSidebar';
import { useApp } from '../contexts/AppContext';

export const EmployeeLayout: React.FC = () => {
  const { currentUser, language, setLanguage, notifications, tickets, logout } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const navigate = useNavigate();

  const unreadCount = notifications.filter(
    (n) => (n.recipientScope === 'employee' || n.recipientScope === 'all') && !n.read
  ).length;

  const openTicketCount = tickets.filter(
    (t) =>
      t.employeeId === currentUser.employeeId &&
      (t.status === 'Open' || t.status === 'In Progress')
  ).length;

  const sections: SidebarSection[] = [
    {
      items: [
        {
          label: 'Dashboard',
          to: '/employee/dashboard',
          icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
        },
        {
          label: 'AI HR Assistant',
          to: '/employee/assistant',
          icon: <MessageSquareText className="w-[18px] h-[18px]" />,
        },
        {
          label: 'Chat History',
          to: '/employee/history',
          icon: <History className="w-[18px] h-[18px]" />,
        },
        {
          label: 'My HR Tickets',
          to: '/employee/tickets',
          icon: <LifeBuoy className="w-[18px] h-[18px]" />,
          badge: openTicketCount,
        },
        {
          label: 'Notifications',
          to: '/employee/notifications',
          icon: <Bell className="w-[18px] h-[18px]" />,
          badge: unreadCount,
        },
        {
          label: 'My Profile',
          to: '/employee/profile',
          icon: <User className="w-[18px] h-[18px]" />,
        },
      ],
    },
  ];

  const footer = collapsed ? (
    <div className="flex flex-col items-center gap-2">
      <button
        type="button"
        aria-label="Help and Support"
        onClick={() => setHelpOpen(true)}
        className="w-10 h-10 rounded-full text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center"
      >
        <HelpCircle className="w-4 h-4" />
      </button>
      <button
        type="button"
        aria-label="My Profile"
        onClick={() => navigate('/employee/profile')}
        className="rounded-full"
      >
        <UserAvatar
          name={currentUser.name}
          photoURL={currentUser.photoURL}
          color={currentUser.avatarColor}
          size={34}
        />
      </button>
    </div>
  ) : (
    <div className="space-y-2.5">
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            setHelpOpen(true);
          }}
          className="inline-flex items-center gap-1.5 text-[12.5px] font-medium text-[#5E5E61] hover:text-[#08482D] transition-colors py-1"
        >
          <HelpCircle className="w-3.5 h-3.5" />
          <span>Help &amp; Support</span>
        </button>
        <LanguageSwitcher value={language} onChange={setLanguage} compact />
      </div>

      <div className="flex items-center justify-between gap-2 pt-2 border-t border-[#E3E9DD]">
        <button
          type="button"
          onClick={() => {
            setMobileOpen(false);
            navigate('/employee/profile');
          }}
          className="flex items-center gap-2.5 min-w-0 text-left group"
        >
          <UserAvatar
            name={currentUser.name}
            photoURL={currentUser.photoURL}
            color={currentUser.avatarColor}
            size={34}
          />
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#101410] truncate group-hover:text-[#08482D]">
              {currentUser.name}
            </p>
            <p className="text-[11.5px] text-[#5E5E61] truncate">{currentUser.designation}</p>
          </div>
        </button>
        <button
          type="button"
          aria-label="Logout"
          onClick={async () => {
            setMobileOpen(false);
            await logout();
            navigate('/login');
          }}
          className="w-10 h-10 rounded-full text-[#5E5E61] hover:bg-[#FCEAEA] hover:text-[#C74646] transition-colors inline-flex items-center justify-center shrink-0"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen min-h-[100dvh] flex bg-[#F5F8EF]">
      <AppSidebar
        subtitle="HR Policy Assistant"
        sections={sections}
        footer={footer}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <AppHeader
          portalScope="employee"
          portalLabel="Employee Portal"
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 page-content p-4 sm:p-6 lg:p-8 max-w-[1360px] mx-auto">
          <Outlet />
        </main>
      </div>

      <FormDialog
        open={helpOpen}
        onClose={() => setHelpOpen(false)}
        title="Employee Help & Support"
        subtitle="How to get the fastest policy answer"
        maxWidth="xs"
      >
        <div className="space-y-3 text-[14px] text-[#5E5E61]">
          <p>
            Use the <strong className="text-[#101410]">AI HR Assistant</strong> for instant answers
            backed by approved company policy documents in English, Hindi, or Kannada.
          </p>
          <p>
            For personal payroll, leave balance discrepancies, or formal approvals, open an{' '}
            <strong className="text-[#101410]">HR Support Ticket</strong> directly with People
            Operations.
          </p>
          <div className="p-3 rounded-xl bg-[#F5F8EF] border border-[#E3E9DD] text-[13px] text-[#101410]">
            People Ops Desk: <strong>people-ops@hrclause.io</strong>
            <br />
            SLA: First response within 4 business hours
          </div>
        </div>
      </FormDialog>
    </div>
  );
};
