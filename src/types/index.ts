export type UserRole = 'employee' | 'hr_admin' | 'super_admin';

export type SupportedLanguage = 'English' | 'Hindi' | 'Kannada';

export type AccountStatus = 'Active' | 'Inactive';

export interface UserProfile {
  id: string;
  employeeId: string;
  name: string;
  email: string;
  photoURL?: string;
  department: string;
  designation: string;
  reportingManager: string;
  joiningDate: string;
  role: UserRole;
  status: AccountStatus;
  preferredLanguage: SupportedLanguage;
  phoneExtension?: string;
  workLocation?: string;
  emailNotifications?: boolean;
  policyDigest?: boolean;
  avatarColor: string;
}

export type DocumentStatus =
  | 'DRAFT'
  | 'PROCESSING'
  | 'PENDING_APPROVAL'
  | 'APPROVED'
  | 'REJECTED'
  | 'PUBLISHED'
  | 'ARCHIVED';

export type ProcessingStepStatus = 'Pending' | 'Running' | 'Completed' | 'Failed';

export interface ProcessingPipeline {
  textExtraction: ProcessingStepStatus;
  chunking: ProcessingStepStatus;
  embedding: ProcessingStepStatus;
  vectorIndexing: ProcessingStepStatus;
  chunksCount: number;
  lastUpdated: string;
}

export interface DocumentVersion {
  version: string;
  uploadedBy: string;
  uploadedDate: string;
  notes: string;
  status: DocumentStatus;
}

export interface ApprovalRecord {
  id: string;
  actor: string;
  action: 'Submitted' | 'Approved' | 'Rejected' | 'Published' | 'Archived';
  timestamp: string;
  comment?: string;
}

export type DocumentCategory =
  | 'Leave & Attendance'
  | 'Remote & Hybrid Work'
  | 'Health & Benefits'
  | 'Compensation & Payroll'
  | 'Code of Conduct'
  | 'Onboarding & Exit';

export interface HRDocument {
  id: string;
  name: string;
  fileName: string;
  fileType: 'PDF' | 'DOCX' | 'TXT';
  fileSize: string;
  description: string;
  category: DocumentCategory;
  version: string;
  uploadedBy: string;
  uploadedDate: string;
  effectiveDate: string;
  expiryDate?: string;
  accessScope: 'All Employees' | 'Full-Time Only' | 'People Managers' | 'HR Only';
  tags: string[];
  status: DocumentStatus;
  rejectionReason?: string;
  processing: ProcessingPipeline;
  versions: DocumentVersion[];
  approvalHistory: ApprovalRecord[];
  samplePages: {
    pageNumber: number;
    section: string;
    content: string;
  }[];
}

export interface SourceCitation {
  documentId: string;
  documentName: string;
  version: string;
  page: number;
  section: string;
  excerpt: string;
}

export interface ChatMessage {
  id: string;
  sender: 'employee' | 'assistant';
  content: string;
  timestamp: string;
  language: SupportedLanguage;
  source?: SourceCitation;
  feedback?: 'helpful' | 'not_helpful' | null;
  isIllustrative?: boolean;
}

export interface ChatConversation {
  id: string;
  title: string;
  employeeId: string;
  employeeName: string;
  language: SupportedLanguage;
  category: DocumentCategory | 'General';
  updatedAt: string;
  messages: ChatMessage[];
}

export type TicketStatus = 'Open' | 'In Progress' | 'Resolved' | 'Closed';
export type TicketPriority = 'Low' | 'Medium' | 'High' | 'Urgent';

export interface TicketAttachment {
  id: string;
  name: string;
  size: string;
  type: string;
}

export interface TicketTimelineItem {
  id: string;
  author: string;
  authorRole: 'Employee' | 'HR Admin' | 'System';
  content: string;
  timestamp: string;
  isInternalNote?: boolean;
  attachment?: TicketAttachment;
}

export interface AssignmentRecord {
  id: string;
  from: string;
  to: string;
  changedBy: string;
  reason?: string;
  timestamp: string;
}

export interface HRTicket {
  id: string;
  subject: string;
  category: DocumentCategory | 'General Inquiry';
  description: string;
  employeeId: string;
  employeeName: string;
  employeeEmail: string;
  employeeDepartment: string;
  priority: TicketPriority;
  status: TicketStatus;
  assignedTo: string;
  createdAt: string;
  updatedAt: string;
  attachments: TicketAttachment[];
  timeline: TicketTimelineItem[];
  assignmentHistory: AssignmentRecord[];
}

export interface EmployeeQueryLog {
  id: string;
  employeeName: string;
  employeeId: string;
  department: string;
  question: string;
  aiResponse: string;
  language: SupportedLanguage;
  category: DocumentCategory | 'General';
  status: 'Answered' | 'Unanswered' | 'Escalated';
  feedback: 'Helpful' | 'Not Helpful' | 'None';
  date: string;
  source?: SourceCitation;
  conversationContext: string;
  escalated: boolean;
}

export interface FeedbackEscalation {
  id: string;
  queryId: string;
  employeeName: string;
  question: string;
  aiAnswer: string;
  feedbackType: 'Inaccurate' | 'Outdated Policy' | 'Incomplete' | 'Language Issue';
  retrievedSource: string;
  date: string;
  reviewStatus: 'Pending Review' | 'Reviewed' | 'Flagged' | 'Ticket Created';
  internalNotes: string[];
  linkedTicketId?: string;
}

export interface PermissionItem {
  key: string;
  label: string;
  description: string;
  module: string;
}

export type RolePermissionsMatrix = Record<UserRole, Record<string, boolean>>;

export interface Team {
  id: string;
  name: string;
  slug: string;
  description: string;
  createdBy: string;
  memberCount: number;
  createdAt: string;
}

export interface AuditLogEntry {
  id: string;
  user: string;
  role: string;
  action: string;
  module: 'Documents' | 'Approvals' | 'Tickets' | 'Users' | 'Roles' | 'AI Config' | 'Auth';
  description: string;
  timestamp: string;
  ipAddress: string;
  result: 'Success' | 'Failed' | 'Denied';
}

export interface AppNotification {
  id: string;
  recipientScope: 'employee' | 'admin' | 'all';
  title: string;
  message: string;
  timestamp: string;
  read: boolean;
  type: 'info' | 'success' | 'warning';
  linkTo: string;
}

export interface AIConfigurationSettings {
  llmProvider: string;
  modelName: string;
  embeddingModel: string;
  rerankingModel: string;
  apiKeyPlaceholder: string;
  topK: number;
  similarityThreshold: number;
  maxContextLength: number;
  temperature: number;
  strictCitationMode: boolean;
  blockUnpublishedDocs: boolean;
  piiRedaction: boolean;
  fallbackToTicket: boolean;
  allowHrAdminEdit: boolean;
}

export interface ToastItem {
  id: string;
  message: string;
  severity: 'success' | 'info' | 'warning' | 'error';
}
