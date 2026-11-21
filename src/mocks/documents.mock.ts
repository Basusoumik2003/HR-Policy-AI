import { HRDocument } from '../types';

export const INITIAL_DOCUMENTS: HRDocument[] = [
  {
    id: 'doc-101',
    name: 'Leave_Policy_2026.pdf',
    fileName: 'Leave_Policy_2026.pdf',
    fileType: 'PDF',
    fileSize: '1.8 MB',
    description:
      'Illustrative policy covering annual leave accrual, sick leave documentation, parental leave, and carry-forward limits.',
    category: 'Leave & Attendance',
    version: '2.0',
    uploadedBy: 'Maya Lin',
    uploadedDate: '2026-10-14',
    effectiveDate: '2026-01-01',
    expiryDate: '2027-12-31',
    accessScope: 'All Employees',
    tags: ['annual-leave', 'sick-leave', 'pto', 'carry-forward'],
    status: 'PUBLISHED',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Completed',
      chunksCount: 48,
      lastUpdated: '2026-10-14T10:15:00Z',
    },
    versions: [
      {
        version: '2.0',
        uploadedBy: 'Maya Lin',
        uploadedDate: '2026-10-14',
        notes: 'Updated annual leave carry-forward guidance and sick leave certificate threshold.',
        status: 'PUBLISHED',
      },
      {
        version: '1.4',
        uploadedBy: 'Hannah Abbott',
        uploadedDate: '2025-01-10',
        notes: 'Annual review for 2025 calendar year.',
        status: 'ARCHIVED',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-1',
        actor: 'Maya Lin',
        action: 'Submitted',
        timestamp: '2026-10-14T09:40:00Z',
        comment: 'Ready for Q4 compliance check.',
      },
      {
        id: 'ap-2',
        actor: 'Vikram Rao',
        action: 'Approved',
        timestamp: '2026-10-14T10:12:00Z',
        comment: 'Verified alignment with regional labor guidelines.',
      },
      {
        id: 'ap-3',
        actor: 'Vikram Rao',
        action: 'Published',
        timestamp: '2026-10-14T10:15:00Z',
      },
    ],
    samplePages: [
      {
        pageNumber: 1,
        section: 'Overview & Scope',
        content:
          '[Illustrative Demo Policy] This document outlines leave eligibility, accrual rules, and approval workflows for full-time and eligible part-time team members. Actual company entitlements should always be verified against your signed offer letter and HRIS portal.',
      },
      {
        pageNumber: 4,
        section: 'Annual Leave',
        content:
          '[Illustrative Demo Policy] Eligible full-time employees accrue 22 working days of Annual Leave per calendar year on a monthly pro-rata basis. Leave requests of 3 or more consecutive days should be submitted at least 7 days in advance through the HR portal for manager review. Up to 8 unused days may be carried forward into the next calendar year.',
      },
      {
        pageNumber: 7,
        section: 'Sick & Wellness Leave',
        content:
          '[Illustrative Demo Policy] Employees receive 12 days of paid Sick Leave annually. Notify your reporting manager before the start of your shift. A medical certificate is requested only for absences exceeding 2 consecutive working days.',
      },
    ],
  },
  {
    id: 'doc-102',
    name: 'Hybrid_Remote_Work_Guidelines.pdf',
    fileName: 'Hybrid_Remote_Work_Guidelines.pdf',
    fileType: 'PDF',
    fileSize: '1.2 MB',
    description:
      'Illustrative framework for hybrid anchor days, remote work requests, home office stipends, and cross-border work rules.',
    category: 'Remote & Hybrid Work',
    version: '1.6',
    uploadedBy: 'Kavya Nair',
    uploadedDate: '2026-09-28',
    effectiveDate: '2026-10-01',
    expiryDate: '2027-09-30',
    accessScope: 'All Employees',
    tags: ['wfh', 'hybrid', 'remote-work', 'stipend'],
    status: 'PUBLISHED',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Completed',
      chunksCount: 34,
      lastUpdated: '2026-09-29T14:20:00Z',
    },
    versions: [
      {
        version: '1.6',
        uploadedBy: 'Kavya Nair',
        uploadedDate: '2026-09-28',
        notes: 'Clarified core collaboration hours and temporary remote work abroad.',
        status: 'PUBLISHED',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-4',
        actor: 'Kavya Nair',
        action: 'Submitted',
        timestamp: '2026-09-28T11:00:00Z',
      },
      {
        id: 'ap-5',
        actor: 'Maya Lin',
        action: 'Approved',
        timestamp: '2026-09-29T14:15:00Z',
      },
    ],
    samplePages: [
      {
        pageNumber: 3,
        section: 'Hybrid Schedule & WFH Eligibility',
        content:
          '[Illustrative Demo Policy] Hybrid employees collaborate in-office 2 anchor days per week (typically Tuesday and Thursday) and may work remotely on remaining days. Up to 4 weeks per year of temporary remote work from an approved domestic location may be requested with 2 weeks notice.',
      },
    ],
  },
  {
    id: 'doc-103',
    name: 'Employee_Health_Benefits_2026.pdf',
    fileName: 'Employee_Health_Benefits_2026.pdf',
    fileType: 'PDF',
    fileSize: '2.9 MB',
    description:
      'Illustrative medical, dental, vision, mental wellness, and dependent enrollment guide for 2026.',
    category: 'Health & Benefits',
    version: '3.1',
    uploadedBy: 'Hannah Abbott',
    uploadedDate: '2026-08-19',
    effectiveDate: '2026-09-01',
    expiryDate: '2027-08-31',
    accessScope: 'Full-Time Only',
    tags: ['insurance', 'medical', 'dental', 'dependents', 'wellness'],
    status: 'PUBLISHED',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Completed',
      chunksCount: 62,
      lastUpdated: '2026-08-20T09:10:00Z',
    },
    versions: [
      {
        version: '3.1',
        uploadedBy: 'Hannah Abbott',
        uploadedDate: '2026-08-19',
        notes: 'Added preventive care and mental wellness reimbursement tier.',
        status: 'PUBLISHED',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-6',
        actor: 'Hannah Abbott',
        action: 'Submitted',
        timestamp: '2026-08-19T16:10:00Z',
      },
      {
        id: 'ap-7',
        actor: 'Vikram Rao',
        action: 'Approved',
        timestamp: '2026-08-20T09:05:00Z',
      },
    ],
    samplePages: [
      {
        pageNumber: 6,
        section: 'Medical Insurance Coverage',
        content:
          '[Illustrative Demo Policy] Full-time employees are enrolled from Day 1 in the comprehensive group medical plan covering employee, spouse/partner, and up to two dependents. Benefits include cashless hospitalization, annual preventive health checkups, and an annual wellness allowance.',
      },
    ],
  },
  {
    id: 'doc-104',
    name: 'Separation_and_Notice_Period_Policy.pdf',
    fileName: 'Separation_and_Notice_Period_Policy.pdf',
    fileType: 'PDF',
    fileSize: '940 KB',
    description:
      'Illustrative resignation workflow, standard notice period timelines, knowledge transfer, and final settlement schedule.',
    category: 'Onboarding & Exit',
    version: '1.3',
    uploadedBy: 'Maya Lin',
    uploadedDate: '2026-07-05',
    effectiveDate: '2026-07-15',
    accessScope: 'All Employees',
    tags: ['notice-period', 'resignation', 'offboarding', 'exit'],
    status: 'PUBLISHED',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Completed',
      chunksCount: 22,
      lastUpdated: '2026-07-06T12:00:00Z',
    },
    versions: [
      {
        version: '1.3',
        uploadedBy: 'Maya Lin',
        uploadedDate: '2026-07-05',
        notes: 'Standardized handover checklist and exit interview steps.',
        status: 'PUBLISHED',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-8',
        actor: 'Vikram Rao',
        action: 'Approved',
        timestamp: '2026-07-06T11:55:00Z',
      },
    ],
    samplePages: [
      {
        pageNumber: 2,
        section: 'Standard Notice Period',
        content:
          '[Illustrative Demo Policy] During probation (first 90 days), the notice period is 15 calendar days. Following confirmation, the standard notice period is 60 calendar days for individual contributors and 90 calendar days for leadership roles, subject to employment agreement terms.',
      },
    ],
  },
  {
    id: 'doc-105',
    name: 'Parental_Leave_Enhancement_2027_Draft.docx',
    fileName: 'Parental_Leave_Enhancement_2027_Draft.docx',
    fileType: 'DOCX',
    fileSize: '680 KB',
    description:
      'Proposed expansion of primary and secondary caregiver paid parental leave with phased return-to-work schedule.',
    category: 'Leave & Attendance',
    version: '3.0-rc1',
    uploadedBy: 'Hannah Abbott',
    uploadedDate: '2026-11-18',
    effectiveDate: '2027-01-01',
    accessScope: 'All Employees',
    tags: ['parental-leave', 'caregiver', 'maternity', 'paternity'],
    status: 'PENDING_APPROVAL',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Completed',
      chunksCount: 29,
      lastUpdated: '2026-11-18T15:40:00Z',
    },
    versions: [
      {
        version: '3.0-rc1',
        uploadedBy: 'Hannah Abbott',
        uploadedDate: '2026-11-18',
        notes: 'Submitted for executive approval prior to 2027 rollout.',
        status: 'PENDING_APPROVAL',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-9',
        actor: 'Hannah Abbott',
        action: 'Submitted',
        timestamp: '2026-11-18T15:42:00Z',
        comment: 'Legal and Finance sign-off attached internally; awaiting HR approval.',
      },
    ],
    samplePages: [
      {
        pageNumber: 1,
        section: 'Proposed Caregiver Leave',
        content:
          '[Illustrative Draft — Not Yet Published] Proposes 20 weeks of paid primary caregiver leave and 8 weeks of paid secondary caregiver leave, plus an optional 4-week 80% ramp-back period.',
      },
    ],
  },
  {
    id: 'doc-106',
    name: 'Expense_Reimbursement_and_Travel_2026.pdf',
    fileName: 'Expense_Reimbursement_and_Travel_2026.pdf',
    fileType: 'PDF',
    fileSize: '1.5 MB',
    description:
      'Illustrative per-diem rates, flight booking classes, receipt submission windows, and home-office equipment claims.',
    category: 'Compensation & Payroll',
    version: '2.2',
    uploadedBy: 'Kavya Nair',
    uploadedDate: '2026-11-19',
    effectiveDate: '2026-12-01',
    accessScope: 'All Employees',
    tags: ['travel', 'expenses', 'reimbursement', 'per-diem'],
    status: 'PENDING_APPROVAL',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Completed',
      chunksCount: 41,
      lastUpdated: '2026-11-19T11:20:00Z',
    },
    versions: [
      {
        version: '2.2',
        uploadedBy: 'Kavya Nair',
        uploadedDate: '2026-11-19',
        notes: 'Updated international per-diem brackets and automated receipt threshold.',
        status: 'PENDING_APPROVAL',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-10',
        actor: 'Kavya Nair',
        action: 'Submitted',
        timestamp: '2026-11-19T11:25:00Z',
        comment: 'Ready for policy manager review.',
      },
    ],
    samplePages: [
      {
        pageNumber: 3,
        section: 'Submission & Payout Windows',
        content:
          '[Illustrative Draft — Not Yet Published] Approved travel and client expenses must be submitted within 30 calendar days with itemized receipts. Reimbursements settle in the next bi-weekly payroll cycle.',
      },
    ],
  },
  {
    id: 'doc-107',
    name: 'Workplace_Code_of_Conduct_2026.pdf',
    fileName: 'Workplace_Code_of_Conduct_2026.pdf',
    fileType: 'PDF',
    fileSize: '2.1 MB',
    description:
      'Illustrative standards for respectful collaboration, conflict of interest disclosure, data confidentiality, and reporting channels.',
    category: 'Code of Conduct',
    version: '4.0',
    uploadedBy: 'Vikram Rao',
    uploadedDate: '2026-06-11',
    effectiveDate: '2026-06-15',
    accessScope: 'All Employees',
    tags: ['ethics', 'conduct', 'compliance', 'confidentiality'],
    status: 'PUBLISHED',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Completed',
      chunksCount: 55,
      lastUpdated: '2026-06-11T17:00:00Z',
    },
    versions: [
      {
        version: '4.0',
        uploadedBy: 'Vikram Rao',
        uploadedDate: '2026-06-11',
        notes: 'Added generative AI acceptable use appendix.',
        status: 'PUBLISHED',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-11',
        actor: 'Vikram Rao',
        action: 'Published',
        timestamp: '2026-06-11T17:00:00Z',
      },
    ],
    samplePages: [
      {
        pageNumber: 5,
        section: 'Confidentiality & AI Tools',
        content:
          '[Illustrative Demo Policy] Employees must only use company-approved AI assistants when handling internal documents and must never paste customer PII or proprietary source code into unapproved external tools.',
      },
    ],
  },
  {
    id: 'doc-108',
    name: 'Learning_and_Development_Stipend_2026.txt',
    fileName: 'Learning_and_Development_Stipend_2026.txt',
    fileType: 'TXT',
    fileSize: '142 KB',
    description:
      'Illustrative annual budget for certifications, conferences, courses, and professional books.',
    category: 'Health & Benefits',
    version: '1.1',
    uploadedBy: 'Maya Lin',
    uploadedDate: '2026-11-20',
    effectiveDate: '2026-12-01',
    accessScope: 'All Employees',
    tags: ['learning', 'stipend', 'conferences', 'training'],
    status: 'PROCESSING',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Running',
      vectorIndexing: 'Pending',
      chunksCount: 14,
      lastUpdated: '2026-11-20T18:30:00Z',
    },
    versions: [
      {
        version: '1.1',
        uploadedBy: 'Maya Lin',
        uploadedDate: '2026-11-20',
        notes: 'Added pre-approved certification catalog.',
        status: 'PROCESSING',
      },
    ],
    approvalHistory: [],
    samplePages: [
      {
        pageNumber: 1,
        section: 'Annual L&D Budget',
        content:
          '[Illustrative Processing Draft] Eligible team members may claim up to $1,500 per year toward role-relevant courses, certifications, and technical conferences upon manager approval.',
      },
    ],
  },
  {
    id: 'doc-109',
    name: 'Contractor_Conversion_Framework_v0.9.docx',
    fileName: 'Contractor_Conversion_Framework_v0.9.docx',
    fileType: 'DOCX',
    fileSize: '510 KB',
    description:
      'Internal HR checklist for converting fixed-term contractors to full-time employment.',
    category: 'Onboarding & Exit',
    version: '0.9',
    uploadedBy: 'Kavya Nair',
    uploadedDate: '2026-11-10',
    effectiveDate: '2026-11-15',
    accessScope: 'People Managers',
    tags: ['contractors', 'conversion', 'hiring'],
    status: 'REJECTED',
    rejectionReason:
      'Missing regional tax classification appendix required by Legal before indexing.',
    processing: {
      textExtraction: 'Completed',
      chunking: 'Completed',
      embedding: 'Completed',
      vectorIndexing: 'Failed',
      chunksCount: 19,
      lastUpdated: '2026-11-11T09:15:00Z',
    },
    versions: [
      {
        version: '0.9',
        uploadedBy: 'Kavya Nair',
        uploadedDate: '2026-11-10',
        notes: 'Initial manager handbook draft.',
        status: 'REJECTED',
      },
    ],
    approvalHistory: [
      {
        id: 'ap-12',
        actor: 'Kavya Nair',
        action: 'Submitted',
        timestamp: '2026-11-10T14:00:00Z',
      },
      {
        id: 'ap-13',
        actor: 'Vikram Rao',
        action: 'Rejected',
        timestamp: '2026-11-11T09:15:00Z',
        comment:
          'Missing regional tax classification appendix required by Legal before indexing.',
      },
    ],
    samplePages: [
      {
        pageNumber: 1,
        section: 'Eligibility Window',
        content:
          '[Illustrative Rejected Draft] Managers may nominate contractors for full-time conversion after 6 months of continuous engagement.',
      },
    ],
  },
  {
    id: 'doc-110',
    name: 'Performance_Review_Cycle_2027.pdf',
    fileName: 'Performance_Review_Cycle_2027.pdf',
    fileType: 'PDF',
    fileSize: '1.1 MB',
    description: 'Draft bi-annual calibration timeline, peer feedback rubric, and promotion criteria.',
    category: 'Compensation & Payroll',
    version: '1.0-draft',
    uploadedBy: 'Maya Lin',
    uploadedDate: '2026-11-20',
    effectiveDate: '2027-01-15',
    accessScope: 'All Employees',
    tags: ['performance', 'reviews', 'promotions'],
    status: 'DRAFT',
    processing: {
      textExtraction: 'Pending',
      chunking: 'Pending',
      embedding: 'Pending',
      vectorIndexing: 'Pending',
      chunksCount: 0,
      lastUpdated: '2026-11-20T16:10:00Z',
    },
    versions: [
      {
        version: '1.0-draft',
        uploadedBy: 'Maya Lin',
        uploadedDate: '2026-11-20',
        notes: 'Working draft awaiting calibration dates.',
        status: 'DRAFT',
      },
    ],
    approvalHistory: [],
    samplePages: [
      {
        pageNumber: 1,
        section: 'Review Cadence',
        content:
          '[Illustrative Draft] Performance cycles run in Q1 (Annual) and Q3 (Mid-Year Check-in) with structured self-reflection and peer input.',
      },
    ],
  },
];

export const DOCUMENT_CATEGORIES = [
  'Leave & Attendance',
  'Remote & Hybrid Work',
  'Health & Benefits',
  'Compensation & Payroll',
  'Code of Conduct',
  'Onboarding & Exit',
] as const;
