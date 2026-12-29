import React, { useState } from 'react';
import { Outlet, useNavigate } from 'react-router-dom';
import {
  CheckSquare,
  Cpu,
  FileStack,
  FolderKanban,
  LayoutDashboard,
  LifeBuoy,
  LogOut,
  MessageSquareWarning,
  MessagesSquare,
  ScrollText,
  Settings,
  Shield,
  SlidersHorizontal,
  UploadCloud,
  Users,
} from 'lucide-react';
import { UserAvatar } from '../components/common/UserAvatar';
import { AppHeader } from '../components/layout/AppHeader';
import { AppSidebar, SidebarSection } from '../components/layout/AppSidebar';
import { useApp } from '../contexts/AppContext';
import { formatRoleLabel } from '../utils/formatters';

export const AdminLayout: React.FC = () => {
  const { currentUser, currentRole, documents, tickets, feedbackList, logout } = useApp();
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const navigate = useNavigate();

  const pendingApprovals = documents.filter((d) => d.status === 'PENDING_APPROVAL').length;
  const openTickets = tickets.filter(
    (t) => t.status === 'Open' || t.status === 'In Progress'
  ).length;
  const pendingFeedback = feedbackList.filter((f) => f.reviewStatus === 'Pending Review').length;

  const sections: SidebarSection[] = [
    {
      title: 'OVERVIEW',
      items: [
        {
          label: 'Dashboard',
          to: '/admin/dashboard',
          icon: <LayoutDashboard className="w-[18px] h-[18px]" />,
        },
      ],
    },
    {
      title: 'KNOWLEDGE MANAGEMENT',
      items: [
        {
          label: 'All Documents',
          to: '/admin/documents',
          icon: <FileStack className="w-[18px] h-[18px]" />,
          end: true,
        },
        {
          label: 'Upload Documents',
          to: '/admin/documents/upload',
          icon: <UploadCloud className="w-[18px] h-[18px]" />,
        },
        {
          label: 'Document Categories',
          to: '/admin/documents?view=categories',
          icon: <FolderKanban className="w-[18px] h-[18px]" />,
        },
        {
          label: 'Approval Queue',
          to: '/admin/approvals',
          icon: <CheckSquare className="w-[18px] h-[18px]" />,
          badge: pendingApprovals,
        },
        {
          label: 'Processing Jobs',
          to: '/admin/documents?view=jobs',
          icon: <Cpu className="w-[18px] h-[18px]" />,
        },
      ],
    },
    {
      title: 'EMPLOYEE SUPPORT',
      items: [
        {
          label: 'Employee Queries',
          to: '/admin/queries',
          icon: <MessagesSquare className="w-[18px] h-[18px]" />,
        },
        {
          label: 'HR Tickets',
          to: '/admin/tickets',
          icon: <LifeBuoy className="w-[18px] h-[18px]" />,
          badge: openTickets,
        },
        {
          label: 'Feedback & Escalations',
          to: '/admin/feedback',
          icon: <MessageSquareWarning className="w-[18px] h-[18px]" />,
          badge: pendingFeedback,
        },
      ],
    },
    {
      title: 'ORGANIZATION',
      items: [
        {
          label: 'User Management',
          to: '/admin/users',
          icon: <Users className="w-[18px] h-[18px]" />,
        },
        {
          label: 'Roles & Permissions',
          to: '/admin/roles',
          icon: <Shield className="w-[18px] h-[18px]" />,
        },
      ],
    },
    {
      title: 'SYSTEM',
      items: [
        {
          label: 'Audit Logs',
          to: '/admin/audit-logs',
          icon: <ScrollText className="w-[18px] h-[18px]" />,
        },
        {
          label: 'AI Configuration',
          to: '/admin/ai-config',
          icon: <SlidersHorizontal className="w-[18px] h-[18px]" />,
        },
        {
          label: 'Settings',
          to: '/admin/settings',
          icon: <Settings className="w-[18px] h-[18px]" />,
        },
      ],
    },
  ];

  const footer = (
    <div className={`flex items-center ${collapsed ? 'justify-center' : 'justify-between gap-2'}`}>
      <div className="flex items-center gap-2.5 min-w-0">
        <UserAvatar
          name={currentUser.name}
          photoURL={currentUser.photoURL}
          color={currentUser.avatarColor}
          size={34}
        />
        {!collapsed && (
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#101410] truncate">{currentUser.name}</p>
            <p className="text-[11.5px] text-[#5E5E61] truncate">
              {formatRoleLabel(currentRole)}
            </p>
          </div>
        )}
      </div>
      {!collapsed && (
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
      )}
    </div>
  );

  return (
    <div className="min-h-screen min-h-[100dvh] flex bg-[#F5F8EF]">
      <AppSidebar
        subtitle="HR Governance Console"
        sections={sections}
        footer={footer}
        collapsed={collapsed}
        onToggleCollapse={() => setCollapsed((c) => !c)}
        mobileOpen={mobileOpen}
        onCloseMobile={() => setMobileOpen(false)}
      />
      <div className="flex-1 min-w-0 flex flex-col">
        <AppHeader
          portalScope="admin"
          portalLabel={currentRole === 'super_admin' ? 'Super Admin Console' : 'HR Admin Console'}
          onOpenMobileMenu={() => setMobileOpen(true)}
        />
        <main className="flex-1 page-content p-4 sm:p-6 lg:p-8 max-w-[1440px] mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
