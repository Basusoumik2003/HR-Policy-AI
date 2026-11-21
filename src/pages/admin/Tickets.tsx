import React, { useEffect, useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import {
  CheckCircle2,
  Eye,
  Lock,
  Paperclip,
  Send,
  SlidersHorizontal,
  UserCheck,
  X,
  XCircle,
} from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { DateRangePicker } from '../../components/common/DateRangePicker';
import { EmptyState } from '../../components/common/EmptyState';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, DataTableColumn } from '../../components/tables/DataTable';
import { TicketTimeline } from '../../components/tickets/TicketTimeline';
import { useApp } from '../../contexts/AppContext';
import { DOCUMENT_CATEGORIES } from '../../mocks/documents.mock';
import { HR_ASSIGNEES } from '../../mocks/users.mock';
import { HRTicket } from '../../types';
import { formatDate, formatDateTime } from '../../utils/formatters';

export const AdminTicketsPage: React.FC = () => {
  const { tickets, replyToTicket, reassignTicket, updateTicketStatus } = useApp();
  const location = useLocation();
  const initialId = (location.state as { ticketId?: string } | null)?.ticketId || null;

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [priorityFilter, setPriorityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [assigneeFilter, setAssigneeFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [selectedId, setSelectedId] = useState<string | null>(initialId);
  const [replyMode, setReplyMode] = useState<'public' | 'internal'>('public');
  const [replyText, setReplyText] = useState('');

  const [reassignOpen, setReassignOpen] = useState(false);
  const [newAssignee, setNewAssignee] = useState(HR_ASSIGNEES[0]);
  const [reassignReason, setReassignReason] = useState('');

  useEffect(() => {
    if (!mobileFiltersOpen) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMobileFiltersOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener('keydown', onKey);
    };
  }, [mobileFiltersOpen]);

  const activeFilterCount = [
    statusFilter !== 'ALL',
    priorityFilter !== 'ALL',
    categoryFilter !== 'ALL',
    assigneeFilter !== 'ALL',
    Boolean(dateFrom),
    Boolean(dateTo),
  ].filter(Boolean).length;

  const clearFilters = () => {
    setStatusFilter('ALL');
    setPriorityFilter('ALL');
    setCategoryFilter('ALL');
    setAssigneeFilter('ALL');
    setDateFrom('');
    setDateTo('');
  };

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (
        q &&
        !t.id.toLowerCase().includes(q) &&
        !t.subject.toLowerCase().includes(q) &&
        !t.employeeName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (statusFilter !== 'ALL' && t.status !== statusFilter) return false;
      if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
      if (categoryFilter !== 'ALL' && t.category !== categoryFilter) return false;
      if (assigneeFilter !== 'ALL' && t.assignedTo !== assigneeFilter) return false;
      const createdDate = t.createdAt.slice(0, 10);
      if (dateFrom && createdDate < dateFrom) return false;
      if (dateTo && createdDate > dateTo) return false;
      return true;
    });
  }, [tickets, search, statusFilter, priorityFilter, categoryFilter, assigneeFilter, dateFrom, dateTo]);

  const activeTicket = useMemo(
    () => tickets.find((t) => t.id === selectedId) || null,
    [tickets, selectedId]
  );

  const handleSendReply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    replyToTicket(activeTicket.id, replyText.trim(), {
      isInternalNote: replyMode === 'internal',
    });
    setReplyText('');
  };

  const handleConfirmReassign = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket) return;
    reassignTicket(activeTicket.id, newAssignee, reassignReason.trim() || undefined);
    setReassignOpen(false);
    setReassignReason('');
  };

  const columns: DataTableColumn<HRTicket>[] = [
    {
      key: 'id',
      header: 'Ticket ID',
      sortable: true,
      render: (t) => <span className="font-semibold text-[#08482D] tabular-nums">{t.id}</span>,
    },
    {
      key: 'subject',
      header: 'Subject',
      sortable: true,
      render: (t) => (
        <div className="min-w-[200px]">
          <p className="font-semibold text-[#101410]">{t.subject}</p>
          <p className="text-[12px] text-[#5E5E61]">{t.category}</p>
        </div>
      ),
    },
    {
      key: 'employeeName',
      header: 'Employee',
      sortable: true,
      render: (t) => (
        <div>
          <p className="font-medium text-[#101410] whitespace-nowrap">{t.employeeName}</p>
          <p className="text-[12px] text-[#5E5E61]">{t.employeeDepartment}</p>
        </div>
      ),
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (t) => <StatusBadge status={t.priority} />,
    },
    {
      key: 'assignedTo',
      header: 'Assigned To',
      sortable: true,
      hideOnTablet: true,
      render: (t) => <span className="whitespace-nowrap">{t.assignedTo}</span>,
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      hideOnTablet: true,
      render: (t) => <span className="tabular-nums text-[#5E5E61]">{formatDate(t.createdAt)}</span>,
    },
    {
      key: 'updatedAt',
      header: 'Updated',
      sortable: true,
      hideOnTablet: true,
      render: (t) => <span className="tabular-nums text-[#5E5E61]">{formatDate(t.updatedAt)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (t) => <StatusBadge status={t.status} />,
    },
  ];

  const filterControls = (isDrawer: boolean) => (
    <>
      <FilterDropdown
        label="Status"
        value={statusFilter}
        onChange={setStatusFilter}
        className={isDrawer ? 'w-full' : undefined}
        options={[
          { label: 'All Statuses', value: 'ALL' },
          { label: 'Open', value: 'Open' },
          { label: 'In Progress', value: 'In Progress' },
          { label: 'Resolved', value: 'Resolved' },
          { label: 'Closed', value: 'Closed' },
        ]}
      />
      <FilterDropdown
        label="Priority"
        value={priorityFilter}
        onChange={setPriorityFilter}
        className={isDrawer ? 'w-full' : undefined}
        options={[
          { label: 'All Priorities', value: 'ALL' },
          { label: 'Urgent', value: 'Urgent' },
          { label: 'High', value: 'High' },
          { label: 'Medium', value: 'Medium' },
          { label: 'Low', value: 'Low' },
        ]}
      />
      <FilterDropdown
        label="Category"
        value={categoryFilter}
        onChange={setCategoryFilter}
        className={isDrawer ? 'w-full' : undefined}
        options={[
          { label: 'All Categories', value: 'ALL' },
          ...DOCUMENT_CATEGORIES.map((c) => ({ label: c, value: c })),
          { label: 'General Inquiry', value: 'General Inquiry' },
        ]}
      />
      <FilterDropdown
        label="Assigned HR"
        value={assigneeFilter}
        onChange={setAssigneeFilter}
        className={isDrawer ? 'w-full' : undefined}
        options={[
          { label: 'All HR Owners', value: 'ALL' },
          ...HR_ASSIGNEES.map((a) => ({ label: a, value: a })),
        ]}
      />
      <DateRangePicker
        from={dateFrom}
        to={dateTo}
        onChangeFrom={setDateFrom}
        onChangeTo={setDateTo}
      />
    </>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="HR Ticket Management"
        subtitle="Triage employee requests, coordinate internal HR notes, reassign owners, and resolve cases."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'HR Tickets' }]}
      />

      {/* Mobile Search + Filter Drawer Trigger */}
      <div className="flex md:hidden items-center gap-2">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search ticket, employee..."
          className="flex-1 min-w-0"
        />
        <button
          type="button"
          onClick={() => setMobileFiltersOpen(true)}
          aria-expanded={mobileFiltersOpen}
          className="inline-flex items-center gap-1.5 h-[42px] px-3.5 rounded-[11px] bg-white border border-[#E3E9DD] text-[13px] font-semibold text-[#101410] hover:border-[#08482D] shrink-0"
        >
          <SlidersHorizontal className="w-4 h-4 text-[#08482D]" />
          <span>Filters</span>
          {activeFilterCount > 0 && (
            <span className="min-w-[20px] h-5 px-1.5 rounded-full bg-[#08482D] text-white text-[11px] font-bold inline-flex items-center justify-center tabular-nums">
              {activeFilterCount}
            </span>
          )}
        </button>
      </div>

      {/* Desktop & Tablet Inline Filters */}
      <div className="hidden md:flex flex-wrap items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search ticket ID, employee, or subject..."
          className="w-64"
        />
        {filterControls(false)}
        {activeFilterCount > 0 && (
          <button
            type="button"
            onClick={clearFilters}
            className="text-[12.5px] font-semibold text-[#08482D] hover:underline px-2 py-1"
          >
            Clear ({activeFilterCount})
          </button>
        )}
      </div>

      {/* Mobile Filter Slide-Over Drawer */}
      {mobileFiltersOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Filter HR tickets"
        >
          <div
            className="fixed inset-0 bg-[#101410]/40 backdrop-blur-[1px]"
            onClick={() => setMobileFiltersOpen(false)}
          />
          <div className="relative z-10 w-full max-w-[340px] bg-[#F5F8EF] border-l border-[#E3E9DD] dvh-screen flex flex-col">
            <div className="flex items-center justify-between px-4 py-3.5 bg-white border-b border-[#E3E9DD]">
              <div>
                <h2 className="font-display font-bold text-heading-sm text-[#101410]">
                  Filter Tickets
                </h2>
                <p className="text-[12px] text-[#5E5E61] tabular-nums">
                  Showing {filtered.length} of {tickets.length} tickets
                </p>
              </div>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                aria-label="Close filter drawer"
                className="w-10 h-10 rounded-full flex items-center justify-center text-[#5E5E61] hover:bg-[#EDF3E4]"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-3">{filterControls(true)}</div>
            <div className="p-4 bg-white border-t border-[#E3E9DD] flex items-center gap-2">
              <Button variant="outlined" fullWidth onClick={clearFilters}>
                Clear All
              </Button>
              <Button variant="contained" fullWidth onClick={() => setMobileFiltersOpen(false)}>
                Show Results
              </Button>
            </div>
          </div>
        </div>
      )}

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(t) => t.id}
        onRowClick={(t) => {
          setSelectedId(t.id);
          setNewAssignee(t.assignedTo);
        }}
        renderMobileCard={(t) => (
          <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="text-[13px] font-bold text-[#08482D] tabular-nums">{t.id}</span>
              <div className="flex items-center gap-1.5 flex-wrap">
                <StatusBadge status={t.priority} />
                <StatusBadge status={t.status} />
              </div>
            </div>

            <div>
              <h3 className="font-display font-bold text-heading-xs text-[#101410] break-anywhere">
                {t.subject}
              </h3>
              <p className="text-[12.5px] text-[#5E5E61] mt-0.5">{t.category}</p>
            </div>

            <div className="grid grid-cols-2 gap-2 text-[12px] pt-2.5 border-t border-[#EFF3EB]">
              <div>
                <p className="text-[#5E5E61]">Employee</p>
                <p className="font-semibold text-[#101410] truncate">{t.employeeName}</p>
                <p className="text-[#5E5E61] truncate">{t.employeeDepartment}</p>
              </div>
              <div>
                <p className="text-[#5E5E61]">Assigned HR</p>
                <p className="font-semibold text-[#101410] truncate">{t.assignedTo}</p>
                <p className="text-[#5E5E61] tabular-nums">Created {formatDate(t.createdAt)}</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <Button
                size="small"
                variant="outlined"
                fullWidth
                startIcon={<UserCheck className="w-3.5 h-3.5" />}
                onClick={() => {
                  setSelectedId(t.id);
                  setNewAssignee(t.assignedTo);
                  setReassignOpen(true);
                }}
              >
                Reassign
              </Button>
              <Button
                size="small"
                variant="contained"
                fullWidth
                startIcon={<Eye className="w-3.5 h-3.5" />}
                onClick={() => {
                  setSelectedId(t.id);
                  setNewAssignee(t.assignedTo);
                }}
              >
                Manage
              </Button>
            </div>
          </div>
        )}
        emptyState={
          <EmptyState
            title="No tickets match your filters"
            description="Reset one or more filters to view all employee HR tickets."
          />
        }
      />

      {/* Ticket Detail Modal */}
      <FormDialog
        open={Boolean(activeTicket)}
        onClose={() => setSelectedId(null)}
        title={activeTicket ? `${activeTicket.id} · ${activeTicket.subject}` : ''}
        subtitle={
          activeTicket
            ? `${activeTicket.employeeName} (${activeTicket.employeeDepartment}) · ${activeTicket.category}`
            : undefined
        }
        maxWidth="lg"
        fullScreenOnMobile
      >
        {activeTicket && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6 pt-1">
            {/* Left: Conversation Timeline & Composer */}
            <div className="lg:col-span-8 min-w-0 space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge status={activeTicket.status} size="md" />
                <StatusBadge status={activeTicket.priority} size="md" />
                <span className="text-[12.5px] text-[#5E5E61] sm:ml-auto">
                  Owner: <strong className="text-[#101410]">{activeTicket.assignedTo}</strong>
                </span>
              </div>

              {/* Admin view shows both public replies AND visually distinct amber HR Internal Notes */}
              <TicketTimeline items={activeTicket.timeline} showInternalNotes={true} />

              <form
                onSubmit={handleSendReply}
                className={`p-3.5 sm:p-4 rounded-[14px] border space-y-3 ${
                  replyMode === 'internal'
                    ? 'bg-[#FDF4E3] border-[#F2DFB5]'
                    : 'bg-[#FAFBF7] border-[#E3E9DD]'
                }`}
              >
                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setReplyMode('public')}
                    className={`px-3 py-1.5 rounded-full text-[12.5px] font-medium transition-colors min-h-[36px] ${
                      replyMode === 'public'
                        ? 'bg-[#08482D] text-white'
                        : 'bg-white border border-[#E3E9DD] text-[#5E5E61]'
                    }`}
                  >
                    Reply to Employee
                  </button>
                  <button
                    type="button"
                    onClick={() => setReplyMode('internal')}
                    className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12.5px] font-medium transition-colors min-h-[36px] ${
                      replyMode === 'internal'
                        ? 'bg-[#C58A24] text-white'
                        : 'bg-white border border-[#E3E9DD] text-[#5E5E61]'
                    }`}
                  >
                    <Lock className="w-3 h-3" />
                    Add Internal HR Note
                  </button>
                </div>

                <TextField
                  fullWidth
                  multiline
                  minRows={2}
                  size="small"
                  placeholder={
                    replyMode === 'internal'
                      ? 'Internal HR note (never visible to the employee)...'
                      : `Write a response to ${activeTicket.employeeName}...`
                  }
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                />

                <div className="flex justify-end">
                  <Button
                    type="submit"
                    variant="contained"
                    disabled={!replyText.trim()}
                    endIcon={<Send className="w-3.5 h-3.5" />}
                    className="w-full sm:w-auto"
                    sx={
                      replyMode === 'internal'
                        ? {
                            backgroundColor: '#C58A24',
                            '&:hover': { backgroundColor: '#A9741A' },
                          }
                        : undefined
                    }
                  >
                    {replyMode === 'internal' ? 'Save Internal Note' : 'Send Reply'}
                  </Button>
                </div>
              </form>
            </div>

            {/* Right: Actions, Employee Info, Attachments, Assignment History */}
            <div className="lg:col-span-4 min-w-0 space-y-4">
              <div className="p-4 rounded-[14px] bg-[#FAFBF7] border border-[#E3E9DD] space-y-2.5">
                <h3 className="text-[13px] font-semibold text-[#101410]">Ticket Actions</h3>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<UserCheck className="w-4 h-4" />}
                  onClick={() => {
                    setNewAssignee(activeTicket.assignedTo);
                    setReassignOpen(true);
                  }}
                >
                  Assign / Reassign
                </Button>
                {activeTicket.status !== 'Resolved' && (
                  <Button
                    fullWidth
                    variant="contained"
                    startIcon={<CheckCircle2 className="w-4 h-4" />}
                    onClick={() => updateTicketStatus(activeTicket.id, 'Resolved')}
                  >
                    Mark Resolved
                  </Button>
                )}
                {activeTicket.status !== 'Closed' && (
                  <Button
                    fullWidth
                    variant="outlined"
                    startIcon={<XCircle className="w-4 h-4" />}
                    onClick={() => updateTicketStatus(activeTicket.id, 'Closed')}
                  >
                    Close Ticket
                  </Button>
                )}
              </div>

              <div className="p-4 rounded-[14px] bg-white border border-[#E3E9DD] text-[13px] space-y-1.5">
                <h3 className="font-semibold text-[#101410] mb-1">Employee Info</h3>
                <p>
                  <span className="text-[#5E5E61]">Name:</span> {activeTicket.employeeName}
                </p>
                <p>
                  <span className="text-[#5E5E61]">ID:</span>{' '}
                  <span className="tabular-nums">{activeTicket.employeeId}</span>
                </p>
                <p>
                  <span className="text-[#5E5E61]">Dept:</span> {activeTicket.employeeDepartment}
                </p>
                <p className="break-anywhere">
                  <span className="text-[#5E5E61]">Email:</span> {activeTicket.employeeEmail}
                </p>
              </div>

              {activeTicket.attachments.length > 0 && (
                <div className="p-4 rounded-[14px] bg-white border border-[#E3E9DD]">
                  <h3 className="text-[13px] font-semibold text-[#101410] mb-2">Attachments</h3>
                  <div className="space-y-1.5">
                    {activeTicket.attachments.map((att) => (
                      <div
                        key={att.id}
                        className="flex items-center gap-2 text-[12.5px] text-[#08482D] font-medium"
                      >
                        <Paperclip className="w-3.5 h-3.5 shrink-0" />
                        <span className="truncate">{att.name}</span>
                        <span className="text-[#5E5E61] tabular-nums ml-auto shrink-0">
                          {att.size}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="p-4 rounded-[14px] bg-white border border-[#E3E9DD]">
                <h3 className="text-[13px] font-semibold text-[#101410] mb-2">
                  Assignment History
                </h3>
                {activeTicket.assignmentHistory.length === 0 ? (
                  <p className="text-[12.5px] text-[#5E5E61]">No reassignments recorded.</p>
                ) : (
                  <div className="space-y-2 text-[12px] text-[#5E5E61]">
                    {activeTicket.assignmentHistory.map((item) => (
                      <div key={item.id}>
                        <p className="text-[#101410] font-medium">
                          {item.from} → {item.to}
                        </p>
                        <p>
                          By {item.changedBy} · {formatDateTime(item.timestamp)}
                        </p>
                        {item.reason && (
                          <p className="italic break-anywhere">“{item.reason}”</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </FormDialog>

      {/* Reassign Ticket Modal */}
      <FormDialog
        open={reassignOpen}
        onClose={() => setReassignOpen(false)}
        title="Reassign HR Ticket"
        subtitle={activeTicket ? `${activeTicket.id} · ${activeTicket.subject}` : undefined}
        maxWidth="xs"
      >
        <form onSubmit={handleConfirmReassign} className="space-y-4 pt-1">
          <TextField
            select
            fullWidth
            size="small"
            label="Assign to HR Specialist"
            value={newAssignee}
            onChange={(e) => setNewAssignee(e.target.value)}
          >
            {HR_ASSIGNEES.map((person) => (
              <MenuItem key={person} value={person}>
                {person}
              </MenuItem>
            ))}
          </TextField>
          <TextField
            fullWidth
            multiline
            minRows={2}
            size="small"
            label="Reason for Reassignment (Optional)"
            placeholder="e.g. Regional payroll expertise required"
            value={reassignReason}
            onChange={(e) => setReassignReason(e.target.value)}
          />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              variant="outlined"
              onClick={() => setReassignOpen(false)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" className="w-full sm:w-auto">
              Confirm Assignment
            </Button>
          </div>
        </form>
      </FormDialog>
    </div>
  );
};
