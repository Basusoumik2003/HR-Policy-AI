import { ApprovalRecord, HRDocument } from '../types';

export const approvalService = {
  approveDocument(doc: HRDocument, actor: string, comment?: string): HRDocument {
    const now = new Date().toISOString();
    const record: ApprovalRecord = {
      id: `ap-${Date.now()}`,
      actor,
      action: 'Approved',
      timestamp: now,
      comment: comment || 'Approved and published to employee knowledge base.',
    };
    const pubRecord: ApprovalRecord = {
      id: `ap-${Date.now() + 1}`,
      actor,
      action: 'Published',
      timestamp: now,
    };
    return {
      ...doc,
      status: 'PUBLISHED',
      rejectionReason: undefined,
      processing: {
        ...doc.processing,
        textExtraction: 'Completed',
        chunking: 'Completed',
        embedding: 'Completed',
        vectorIndexing: 'Completed',
        lastUpdated: now,
      },
      approvalHistory: [...doc.approvalHistory, record, pubRecord],
    };
  },

  rejectDocument(doc: HRDocument, actor: string, reason: string): HRDocument {
    const now = new Date().toISOString();
    const record: ApprovalRecord = {
      id: `ap-${Date.now()}`,
      actor,
      action: 'Rejected',
      timestamp: now,
      comment: reason,
    };
    return {
      ...doc,
      status: 'REJECTED',
      rejectionReason: reason,
      approvalHistory: [...doc.approvalHistory, record],
    };
  },
};
