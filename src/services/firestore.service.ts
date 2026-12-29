import { User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  Unsubscribe,
  updateDoc,
  where,
} from 'firebase/firestore';
import {
  BOOTSTRAPPED_ADMIN_EMAIL,
  clampString,
  db,
  handleFirestoreError,
  OperationType,
  sanitizeId,
  stripUndefined,
} from '../lib/firebase';
import { INITIAL_AI_CONFIG } from '../mocks/admin.mock';
import { INITIAL_DOCUMENTS } from '../mocks/documents.mock';
import { INITIAL_ROLE_PERMISSIONS } from '../mocks/users.mock';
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
  UserRole,
} from '../types';

const AVATAR_COLORS = ['#08482D', '#1E6648', '#2E6F52', '#3A7D5C', '#145338', '#486E58'];

function pickAvatarColor(uid: string): string {
  let hash = 0;
  for (let i = 0; i < uid.length; i += 1) {
    hash = (hash * 31 + uid.charCodeAt(i)) % AVATAR_COLORS.length;
  }
  return AVATAR_COLORS[Math.abs(hash) % AVATAR_COLORS.length];
}

function toIsoString(val: unknown, fallback?: string): string {
  if (val instanceof Timestamp) {
    return val.toDate().toISOString();
  }
  if (typeof val === 'string' && val.length > 0) {
    return val;
  }
  return fallback || new Date().toISOString();
}

export function isBootstrappedAdminEmail(email?: string | null): boolean {
  return Boolean(email && email.toLowerCase() === BOOTSTRAPPED_ADMIN_EMAIL.toLowerCase());
}

export async function checkIsAdminUser(firebaseUser: User): Promise<boolean> {
  if (!firebaseUser.emailVerified) return false;
  if (isBootstrappedAdminEmail(firebaseUser.email)) return true;
  const adminPath = `admins/${firebaseUser.uid}`;
  try {
    const snap = await getDoc(doc(db, 'admins', firebaseUser.uid));
    return snap.exists();
  } catch {
    return false;
  }
}

export async function syncAuthenticatedUserProfile(firebaseUser: User): Promise<UserProfile> {
  const uid = sanitizeId(firebaseUser.uid, 'usr');
  const userPath = `users/${uid}`;
  const ref = doc(db, 'users', uid);
  const isBootstrapped = isBootstrappedAdminEmail(firebaseUser.email);

  try {
    const existing = await getDoc(ref);
    if (existing.exists()) {
      const data = existing.data();
      const profile: UserProfile = {
        id: uid,
        employeeId: String(data.employeeId || `EMP-${uid.slice(0, 6).toUpperCase()}`),
        name: String(data.name || firebaseUser.displayName || 'Workspace Member'),
        email: String(data.email || firebaseUser.email || ''),
        photoURL: typeof data.photoURL === 'string' ? data.photoURL : firebaseUser.photoURL || undefined,
        department: String(data.department || (isBootstrapped ? 'People Operations' : 'Engineering')),
        designation: String(data.designation || (isBootstrapped ? 'HR Systems Administrator' : 'Team Member')),
        reportingManager: String(data.reportingManager || 'People Operations Lead'),
        joiningDate: String(data.joiningDate || new Date().toISOString().slice(0, 10)),
        role: isBootstrapped ? 'super_admin' : ((data.role as UserRole) || 'employee'),
        status: (data.status as UserProfile['status']) || 'Active',
        preferredLanguage: (data.preferredLanguage as SupportedLanguage) || 'English',
        phoneExtension: typeof data.phoneExtension === 'string' ? data.phoneExtension : '',
        workLocation: typeof data.workLocation === 'string' ? data.workLocation : 'Bengaluru — Hybrid',
        emailNotifications: data.emailNotifications !== false,
        policyDigest: data.policyDigest !== false,
        avatarColor: String(data.avatarColor || pickAvatarColor(uid)),
      };
      return profile;
    }

    const role: UserRole = isBootstrapped ? 'super_admin' : 'employee';
    const employeeId = `EMP-${uid.slice(0, 6).toUpperCase()}`;
    const displayName = clampString(
      firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Workspace Member',
      120,
      'Workspace Member'
    );
    const email = clampString(firebaseUser.email || '', 200, 'member@hrclause.io');
    const avatarColor = pickAvatarColor(uid);
    const joiningDate = new Date().toISOString().slice(0, 10);

    const payload = stripUndefined({
      uid,
      employeeId: clampString(employeeId, 32, 'EMP-001'),
      name: displayName,
      email,
      photoURL: firebaseUser.photoURL ? clampString(firebaseUser.photoURL, 500) : undefined,
      department: isBootstrapped ? 'People Operations' : 'Product Engineering',
      designation: isBootstrapped ? 'HR Systems Administrator' : 'Employee',
      reportingManager: 'People Operations Lead',
      joiningDate,
      role,
      status: 'Active' as const,
      preferredLanguage: 'English' as const,
      phoneExtension: '',
      workLocation: 'Bengaluru — Hybrid',
      emailNotifications: true,
      policyDigest: true,
      avatarColor,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    });

    await setDoc(ref, payload);

    return {
      id: uid,
      employeeId: payload.employeeId,
      name: payload.name,
      email: payload.email,
      photoURL: payload.photoURL,
      department: payload.department,
      designation: payload.designation,
      reportingManager: payload.reportingManager,
      joiningDate: payload.joiningDate,
      role: payload.role,
      status: payload.status,
      preferredLanguage: payload.preferredLanguage,
      phoneExtension: payload.phoneExtension,
      workLocation: payload.workLocation,
      emailNotifications: payload.emailNotifications,
      policyDigest: payload.policyDigest,
      avatarColor: payload.avatarColor,
    };
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, userPath);
  }
}

export async function seedInitialWorkspaceIfEmpty(firebaseUser: User, isAdmin: boolean): Promise<void> {
  if (!isAdmin) return;
  try {
    const existingDocs = await getDocs(query(collection(db, 'documents'), limit(1)));
    if (existingDocs.empty) {
      const uid = sanitizeId(firebaseUser.uid, 'adm');
      for (const item of INITIAL_DOCUMENTS) {
        const docId = sanitizeId(item.id, 'doc');
        await setDoc(
          doc(db, 'documents', docId),
          stripUndefined({
            id: docId,
            name: clampString(item.name, 200, 'Policy Document'),
            fileName: clampString(item.fileName, 240, 'policy.pdf'),
            fileType: item.fileType,
            fileSize: clampString(item.fileSize, 40, '1.0 MB'),
            description: clampString(item.description, 2000, 'Company HR Policy'),
            category: item.category,
            version: clampString(item.version, 24, '1.0'),
            uploadedBy: clampString(item.uploadedBy, 120, 'HR Admin'),
            uploadedByUid: uid,
            uploadedDate: clampString(item.uploadedDate, 40, new Date().toISOString().slice(0, 10)),
            effectiveDate: clampString(item.effectiveDate, 40, new Date().toISOString().slice(0, 10)),
            expiryDate: item.expiryDate ? clampString(item.expiryDate, 40) : undefined,
            accessScope: item.accessScope,
            tags: item.tags.slice(0, 15).map((t) => clampString(t, 60)),
            status: item.status,
            rejectionReason: item.rejectionReason ? clampString(item.rejectionReason, 1000) : undefined,
            processing: item.processing,
            versions: item.versions.slice(0, 30),
            approvalHistory: item.approvalHistory.slice(0, 50),
            samplePages: item.samplePages.slice(0, 20),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    }

    const aiConfigRef = doc(db, 'settings', 'ai_config');
    const aiConfigSnap = await getDoc(aiConfigRef);
    if (!aiConfigSnap.exists()) {
      await setDoc(aiConfigRef, {
        key: 'ai_config',
        data: INITIAL_AI_CONFIG,
        updatedByUid: sanitizeId(firebaseUser.uid, 'adm'),
        updatedAt: serverTimestamp(),
      });
    }

    const rolePermRef = doc(db, 'settings', 'role_permissions');
    const rolePermSnap = await getDoc(rolePermRef);
    if (!rolePermSnap.exists()) {
      await setDoc(rolePermRef, {
        key: 'role_permissions',
        data: INITIAL_ROLE_PERMISSIONS,
        updatedByUid: sanitizeId(firebaseUser.uid, 'adm'),
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    console.warn('Workspace initial seed skipped or partial:', error);
  }
}

/* ==================== REAL-TIME SUBSCRIPTIONS ==================== */

export function subscribeDocuments(
  isAdmin: boolean,
  onData: (docs: HRDocument[]) => void
): Unsubscribe {
  const path = 'documents';
  const q = isAdmin
    ? collection(db, path)
    : query(collection(db, path), where('status', '==', 'PUBLISHED'));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: HRDocument[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          name: String(d.name || ''),
          fileName: String(d.fileName || ''),
          fileType: (d.fileType as HRDocument['fileType']) || 'PDF',
          fileSize: String(d.fileSize || ''),
          description: String(d.description || ''),
          category: d.category as HRDocument['category'],
          version: String(d.version || '1.0'),
          uploadedBy: String(d.uploadedBy || ''),
          uploadedDate: String(d.uploadedDate || ''),
          effectiveDate: String(d.effectiveDate || ''),
          expiryDate: typeof d.expiryDate === 'string' ? d.expiryDate : undefined,
          accessScope: d.accessScope as HRDocument['accessScope'],
          tags: Array.isArray(d.tags) ? d.tags : [],
          status: d.status as HRDocument['status'],
          rejectionReason: typeof d.rejectionReason === 'string' ? d.rejectionReason : undefined,
          processing: d.processing as HRDocument['processing'],
          versions: Array.isArray(d.versions) ? d.versions : [],
          approvalHistory: Array.isArray(d.approvalHistory) ? d.approvalHistory : [],
          samplePages: Array.isArray(d.samplePages) ? d.samplePages : [],
        };
      });
      items.sort((a, b) => b.uploadedDate.localeCompare(a.uploadedDate));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeConversations(
  uid: string,
  isAdmin: boolean,
  onData: (items: ChatConversation[]) => void
): Unsubscribe {
  const path = 'conversations';
  const q = isAdmin
    ? collection(db, path)
    : query(collection(db, path), where('ownerUid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: ChatConversation[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          title: String(d.title || 'New Conversation'),
          employeeId: String(d.employeeId || ''),
          employeeName: String(d.employeeName || ''),
          language: (d.language as SupportedLanguage) || 'English',
          category: (d.category as ChatConversation['category']) || 'General',
          updatedAt: toIsoString(d.updatedAt, typeof d.updatedAtIso === 'string' ? d.updatedAtIso : undefined),
          messages: Array.isArray(d.messages) ? d.messages : [],
        };
      });
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeTickets(
  uid: string,
  isAdmin: boolean,
  onData: (items: HRTicket[]) => void
): Unsubscribe {
  const path = 'tickets';
  const q = isAdmin
    ? collection(db, path)
    : query(collection(db, path), where('ownerUid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: HRTicket[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          subject: String(d.subject || ''),
          category: (d.category as HRTicket['category']) || 'General Inquiry',
          description: String(d.description || ''),
          employeeId: String(d.employeeId || ''),
          employeeName: String(d.employeeName || ''),
          employeeEmail: String(d.employeeEmail || ''),
          employeeDepartment: String(d.employeeDepartment || ''),
          priority: (d.priority as HRTicket['priority']) || 'Medium',
          status: (d.status as HRTicket['status']) || 'Open',
          assignedTo: String(d.assignedTo || 'Maya Lin'),
          createdAt: toIsoString(d.createdAt, typeof d.createdAtIso === 'string' ? d.createdAtIso : undefined),
          updatedAt: toIsoString(d.updatedAt, typeof d.updatedAtIso === 'string' ? d.updatedAtIso : undefined),
          attachments: Array.isArray(d.attachments) ? d.attachments : [],
          timeline: Array.isArray(d.timeline) ? d.timeline : [],
          assignmentHistory: Array.isArray(d.assignmentHistory) ? d.assignmentHistory : [],
        };
      });
      items.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeQueries(
  uid: string,
  isAdmin: boolean,
  onData: (items: EmployeeQueryLog[]) => void
): Unsubscribe {
  const path = 'queries';
  const q = isAdmin
    ? collection(db, path)
    : query(collection(db, path), where('ownerUid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: EmployeeQueryLog[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          employeeName: String(d.employeeName || ''),
          employeeId: String(d.employeeId || ''),
          department: String(d.department || ''),
          question: String(d.question || ''),
          aiResponse: String(d.aiResponse || ''),
          language: (d.language as SupportedLanguage) || 'English',
          category: (d.category as EmployeeQueryLog['category']) || 'General',
          status: (d.status as EmployeeQueryLog['status']) || 'Answered',
          feedback: (d.feedback as EmployeeQueryLog['feedback']) || 'None',
          date: String(d.date || toIsoString(d.createdAt)),
          source: d.source as EmployeeQueryLog['source'],
          conversationContext: String(d.conversationContext || ''),
          escalated: Boolean(d.escalated),
        };
      });
      items.sort((a, b) => b.date.localeCompare(a.date));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeFeedback(
  uid: string,
  isAdmin: boolean,
  onData: (items: FeedbackEscalation[]) => void
): Unsubscribe {
  const path = 'feedback';
  const q = isAdmin
    ? collection(db, path)
    : query(collection(db, path), where('ownerUid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: FeedbackEscalation[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          queryId: String(d.queryId || ''),
          employeeName: String(d.employeeName || ''),
          question: String(d.question || ''),
          aiAnswer: String(d.aiAnswer || ''),
          feedbackType: (d.feedbackType as FeedbackEscalation['feedbackType']) || 'Incomplete',
          retrievedSource: String(d.retrievedSource || 'No source cited'),
          date: String(d.date || toIsoString(d.createdAt)),
          reviewStatus: (d.reviewStatus as FeedbackEscalation['reviewStatus']) || 'Pending Review',
          internalNotes: Array.isArray(d.internalNotes) ? d.internalNotes : [],
          linkedTicketId: typeof d.linkedTicketId === 'string' ? d.linkedTicketId : undefined,
        };
      });
      items.sort((a, b) => b.date.localeCompare(a.date));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeNotifications(
  uid: string,
  isAdmin: boolean,
  onData: (items: AppNotification[]) => void
): Unsubscribe {
  const path = 'notifications';
  const q = isAdmin
    ? collection(db, path)
    : query(collection(db, path), where('recipientUid', '==', uid));

  return onSnapshot(
    q,
    (snapshot) => {
      const items: AppNotification[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          recipientScope: (d.recipientScope as AppNotification['recipientScope']) || 'employee',
          title: String(d.title || ''),
          message: String(d.message || ''),
          timestamp: String(d.timestamp || toIsoString(d.createdAt)),
          read: Boolean(d.read),
          type: (d.type as AppNotification['type']) || 'info',
          linkTo: String(d.linkTo || '/employee/dashboard'),
        };
      });
      items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeUsers(
  isAdmin: boolean,
  onData: (items: UserProfile[]) => void
): Unsubscribe {
  if (!isAdmin) return () => {};
  const path = 'users';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items: UserProfile[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          employeeId: String(d.employeeId || ''),
          name: String(d.name || ''),
          email: String(d.email || ''),
          photoURL: typeof d.photoURL === 'string' ? d.photoURL : undefined,
          department: String(d.department || ''),
          designation: String(d.designation || ''),
          reportingManager: String(d.reportingManager || ''),
          joiningDate: String(d.joiningDate || ''),
          role: (d.role as UserRole) || 'employee',
          status: (d.status as UserProfile['status']) || 'Active',
          preferredLanguage: (d.preferredLanguage as SupportedLanguage) || 'English',
          phoneExtension: typeof d.phoneExtension === 'string' ? d.phoneExtension : '',
          workLocation: typeof d.workLocation === 'string' ? d.workLocation : '',
          emailNotifications: d.emailNotifications !== false,
          policyDigest: d.policyDigest !== false,
          avatarColor: String(d.avatarColor || '#08482D'),
        };
      });
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeAuditLogs(
  isAdmin: boolean,
  onData: (items: AuditLogEntry[]) => void
): Unsubscribe {
  if (!isAdmin) return () => {};
  const path = 'auditLogs';
  return onSnapshot(
    collection(db, path),
    (snapshot) => {
      const items: AuditLogEntry[] = snapshot.docs.map((snap) => {
        const d = snap.data();
        return {
          id: snap.id,
          user: String(d.user || ''),
          role: String(d.role || ''),
          action: String(d.action || ''),
          module: (d.module as AuditLogEntry['module']) || 'Auth',
          description: String(d.description || ''),
          timestamp: String(d.timestamp || toIsoString(d.createdAt)),
          ipAddress: String(d.ipAddress || 'Web Client'),
          result: (d.result as AuditLogEntry['result']) || 'Success',
        };
      });
      items.sort((a, b) => b.timestamp.localeCompare(a.timestamp));
      onData(items);
    },
    (error) => {
      handleFirestoreError(error, OperationType.LIST, path);
    }
  );
}

export function subscribeWorkspaceSettings(
  isAdmin: boolean,
  onAiConfig: (cfg: AIConfigurationSettings) => void,
  onRolePermissions: (matrix: RolePermissionsMatrix) => void
): Unsubscribe {
  if (!isAdmin) return () => {};

  const unsubAi = onSnapshot(
    doc(db, 'settings', 'ai_config'),
    (snap) => {
      if (snap.exists() && snap.data().data) {
        onAiConfig(snap.data().data as AIConfigurationSettings);
      }
    },
    (error) => handleFirestoreError(error, OperationType.GET, 'settings/ai_config')
  );

  const unsubRole = onSnapshot(
    doc(db, 'settings', 'role_permissions'),
    (snap) => {
      if (snap.exists() && snap.data().data) {
        onRolePermissions(snap.data().data as RolePermissionsMatrix);
      }
    },
    (error) => handleFirestoreError(error, OperationType.GET, 'settings/role_permissions')
  );

  return () => {
    unsubAi();
    unsubRole();
  };
}

/* ==================== PERSISTENCE MUTATIONS ==================== */

export const firestoreService = {
  async updateOwnPreferences(
    uid: string,
    prefs: {
      preferredLanguage?: SupportedLanguage;
      phoneExtension?: string;
      emailNotifications?: boolean;
      policyDigest?: boolean;
    }
  ): Promise<void> {
    const safeUid = sanitizeId(uid, 'usr');
    const path = `users/${safeUid}`;
    try {
      await updateDoc(
        doc(db, 'users', safeUid),
        stripUndefined({
          preferredLanguage: prefs.preferredLanguage,
          phoneExtension:
            prefs.phoneExtension !== undefined ? clampString(prefs.phoneExtension, 30) : undefined,
          emailNotifications: prefs.emailNotifications,
          policyDigest: prefs.policyDigest,
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async createUserRecord(user: UserProfile): Promise<void> {
    const safeId = sanitizeId(user.id, 'usr');
    const path = `users/${safeId}`;
    try {
      await setDoc(
        doc(db, 'users', safeId),
        stripUndefined({
          uid: safeId,
          employeeId: clampString(user.employeeId, 32, 'EMP-NEW'),
          name: clampString(user.name, 120, 'Employee'),
          email: clampString(user.email, 200, 'employee@hrclause.io'),
          photoURL: user.photoURL ? clampString(user.photoURL, 500) : undefined,
          department: clampString(user.department, 100, 'General'),
          designation: clampString(user.designation, 120, 'Team Member'),
          reportingManager: clampString(user.reportingManager, 120, 'HR Ops'),
          joiningDate: clampString(user.joiningDate, 40, new Date().toISOString().slice(0, 10)),
          role: user.role,
          status: user.status,
          preferredLanguage: user.preferredLanguage,
          phoneExtension: clampString(user.phoneExtension || '', 30),
          workLocation: clampString(user.workLocation || 'Bengaluru — Hybrid', 120),
          emailNotifications: user.emailNotifications !== false,
          policyDigest: user.policyDigest !== false,
          avatarColor: clampString(user.avatarColor, 20, '#08482D'),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateUserRecord(id: string, patch: Partial<UserProfile>): Promise<void> {
    const safeId = sanitizeId(id, 'usr');
    const path = `users/${safeId}`;
    try {
      await updateDoc(
        doc(db, 'users', safeId),
        stripUndefined({
          name: patch.name !== undefined ? clampString(patch.name, 120, 'Employee') : undefined,
          email: patch.email !== undefined ? clampString(patch.email, 200, 'employee@hrclause.io') : undefined,
          department: patch.department !== undefined ? clampString(patch.department, 100, 'General') : undefined,
          designation: patch.designation !== undefined ? clampString(patch.designation, 120, 'Team Member') : undefined,
          reportingManager:
            patch.reportingManager !== undefined ? clampString(patch.reportingManager, 120, 'HR Ops') : undefined,
          role: patch.role,
          status: patch.status,
          preferredLanguage: patch.preferredLanguage,
          phoneExtension:
            patch.phoneExtension !== undefined ? clampString(patch.phoneExtension, 30) : undefined,
          workLocation:
            patch.workLocation !== undefined ? clampString(patch.workLocation, 120) : undefined,
          emailNotifications: patch.emailNotifications,
          policyDigest: patch.policyDigest,
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async createDocument(item: HRDocument, uploadedByUid: string): Promise<void> {
    const docId = sanitizeId(item.id, 'doc');
    const path = `documents/${docId}`;
    try {
      await setDoc(
        doc(db, 'documents', docId),
        stripUndefined({
          id: docId,
          name: clampString(item.name, 200, 'Untitled Policy'),
          fileName: clampString(item.fileName, 240, 'policy.pdf'),
          fileType: item.fileType,
          fileSize: clampString(item.fileSize, 40, '1.0 MB'),
          description: clampString(item.description, 2000, 'HR Policy Document'),
          category: item.category,
          version: clampString(item.version, 24, '1.0'),
          uploadedBy: clampString(item.uploadedBy, 120, 'HR Admin'),
          uploadedByUid: sanitizeId(uploadedByUid, 'adm'),
          uploadedDate: clampString(item.uploadedDate, 40, new Date().toISOString().slice(0, 10)),
          effectiveDate: clampString(item.effectiveDate, 40, new Date().toISOString().slice(0, 10)),
          expiryDate: item.expiryDate ? clampString(item.expiryDate, 40) : undefined,
          accessScope: item.accessScope,
          tags: item.tags.slice(0, 15).map((t) => clampString(t, 60)),
          status: item.status,
          rejectionReason: item.rejectionReason ? clampString(item.rejectionReason, 1000) : undefined,
          processing: item.processing,
          versions: item.versions.slice(0, 30),
          approvalHistory: item.approvalHistory.slice(0, 50),
          samplePages: item.samplePages.slice(0, 20),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateDocument(id: string, patch: Partial<HRDocument>): Promise<void> {
    const docId = sanitizeId(id, 'doc');
    const path = `documents/${docId}`;
    try {
      await updateDoc(
        doc(db, 'documents', docId),
        stripUndefined({
          name: patch.name !== undefined ? clampString(patch.name, 200, 'Policy') : undefined,
          description:
            patch.description !== undefined ? clampString(patch.description, 2000, 'Policy') : undefined,
          category: patch.category,
          version: patch.version !== undefined ? clampString(patch.version, 24, '1.0') : undefined,
          effectiveDate:
            patch.effectiveDate !== undefined ? clampString(patch.effectiveDate, 40) : undefined,
          expiryDate: patch.expiryDate !== undefined ? clampString(patch.expiryDate, 40) : undefined,
          accessScope: patch.accessScope,
          tags: patch.tags ? patch.tags.slice(0, 15).map((t) => clampString(t, 60)) : undefined,
          status: patch.status,
          rejectionReason:
            patch.rejectionReason !== undefined ? clampString(patch.rejectionReason, 1000) : undefined,
          processing: patch.processing,
          versions: patch.versions ? patch.versions.slice(0, 30) : undefined,
          approvalHistory: patch.approvalHistory ? patch.approvalHistory.slice(0, 50) : undefined,
          samplePages: patch.samplePages ? patch.samplePages.slice(0, 20) : undefined,
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteDocument(id: string): Promise<void> {
    const docId = sanitizeId(id, 'doc');
    const path = `documents/${docId}`;
    try {
      await deleteDoc(doc(db, 'documents', docId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async upsertConversation(conv: ChatConversation, ownerUid: string): Promise<void> {
    const convId = sanitizeId(conv.id, 'conv');
    const path = `conversations/${convId}`;
    const ref = doc(db, 'conversations', convId);
    const messages = conv.messages.slice(-100);
    const nowIso = new Date().toISOString();

    try {
      const snap = await getDoc(ref);
      if (snap.exists()) {
        await updateDoc(
          ref,
          stripUndefined({
            title: clampString(conv.title, 200, 'Policy Inquiry'),
            language: conv.language,
            category: clampString(conv.category, 64, 'General'),
            updatedAtIso: nowIso,
            messages,
            updatedAt: serverTimestamp(),
          })
        );
      } else {
        await setDoc(
          ref,
          stripUndefined({
            id: convId,
            ownerUid: sanitizeId(ownerUid, 'usr'),
            title: clampString(conv.title, 200, 'Policy Inquiry'),
            employeeId: clampString(conv.employeeId, 32, 'EMP-001'),
            employeeName: clampString(conv.employeeName, 120, 'Employee'),
            language: conv.language,
            category: clampString(conv.category, 64, 'General'),
            updatedAtIso: nowIso,
            messages,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          })
        );
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },

  async renameConversation(id: string, title: string): Promise<void> {
    const convId = sanitizeId(id, 'conv');
    const path = `conversations/${convId}`;
    try {
      await updateDoc(doc(db, 'conversations', convId), {
        title: clampString(title, 200, 'Untitled Conversation'),
        updatedAtIso: new Date().toISOString(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async deleteConversation(id: string): Promise<void> {
    const convId = sanitizeId(id, 'conv');
    const path = `conversations/${convId}`;
    try {
      await deleteDoc(doc(db, 'conversations', convId));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, path);
    }
  },

  async createTicket(ticket: HRTicket, ownerUid: string): Promise<void> {
    const ticketId = sanitizeId(ticket.id, 'TKT');
    const path = `tickets/${ticketId}`;
    try {
      await setDoc(
        doc(db, 'tickets', ticketId),
        stripUndefined({
          id: ticketId,
          ownerUid: sanitizeId(ownerUid, 'usr'),
          subject: clampString(ticket.subject, 200, 'HR Support Request'),
          category: clampString(ticket.category, 64, 'General Inquiry'),
          description: clampString(ticket.description, 4000, 'Support inquiry'),
          employeeId: clampString(ticket.employeeId, 32, 'EMP-001'),
          employeeName: clampString(ticket.employeeName, 120, 'Employee'),
          employeeEmail: clampString(ticket.employeeEmail, 200, 'employee@hrclause.io'),
          employeeDepartment: clampString(ticket.employeeDepartment, 100, 'General'),
          priority: ticket.priority,
          status: ticket.status,
          assignedTo: clampString(ticket.assignedTo, 120, 'Maya Lin'),
          createdAtIso: clampString(ticket.createdAt, 40, new Date().toISOString()),
          updatedAtIso: clampString(ticket.updatedAt, 40, new Date().toISOString()),
          attachments: ticket.attachments.slice(0, 20),
          timeline: ticket.timeline.slice(-100),
          assignmentHistory: ticket.assignmentHistory.slice(-30),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateTicket(
    ticketId: string,
    patch: {
      status?: HRTicket['status'];
      priority?: HRTicket['priority'];
      assignedTo?: string;
      timeline?: HRTicket['timeline'];
      attachments?: HRTicket['attachments'];
      assignmentHistory?: HRTicket['assignmentHistory'];
    }
  ): Promise<void> {
    const safeId = sanitizeId(ticketId, 'TKT');
    const path = `tickets/${safeId}`;
    try {
      await updateDoc(
        doc(db, 'tickets', safeId),
        stripUndefined({
          status: patch.status,
          priority: patch.priority,
          assignedTo:
            patch.assignedTo !== undefined ? clampString(patch.assignedTo, 120, 'Maya Lin') : undefined,
          timeline: patch.timeline ? patch.timeline.slice(-100) : undefined,
          attachments: patch.attachments ? patch.attachments.slice(0, 20) : undefined,
          assignmentHistory: patch.assignmentHistory ? patch.assignmentHistory.slice(-30) : undefined,
          updatedAtIso: new Date().toISOString(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async createQueryLog(entry: EmployeeQueryLog, ownerUid: string): Promise<void> {
    const queryId = sanitizeId(entry.id, 'qry');
    const path = `queries/${queryId}`;
    try {
      await setDoc(
        doc(db, 'queries', queryId),
        stripUndefined({
          id: queryId,
          ownerUid: sanitizeId(ownerUid, 'usr'),
          employeeName: clampString(entry.employeeName, 120, 'Employee'),
          employeeId: clampString(entry.employeeId, 32, 'EMP-001'),
          department: clampString(entry.department, 100, 'General'),
          question: clampString(entry.question, 2000, 'Policy question'),
          aiResponse: clampString(entry.aiResponse, 6000, 'Policy response'),
          language: entry.language,
          category: clampString(entry.category, 64, 'General'),
          status: entry.status,
          feedback: entry.feedback,
          date: clampString(entry.date, 40, new Date().toISOString()),
          source: entry.source,
          conversationContext: clampString(entry.conversationContext, 1000),
          escalated: entry.escalated,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateQueryEscalation(
    queryId: string,
    escalated: boolean,
    status: EmployeeQueryLog['status']
  ): Promise<void> {
    const safeId = sanitizeId(queryId, 'qry');
    const path = `queries/${safeId}`;
    try {
      await updateDoc(doc(db, 'queries', safeId), {
        escalated,
        status,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async createFeedback(entry: FeedbackEscalation, ownerUid: string): Promise<void> {
    const fbId = sanitizeId(entry.id, 'fb');
    const path = `feedback/${fbId}`;
    try {
      await setDoc(
        doc(db, 'feedback', fbId),
        stripUndefined({
          id: fbId,
          ownerUid: sanitizeId(ownerUid, 'usr'),
          queryId: sanitizeId(entry.queryId, 'qry'),
          employeeName: clampString(entry.employeeName, 120, 'Employee'),
          question: clampString(entry.question, 2000, 'Policy question'),
          aiAnswer: clampString(entry.aiAnswer, 6000, 'AI response'),
          feedbackType: entry.feedbackType,
          retrievedSource: clampString(entry.retrievedSource, 300, 'No source cited'),
          date: clampString(entry.date, 40, new Date().toISOString()),
          reviewStatus: 'Pending Review' as const,
          internalNotes: entry.internalNotes.slice(0, 50).map((n) => clampString(n, 1000)),
          linkedTicketId: entry.linkedTicketId ? clampString(entry.linkedTicketId, 128) : undefined,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async updateFeedback(
    id: string,
    patch: {
      reviewStatus?: FeedbackEscalation['reviewStatus'];
      internalNotes?: string[];
      linkedTicketId?: string;
    }
  ): Promise<void> {
    const fbId = sanitizeId(id, 'fb');
    const path = `feedback/${fbId}`;
    try {
      await updateDoc(
        doc(db, 'feedback', fbId),
        stripUndefined({
          reviewStatus: patch.reviewStatus,
          internalNotes: patch.internalNotes
            ? patch.internalNotes.slice(0, 50).map((n) => clampString(n, 1000))
            : undefined,
          linkedTicketId: patch.linkedTicketId ? clampString(patch.linkedTicketId, 128) : undefined,
          updatedAt: serverTimestamp(),
        })
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async createNotification(item: AppNotification, recipientUid: string): Promise<void> {
    const notifId = sanitizeId(item.id, 'not');
    const path = `notifications/${notifId}`;
    try {
      await setDoc(doc(db, 'notifications', notifId), {
        id: notifId,
        recipientUid: sanitizeId(recipientUid, 'usr'),
        recipientScope: item.recipientScope,
        title: clampString(item.title, 200, 'Notification'),
        message: clampString(item.message, 1000, 'Update'),
        timestamp: clampString(item.timestamp, 40, new Date().toISOString()),
        read: item.read,
        type: item.type,
        linkTo: clampString(item.linkTo, 200, '/employee/dashboard'),
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async markNotificationRead(id: string): Promise<void> {
    const notifId = sanitizeId(id, 'not');
    const path = `notifications/${notifId}`;
    try {
      await updateDoc(doc(db, 'notifications', notifId), {
        read: true,
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, path);
    }
  },

  async createAuditLog(entry: AuditLogEntry, actorUid: string): Promise<void> {
    const logId = sanitizeId(entry.id, 'aud');
    const path = `auditLogs/${logId}`;
    try {
      await setDoc(doc(db, 'auditLogs', logId), {
        id: logId,
        actorUid: sanitizeId(actorUid, 'usr'),
        user: clampString(entry.user, 120, 'User'),
        role: clampString(entry.role, 40, 'Employee'),
        action: clampString(entry.action, 100, 'Action'),
        module: entry.module,
        description: clampString(entry.description, 1000, 'Activity logged'),
        timestamp: clampString(entry.timestamp, 40, new Date().toISOString()),
        ipAddress: clampString(entry.ipAddress, 64, 'Web Client'),
        result: entry.result,
        createdAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, path);
    }
  },

  async saveWorkspaceSetting(
    key: 'ai_config' | 'role_permissions',
    data: AIConfigurationSettings | RolePermissionsMatrix,
    updatedByUid: string
  ): Promise<void> {
    const path = `settings/${key}`;
    try {
      await setDoc(doc(db, 'settings', key), {
        key,
        data,
        updatedByUid: sanitizeId(updatedByUid, 'adm'),
        updatedAt: serverTimestamp(),
      });
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  },
};
