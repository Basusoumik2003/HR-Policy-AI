import React, { createContext, useCallback, useContext, useMemo, useState } from 'react';
import { analyticsService } from '../services/analytics.service';
import { approvalService } from '../services/approval.service';
import { authService } from '../services/auth.service';
import { chatService } from '../services/chat.service';
import { documentService } from '../services/document.service';
import { employeeService } from '../services/employee.service';
import { clearAppStorage } from '../services/storage';
import { ticketService } from '../services/ticket.service';
import { userService } from '../services/user.service';
import {
  AIConfigurationSettings,
  AppNotification,
  AuditLogEntry,
  ChatConversation,
  EmployeeQueryLog,
  FeedbackEscalation,
  HRDocument,
  HRTicket,
  RolePermissionsMatrix,
  SupportedLanguage,
  TicketAttachment,
  TicketPriority,
  TicketStatus,
  ToastItem,
  UserProfile,
  UserRole,
} from '../types';
import { formatRoleLabel } from '../utils/formatters';

interface AppContextValue {
  isAuthenticated: boolean;
  currentRole: UserRole;
  currentUser: UserProfile;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  switchRole: (role: UserRole) => void;
  login: (email: string, role: UserRole) => void;
  logout: () => void;
  updateEmployeePreferences: (prefs: {
    preferredLanguage?: SupportedLanguage;
    phoneExtension?: string;
    emailNotifications?: boolean;
    policyDigest?: boolean;
  }) => void;

  documents: HRDocument[];
  addDocument: (doc: HRDocument) => void;
  updateDocument: (id: string, patch: Partial<HRDocument>) => void;
  deleteDocument: (id: string) => void;
  submitDocumentForApproval: (id: string) => void;
  approveDocument: (id: string, comment?: string) => void;
  rejectDocument: (id: string, reason: string) => void;
  archiveDocument: (id: string) => void;

  conversations: ChatConversation[];
  upsertConversation: (conv: ChatConversation) => void;
  renameConversation: (id: string, title: string) => void;
  deleteConversation: (id: string) => void;
  setMessageFeedback: (
    conversationId: string,
    messageId: string,
    feedback: 'helpful' | 'not_helpful'
  ) => void;

  tickets: HRTicket[];
  createTicket: (payload: {
    subject: string;
    category: HRTicket['category'];
    description: string;
    priority: TicketPriority;
    attachments?: TicketAttachment[];
    employeeOverride?: { name: string; id: string; email: string; dept: string };
  }) => HRTicket;
  replyToTicket: (
    ticketId: string,
    content: string,
    options?: { isInternalNote?: boolean; attachment?: TicketAttachment }
  ) => void;
  reassignTicket: (ticketId: string, assignee: string, reason?: string) => void;
  updateTicketStatus: (ticketId: string, status: TicketStatus) => void;

  queries: EmployeeQueryLog[];
  logEmployeeQuery: (entry: EmployeeQueryLog) => void;
  toggleQueryEscalation: (queryId: string) => void;

  feedbackList: FeedbackEscalation[];
  updateFeedbackStatus: (id: string, status: FeedbackEscalation['reviewStatus']) => void;
  addFeedbackNote: (id: string, note: string) => void;
  createTicketFromFeedback: (id: string) => HRTicket | null;

  users: UserProfile[];
  addUser: (user: Omit<UserProfile, 'id' | 'avatarColor'>) => void;
  updateUser: (id: string, patch: Partial<UserProfile>) => void;
  toggleUserStatus: (id: string) => void;

  rolePermissions: RolePermissionsMatrix;
  toggleRolePermission: (role: UserRole, permissionKey: string) => void;

  auditLogs: AuditLogEntry[];
  addAuditLog: (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'ipAddress'>) => void;

  notifications: AppNotification[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: (scope: 'employee' | 'admin') => void;

  aiConfig: AIConfigurationSettings;
  updateAIConfig: (cfg: AIConfigurationSettings) => void;

  toasts: ToastItem[];
  pushToast: (message: string, severity?: ToastItem['severity']) => void;
  dismissToast: (id: string) => void;
  resetDemoData: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentRole, setCurrentRole] = useState<UserRole>(() => authService.getCurrentRole());
  const [profileOverrides, setProfileOverrides] = useState<Partial<UserProfile>>(() =>
    employeeService.getProfileOverrides()
  );

  const [documents, setDocuments] = useState<HRDocument[]>(() => documentService.getDocuments());
  const [conversations, setConversations] = useState<ChatConversation[]>(() =>
    chatService.getConversations()
  );
  const [tickets, setTickets] = useState<HRTicket[]>(() => ticketService.getTickets());
  const [queries, setQueries] = useState<EmployeeQueryLog[]>(() => analyticsService.getQueries());
  const [feedbackList, setFeedbackList] = useState<FeedbackEscalation[]>(() =>
    analyticsService.getFeedback()
  );
  const [users, setUsers] = useState<UserProfile[]>(() => userService.getUsers());
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsMatrix>(() =>
    userService.getRolePermissions()
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(() =>
    analyticsService.getAuditLogs()
  );
  const [notifications, setNotifications] = useState<AppNotification[]>(() =>
    employeeService.getNotifications()
  );
  const [aiConfig, setAIConfig] = useState<AIConfigurationSettings>(() =>
    analyticsService.getAIConfig()
  );
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const currentUser = useMemo<UserProfile>(() => {
    const base = authService.getUserForRole(currentRole);
    if (currentRole === 'employee') {
      return { ...base, ...profileOverrides };
    }
    return base;
  }, [currentRole, profileOverrides]);

  const [language, setLanguageState] = useState<SupportedLanguage>(
    () => (profileOverrides.preferredLanguage as SupportedLanguage) || 'English'
  );

  const pushToast = useCallback(
    (message: string, severity: ToastItem['severity'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, severity }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const addAuditLog = useCallback(
    (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'ipAddress'>) => {
      const nextEntry: AuditLogEntry = {
        ...entry,
        id: `aud-${Date.now()}`,
        timestamp: new Date().toISOString(),
        ipAddress: '10.24.18.42',
      };
      setAuditLogs((prev) => {
        const updated = [nextEntry, ...prev];
        analyticsService.saveAuditLogs(updated);
        return updated;
      });
    },
    []
  );

  const pushNotification = useCallback(
    (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>) => {
      const item: AppNotification = {
        ...notif,
        id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      setNotifications((prev) => {
        const updated = [item, ...prev];
        employeeService.saveNotifications(updated);
        return updated;
      });
    },
    []
  );

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setLanguageState(lang);
      const updated = employeeService.saveProfileOverrides({ preferredLanguage: lang });
      setProfileOverrides(updated);
    },
    []
  );

  const switchRole = useCallback(
    (role: UserRole) => {
      authService.setCurrentRole(role);
      setCurrentRole(role);
      setIsAuthenticated(true);
      pushToast(`Switched demo view to ${formatRoleLabel(role)}`, 'info');
    },
    [pushToast]
  );

  const login = useCallback(
    (email: string, role: UserRole) => {
      authService.loginMock(email, role);
      setCurrentRole(role);
      setIsAuthenticated(true);
      addAuditLog({
        user: authService.getUserForRole(role).name,
        role: formatRoleLabel(role),
        action: 'Signed In',
        module: 'Auth',
        description: `Demo session started as ${formatRoleLabel(role)}`,
        result: 'Success',
      });
      pushToast(`Welcome back, ${authService.getUserForRole(role).name}`, 'success');
    },
    [addAuditLog, pushToast]
  );

  const logout = useCallback(() => {
    setIsAuthenticated(false);
    pushToast('Signed out of current demo session', 'info');
  }, [pushToast]);

  const updateEmployeePreferences = useCallback(
    (prefs: {
      preferredLanguage?: SupportedLanguage;
      phoneExtension?: string;
      emailNotifications?: boolean;
      policyDigest?: boolean;
    }) => {
      const updated = employeeService.saveProfileOverrides(prefs);
      setProfileOverrides(updated);
      if (prefs.preferredLanguage) {
        setLanguageState(prefs.preferredLanguage);
      }
      pushToast('Profile preferences updated', 'success');
    },
    [pushToast]
  );

  /* ---------------- DOCUMENTS ---------------- */
  const addDocument = useCallback(
    (doc: HRDocument) => {
      setDocuments((prev) => {
        const next = [doc, ...prev];
        documentService.saveDocuments(next);
        return next;
      });
      addAuditLog({
        user: currentUser.name,
        role: formatRoleLabel(currentRole),
        action: 'Uploaded Document',
        module: 'Documents',
        description: `Uploaded ${doc.name} (v${doc.version}) with status ${doc.status}`,
        result: 'Success',
      });
      if (doc.status === 'PENDING_APPROVAL') {
        pushNotification({
          recipientScope: 'admin',
          title: 'Document Submitted for Approval',
          message: `${doc.name} (v${doc.version}) is ready for policy review.`,
          type: 'warning',
          linkTo: '/admin/approvals',
        });
      }
    },
    [addAuditLog, currentRole, currentUser.name, pushNotification]
  );

  const updateDocument = useCallback(
    (id: string, patch: Partial<HRDocument>) => {
      setDocuments((prev) => {
        const next = prev.map((d) => (d.id === id ? { ...d, ...patch } : d));
        documentService.saveDocuments(next);
        return next;
      });
      pushToast('Document metadata updated', 'success');
    },
    [pushToast]
  );

  const deleteDocument = useCallback(
    (id: string) => {
      const target = documents.find((d) => d.id === id);
      setDocuments((prev) => {
        const next = prev.filter((d) => d.id !== id);
        documentService.saveDocuments(next);
        return next;
      });
      if (target) {
        addAuditLog({
          user: currentUser.name,
          role: formatRoleLabel(currentRole),
          action: 'Deleted Document',
          module: 'Documents',
          description: `Removed ${target.name} (v${target.version}) from Knowledge Base`,
          result: 'Success',
        });
      }
      pushToast('Document deleted from Knowledge Base', 'info');
    },
    [addAuditLog, currentRole, currentUser.name, documents, pushToast]
  );

  const submitDocumentForApproval = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setDocuments((prev) => {
        const next = prev.map((d) =>
          d.id === id
            ? {
                ...d,
                status: 'PENDING_APPROVAL' as const,
                processing: {
                  ...d.processing,
                  textExtraction: 'Completed' as const,
                  chunking: 'Completed' as const,
                  embedding: 'Completed' as const,
                  vectorIndexing: 'Completed' as const,
                  chunksCount: d.processing.chunksCount || 24,
                  lastUpdated: now,
                },
                approvalHistory: [
                  ...d.approvalHistory,
                  {
                    id: `ap-${Date.now()}`,
                    actor: currentUser.name,
                    action: 'Submitted' as const,
                    timestamp: now,
                    comment: 'Submitted to HR Approval Queue.',
                  },
                ],
              }
            : d
        );
        documentService.saveDocuments(next);
        return next;
      });
      pushToast('Submitted document to Approval Queue', 'success');
    },
    [currentUser.name, pushToast]
  );

  const approveDocument = useCallback(
    (id: string, comment?: string) => {
      const target = documents.find((d) => d.id === id);
      setDocuments((prev) => {
        const next = prev.map((d) =>
          d.id === id ? approvalService.approveDocument(d, currentUser.name, comment) : d
        );
        documentService.saveDocuments(next);
        return next;
      });
      if (target) {
        addAuditLog({
          user: currentUser.name,
          role: formatRoleLabel(currentRole),
          action: 'Approved & Published',
          module: 'Approvals',
          description: `Approved and published ${target.name} (v${target.version})`,
          result: 'Success',
        });
        pushNotification({
          recipientScope: 'employee',
          title: `Policy Published: ${target.name}`,
          message: `Version ${target.version} is now approved and searchable in the AI HR Assistant.`,
          type: 'success',
          linkTo: '/employee/assistant',
        });
      }
      pushToast('Document approved and published to AI Assistant', 'success');
    },
    [addAuditLog, currentRole, currentUser.name, documents, pushNotification, pushToast]
  );

  const rejectDocument = useCallback(
    (id: string, reason: string) => {
      const target = documents.find((d) => d.id === id);
      setDocuments((prev) => {
        const next = prev.map((d) =>
          d.id === id ? approvalService.rejectDocument(d, currentUser.name, reason) : d
        );
        documentService.saveDocuments(next);
        return next;
      });
      if (target) {
        addAuditLog({
          user: currentUser.name,
          role: formatRoleLabel(currentRole),
          action: 'Rejected Document',
          module: 'Approvals',
          description: `Rejected ${target.name}: ${reason}`,
          result: 'Success',
        });
      }
      pushToast('Document rejected with reason recorded', 'warning');
    },
    [addAuditLog, currentRole, currentUser.name, documents, pushToast]
  );

  const archiveDocument = useCallback(
    (id: string) => {
      const now = new Date().toISOString();
      setDocuments((prev) => {
        const next = prev.map((d) =>
          d.id === id
            ? {
                ...d,
                status: 'ARCHIVED' as const,
                approvalHistory: [
                  ...d.approvalHistory,
                  {
                    id: `ap-${Date.now()}`,
                    actor: currentUser.name,
                    action: 'Archived' as const,
                    timestamp: now,
                  },
                ],
              }
            : d
        );
        documentService.saveDocuments(next);
        return next;
      });
      pushToast('Document archived and removed from employee search', 'info');
    },
    [currentUser.name, pushToast]
  );

  /* ---------------- CHAT & QUERIES ---------------- */
  const upsertConversation = useCallback((conv: ChatConversation) => {
    setConversations((prev) => {
      const exists = prev.some((c) => c.id === conv.id);
      const next = exists
        ? [conv, ...prev.filter((c) => c.id !== conv.id)]
        : [conv, ...prev];
      chatService.saveConversations(next);
      return next;
    });
  }, []);

  const renameConversation = useCallback(
    (id: string, title: string) => {
      setConversations((prev) => {
        const next = prev.map((c) => (c.id === id ? { ...c, title: title.trim() || c.title } : c));
        chatService.saveConversations(next);
        return next;
      });
      pushToast('Conversation renamed', 'success');
    },
    [pushToast]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      setConversations((prev) => {
        const next = prev.filter((c) => c.id !== id);
        chatService.saveConversations(next);
        return next;
      });
      pushToast('Conversation deleted', 'info');
    },
    [pushToast]
  );

  const logEmployeeQuery = useCallback((entry: EmployeeQueryLog) => {
    setQueries((prev) => {
      const next = [entry, ...prev];
      analyticsService.saveQueries(next);
      return next;
    });
  }, []);

  const setMessageFeedback = useCallback(
    (conversationId: string, messageId: string, feedback: 'helpful' | 'not_helpful') => {
      let targetQuestion = '';
      let targetAnswer = '';
      let targetSource = 'No source cited';

      setConversations((prev) => {
        const next = prev.map((conv) => {
          if (conv.id !== conversationId) return conv;
          const idx = conv.messages.findIndex((m) => m.id === messageId);
          if (idx >= 0) {
            targetAnswer = conv.messages[idx].content;
            if (conv.messages[idx].source) {
              targetSource = `${conv.messages[idx].source!.documentName} (v${conv.messages[idx].source!.version}, p.${conv.messages[idx].source!.page})`;
            }
            if (idx > 0) targetQuestion = conv.messages[idx - 1].content;
          }
          return {
            ...conv,
            messages: conv.messages.map((m) =>
              m.id === messageId ? { ...m, feedback } : m
            ),
          };
        });
        chatService.saveConversations(next);
        return next;
      });

      if (feedback === 'not_helpful' && targetAnswer) {
        const newFb: FeedbackEscalation = {
          id: `fb-${Date.now().toString().slice(-4)}`,
          queryId: `qry-${Date.now().toString().slice(-4)}`,
          employeeName: currentUser.name,
          question: targetQuestion || 'Employee policy question',
          aiAnswer: targetAnswer,
          feedbackType: 'Incomplete',
          retrievedSource: targetSource,
          date: new Date().toISOString(),
          reviewStatus: 'Pending Review',
          internalNotes: [],
        };
        setFeedbackList((prev) => {
          const next = [newFb, ...prev];
          analyticsService.saveFeedback(next);
          return next;
        });
      }

      pushToast(
        feedback === 'helpful'
          ? 'Thanks for your feedback!'
          : 'Feedback logged for HR quality review',
        feedback === 'helpful' ? 'success' : 'info'
      );
    },
    [currentUser.name, pushToast]
  );

  const toggleQueryEscalation = useCallback(
    (queryId: string) => {
      setQueries((prev) => {
        const next = prev.map((q) =>
          q.id === queryId
            ? {
                ...q,
                escalated: !q.escalated,
                status: !q.escalated ? ('Escalated' as const) : ('Answered' as const),
              }
            : q
        );
        analyticsService.saveQueries(next);
        return next;
      });
      pushToast('Query escalation status updated', 'info');
    },
    [pushToast]
  );

  /* ---------------- TICKETS ---------------- */
  const createTicket = useCallback(
    (payload: {
      subject: string;
      category: HRTicket['category'];
      description: string;
      priority: TicketPriority;
      attachments?: TicketAttachment[];
      employeeOverride?: { name: string; id: string; email: string; dept: string };
    }) => {
      const now = new Date().toISOString();
      const id = `TKT-${Math.floor(4830 + Math.random() * 900)}`;
      const emp = payload.employeeOverride || {
        name: currentUser.name,
        id: currentUser.employeeId,
        email: currentUser.email,
        dept: currentUser.department,
      };
      const newTicket: HRTicket = {
        id,
        subject: payload.subject,
        category: payload.category,
        description: payload.description,
        employeeId: emp.id,
        employeeName: emp.name,
        employeeEmail: emp.email,
        employeeDepartment: emp.dept,
        priority: payload.priority,
        status: 'Open',
        assignedTo: 'Maya Lin',
        createdAt: now,
        updatedAt: now,
        attachments: payload.attachments || [],
        timeline: [
          {
            id: `tl-${Date.now()}`,
            author: emp.name,
            authorRole: 'Employee',
            content: payload.description,
            timestamp: now,
            attachment: payload.attachments?.[0],
          },
        ],
        assignmentHistory: [
          {
            id: `as-${Date.now()}`,
            from: 'Unassigned',
            to: 'Maya Lin',
            changedBy: 'System Router',
            reason: `Auto-assigned for ${payload.category}`,
            timestamp: now,
          },
        ],
      };

      setTickets((prev) => {
        const next = [newTicket, ...prev];
        ticketService.saveTickets(next);
        return next;
      });

      pushNotification({
        recipientScope: 'admin',
        title: `New HR Ticket: ${id}`,
        message: `${emp.name} opened "${payload.subject}" (${payload.priority}).`,
        type: payload.priority === 'Urgent' || payload.priority === 'High' ? 'warning' : 'info',
        linkTo: '/admin/tickets',
      });

      pushToast(`Ticket ${id} created successfully`, 'success');
      return newTicket;
    },
    [currentUser, pushNotification, pushToast]
  );

  const replyToTicket = useCallback(
    (
      ticketId: string,
      content: string,
      options?: { isInternalNote?: boolean; attachment?: TicketAttachment }
    ) => {
      const now = new Date().toISOString();
      const isHR = currentRole !== 'employee';
      const isInternal = Boolean(options?.isInternalNote && isHR);

      setTickets((prev) => {
        const next = prev.map((t) => {
          if (t.id !== ticketId) return t;
          const nextStatus: TicketStatus =
            isHR && !isInternal && t.status === 'Open' ? 'In Progress' : t.status;
          return {
            ...t,
            status: nextStatus,
            updatedAt: now,
            attachments: options?.attachment
              ? [...t.attachments, options.attachment]
              : t.attachments,
            timeline: [
              ...t.timeline,
              {
                id: `tl-${Date.now()}`,
                author: currentUser.name,
                authorRole: (isHR ? 'HR Admin' : 'Employee') as 'HR Admin' | 'Employee',
                content,
                timestamp: now,
                isInternalNote: isInternal,
                attachment: options?.attachment,
              },
            ],
          };
        });
        ticketService.saveTickets(next);
        return next;
      });

      if (isHR && !isInternal) {
        pushNotification({
          recipientScope: 'employee',
          title: `HR replied to Ticket ${ticketId}`,
          message: `${currentUser.name}: ${content.slice(0, 80)}`,
          type: 'info',
          linkTo: '/employee/tickets',
        });
      }

      pushToast(isInternal ? 'Internal HR note added' : 'Reply posted to ticket', 'success');
    },
    [currentRole, currentUser.name, pushNotification, pushToast]
  );

  const reassignTicket = useCallback(
    (ticketId: string, assignee: string, reason?: string) => {
      const now = new Date().toISOString();
      setTickets((prev) => {
        const next = prev.map((t) => {
          if (t.id !== ticketId) return t;
          return {
            ...t,
            assignedTo: assignee,
            updatedAt: now,
            assignmentHistory: [
              ...t.assignmentHistory,
              {
                id: `as-${Date.now()}`,
                from: t.assignedTo,
                to: assignee,
                changedBy: currentUser.name,
                reason,
                timestamp: now,
              },
            ],
          };
        });
        ticketService.saveTickets(next);
        return next;
      });
      addAuditLog({
        user: currentUser.name,
        role: formatRoleLabel(currentRole),
        action: 'Reassigned Ticket',
        module: 'Tickets',
        description: `Assigned ${ticketId} to ${assignee}${reason ? ` (${reason})` : ''}`,
        result: 'Success',
      });
      pushToast(`Ticket ${ticketId} assigned to ${assignee}`, 'success');
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const updateTicketStatus = useCallback(
    (ticketId: string, status: TicketStatus) => {
      const now = new Date().toISOString();
      setTickets((prev) => {
        const next = prev.map((t) =>
          t.id === ticketId
            ? {
                ...t,
                status,
                updatedAt: now,
                timeline: [
                  ...t.timeline,
                  {
                    id: `tl-${Date.now()}`,
                    author: currentUser.name,
                    authorRole: 'System' as const,
                    content: `Ticket status changed to ${status}.`,
                    timestamp: now,
                  },
                ],
              }
            : t
        );
        ticketService.saveTickets(next);
        return next;
      });
      if (status === 'Resolved' || status === 'Closed') {
        pushNotification({
          recipientScope: 'employee',
          title: `Ticket ${ticketId} marked ${status}`,
          message: `${currentUser.name} updated your ticket status to ${status}.`,
          type: 'success',
          linkTo: '/employee/tickets',
        });
      }
      pushToast(`Ticket ${ticketId} marked ${status}`, 'success');
    },
    [currentUser.name, pushNotification, pushToast]
  );

  /* ---------------- FEEDBACK ---------------- */
  const updateFeedbackStatus = useCallback(
    (id: string, reviewStatus: FeedbackEscalation['reviewStatus']) => {
      setFeedbackList((prev) => {
        const next = prev.map((f) => (f.id === id ? { ...f, reviewStatus } : f));
        analyticsService.saveFeedback(next);
        return next;
      });
      pushToast(`Feedback item marked as ${reviewStatus}`, 'success');
    },
    [pushToast]
  );

  const addFeedbackNote = useCallback(
    (id: string, note: string) => {
      setFeedbackList((prev) => {
        const next = prev.map((f) =>
          f.id === id ? { ...f, internalNotes: [...f.internalNotes, note] } : f
        );
        analyticsService.saveFeedback(next);
        return next;
      });
      pushToast('Internal review note saved', 'success');
    },
    [pushToast]
  );

  const createTicketFromFeedback = useCallback(
    (id: string) => {
      const fb = feedbackList.find((f) => f.id === id);
      if (!fb) return null;
      const ticket = createTicket({
        subject: `AI Policy Escalation: ${fb.question.slice(0, 64)}`,
        category: 'General Inquiry',
        description: `Escalated from negative AI feedback (${fb.feedbackType}).\n\nEmployee Question: ${fb.question}\nAI Response: ${fb.aiAnswer}\nSource: ${fb.retrievedSource}`,
        priority: 'High',
        employeeOverride: {
          name: fb.employeeName,
          id: 'EMP-ESC',
          email: `${fb.employeeName.toLowerCase().replace(/\s+/g, '.')}@hrclause.io`,
          dept: 'Escalated Query',
        },
      });
      setFeedbackList((prev) => {
        const next = prev.map((f) =>
          f.id === id
            ? { ...f, reviewStatus: 'Ticket Created' as const, linkedTicketId: ticket.id }
            : f
        );
        analyticsService.saveFeedback(next);
        return next;
      });
      return ticket;
    },
    [createTicket, feedbackList]
  );

  /* ---------------- USERS & ROLES ---------------- */
  const addUser = useCallback(
    (user: Omit<UserProfile, 'id' | 'avatarColor'>) => {
      const palette = ['#08482D', '#1E6648', '#2E6F52', '#3A7D5C', '#145338', '#486E58'];
      const created: UserProfile = {
        ...user,
        id: `usr-${Date.now()}`,
        avatarColor: palette[Math.floor(Math.random() * palette.length)],
      };
      setUsers((prev) => {
        const next = [created, ...prev];
        userService.saveUsers(next);
        return next;
      });
      addAuditLog({
        user: currentUser.name,
        role: formatRoleLabel(currentRole),
        action: 'Created User',
        module: 'Users',
        description: `Added ${created.name} (${created.employeeId}) as ${formatRoleLabel(created.role)}`,
        result: 'Success',
      });
      pushToast(`Added ${created.name} to directory`, 'success');
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<UserProfile>) => {
      setUsers((prev) => {
        const next = prev.map((u) => (u.id === id ? { ...u, ...patch } : u));
        userService.saveUsers(next);
        return next;
      });
      addAuditLog({
        user: currentUser.name,
        role: formatRoleLabel(currentRole),
        action: 'Updated User',
        module: 'Users',
        description: `Updated user record ${id}`,
        result: 'Success',
      });
      pushToast('User account updated', 'success');
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const toggleUserStatus = useCallback(
    (id: string) => {
      const target = users.find((u) => u.id === id);
      if (!target) return;
      const nextStatus: UserProfile['status'] =
        target.status === 'Active' ? 'Inactive' : 'Active';
      setUsers((prev) => {
        const next = prev.map((u) => (u.id === id ? { ...u, status: nextStatus } : u));
        userService.saveUsers(next);
        return next;
      });
      addAuditLog({
        user: currentUser.name,
        role: formatRoleLabel(currentRole),
        action: nextStatus === 'Active' ? 'Reactivated User' : 'Deactivated User',
        module: 'Users',
        description: `Set ${target.name} (${target.employeeId}) to ${nextStatus}`,
        result: 'Success',
      });
      pushToast(`${target.name} is now ${nextStatus}`, 'info');
    },
    [addAuditLog, currentRole, currentUser.name, pushToast, users]
  );

  const toggleRolePermission = useCallback(
    (role: UserRole, permissionKey: string) => {
      if (currentRole !== 'super_admin') {
        pushToast('Only Super Admins can modify role permissions', 'warning');
        return;
      }
      setRolePermissions((prev) => {
        const next: RolePermissionsMatrix = {
          ...prev,
          [role]: {
            ...prev[role],
            [permissionKey]: !prev[role][permissionKey],
          },
        };
        userService.saveRolePermissions(next);
        return next;
      });
      addAuditLog({
        user: currentUser.name,
        role: 'Super Admin',
        action: 'Updated Permission',
        module: 'Roles',
        description: `Toggled "${permissionKey}" for ${formatRoleLabel(role)}`,
        result: 'Success',
      });
      pushToast('Role permission matrix updated', 'success');
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  /* ---------------- NOTIFICATIONS & AI CONFIG ---------------- */
  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => {
      const next = prev.map((n) => (n.id === id ? { ...n, read: true } : n));
      employeeService.saveNotifications(next);
      return next;
    });
  }, []);

  const markAllNotificationsRead = useCallback(
    (scope: 'employee' | 'admin') => {
      setNotifications((prev) => {
        const next = prev.map((n) =>
          n.recipientScope === scope || n.recipientScope === 'all' ? { ...n, read: true } : n
        );
        employeeService.saveNotifications(next);
        return next;
      });
      pushToast('All notifications marked as read', 'info');
    },
    [pushToast]
  );

  const updateAIConfig = useCallback(
    (cfg: AIConfigurationSettings) => {
      setAIConfig(cfg);
      analyticsService.saveAIConfig(cfg);
      addAuditLog({
        user: currentUser.name,
        role: formatRoleLabel(currentRole),
        action: 'Updated AI Config',
        module: 'AI Config',
        description: `Saved retrieval Top-K=${cfg.topK}, Threshold=${cfg.similarityThreshold}, Temp=${cfg.temperature}`,
        result: 'Success',
      });
      pushToast('AI configuration saved', 'success');
    },
    [addAuditLog, currentRole, currentUser.name, pushToast]
  );

  const resetDemoData = useCallback(() => {
    clearAppStorage();
    window.location.reload();
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      isAuthenticated,
      currentRole,
      currentUser,
      language,
      setLanguage,
      switchRole,
      login,
      logout,
      updateEmployeePreferences,
      documents,
      addDocument,
      updateDocument,
      deleteDocument,
      submitDocumentForApproval,
      approveDocument,
      rejectDocument,
      archiveDocument,
      conversations,
      upsertConversation,
      renameConversation,
      deleteConversation,
      setMessageFeedback,
      tickets,
      createTicket,
      replyToTicket,
      reassignTicket,
      updateTicketStatus,
      queries,
      logEmployeeQuery,
      toggleQueryEscalation,
      feedbackList,
      updateFeedbackStatus,
      addFeedbackNote,
      createTicketFromFeedback,
      users,
      addUser,
      updateUser,
      toggleUserStatus,
      rolePermissions,
      toggleRolePermission,
      auditLogs,
      addAuditLog,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      aiConfig,
      updateAIConfig,
      toasts,
      pushToast,
      dismissToast,
      resetDemoData,
    }),
    [
      isAuthenticated,
      currentRole,
      currentUser,
      language,
      setLanguage,
      switchRole,
      login,
      logout,
      updateEmployeePreferences,
      documents,
      addDocument,
      updateDocument,
      deleteDocument,
      submitDocumentForApproval,
      approveDocument,
      rejectDocument,
      archiveDocument,
      conversations,
      upsertConversation,
      renameConversation,
      deleteConversation,
      setMessageFeedback,
      tickets,
      createTicket,
      replyToTicket,
      reassignTicket,
      updateTicketStatus,
      queries,
      logEmployeeQuery,
      toggleQueryEscalation,
      feedbackList,
      updateFeedbackStatus,
      addFeedbackNote,
      createTicketFromFeedback,
      users,
      addUser,
      updateUser,
      toggleUserStatus,
      rolePermissions,
      toggleRolePermission,
      auditLogs,
      addAuditLog,
      notifications,
      markNotificationRead,
      markAllNotificationsRead,
      aiConfig,
      updateAIConfig,
      toasts,
      pushToast,
      dismissToast,
      resetDemoData,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
};

export function useApp(): AppContextValue {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used inside AppProvider');
  }
  return ctx;
}
