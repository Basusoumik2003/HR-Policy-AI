import React, { useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { CheckCircle2, Flag, LifeBuoy, MessageSquarePlus } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { EmptyState } from '../../components/common/EmptyState';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useApp } from '../../contexts/AppContext';
import { FeedbackEscalation } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const AdminFeedbackPage: React.FC = () => {
  const {
    feedbackList,
    updateFeedbackStatus,
    addFeedbackNote,
    createTicketFromFeedback,
  } = useApp();
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [noteTarget, setNoteTarget] = useState<FeedbackEscalation | null>(null);
  const [noteText, setNoteText] = useState('');
  const navigate = useNavigate();

  const filtered = feedbackList.filter((item) =>
    statusFilter === 'ALL' ? true : item.reviewStatus === statusFilter
  );

  return (
    <div className="space-y-6">
      <PageHeader
        title="Feedback & Escalations"
        subtitle="Review unhelpful AI responses, flag policy gaps, and convert escalations into HR tickets."
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Feedback & Escalations' },
        ]}
        actions={
          <FilterDropdown
            label="Filter by review status"
            value={statusFilter}
            onChange={setStatusFilter}
            className="w-full sm:w-auto"
            options={[
              { label: 'All Review Statuses', value: 'ALL' },
              { label: 'Pending Review', value: 'Pending Review' },
              { label: 'Flagged', value: 'Flagged' },
              { label: 'Reviewed', value: 'Reviewed' },
              { label: 'Ticket Created', value: 'Ticket Created' },
            ]}
          />
        }
      />

      {filtered.length === 0 ? (
        <EmptyState
          title="No negative feedback items here"
          description="Great news — there are no escalations matching this filter."
          note="Employees love clear policies"
        />
      ) : (
        <div className="space-y-4">
          {filtered.map((item) => (
            <article
              key={item.id}
              className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5 space-y-4 transition-[border-color,box-shadow] duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]"
            >
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 sm:gap-3">
                <div className="min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="text-[13px] font-semibold text-[#08482D]">
                      {item.employeeName}
                    </span>
                    <span className="text-[12px] text-[#5E5E61]">·</span>
                    <StatusBadge status={item.feedbackType} />
                    <StatusBadge status={item.reviewStatus} />
                  </div>
                  <h2 className="font-display font-bold text-heading-sm text-[#101410] mt-1.5 break-anywhere">
                    {item.question}
                  </h2>
                </div>
                <span className="text-[12px] text-[#5E5E61] tabular-nums shrink-0">
                  {formatDateTime(item.date)}
                </span>
              </div>

              <div className="p-3.5 rounded-[12px] bg-[#FAFBF7] border border-[#E3E9DD] text-[13.5px] text-[#101410] leading-relaxed break-anywhere">
                <p className="text-[11.5px] font-semibold text-[#5E5E61] mb-1">AI Answer</p>
                <p>{item.aiAnswer}</p>
                <p className="text-[12px] text-[#08482D] font-medium mt-2">
                  Retrieved Source: {item.retrievedSource}
                </p>
              </div>

              {item.internalNotes.length > 0 && (
                <div className="p-3.5 rounded-[12px] bg-[#FDF4E3] border border-[#F0DCB3] text-[12.5px] text-[#7D5511] space-y-1 break-anywhere">
                  <p className="font-semibold">HR Review Notes</p>
                  {item.internalNotes.map((n, i) => (
                    <p key={i}>• {n}</p>
                  ))}
                </div>
              )}

              <div className="grid grid-cols-1 sm:flex sm:flex-wrap items-stretch sm:items-center gap-2 pt-3 border-t border-[#EDF1E9]">
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<CheckCircle2 className="w-4 h-4" />}
                  onClick={() => updateFeedbackStatus(item.id, 'Reviewed')}
                >
                  Mark Reviewed
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<Flag className="w-4 h-4" />}
                  onClick={() => updateFeedbackStatus(item.id, 'Flagged')}
                >
                  Flag Answer
                </Button>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<MessageSquarePlus className="w-4 h-4" />}
                  onClick={() => {
                    setNoteTarget(item);
                    setNoteText('');
                  }}
                >
                  Add Internal Note
                </Button>
                {item.linkedTicketId ? (
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<LifeBuoy className="w-4 h-4" />}
                    onClick={() =>
                      navigate('/admin/tickets', { state: { ticketId: item.linkedTicketId } })
                    }
                  >
                    Open {item.linkedTicketId}
                  </Button>
                ) : (
                  <Button
                    size="small"
                    variant="contained"
                    startIcon={<LifeBuoy className="w-4 h-4" />}
                    onClick={() => createTicketFromFeedback(item.id)}
                  >
                    Create HR Ticket
                  </Button>
                )}
              </div>
            </article>
          ))}
        </div>
      )}

      <FormDialog
        open={Boolean(noteTarget)}
        onClose={() => setNoteTarget(null)}
        title="Add Internal Review Note"
        subtitle={noteTarget?.question}
        maxWidth="xs"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (noteTarget && noteText.trim()) {
              addFeedbackNote(noteTarget.id, noteText.trim());
              setNoteTarget(null);
            }
          }}
          className="space-y-4 pt-1"
        >
          <TextField
            fullWidth
            multiline
            minRows={3}
            size="small"
            label="Internal Note"
            placeholder="Record policy update action item or chunking fix..."
            value={noteText}
            onChange={(e) => setNoteText(e.target.value)}
            required
          />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2">
            <Button
              variant="outlined"
              onClick={() => setNoteTarget(null)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button
              type="submit"
              variant="contained"
              disabled={!noteText.trim()}
              className="w-full sm:w-auto"
            >
              Save Note
            </Button>
          </div>
        </form>
      </FormDialog>
    </div>
  );
};
