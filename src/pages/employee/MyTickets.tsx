import React, { useMemo, useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { Eye, Paperclip, Plus, Send } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useLocation } from 'react-router-dom';
import { z } from 'zod';
import { ActionMenu } from '../../components/common/ActionMenu';
import { EmptyState } from '../../components/common/EmptyState';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, DataTableColumn } from '../../components/tables/DataTable';
import { TicketTimeline } from '../../components/tickets/TicketTimeline';
import { useApp } from '../../contexts/AppContext';
import { DOCUMENT_CATEGORIES } from '../../mocks/documents.mock';
import { HRTicket, TicketAttachment, TicketPriority, TicketStatus } from '../../types';
import { formatDate } from '../../utils/formatters';

const createTicketSchema = z.object({
  subject: z.string().min(6, 'Please enter a descriptive subject (min 6 characters)'),
  category: z.string().min(1, 'Select a category'),
  priority: z.enum(['Low', 'Medium', 'High', 'Urgent']),
  description: z.string().min(15, 'Please provide enough detail for HR (min 15 characters)'),
});

type CreateTicketValues = z.infer<typeof createTicketSchema>;

const STATUS_TABS: Array<'All' | TicketStatus> = [
  'All',
  'Open',
  'In Progress',
  'Resolved',
  'Closed',
];

export const MyTicketsPage: React.FC = () => {
  const { currentUser, tickets, createTicket, replyToTicket } = useApp();
  const location = useLocation();
  const preselectedId = (location.state as { ticketId?: string } | null)?.ticketId || null;

  const [statusFilter, setStatusFilter] = useState<'All' | TicketStatus>('All');
  const [search, setSearch] = useState('');
  const [createOpen, setCreateOpen] = useState(false);
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(preselectedId);
  const [replyText, setReplyText] = useState('');
  const [attachment, setAttachment] = useState<TicketAttachment | null>(null);

  const myTickets = useMemo(
    () => tickets.filter((t) => t.employeeId === currentUser.employeeId),
    [tickets, currentUser.employeeId]
  );

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return myTickets.filter((t) => {
      if (statusFilter !== 'All' && t.status !== statusFilter) return false;
      if (!q) return true;
      return (
        t.id.toLowerCase().includes(q) ||
        t.subject.toLowerCase().includes(q) ||
        t.category.toLowerCase().includes(q)
      );
    });
  }, [myTickets, statusFilter, search]);

  const activeTicket = useMemo(
    () => myTickets.find((t) => t.id === selectedTicketId) || null,
    [myTickets, selectedTicketId]
  );

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<CreateTicketValues>({
    resolver: zodResolver(createTicketSchema),
    defaultValues: {
      subject: '',
      category: 'Leave & Attendance',
      priority: 'Medium',
      description: '',
    },
  });

  const handleCreateSubmit = (values: CreateTicketValues) => {
    const created = createTicket({
      subject: values.subject,
      category: values.category as HRTicket['category'],
      priority: values.priority as TicketPriority,
      description: values.description,
      attachments: attachment ? [attachment] : [],
    });
    reset();
    setAttachment(null);
    setCreateOpen(false);
    setSelectedTicketId(created.id);
  };

  const handleReplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTicket || !replyText.trim()) return;
    replyToTicket(activeTicket.id, replyText.trim());
    setReplyText('');
  };

  const columns: DataTableColumn<HRTicket>[] = [
    {
      key: 'id',
      header: 'Ticket ID',
      sortable: true,
      render: (t) => (
        <span className="font-semibold text-[#08482D] tabular-nums whitespace-nowrap">{t.id}</span>
      ),
    },
    {
      key: 'subject',
      header: 'Subject',
      sortable: true,
      render: (t) => (
        <div className="min-w-[200px]">
          <p className="font-medium text-[#101410]">{t.subject}</p>
          <p className="text-[12px] text-[#5E5E61]">{t.category}</p>
        </div>
      ),
    },
    {
      key: 'createdAt',
      header: 'Created',
      sortable: true,
      hideOnTablet: true,
      render: (t) => <span className="tabular-nums text-[#5E5E61]">{formatDate(t.createdAt)}</span>,
    },
    {
      key: 'priority',
      header: 'Priority',
      sortable: true,
      render: (t) => <StatusBadge status={t.priority} />,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (t) => <StatusBadge status={t.status} />,
    },
    {
      key: 'assignedTo',
      header: 'Assigned HR',
      sortable: true,
      hideOnTablet: true,
      render: (t) => <span className="text-[#101410] whitespace-nowrap">{t.assignedTo}</span>,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="My HR Tickets"
        subtitle="Track open requests with People Operations, upload supporting files, and reply directly."
        breadcrumbs={[{ label: 'Employee', to: '/employee/dashboard' }, { label: 'My HR Tickets' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<Plus className="w-4 h-4" />}
            onClick={() => setCreateOpen(true)}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            Create New Ticket
          </Button>
        }
      />

      {/* Filter Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1 md:pb-0 md:flex-wrap">
          {STATUS_TABS.map((tab) => {
            const active = statusFilter === tab;
            return (
              <button
                key={tab}
                type="button"
                onClick={() => setStatusFilter(tab)}
                className={`h-9 px-3.5 rounded-full text-[13px] font-medium transition-colors duration-150 whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-[#08482D] text-white'
                    : 'bg-white border border-[#E3E9DD] text-[#5E5E61] hover:border-[#CFD9C6] hover:text-[#101410]'
                }`}
              >
                {tab}
              </button>
            );
          })}
        </div>

        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search ticket ID or subject..."
          className="w-full md:w-72"
        />
      </div>

      <DataTable
        rows={filteredTickets}
        columns={columns}
        getRowKey={(t) => t.id}
        onRowClick={(t) => setSelectedTicketId(t.id)}
        renderMobileCard={(t) => (
          <div
            onClick={() => setSelectedTicketId(t.id)}
            role="button"
            tabIndex={0}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                setSelectedTicketId(t.id);
              }
            }}
            className="bg-white border border-[#E3E9DD] hover:border-[#08482D]/40 rounded-[14px] p-4 space-y-3 transition-colors cursor-pointer"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2 flex-wrap min-w-0">
                <span className="text-[13px] font-bold text-[#08482D] tabular-nums">{t.id}</span>
                <StatusBadge status={t.status} />
                <StatusBadge status={t.priority} />
              </div>
              <ActionMenu
                ariaLabel={`Actions for ticket ${t.id}`}
                items={[
                  {
                    label: 'View details & reply',
                    icon: <Eye className="w-4 h-4" />,
                    tone: 'primary',
                    onClick: () => setSelectedTicketId(t.id),
                  },
                ]}
              />
            </div>

            <div className="min-w-0">
              <p className="text-[15px] font-semibold text-[#101410] leading-snug break-anywhere">
                {t.subject}
              </p>
              <p className="text-[12.5px] text-[#5E5E61] mt-0.5">{t.category}</p>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-[#EDF1E9] text-xs text-[#6F7570]">
              <span>
                HR Owner: <strong className="text-[#101410] font-medium">{t.assignedTo}</strong>
              </span>
              <span className="tabular-nums">Created {formatDate(t.createdAt)}</span>
            </div>
          </div>
        )}
        emptyState={
          <EmptyState
            title="No tickets in this view"
            description="Raise a support ticket whenever you need personal policy clarification or formal HR assistance."
            action={
              <Button variant="contained" onClick={() => setCreateOpen(true)}>
                Create New Ticket
              </Button>
            }
          />
        }
      />

      {/* Create Ticket Modal */}
      <FormDialog
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create HR Support Ticket"
        subtitle="Our People Operations team responds within 4 business hours."
      >
        <form onSubmit={handleSubmit(handleCreateSubmit)} className="space-y-4 pt-1" noValidate>
          <TextField
            fullWidth
            size="small"
            label="Subject"
            placeholder="Brief summary of your request"
            {...register('subject')}
            error={Boolean(errors.subject)}
            helperText={errors.subject?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextField
              select
              fullWidth
              size="small"
              label="Category"
              defaultValue="Leave & Attendance"
              {...register('category')}
              error={Boolean(errors.category)}
              helperText={errors.category?.message}
            >
              {[...DOCUMENT_CATEGORIES, 'General Inquiry'].map((cat) => (
                <MenuItem key={cat} value={cat}>
                  {cat}
                </MenuItem>
              ))}
            </TextField>

            <TextField
              select
              fullWidth
              size="small"
              label="Priority"
              defaultValue="Medium"
              {...register('priority')}
              error={Boolean(errors.priority)}
              helperText={errors.priority?.message}
            >
              {(['Low', 'Medium', 'High', 'Urgent'] as const).map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TextField>
          </div>

          <TextField
            fullWidth
            multiline
            minRows={4}
            size="small"
            label="Description"
            placeholder="Include relevant dates, policy names, or context..."
            {...register('description')}
            error={Boolean(errors.description)}
            helperText={errors.description?.message}
          />

          <div>
            <label className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-xl border border-dashed border-[#CFD9C6] bg-[#FAFBF7] hover:border-[#08482D] text-[13px] font-medium text-[#101410] cursor-pointer transition-colors max-w-full">
              <Paperclip className="w-4 h-4 text-[#08482D] shrink-0" />
              <span className="truncate">
                {attachment ? attachment.name : 'Attach supporting file (optional)'}
              </span>
              <input
                type="file"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setAttachment({
                      id: `att-${Date.now()}`,
                      name: file.name,
                      size: `${Math.max(1, Math.round(file.size / 1024))} KB`,
                      type: file.type || 'application/octet-stream',
                    });
                  }
                }}
              />
            </label>
          </div>

          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2">
            <Button
              variant="outlined"
              onClick={() => setCreateOpen(false)}
              sx={{ width: { xs: '100%', sm: 'auto' } }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" sx={{ width: { xs: '100%', sm: 'auto' } }}>
              Submit Ticket
            </Button>
          </div>
        </form>
      </FormDialog>

      {/* Ticket Detail Modal */}
      <FormDialog
        open={Boolean(activeTicket)}
        onClose={() => setSelectedTicketId(null)}
        title={activeTicket ? `${activeTicket.id} · ${activeTicket.subject}` : ''}
        subtitle={
          activeTicket
            ? `${activeTicket.category} · Assigned to ${activeTicket.assignedTo}`
            : undefined
        }
        maxWidth="md"
        fullScreenOnMobile
      >
        {activeTicket && (
          <div className="space-y-5 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={activeTicket.status} size="md" />
              <StatusBadge status={activeTicket.priority} size="md" />
              <span className="text-[12.5px] text-[#5E5E61] tabular-nums sm:ml-auto">
                Opened {formatDate(activeTicket.createdAt)}
              </span>
            </div>

            {activeTicket.attachments.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {activeTicket.attachments.map((att) => (
                  <div
                    key={att.id}
                    className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#F5F8EF] border border-[#E3E9DD] text-[12.5px] text-[#08482D] font-medium max-w-full"
                  >
                    <Paperclip className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{att.name}</span>
                    <span className="text-[#5E5E61] tabular-nums shrink-0">({att.size})</span>
                  </div>
                ))}
              </div>
            )}

            {/* Strictly hides HR internal notes on Employee Portal */}
            <TicketTimeline items={activeTicket.timeline} showInternalNotes={false} />

            {activeTicket.status !== 'Closed' && (
              <form
                onSubmit={handleReplySubmit}
                className="pt-3 border-t border-[#E3E9DD] flex flex-col sm:flex-row gap-2"
              >
                <input
                  type="text"
                  aria-label="Write a reply to HR"
                  value={replyText}
                  onChange={(e) => setReplyText(e.target.value)}
                  placeholder="Write a reply to HR..."
                  className="flex-1 min-w-0 h-11 px-4 rounded-full bg-[#F5F8EF] border border-[#CFD9C6] focus:border-[#08482D] focus:bg-white text-[14px] focus:outline-none"
                />
                <Button
                  type="submit"
                  variant="contained"
                  disabled={!replyText.trim()}
                  endIcon={<Send className="w-3.5 h-3.5" />}
                  sx={{ width: { xs: '100%', sm: 'auto' } }}
                >
                  Reply
                </Button>
              </form>
            )}
          </div>
        )}
      </FormDialog>
    </div>
  );
};
