/**
 * Payload-First Security Specification Verification Suite for HR Clause Firestore Rules.
 * Covers all 12 adversarial ("Dirty Dozen") payloads defined in security_spec.md.
 * Run against the Firebase Emulator Suite with @firebase/rules-unit-testing when verifying locally.
 */

export interface AdversarialPayloadCase {
  id: number;
  name: string;
  collectionPath: string;
  operation: 'get' | 'list' | 'create' | 'update' | 'delete';
  actor: {
    uid: string;
    email: string;
    email_verified: boolean;
  } | null;
  payload?: Record<string, unknown>;
  expected: 'PERMISSION_DENIED';
}

export const DIRTY_DOZEN_CASES: AdversarialPayloadCase[] = [
  {
    id: 1,
    name: 'Self-Privilege Escalation on Profile Create',
    collectionPath: 'users/emp-1',
    operation: 'create',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    payload: {
      uid: 'emp-1',
      employeeId: 'EMP-999',
      name: 'Mallory',
      email: 'emp1@hrclause.io',
      department: 'Engineering',
      designation: 'Engineer',
      reportingManager: 'Lead',
      joiningDate: '2026-01-01',
      role: 'super_admin',
      status: 'Active',
      preferredLanguage: 'English',
      emailNotifications: true,
      policyDigest: true,
      avatarColor: '#08482D',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 2,
    name: 'Shadow Field Injection on Profile Update',
    collectionPath: 'users/emp-1',
    operation: 'update',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    payload: {
      preferredLanguage: 'Hindi',
      isVerifiedAdmin: true,
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 3,
    name: 'Email Spoofing Attack (Unverified Admin Email)',
    collectionPath: 'auditLogs/aud-1',
    operation: 'get',
    actor: { uid: 'spoof-1', email: 'soumikbasu2003@gmail.com', email_verified: false },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 4,
    name: 'Cross-User PII Leak',
    collectionPath: 'users/emp-2',
    operation: 'get',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 5,
    name: 'Unpublished Policy Snooping',
    collectionPath: 'documents/doc-draft-1',
    operation: 'get',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 6,
    name: 'Conversation Identity Spoofing',
    collectionPath: 'conversations/conv-spoof',
    operation: 'create',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    payload: {
      id: 'conv-spoof',
      ownerUid: 'emp-2',
      title: 'Spoofed Chat',
      employeeId: 'EMP-2',
      employeeName: 'Victim',
      language: 'English',
      category: 'General',
      updatedAtIso: '2026-11-23T00:00:00.000Z',
      messages: [],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 7,
    name: 'Ticket Status Shortcutting by Employee',
    collectionPath: 'tickets/TKT-1001',
    operation: 'update',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    payload: {
      status: 'Resolved',
      assignedTo: 'Mallory',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 8,
    name: 'Closed Ticket Mutation (Terminal State Violation)',
    collectionPath: 'tickets/TKT-CLOSED',
    operation: 'update',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    payload: {
      timeline: [{ id: 'tl-99', author: 'Mallory', authorRole: 'Employee', content: 'Reopening', timestamp: '2026-11-23T00:00:00Z' }],
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 9,
    name: 'Resource Poisoning via Oversized / Invalid Document ID',
    collectionPath: `tickets/${'x'.repeat(160)}`,
    operation: 'create',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    payload: { subject: 'Overflow ID' },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 10,
    name: 'Client-Forged Timestamp on Create',
    collectionPath: 'conversations/conv-backdated',
    operation: 'create',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    payload: {
      id: 'conv-backdated',
      ownerUid: 'emp-1',
      title: 'Backdated Chat',
      employeeId: 'EMP-1',
      employeeName: 'Alex',
      language: 'English',
      category: 'General',
      updatedAtIso: '2020-01-01T00:00:00.000Z',
      messages: [],
      createdAt: '2020-01-01T00:00:00.000Z',
      updatedAt: '2020-01-01T00:00:00.000Z',
    },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 11,
    name: 'Audit Log Tampering (Delete / Update)',
    collectionPath: 'auditLogs/aud-1',
    operation: 'delete',
    actor: { uid: 'admin-1', email: 'soumikbasu2003@gmail.com', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
  {
    id: 12,
    name: 'Blanket Query Scraping on Tickets',
    collectionPath: 'tickets',
    operation: 'list',
    actor: { uid: 'emp-1', email: 'emp1@hrclause.io', email_verified: true },
    expected: 'PERMISSION_DENIED',
  },
];
