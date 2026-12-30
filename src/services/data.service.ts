import { INITIAL_AI_CONFIG, INITIAL_AUDIT_LOGS, INITIAL_FEEDBACK, INITIAL_NOTIFICATIONS, INITIAL_QUERIES } from '../mocks/admin.mock';
import { INITIAL_CONVERSATIONS } from '../mocks/chat.mock';
import { INITIAL_DOCUMENTS } from '../mocks/documents.mock';
import { INITIAL_TICKETS } from '../mocks/tickets.mock';
import { INITIAL_ROLE_PERMISSIONS, INITIAL_USERS } from '../mocks/users.mock';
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
  UserProfile,
} from '../types';
import { readStorage, writeStorage } from './storage';

const keys = {
  documents: 'hr_documents',
  conversations: 'chat_conversations',
  tickets: 'hr_tickets',
  queries: 'employee_queries',
  feedback: 'feedback_escalations',
  notifications: 'notifications',
  users: 'org_users',
  auditLogs: 'audit_logs',
  permissions: 'role_permissions',
  aiConfig: 'ai_config',
};

const replaceById = <T extends { id: string }>(items: T[], id: string, patch: Partial<T>) =>
  items.map((item) => (item.id === id ? { ...item, ...patch } : item));

export const dataService = {
  getDocuments: () => readStorage<HRDocument[]>(keys.documents, INITIAL_DOCUMENTS),
  saveDocuments: (items: HRDocument[]) => writeStorage(keys.documents, items),
  getConversations: () => readStorage<ChatConversation[]>(keys.conversations, INITIAL_CONVERSATIONS),
  saveConversations: (items: ChatConversation[]) => writeStorage(keys.conversations, items),
  getTickets: () => readStorage<HRTicket[]>(keys.tickets, INITIAL_TICKETS),
  saveTickets: (items: HRTicket[]) => writeStorage(keys.tickets, items),
  getQueries: () => readStorage<EmployeeQueryLog[]>(keys.queries, INITIAL_QUERIES),
  saveQueries: (items: EmployeeQueryLog[]) => writeStorage(keys.queries, items),
  getFeedback: () => readStorage<FeedbackEscalation[]>(keys.feedback, INITIAL_FEEDBACK),
  saveFeedback: (items: FeedbackEscalation[]) => writeStorage(keys.feedback, items),
  getNotifications: () => readStorage<AppNotification[]>(keys.notifications, INITIAL_NOTIFICATIONS),
  saveNotifications: (items: AppNotification[]) => writeStorage(keys.notifications, items),
  getUsers: () => readStorage<UserProfile[]>(keys.users, INITIAL_USERS),
  saveUsers: (items: UserProfile[]) => writeStorage(keys.users, items),
  getAuditLogs: () => readStorage<AuditLogEntry[]>(keys.auditLogs, INITIAL_AUDIT_LOGS),
  saveAuditLogs: (items: AuditLogEntry[]) => writeStorage(keys.auditLogs, items),
  getRolePermissions: () => readStorage<RolePermissionsMatrix>(keys.permissions, INITIAL_ROLE_PERMISSIONS),
  saveRolePermissions: (items: RolePermissionsMatrix) => writeStorage(keys.permissions, items),
  getAIConfig: () => readStorage<AIConfigurationSettings>(keys.aiConfig, INITIAL_AI_CONFIG),
  saveAIConfig: (item: AIConfigurationSettings) => writeStorage(keys.aiConfig, item),

  async updateOwnPreferences(uid: string, prefs: Partial<UserProfile>) {
    const users = dataService.getUsers();
    dataService.saveUsers(replaceById(users, uid, prefs));
  },
  async createUserRecord(user: UserProfile) {
    dataService.saveUsers([...dataService.getUsers().filter((item) => item.id !== user.id), user]);
  },
  async updateUserRecord(id: string, patch: Partial<UserProfile>) {
    dataService.saveUsers(replaceById(dataService.getUsers(), id, patch));
  },
  async createDocument(item: HRDocument) {
    dataService.saveDocuments([...dataService.getDocuments().filter((doc) => doc.id !== item.id), item]);
  },
  async updateDocument(id: string, patch: Partial<HRDocument>) {
    dataService.saveDocuments(replaceById(dataService.getDocuments(), id, patch));
  },
  async deleteDocument(id: string) {
    dataService.saveDocuments(dataService.getDocuments().filter((item) => item.id !== id));
  },
  async upsertConversation(item: ChatConversation) {
    dataService.saveConversations([...dataService.getConversations().filter((conv) => conv.id !== item.id), item]);
  },
  async renameConversation(id: string, title: string) {
    dataService.saveConversations(replaceById(dataService.getConversations(), id, { title }));
  },
  async deleteConversation(id: string) {
    dataService.saveConversations(dataService.getConversations().filter((item) => item.id !== id));
  },
  async createTicket(item: HRTicket) {
    dataService.saveTickets([...dataService.getTickets().filter((ticket) => ticket.id !== item.id), item]);
  },
  async updateTicket(id: string, patch: Partial<HRTicket>) {
    dataService.saveTickets(replaceById(dataService.getTickets(), id, patch));
  },
  async createQueryLog(item: EmployeeQueryLog) {
    dataService.saveQueries([...dataService.getQueries().filter((query) => query.id !== item.id), item]);
  },
  async updateQueryEscalation(id: string, escalated: boolean, status: EmployeeQueryLog['status']) {
    dataService.saveQueries(replaceById(dataService.getQueries(), id, { escalated, status }));
  },
  async createFeedback(item: FeedbackEscalation) {
    dataService.saveFeedback([...dataService.getFeedback().filter((feedback) => feedback.id !== item.id), item]);
  },
  async updateFeedback(id: string, patch: Partial<FeedbackEscalation>) {
    dataService.saveFeedback(replaceById(dataService.getFeedback(), id, patch));
  },
  async createNotification(item: AppNotification) {
    dataService.saveNotifications([...dataService.getNotifications().filter((notification) => notification.id !== item.id), item]);
  },
  async markNotificationRead(id: string) {
    dataService.saveNotifications(replaceById(dataService.getNotifications(), id, { read: true }));
  },
  async createAuditLog(item: AuditLogEntry) {
    dataService.saveAuditLogs([...dataService.getAuditLogs(), item]);
  },
  async saveWorkspaceSetting(key: 'ai_config' | 'role_permissions', value: AIConfigurationSettings | RolePermissionsMatrix) {
    if (key === 'ai_config') dataService.saveAIConfig(value as AIConfigurationSettings);
    else dataService.saveRolePermissions(value as RolePermissionsMatrix);
  },
};

export function getDefaultSessionProfile(): UserProfile {
  return dataService.getUsers()[0] || {
    id: 'guest', employeeId: 'EMP-000', name: 'Guest User', email: '', department: 'Workspace',
    designation: 'Employee', reportingManager: 'People Operations', joiningDate: new Date().toISOString().slice(0, 10),
    role: 'employee', status: 'Active', preferredLanguage: 'English', phoneExtension: '', workLocation: 'Remote',
    emailNotifications: true, policyDigest: true, avatarColor: '#08482D',
  };
}

export type SessionPreferences = Pick<UserProfile, 'preferredLanguage' | 'phoneExtension' | 'emailNotifications' | 'policyDigest'>;
export type DataLanguage = SupportedLanguage;
