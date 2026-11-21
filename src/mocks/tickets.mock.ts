import dayjs from 'dayjs';
import { HRTicket } from '../types';

const now = dayjs();

export const INITIAL_TICKETS: HRTicket[] = [
  {
    id: 'TKT-4821',
    subject: 'Carry-forward leave balance discrepancy on Q4 statement',
    category: 'Leave & Attendance',
    description:
      'My HRIS dashboard shows 4 carry-forward days from 2025, whereas my approved year-end summary listed 6 days. Could People Ops verify and adjust the ledger?',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    employeeEmail: 'alex.rivera@hrclause.io',
    employeeDepartment: 'Product Engineering',
    priority: 'High',
    status: 'In Progress',
    assignedTo: 'Maya Lin',
    createdAt: now.subtract(2, 'day').hour(10).minute(15).toISOString(),
    updatedAt: now.subtract(3, 'hour').toISOString(),
    attachments: [
      {
        id: 'att-1',
        name: '2025_Leave_Ledger_Export.pdf',
        size: '412 KB',
        type: 'application/pdf',
      },
    ],
    timeline: [
      {
        id: 'tl-1',
        author: 'Alex Rivera',
        authorRole: 'Employee',
        content:
          'Uploaded my 2025 leave ledger export for reference. Thank you for looking into this!',
        timestamp: now.subtract(2, 'day').hour(10).minute(15).toISOString(),
        attachment: {
          id: 'att-1',
          name: '2025_Leave_Ledger_Export.pdf',
          size: '412 KB',
          type: 'application/pdf',
        },
      },
      {
        id: 'tl-2',
        author: 'Maya Lin',
        authorRole: 'HR Admin',
        content:
          'Internal check: Payroll sync missed two December comp-off conversions. Confirming with Payroll before issuing ledger adjustment.',
        timestamp: now.subtract(1, 'day').hour(14).minute(20).toISOString(),
        isInternalNote: true,
      },
      {
        id: 'tl-3',
        author: 'Maya Lin',
        authorRole: 'HR Admin',
        content:
          'Hi Alex, thanks for attaching the export. We have traced the 2-day difference to a December sync batch and are coordinating with Payroll to update your balance by tomorrow.',
        timestamp: now.subtract(3, 'hour').toISOString(),
      },
    ],
    assignmentHistory: [
      {
        id: 'as-1',
        from: 'Unassigned',
        to: 'Maya Lin',
        changedBy: 'System Router',
        reason: 'Auto-routed via Leave & Attendance queue',
        timestamp: now.subtract(2, 'day').hour(10).minute(16).toISOString(),
      },
    ],
  },
  {
    id: 'TKT-4819',
    subject: 'Request for 3-week temporary domestic remote work in December',
    category: 'Remote & Hybrid Work',
    description:
      'I would like to work remotely from Pune from Dec 7 to Dec 25. My manager Priya Deshmukh has verbally approved coverage for sprint reviews.',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    employeeEmail: 'alex.rivera@hrclause.io',
    employeeDepartment: 'Product Engineering',
    priority: 'Medium',
    status: 'Open',
    assignedTo: 'Kavya Nair',
    createdAt: now.subtract(1, 'day').hour(16).minute(40).toISOString(),
    updatedAt: now.subtract(1, 'day').hour(16).minute(40).toISOString(),
    attachments: [],
    timeline: [
      {
        id: 'tl-4',
        author: 'Alex Rivera',
        authorRole: 'Employee',
        content:
          'Submitting formal request per Hybrid & Remote Work Guidelines v1.6 (2 weeks advance notice).',
        timestamp: now.subtract(1, 'day').hour(16).minute(40).toISOString(),
      },
    ],
    assignmentHistory: [
      {
        id: 'as-2',
        from: 'Unassigned',
        to: 'Kavya Nair',
        changedBy: 'Maya Lin',
        reason: 'Regional hybrid requests handler',
        timestamp: now.subtract(1, 'day').hour(17).minute(5).toISOString(),
      },
    ],
  },
  {
    id: 'TKT-4798',
    subject: 'Add newborn dependent to group medical insurance plan',
    category: 'Health & Benefits',
    description:
      'We welcomed our daughter last week and would like to add her to my group medical insurance plan within the 30-day qualifying life event window.',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    employeeEmail: 'alex.rivera@hrclause.io',
    employeeDepartment: 'Product Engineering',
    priority: 'High',
    status: 'Resolved',
    assignedTo: 'Hannah Abbott',
    createdAt: now.subtract(9, 'day').toISOString(),
    updatedAt: now.subtract(6, 'day').toISOString(),
    attachments: [
      {
        id: 'att-2',
        name: 'Birth_Certificate_Copy.pdf',
        size: '620 KB',
        type: 'application/pdf',
      },
    ],
    timeline: [
      {
        id: 'tl-5',
        author: 'Alex Rivera',
        authorRole: 'Employee',
        content: 'Attached required documentation for dependent enrollment.',
        timestamp: now.subtract(9, 'day').toISOString(),
      },
      {
        id: 'tl-6',
        author: 'Hannah Abbott',
        authorRole: 'HR Admin',
        content:
          'Congratulations Alex! Your dependent enrollment has been confirmed with the insurer. Updated digital insurance e-cards are now available in the benefits portal.',
        timestamp: now.subtract(6, 'day').toISOString(),
      },
    ],
    assignmentHistory: [
      {
        id: 'as-3',
        from: 'Unassigned',
        to: 'Hannah Abbott',
        changedBy: 'System Router',
        timestamp: now.subtract(9, 'day').toISOString(),
      },
    ],
  },
  {
    id: 'TKT-4824',
    subject: 'Clarification on L&D conference sponsorship reimbursement',
    category: 'Compensation & Payroll',
    description:
      'I am speaking at a design systems conference in January. Does travel qualify under the L&D stipend or departmental travel budget?',
    employeeId: 'EMP-2054',
    employeeName: 'Ananya Kulkarni',
    employeeEmail: 'ananya.kulkarni@hrclause.io',
    employeeDepartment: 'Design Systems',
    priority: 'Medium',
    status: 'Open',
    assignedTo: 'Hannah Abbott',
    createdAt: now.subtract(5, 'hour').toISOString(),
    updatedAt: now.subtract(5, 'hour').toISOString(),
    attachments: [],
    timeline: [
      {
        id: 'tl-7',
        author: 'Ananya Kulkarni',
        authorRole: 'Employee',
        content: 'Sharing speaker invitation details once we confirm the right cost center.',
        timestamp: now.subtract(5, 'hour').toISOString(),
      },
    ],
    assignmentHistory: [
      {
        id: 'as-4',
        from: 'Unassigned',
        to: 'Hannah Abbott',
        changedBy: 'System Router',
        timestamp: now.subtract(5, 'hour').toISOString(),
      },
    ],
  },
  {
    id: 'TKT-4822',
    subject: 'Urgent payroll tax withholding adjustment for relocation',
    category: 'Compensation & Payroll',
    description:
      'Recently relocated from Bengaluru to Hyderabad office; state professional tax deduction still reflects previous office location.',
    employeeId: 'EMP-2089',
    employeeName: 'Rohan Sharma',
    employeeEmail: 'rohan.sharma@hrclause.io',
    employeeDepartment: 'Data Platform',
    priority: 'Urgent',
    status: 'In Progress',
    assignedTo: 'Maya Lin',
    createdAt: now.subtract(1, 'day').hour(9).minute(10).toISOString(),
    updatedAt: now.subtract(2, 'hour').toISOString(),
    attachments: [
      {
        id: 'att-3',
        name: 'Relocation_Confirmation_Letter.pdf',
        size: '285 KB',
        type: 'application/pdf',
      },
    ],
    timeline: [
      {
        id: 'tl-8',
        author: 'Rohan Sharma',
        authorRole: 'Employee',
        content: 'Hoping to update before the Nov 25 payroll cutoff.',
        timestamp: now.subtract(1, 'day').hour(9).minute(10).toISOString(),
      },
      {
        id: 'tl-9',
        author: 'Maya Lin',
        authorRole: 'HR Admin',
        content:
          'Internal note: Sent priority flag to Payroll Ops — confirmed they can process before Nov 24 freeze.',
        timestamp: now.subtract(2, 'hour').toISOString(),
        isInternalNote: true,
      },
    ],
    assignmentHistory: [
      {
        id: 'as-5',
        from: 'Kavya Nair',
        to: 'Maya Lin',
        changedBy: 'Vikram Rao',
        reason: 'Escalated before monthly payroll cutoff',
        timestamp: now.subtract(20, 'hour').toISOString(),
      },
    ],
  },
  {
    id: 'TKT-4780',
    subject: 'Employment verification letter for housing lease',
    category: 'General Inquiry',
    description: 'Need an official signed employment verification letter stating tenure and title.',
    employeeId: 'EMP-2048',
    employeeName: 'Alex Rivera',
    employeeEmail: 'alex.rivera@hrclause.io',
    employeeDepartment: 'Product Engineering',
    priority: 'Low',
    status: 'Closed',
    assignedTo: 'Kavya Nair',
    createdAt: now.subtract(18, 'day').toISOString(),
    updatedAt: now.subtract(16, 'day').toISOString(),
    attachments: [],
    timeline: [
      {
        id: 'tl-10',
        author: 'Kavya Nair',
        authorRole: 'HR Admin',
        content: 'Signed verification letter has been issued and emailed to your company address.',
        timestamp: now.subtract(16, 'day').toISOString(),
      },
    ],
    assignmentHistory: [],
  },
];
