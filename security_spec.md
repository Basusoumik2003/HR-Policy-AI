# HR Clause Firestore Security Specification

## 1. Data Invariants
1. **Verified Identity Gate**: Every read and write requires `request.auth != null && request.auth.token.email_verified == true`.
2. **PII Isolation**: `/users/{userId}` documents contain company emails and extensions; `get` is restricted strictly to `request.auth.uid == userId` or verified admin (`isAdmin()`). `list` is restricted to verified admins.
3. **No Self-Assigned Privileges**: Non-admin users creating their own `/users/{userId}` profile MUST set `role == 'employee'` and `status == 'Active'`. Profile updates by the owner can ONLY modify personal preference fields (`preferredLanguage`, `phoneExtension`, `emailNotifications`, `policyDigest`, `name`, `photoURL`, `updatedAt`).
4. **Published Policy Visibility**: Non-admin employees can ONLY read or list `/documents/{docId}` documents where `status == 'PUBLISHED'`. Drafts, pending approvals, rejected, and archived documents are visible only to verified admins.
5. **Strict Ownership Isolation**: `/conversations/{conversationId}`, `/tickets/{ticketId}`, `/queries/{queryId}`, `/feedback/{feedbackId}`, and `/notifications/{notificationId}` enforce `ownerUid == request.auth.uid` (or `recipientUid == request.auth.uid`) on `get`, `list`, and `create`.
6. **Terminal State Locking**: Closed tickets (`status == 'Closed'`) cannot be modified by non-admins. Non-admins cannot mutate ticket `status`, `assignedTo`, or `priority`.
7. **Immutable Audit Trail**: `/auditLogs/{logId}` is append-only (`update` and `delete` are denied for everyone).
8. **Temporal Integrity & Path Hardening**: Every single-document operation validates document IDs with `^[a-zA-Z0-9_\-]+$` (<= 128 chars), validates string/array length limits, and requires `createdAt == request.time` on create and `updatedAt == request.time` on create/update.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Self-Privilege Escalation on Profile Create**: Non-admin creates `/users/{uid}` with `role: "super_admin"`. -> `PERMISSION_DENIED`.
2. **Shadow Field Injection on Profile Update**: Owner updates `/users/{uid}` adding ghost field `isVerifiedAdmin: true`. -> `PERMISSION_DENIED`.
3. **Email Spoofing Attack**: Unauthenticated or unverified token (`email_verified: false`) claims `email: "soumikbasu2003@gmail.com"` and attempts admin read of `/auditLogs`. -> `PERMISSION_DENIED`.
4. **Cross-User PII Leak**: Employee A attempts `get` on `/users/{employeeB_uid}`. -> `PERMISSION_DENIED`.
5. **Unpublished Policy Snooping**: Employee attempts `get` or `list` on `/documents/{docId}` with `status: "DRAFT"`. -> `PERMISSION_DENIED`.
6. **Conversation Identity Spoofing**: Employee A creates `/conversations/conv-1` with `ownerUid: "employee-B"`. -> `PERMISSION_DENIED`.
7. **Ticket Status Shortcutting**: Employee attempts to update their own ticket `/tickets/TKT-1` setting `status: "Resolved"` or `assignedTo: "Self"`. -> `PERMISSION_DENIED`.
8. **Closed Ticket Mutation (Terminal State Violation)**: Employee attempts to append a reply to a ticket whose existing `status == "Closed"`. -> `PERMISSION_DENIED`.
9. **Resource Poisoning via Oversized ID**: User attempts to write `/tickets/{200-char-id}` or ID containing spaces/symbols. -> `PERMISSION_DENIED`.
10. **Client-Forged Timestamp**: User creates `/conversations/conv-2` with a hardcoded past timestamp instead of `request.time`. -> `PERMISSION_DENIED`.
11. **Audit Log Tampering**: Even a verified admin attempts to `update` or `delete` `/auditLogs/{logId}`. -> `PERMISSION_DENIED`.
12. **Blanket Query Scraping**: Employee runs unfiltered `list` query on `/tickets` without `where('ownerUid', '==', uid)`. -> `PERMISSION_DENIED`.
