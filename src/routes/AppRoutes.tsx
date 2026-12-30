import React, { Suspense, lazy } from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { Loader } from '../components/common/Loader';
import { useApp } from '../contexts/AppContext';
import { AdminLayout } from '../layouts/AdminLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { EmployeeLayout } from '../layouts/EmployeeLayout';
import { LoginPage } from '../pages/auth/Login';
import { LandingPage } from '../pages/LandingPage';

const AdminAIConfigurationPage = lazy(() =>
  import('../pages/admin/AIConfiguration').then((m) => ({ default: m.AdminAIConfigurationPage }))
);
const ApprovalQueuePage = lazy(() =>
  import('../pages/admin/ApprovalQueue').then((m) => ({ default: m.ApprovalQueuePage }))
);
const AdminAuditLogsPage = lazy(() =>
  import('../pages/admin/AuditLogs').then((m) => ({ default: m.AdminAuditLogsPage }))
);
const AdminDashboard = lazy(() =>
  import('../pages/admin/Dashboard').then((m) => ({ default: m.AdminDashboard }))
);
const DocumentDetailsPage = lazy(() =>
  import('../pages/admin/DocumentDetails').then((m) => ({ default: m.DocumentDetailsPage }))
);
const AdminDocumentsPage = lazy(() =>
  import('../pages/admin/Documents').then((m) => ({ default: m.AdminDocumentsPage }))
);
const AdminFeedbackPage = lazy(() =>
  import('../pages/admin/Feedback').then((m) => ({ default: m.AdminFeedbackPage }))
);
const AdminQueriesPage = lazy(() =>
  import('../pages/admin/Queries').then((m) => ({ default: m.AdminQueriesPage }))
);
const AdminRolesPage = lazy(() =>
  import('../pages/admin/Roles').then((m) => ({ default: m.AdminRolesPage }))
);
const AdminSettingsPage = lazy(() =>
  import('../pages/admin/Settings').then((m) => ({ default: m.AdminSettingsPage }))
);
const AdminTicketsPage = lazy(() =>
  import('../pages/admin/Tickets').then((m) => ({ default: m.AdminTicketsPage }))
);
const UploadDocumentPage = lazy(() =>
  import('../pages/admin/UploadDocument').then((m) => ({ default: m.UploadDocumentPage }))
);
const AdminUsersPage = lazy(() =>
  import('../pages/admin/Users').then((m) => ({ default: m.AdminUsersPage }))
);
const AdminTeamsPage = lazy(() =>
  import('../pages/admin/Teams').then((m) => ({ default: m.AdminTeamsPage }))
);
const AIAssistantPage = lazy(() =>
  import('../pages/employee/Assistant').then((m) => ({ default: m.AIAssistantPage }))
);
const ChatHistoryPage = lazy(() =>
  import('../pages/employee/ChatHistory').then((m) => ({ default: m.ChatHistoryPage }))
);
const EmployeeDashboard = lazy(() =>
  import('../pages/employee/Dashboard').then((m) => ({ default: m.EmployeeDashboard }))
);
const MyTicketsPage = lazy(() =>
  import('../pages/employee/MyTickets').then((m) => ({ default: m.MyTicketsPage }))
);
const EmployeeNotificationsPage = lazy(() =>
  import('../pages/employee/Notifications').then((m) => ({
    default: m.EmployeeNotificationsPage,
  }))
);
const EmployeeProfilePage = lazy(() =>
  import('../pages/employee/Profile').then((m) => ({ default: m.EmployeeProfilePage }))
);

const EmployeeRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authReady, isAuthenticated, currentRole } = useApp();
  if (!authReady) return <Loader fullScreen size="lg" label="Verifying session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (currentRole !== 'employee') return <Navigate to="/admin/dashboard" replace />;
  return <>{children}</>;
};

const AdminRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { authReady, isAuthenticated, isAdminAccount, currentRole } = useApp();
  if (!authReady) return <Loader fullScreen size="lg" label="Verifying session…" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdminAccount || currentRole === 'employee') {
    return <Navigate to="/employee/dashboard" replace />;
  }
  return <>{children}</>;
};

const PermissionRoute: React.FC<{ permission: string; children: React.ReactNode }> = ({ permission, children }) => {
  const { authReady, isAuthenticated, isAdminAccount, hasPermission } = useApp();
  if (!authReady) return <Loader fullScreen size="lg" label="Verifying sessionâ€¦" />;
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (!isAdminAccount) return <Navigate to="/employee/dashboard" replace />;
  if (!hasPermission(permission)) return <Navigate to="/admin/dashboard" replace />;
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
    <Suspense fallback={<Loader fullScreen size="lg" label="Loading workspace…" />}>
      <Routes>
        {/* Public Landing Page before Login */}
        <Route path="/" element={<LandingPage />} />

        {/* Auth Route */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<LoginPage />} />
        </Route>

        {/* Employee Portal Routes */}
        <Route
          path="/employee"
          element={
            <EmployeeRouteGuard>
              <EmployeeLayout />
            </EmployeeRouteGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<EmployeeDashboard />} />
          <Route path="assistant" element={<AIAssistantPage />} />
          <Route path="history" element={<ChatHistoryPage />} />
          <Route path="tickets" element={<MyTicketsPage />} />
          <Route path="notifications" element={<EmployeeNotificationsPage />} />
          <Route path="profile" element={<EmployeeProfilePage />} />
        </Route>

        {/* HR Admin & Super Admin Portal Routes */}
        <Route
          path="/admin"
          element={
            <AdminRouteGuard>
              <AdminLayout />
            </AdminRouteGuard>
          }
        >
          <Route index element={<Navigate to="dashboard" replace />} />
          <Route path="dashboard" element={<AdminDashboard />} />
          <Route path="documents" element={<AdminDocumentsPage />} />
          <Route path="documents/upload" element={<UploadDocumentPage />} />
          <Route path="documents/:id" element={<DocumentDetailsPage />} />
          <Route path="approvals" element={<ApprovalQueuePage />} />
          <Route path="queries" element={<AdminQueriesPage />} />
          <Route path="tickets" element={<AdminTicketsPage />} />
          <Route path="feedback" element={<AdminFeedbackPage />} />
          <Route path="users" element={<PermissionRoute permission="manage_users"><AdminUsersPage /></PermissionRoute>} />
          <Route path="teams" element={<PermissionRoute permission="manage_teams"><AdminTeamsPage /></PermissionRoute>} />
          <Route path="roles" element={<PermissionRoute permission="manage_roles"><AdminRolesPage /></PermissionRoute>} />
          <Route path="audit-logs" element={<PermissionRoute permission="view_audit_logs"><AdminAuditLogsPage /></PermissionRoute>} />
          <Route path="settings" element={<PermissionRoute permission="manage_roles"><AdminSettingsPage /></PermissionRoute>} />
          <Route path="ai-config" element={<AdminAIConfigurationPage />} />
        </Route>

        {/* Catch-all */}
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
};
