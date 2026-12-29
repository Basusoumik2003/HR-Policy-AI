import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import { auth, googleAuthProvider } from '../lib/firebase';
import { INITIAL_AI_CONFIG } from '../mocks/admin.mock';
import { INITIAL_ROLE_PERMISSIONS } from '../mocks/users.mock';
import { approvalService } from '../services/approval.service';
import {
  checkIsAdminUser,
  firestoreService,
  seedInitialWorkspaceIfEmpty,
  subscribeAuditLogs,
  subscribeConversations,
  subscribeDocuments,
  subscribeFeedback,
  subscribeNotifications,
  subscribeQueries,
  subscribeTickets,
  subscribeUsers,
  subscribeWorkspaceSettings,
  syncAuthenticatedUserProfile,
} from '../services/firestore.service';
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

const DEFAULT_GUEST_PROFILE: UserProfile = {
  id: 'guest',
  employeeId: 'EMP-000',
  name: 'Guest User',
  email: '',
  department: 'Workspace',
  designation: 'Employee',
  reportingManager: 'People Operations',
  joiningDate: new Date().toISOString().slice(0, 10),
  role: 'employee',
  status: 'Active',
  preferredLanguage: 'English',
  phoneExtension: '',
  workLocation: 'Remote',
  emailNotifications: true,
  policyDigest: true,
  avatarColor: '#08482D',
};

interface AppContextValue {
  authReady: boolean;
  firebaseUser: User | null;
  isAuthenticated: boolean;
  isAdminAccount: boolean;
  currentRole: UserRole;
  currentUser: UserProfile;
  language: SupportedLanguage;
  setLanguage: (lang: SupportedLanguage) => void;
  switchRole: (role: UserRole) => void;
  signInWithGoogle: () => Promise<UserRole | null>;
  logout: () => Promise<void>;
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
  const [authReady, setAuthReady] = useState(false);
  const [firebaseUser, setFirebaseUser] = useState<User | null>(null);
  const [isAdminAccount, setIsAdminAccount] = useState(false);
  const [currentUser, setCurrentUser] = useState<UserProfile>(DEFAULT_GUEST_PROFILE);
  const [currentRole, setCurrentRole] = useState<UserRole>('employee');
  const [language, setLanguageState] = useState<SupportedLanguage>('English');

  const [documents, setDocuments] = useState<HRDocument[]>([]);
  const [conversations, setConversations] = useState<ChatConversation[]>([]);
  const [tickets, setTickets] = useState<HRTicket[]>([]);
  const [queries, setQueries] = useState<EmployeeQueryLog[]>([]);
  const [feedbackList, setFeedbackList] = useState<FeedbackEscalation[]>([]);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [rolePermissions, setRolePermissions] = useState<RolePermissionsMatrix>(
    INITIAL_ROLE_PERMISSIONS
  );
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [notifications, setNotifications] = useState<AppNotification[]>([]);
  const [aiConfig, setAIConfig] = useState<AIConfigurationSettings>(INITIAL_AI_CONFIG);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const isAuthenticated = Boolean(firebaseUser);

  const pushToast = useCallback(
    (message: string, severity: ToastItem['severity'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev, { id, message, severity }]);
      window.setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const reportWriteError = useCallback(
    (error: unknown, fallbackMessage: string) => {
      console.error(fallbackMessage, error);
      const raw = error instanceof Error ? error.message : String(error);
      if (raw.includes('Quota exceeded')) {
        pushToast('Daily Firestore quota exceeded. Quota resets tomorrow.', 'error');
      } else if (raw.includes('Missing or insufficient permissions')) {
        pushToast('You do not have permission for this action.', 'error');
      } else {
        pushToast(fallbackMessage, 'error');
      }
    },
    [pushToast]
  );

  /* ---------------- FIREBASE AUTH & SUBSCRIPTIONS ---------------- */
  useEffect(() => {
    let active = true;
    const unsubscribes: (() => void)[] = [];

    const clearSubscriptions = () => {
      while (unsubscribes.length) {
        const unsub = unsubscribes.pop();
        try {
          unsub?.();
        } catch {
          // ignore cleanup error
        }
      }
    };

    const unsubAuth = onAuthStateChanged(auth, async (user) => {
      clearSubscriptions();

      if (!user) {
        if (!active) return;
        setFirebaseUser(null);
        setIsAdminAccount(false);
        setCurrentUser(DEFAULT_GUEST_PROFILE);
        setCurrentRole('employee');
        setDocuments([]);
        setConversations([]);
        setTickets([]);
        setQueries([]);
        setFeedbackList([]);
        setUsers([]);
        setAuditLogs([]);
        setNotifications([]);
        setAuthReady(true);
        return;
      }

      try {
        const [profile, adminFlag] = await Promise.all([
          syncAuthenticatedUserProfile(user),
          checkIsAdminUser(user),
        ]);

        if (!active) return;

        setFirebaseUser(user);
        setIsAdminAccount(adminFlag);
        setCurrentUser(profile);
        setCurrentRole(adminFlag ? profile.role : 'employee');
        setLanguageState(profile.preferredLanguage || 'English');

        if (adminFlag) {
          void seedInitialWorkspaceIfEmpty(user, true);
        }

        // Attach real-time Firestore listeners only after auth is ready & verified
        unsubscribes.push(
          subscribeDocuments(adminFlag, setDocuments),
          subscribeConversations(user.uid, adminFlag, setConversations),
          subscribeTickets(user.uid, adminFlag, setTickets),
          subscribeQueries(user.uid, adminFlag, setQueries),
          subscribeFeedback(user.uid, adminFlag, setFeedbackList),
          subscribeNotifications(user.uid, adminFlag, setNotifications)
        );

        if (adminFlag) {
          unsubscribes.push(
            subscribeUsers(true, setUsers),
            subscribeAuditLogs(true, setAuditLogs),
            subscribeWorkspaceSettings(true, setAIConfig, setRolePermissions)
          );
        } else {
          setUsers([profile]);
          setAuditLogs([]);
        }

        setAuthReady(true);
      } catch (error) {
        console.error('Failed to initialize authenticated session:', error);
        if (active) {
          setFirebaseUser(user);
          setAuthReady(true);
        }
      }
    });

    return () => {
      active = false;
      clearSubscriptions();
      unsubAuth();
    };
  }, []);

  const addAuditLog = useCallback(
    (entry: Omit<AuditLogEntry, 'id' | 'timestamp' | 'ipAddress'>) => {
      if (!firebaseUser) return;
      const nextEntry: AuditLogEntry = {
        ...entry,
        id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        ipAddress: 'Web Client',
      };
      void firestoreService.createAuditLog(nextEntry, firebaseUser.uid).catch((err) => {
        console.error('Audit log write failed:', err);
      });
    },
    [firebaseUser]
  );

  const pushNotification = useCallback(
    (notif: Omit<AppNotification, 'id' | 'timestamp' | 'read'>, recipientUidOverride?: string) => {
      if (!firebaseUser) return;
      const item: AppNotification = {
        ...notif,
        id: `not-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        timestamp: new Date().toISOString(),
        read: false,
      };
      const recipientUid =
        recipientUidOverride ||
        (notif.recipientScope === 'admin' ? 'admin' : firebaseUser.uid);
      void firestoreService.createNotification(item, recipientUid).catch((err) => {
        console.error('Notification write failed:', err);
      });
    },
    [firebaseUser]
  );

  const signInWithGoogle = useCallback(async (): Promise<UserRole | null> => {
    try {
      const result = await signInWithPopup(auth, googleAuthProvider);
      const user = result.user;
      const [profile, adminFlag] = await Promise.all([
        syncAuthenticatedUserProfile(user),
        checkIsAdminUser(user),
      ]);
      const resolvedRole: UserRole = adminFlag ? profile.role : 'employee';

      setFirebaseUser(user);
      setIsAdminAccount(adminFlag);
      setCurrentUser(profile);
      setCurrentRole(resolvedRole);
      setLanguageState(profile.preferredLanguage || 'English');

      void firestoreService
        .createAuditLog(
          {
            id: `aud-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
            user: profile.name,
            role: formatRoleLabel(resolvedRole),
            action: 'Google Sign-In',
            module: 'Auth',
            description: `Signed in via Google Authentication as ${profile.email}`,
            timestamp: new Date().toISOString(),
            ipAddress: 'Web Client',
            result: 'Success',
          },
          user.uid
        )
        .catch(() => {});

      pushToast(`Welcome, ${profile.name}`, 'success');
      return resolvedRole;
    } catch (error: unknown) {
      const code = (error as { code?: string })?.code;
      if (code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request') {
        pushToast('Sign-in was cancelled.', 'info');
      } else if (code === 'auth/popup-blocked') {
        pushToast('Please allow pop-ups in your browser to sign in with Google.', 'warning');
      } else {
        reportWriteError(error, 'Google Sign-In failed. Please try again.');
      }
      return null;
    }
  }, [pushToast, reportWriteError]);

  const logout = useCallback(async () => {
    try {
      await signOut(auth);
      pushToast('Signed out securely', 'info');
    } catch (error) {
      reportWriteError(error, 'Failed to sign out');
    }
  }, [pushToast, reportWriteError]);

  const switchRole = useCallback(
    (role: UserRole) => {
      if (!isAdminAccount && role !== 'employee') {
        pushToast('Admin portal access requires an authorized HR Admin account.', 'warning');
        return;
      }
      setCurrentRole(role);
      pushToast(`Switched workspace view to ${formatRoleLabel(role)}`, 'info');
    },
    [isAdminAccount, pushToast]
  );

  const setLanguage = useCallback(
    (lang: SupportedLanguage) => {
      setLanguageState(lang);
      setCurrentUser((prev) => ({ ...prev, preferredLanguage: lang }));
      if (firebaseUser) {
        void firestoreService
          .updateOwnPreferences(firebaseUser.uid, { preferredLanguage: lang })
          .catch((err) => reportWriteError(err, 'Could not save language preference'));
      }
    },
    [firebaseUser, reportWriteError]
  );

  const updateEmployeePreferences = useCallback(
    (prefs: {
      preferredLanguage?: SupportedLanguage;
      phoneExtension?: string;
      emailNotifications?: boolean;
      policyDigest?: boolean;
    }) => {
      if (!firebaseUser) return;
      setCurrentUser((prev) => ({ ...prev, ...prefs }));
      if (prefs.preferredLanguage) {
        setLanguageState(prefs.preferredLanguage);
      }
      void firestoreService
        .updateOwnPreferences(firebaseUser.uid, prefs)
        .then(() => pushToast('Profile preferences saved', 'success'))
        .catch((err) => reportWriteError(err, 'Failed to save preferences'));
    },
    [firebaseUser, pushToast, reportWriteError]
  );

  /* ---------------- DOCUMENTS ---------------- */
  const addDocument = useCallback(
    (docItem: HRDocument) => {
      if (!firebaseUser) return;
      void firestoreService
        .createDocument(docItem, firebaseUser.uid)
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: formatRoleLabel(currentRole),
            action: 'Uploaded Document',
            module: 'Documents',
            description: `Uploaded ${docItem.name} (v${docItem.version}) with status ${docItem.status}`,
            result: 'Success',
          });
          if (docItem.status === 'PENDING_APPROVAL') {
            pushNotification({
              recipientScope: 'admin',
              title: 'Document Submitted for Approval',
              message: `${docItem.name} (v${docItem.version}) is ready for policy review.`,
              type: 'warning',
              linkTo: '/admin/approvals',
            });
          }
        })
        .catch((err) => reportWriteError(err, 'Failed to save document'));
    },
    [addAuditLog, currentRole, currentUser.name, firebaseUser, pushNotification, reportWriteError]
  );

  const updateDocument = useCallback(
    (id: string, patch: Partial<HRDocument>) => {
      void firestoreService
        .updateDocument(id, patch)
        .then(() => pushToast('Document metadata updated', 'success'))
        .catch((err) => reportWriteError(err, 'Failed to update document'));
    },
    [pushToast, reportWriteError]
  );

  const deleteDocument = useCallback(
    (id: string) => {
      const target = documents.find((d) => d.id === id);
      void firestoreService
        .deleteDocument(id)
        .then(() => {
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
        })
        .catch((err) => reportWriteError(err, 'Failed to delete document'));
    },
    [addAuditLog, currentRole, currentUser.name, documents, pushToast, reportWriteError]
  );

  const submitDocumentForApproval = useCallback(
    (id: string) => {
      const target = documents.find((d) => d.id === id);
      if (!target) return;
      const now = new Date().toISOString();
      const patch: Partial<HRDocument> = {
        status: 'PENDING_APPROVAL',
        processing: {
          ...target.processing,
          textExtraction: 'Completed',
          chunking: 'Completed',
          embedding: 'Completed',
          vectorIndexing: 'Completed',
          chunksCount: target.processing.chunksCount || 24,
          lastUpdated: now,
        },
        approvalHistory: [
          ...target.approvalHistory,
          {
            id: `ap-${Date.now()}`,
            actor: currentUser.name,
            action: 'Submitted',
            timestamp: now,
            comment: 'Submitted to HR Approval Queue.',
          },
        ],
      };
      void firestoreService
        .updateDocument(id, patch)
        .then(() => pushToast('Submitted document to Approval Queue', 'success'))
        .catch((err) => reportWriteError(err, 'Failed to submit document for approval'));
    },
    [currentUser.name, documents, pushToast, reportWriteError]
  );

  const approveDocument = useCallback(
    (id: string, comment?: string) => {
      const target = documents.find((d) => d.id === id);
      if (!target) return;
      const approved = approvalService.approveDocument(target, currentUser.name, comment);
      void firestoreService
        .updateDocument(id, {
          status: approved.status,
          rejectionReason: '',
          processing: approved.processing,
          approvalHistory: approved.approvalHistory,
          versions: approved.versions,
        })
        .then(() => {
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
          pushToast('Document approved and published to AI Assistant', 'success');
        })
        .catch((err) => reportWriteError(err, 'Failed to approve document'));
    },
    [addAuditLog, currentRole, currentUser.name, documents, pushNotification, pushToast, reportWriteError]
  );

  const rejectDocument = useCallback(
    (id: string, reason: string) => {
      const target = documents.find((d) => d.id === id);
      if (!target) return;
      const rejected = approvalService.rejectDocument(target, currentUser.name, reason);
      void firestoreService
        .updateDocument(id, {
          status: rejected.status,
          rejectionReason: rejected.rejectionReason,
          approvalHistory: rejected.approvalHistory,
          versions: rejected.versions,
        })
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: formatRoleLabel(currentRole),
            action: 'Rejected Document',
            module: 'Approvals',
            description: `Rejected ${target.name}: ${reason}`,
            result: 'Success',
          });
          pushToast('Document rejected with reason recorded', 'warning');
        })
        .catch((err) => reportWriteError(err, 'Failed to reject document'));
    },
    [addAuditLog, currentRole, currentUser.name, documents, pushToast, reportWriteError]
  );

  const archiveDocument = useCallback(
    (id: string) => {
      const target = documents.find((d) => d.id === id);
      if (!target) return;
      const now = new Date().toISOString();
      void firestoreService
        .updateDocument(id, {
          status: 'ARCHIVED',
          approvalHistory: [
            ...target.approvalHistory,
            {
              id: `ap-${Date.now()}`,
              actor: currentUser.name,
              action: 'Archived',
              timestamp: now,
            },
          ],
        })
        .then(() => pushToast('Document archived and removed from employee search', 'info'))
        .catch((err) => reportWriteError(err, 'Failed to archive document'));
    },
    [currentUser.name, documents, pushToast, reportWriteError]
  );

  /* ---------------- CHAT & QUERIES ---------------- */
  const upsertConversation = useCallback(
    (conv: ChatConversation) => {
      if (!firebaseUser) return;
      void firestoreService
        .upsertConversation(conv, firebaseUser.uid)
        .catch((err) => reportWriteError(err, 'Failed to save conversation'));
    },
    [firebaseUser, reportWriteError]
  );

  const renameConversation = useCallback(
    (id: string, title: string) => {
      void firestoreService
        .renameConversation(id, title)
        .then(() => pushToast('Conversation renamed', 'success'))
        .catch((err) => reportWriteError(err, 'Failed to rename conversation'));
    },
    [pushToast, reportWriteError]
  );

  const deleteConversation = useCallback(
    (id: string) => {
      void firestoreService
        .deleteConversation(id)
        .then(() => pushToast('Conversation deleted', 'info'))
        .catch((err) => reportWriteError(err, 'Failed to delete conversation'));
    },
    [pushToast, reportWriteError]
  );

  const logEmployeeQuery = useCallback(
    (entry: EmployeeQueryLog) => {
      if (!firebaseUser) return;
      void firestoreService
        .createQueryLog(entry, firebaseUser.uid)
        .catch((err) => console.error('Failed to log query:', err));
    },
    [firebaseUser]
  );

  const setMessageFeedback = useCallback(
    (conversationId: string, messageId: string, feedback: 'helpful' | 'not_helpful') => {
      if (!firebaseUser) return;
      const conv = conversations.find((c) => c.id === conversationId);
      if (!conv) return;

      let targetQuestion = '';
      let targetAnswer = '';
      let targetSource = 'No source cited';

      const idx = conv.messages.findIndex((m) => m.id === messageId);
      if (idx >= 0) {
        targetAnswer = conv.messages[idx].content;
        if (conv.messages[idx].source) {
          targetSource = `${conv.messages[idx].source!.documentName} (v${conv.messages[idx].source!.version}, p.${conv.messages[idx].source!.page})`;
        }
        if (idx > 0) targetQuestion = conv.messages[idx - 1].content;
      }

      const updatedConv: ChatConversation = {
        ...conv,
        updatedAt: new Date().toISOString(),
        messages: conv.messages.map((m) => (m.id === messageId ? { ...m, feedback } : m)),
      };

      void firestoreService
        .upsertConversation(updatedConv, firebaseUser.uid)
        .catch((err) => reportWriteError(err, 'Failed to record feedback'));

      if (feedback === 'not_helpful' && targetAnswer) {
        const newFb: FeedbackEscalation = {
          id: `fb-${Date.now().toString().slice(-6)}`,
          queryId: `qry-${Date.now().toString().slice(-6)}`,
          employeeName: currentUser.name,
          question: targetQuestion || 'Employee policy question',
          aiAnswer: targetAnswer,
          feedbackType: 'Incomplete',
          retrievedSource: targetSource,
          date: new Date().toISOString(),
          reviewStatus: 'Pending Review',
          internalNotes: [],
        };
        void firestoreService
          .createFeedback(newFb, firebaseUser.uid)
          .catch((err) => console.error('Failed to log escalation feedback:', err));
      }

      pushToast(
        feedback === 'helpful'
          ? 'Thanks for your feedback!'
          : 'Feedback logged for HR quality review',
        feedback === 'helpful' ? 'success' : 'info'
      );
    },
    [conversations, currentUser.name, firebaseUser, pushToast, reportWriteError]
  );

  const toggleQueryEscalation = useCallback(
    (queryId: string) => {
      const target = queries.find((q) => q.id === queryId);
      if (!target) return;
      const nextEscalated = !target.escalated;
      const nextStatus: EmployeeQueryLog['status'] = nextEscalated ? 'Escalated' : 'Answered';
      void firestoreService
        .updateQueryEscalation(queryId, nextEscalated, nextStatus)
        .then(() => pushToast('Query escalation status updated', 'info'))
        .catch((err) => reportWriteError(err, 'Failed to update escalation'));
    },
    [pushToast, queries, reportWriteError]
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
      const id = `TKT-${Math.floor(4830 + Math.random() * 9000)}`;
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
            ...(payload.attachments?.[0] ? { attachment: payload.attachments[0] } : {}),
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

      if (firebaseUser) {
        void firestoreService
          .createTicket(newTicket, firebaseUser.uid)
          .then(() => {
            pushNotification({
              recipientScope: 'admin',
              title: `New HR Ticket: ${id}`,
              message: `${emp.name} opened "${payload.subject}" (${payload.priority}).`,
              type:
                payload.priority === 'Urgent' || payload.priority === 'High' ? 'warning' : 'info',
              linkTo: '/admin/tickets',
            });
            pushToast(`Ticket ${id} created and saved`, 'success');
          })
          .catch((err) => reportWriteError(err, 'Failed to create ticket'));
      }

      return newTicket;
    },
    [currentUser, firebaseUser, pushNotification, pushToast, reportWriteError]
  );

  const replyToTicket = useCallback(
    (
      ticketId: string,
      content: string,
      options?: { isInternalNote?: boolean; attachment?: TicketAttachment }
    ) => {
      const target = tickets.find((t) => t.id === ticketId);
      if (!target) return;
      const now = new Date().toISOString();
      const isHR = currentRole !== 'employee' && isAdminAccount;
      const isInternal = Boolean(options?.isInternalNote && isHR);
      const nextStatus: TicketStatus =
        isHR && !isInternal && target.status === 'Open' ? 'In Progress' : target.status;

      const nextTimeline = [
        ...target.timeline,
        {
          id: `tl-${Date.now()}`,
          author: currentUser.name,
          authorRole: (isHR ? 'HR Admin' : 'Employee') as 'HR Admin' | 'Employee',
          content,
          timestamp: now,
          isInternalNote: isInternal,
          ...(options?.attachment ? { attachment: options.attachment } : {}),
        },
      ];

      const nextAttachments = options?.attachment
        ? [...target.attachments, options.attachment]
        : target.attachments;

      const patch = isHR
        ? { status: nextStatus, timeline: nextTimeline, attachments: nextAttachments }
        : { timeline: nextTimeline, attachments: nextAttachments };

      void firestoreService
        .updateTicket(ticketId, patch)
        .then(() => {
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
        })
        .catch((err) => reportWriteError(err, 'Failed to post ticket reply'));
    },
    [currentRole, currentUser.name, isAdminAccount, pushNotification, pushToast, reportWriteError, tickets]
  );

  const reassignTicket = useCallback(
    (ticketId: string, assignee: string, reason?: string) => {
      const target = tickets.find((t) => t.id === ticketId);
      if (!target) return;
      const now = new Date().toISOString();
      const nextHistory = [
        ...target.assignmentHistory,
        {
          id: `as-${Date.now()}`,
          from: target.assignedTo,
          to: assignee,
          changedBy: currentUser.name,
          ...(reason ? { reason } : {}),
          timestamp: now,
        },
      ];
      void firestoreService
        .updateTicket(ticketId, { assignedTo: assignee, assignmentHistory: nextHistory })
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: formatRoleLabel(currentRole),
            action: 'Reassigned Ticket',
            module: 'Tickets',
            description: `Assigned ${ticketId} to ${assignee}${reason ? ` (${reason})` : ''}`,
            result: 'Success',
          });
          pushToast(`Ticket ${ticketId} assigned to ${assignee}`, 'success');
        })
        .catch((err) => reportWriteError(err, 'Failed to reassign ticket'));
    },
    [addAuditLog, currentRole, currentUser.name, pushToast, reportWriteError, tickets]
  );

  const updateTicketStatus = useCallback(
    (ticketId: string, status: TicketStatus) => {
      const target = tickets.find((t) => t.id === ticketId);
      if (!target) return;
      const now = new Date().toISOString();
      const nextTimeline = [
        ...target.timeline,
        {
          id: `tl-${Date.now()}`,
          author: currentUser.name,
          authorRole: 'System' as const,
          content: `Ticket status changed to ${status}.`,
          timestamp: now,
        },
      ];
      void firestoreService
        .updateTicket(ticketId, { status, timeline: nextTimeline })
        .then(() => {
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
        })
        .catch((err) => reportWriteError(err, 'Failed to update ticket status'));
    },
    [currentUser.name, pushNotification, pushToast, reportWriteError, tickets]
  );

  /* ---------------- FEEDBACK ---------------- */
  const updateFeedbackStatus = useCallback(
    (id: string, reviewStatus: FeedbackEscalation['reviewStatus']) => {
      void firestoreService
        .updateFeedback(id, { reviewStatus })
        .then(() => pushToast(`Feedback item marked as ${reviewStatus}`, 'success'))
        .catch((err) => reportWriteError(err, 'Failed to update feedback status'));
    },
    [pushToast, reportWriteError]
  );

  const addFeedbackNote = useCallback(
    (id: string, note: string) => {
      const target = feedbackList.find((f) => f.id === id);
      if (!target) return;
      void firestoreService
        .updateFeedback(id, { internalNotes: [...target.internalNotes, note] })
        .then(() => pushToast('Internal review note saved', 'success'))
        .catch((err) => reportWriteError(err, 'Failed to save review note'));
    },
    [feedbackList, pushToast, reportWriteError]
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
      void firestoreService
        .updateFeedback(id, { reviewStatus: 'Ticket Created', linkedTicketId: ticket.id })
        .catch((err) => reportWriteError(err, 'Failed to link escalated ticket'));
      return ticket;
    },
    [createTicket, feedbackList, reportWriteError]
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
      void firestoreService
        .createUserRecord(created)
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: formatRoleLabel(currentRole),
            action: 'Created User',
            module: 'Users',
            description: `Added ${created.name} (${created.employeeId}) as ${formatRoleLabel(created.role)}`,
            result: 'Success',
          });
          pushToast(`Added ${created.name} to directory`, 'success');
        })
        .catch((err) => reportWriteError(err, 'Failed to add user'));
    },
    [addAuditLog, currentRole, currentUser.name, pushToast, reportWriteError]
  );

  const updateUser = useCallback(
    (id: string, patch: Partial<UserProfile>) => {
      void firestoreService
        .updateUserRecord(id, patch)
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: formatRoleLabel(currentRole),
            action: 'Updated User',
            module: 'Users',
            description: `Updated user record ${id}`,
            result: 'Success',
          });
          pushToast('User account updated', 'success');
        })
        .catch((err) => reportWriteError(err, 'Failed to update user'));
    },
    [addAuditLog, currentRole, currentUser.name, pushToast, reportWriteError]
  );

  const toggleUserStatus = useCallback(
    (id: string) => {
      const target = users.find((u) => u.id === id);
      if (!target) return;
      const nextStatus: UserProfile['status'] =
        target.status === 'Active' ? 'Inactive' : 'Active';
      void firestoreService
        .updateUserRecord(id, { status: nextStatus })
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: formatRoleLabel(currentRole),
            action: nextStatus === 'Active' ? 'Reactivated User' : 'Deactivated User',
            module: 'Users',
            description: `Set ${target.name} (${target.employeeId}) to ${nextStatus}`,
            result: 'Success',
          });
          pushToast(`${target.name} is now ${nextStatus}`, 'info');
        })
        .catch((err) => reportWriteError(err, 'Failed to change user status'));
    },
    [addAuditLog, currentRole, currentUser.name, pushToast, reportWriteError, users]
  );

  const toggleRolePermission = useCallback(
    (role: UserRole, permissionKey: string) => {
      if (currentRole !== 'super_admin' || !firebaseUser) {
        pushToast('Only Super Admins can modify role permissions', 'warning');
        return;
      }
      const next: RolePermissionsMatrix = {
        ...rolePermissions,
        [role]: {
          ...rolePermissions[role],
          [permissionKey]: !rolePermissions[role][permissionKey],
        },
      };
      setRolePermissions(next);
      void firestoreService
        .saveWorkspaceSetting('role_permissions', next, firebaseUser.uid)
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: 'Super Admin',
            action: 'Updated Permission',
            module: 'Roles',
            description: `Toggled "${permissionKey}" for ${formatRoleLabel(role)}`,
            result: 'Success',
          });
          pushToast('Role permission matrix saved', 'success');
        })
        .catch((err) => reportWriteError(err, 'Failed to save role permissions'));
    },
    [addAuditLog, currentRole, currentUser.name, firebaseUser, pushToast, reportWriteError, rolePermissions]
  );

  /* ---------------- NOTIFICATIONS & AI CONFIG ---------------- */
  const markNotificationRead = useCallback(
    (id: string) => {
      void firestoreService
        .markNotificationRead(id)
        .catch((err) => reportWriteError(err, 'Failed to mark notification read'));
    },
    [reportWriteError]
  );

  const markAllNotificationsRead = useCallback(
    (scope: 'employee' | 'admin') => {
      const targets = notifications.filter(
        (n) => !n.read && (n.recipientScope === scope || n.recipientScope === 'all')
      );
      void Promise.all(targets.map((n) => firestoreService.markNotificationRead(n.id)))
        .then(() => pushToast('All notifications marked as read', 'info'))
        .catch((err) => reportWriteError(err, 'Failed to update notifications'));
    },
    [notifications, pushToast, reportWriteError]
  );

  const updateAIConfig = useCallback(
    (cfg: AIConfigurationSettings) => {
      if (!firebaseUser) return;
      setAIConfig(cfg);
      void firestoreService
        .saveWorkspaceSetting('ai_config', cfg, firebaseUser.uid)
        .then(() => {
          addAuditLog({
            user: currentUser.name,
            role: formatRoleLabel(currentRole),
            action: 'Updated AI Config',
            module: 'AI Config',
            description: `Saved retrieval Top-K=${cfg.topK}, Threshold=${cfg.similarityThreshold}, Temp=${cfg.temperature}`,
            result: 'Success',
          });
          pushToast('AI configuration saved to Firestore', 'success');
        })
        .catch((err) => reportWriteError(err, 'Failed to save AI configuration'));
    },
    [addAuditLog, currentRole, currentUser.name, firebaseUser, pushToast, reportWriteError]
  );

  const resetDemoData = useCallback(() => {
    window.location.reload();
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      authReady,
      firebaseUser,
      isAuthenticated,
      isAdminAccount,
      currentRole,
      currentUser,
      language,
      setLanguage,
      switchRole,
      signInWithGoogle,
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
      authReady,
      firebaseUser,
      isAuthenticated,
      isAdminAccount,
      currentRole,
      currentUser,
      language,
      setLanguage,
      switchRole,
      signInWithGoogle,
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
