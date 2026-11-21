import {
  ANALYTICS_BY_CATEGORY,
  ANALYTICS_DAILY_QUESTIONS,
  ANALYTICS_FEEDBACK_SPLIT,
  ANALYTICS_TICKET_TRENDS,
  INITIAL_AI_CONFIG,
  INITIAL_AUDIT_LOGS,
  INITIAL_FEEDBACK,
  INITIAL_QUERIES,
} from '../mocks/admin.mock';
import {
  AIConfigurationSettings,
  AuditLogEntry,
  EmployeeQueryLog,
  FeedbackEscalation,
  HRDocument,
} from '../types';
import { readStorage, writeStorage } from './storage';

const QUERIES_KEY = 'employee_queries';
const FEEDBACK_KEY = 'feedback_escalations';
const AUDIT_KEY = 'audit_logs';
const AI_CONFIG_KEY = 'ai_config';

export const analyticsService = {
  getQueries(): EmployeeQueryLog[] {
    return readStorage<EmployeeQueryLog[]>(QUERIES_KEY, INITIAL_QUERIES);
  },

  saveQueries(queries: EmployeeQueryLog[]): EmployeeQueryLog[] {
    writeStorage(QUERIES_KEY, queries);
    return queries;
  },

  getFeedback(): FeedbackEscalation[] {
    return readStorage<FeedbackEscalation[]>(FEEDBACK_KEY, INITIAL_FEEDBACK);
  },

  saveFeedback(items: FeedbackEscalation[]): FeedbackEscalation[] {
    writeStorage(FEEDBACK_KEY, items);
    return items;
  },

  getAuditLogs(): AuditLogEntry[] {
    return readStorage<AuditLogEntry[]>(AUDIT_KEY, INITIAL_AUDIT_LOGS);
  },

  saveAuditLogs(logs: AuditLogEntry[]): AuditLogEntry[] {
    writeStorage(AUDIT_KEY, logs);
    return logs;
  },

  getAIConfig(): AIConfigurationSettings {
    return readStorage<AIConfigurationSettings>(AI_CONFIG_KEY, INITIAL_AI_CONFIG);
  },

  saveAIConfig(cfg: AIConfigurationSettings): AIConfigurationSettings {
    writeStorage(AI_CONFIG_KEY, cfg);
    return cfg;
  },

  getDashboardCharts(documents: HRDocument[]) {
    const docStatusCounts = [
      { status: 'Published', count: documents.filter((d) => d.status === 'PUBLISHED').length },
      { status: 'Pending', count: documents.filter((d) => d.status === 'PENDING_APPROVAL').length },
      { status: 'Processing', count: documents.filter((d) => d.status === 'PROCESSING').length },
      { status: 'Draft', count: documents.filter((d) => d.status === 'DRAFT').length },
      { status: 'Rejected', count: documents.filter((d) => d.status === 'REJECTED').length },
    ];
    return {
      dailyQuestions: ANALYTICS_DAILY_QUESTIONS,
      byCategory: ANALYTICS_BY_CATEGORY,
      ticketTrends: ANALYTICS_TICKET_TRENDS,
      feedbackSplit: ANALYTICS_FEEDBACK_SPLIT,
      docStatusCounts,
    };
  },
};
