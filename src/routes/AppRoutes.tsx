import React from 'react';
import { Navigate, Route, Routes } from 'react-router-dom';
import { useApp } from '../contexts/AppContext';
import { AdminLayout } from '../layouts/AdminLayout';
import { AuthLayout } from '../layouts/AuthLayout';
import { EmployeeLayout } from '../layouts/EmployeeLayout';
import { AdminAIConfigurationPage } from '../pages/admin/AIConfiguration';
import { ApprovalQueuePage } from '../pages/admin/ApprovalQueue';
import { AdminAuditLogsPage } from '../pages/admin/AuditLogs';
import { AdminDashboard } from '../pages/admin/Dashboard';
import { DocumentDetailsPage } from '../pages/admin/DocumentDetails';
import { AdminDocumentsPage } from '../pages/admin/Documents';
import { AdminFeedbackPage } from '../pages/admin/Feedback';
import { AdminQueriesPage } from '../pages/admin/Queries';
import { AdminRolesPage } from '../pages/admin/Roles';
import { AdminSettingsPage } from '../pages/admin/Settings';
import { AdminTicketsPage } from '../pages/admin/Tickets';
import { UploadDocumentPage } from '../pages/admin/UploadDocument';
import { AdminUsersPage } from '../pages/admin/Users';
import { LoginPage } from '../pages/auth/Login';
import { AIAssistantPage } from '../pages/employee/Assistant';
import { ChatHistoryPage } from '../pages/employee/ChatHistory';
import { EmployeeDashboard } from '../pages/employee/Dashboard';
import { MyTicketsPage } from '../pages/employee/MyTickets';
import { EmployeeNotificationsPage } from '../pages/employee/Notifications';
import { EmployeeProfilePage } from '../pages/employee/Profile';
import { LandingPage } from '../pages/LandingPage';

const EmployeeRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentRole } = useApp();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (currentRole !== 'employee') return <Navigate to="/admin/dashboard" replace />;
  return <>{children}</>;
};

const AdminRouteGuard: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, currentRole } = useApp();
  if (!isAuthenticated) return <Navigate to="/login" replace />;
  if (currentRole === 'employee') return <Navigate to="/employee/dashboard" replace />;
  return <>{children}</>;
};

export const AppRoutes: React.FC = () => {
  return (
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
        <Route path="users" element={<AdminUsersPage />} />
        <Route path="roles" element={<AdminRolesPage />} />
        <Route path="audit-logs" element={<AdminAuditLogsPage />} />
        <Route path="ai-config" element={<AdminAIConfigurationPage />} />
        <Route path="settings" element={<AdminSettingsPage />} />
      </Route>

      {/* Catch-all */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
};
