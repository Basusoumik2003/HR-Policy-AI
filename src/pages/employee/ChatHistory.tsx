import React, { useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import dayjs from 'dayjs';
import {
  ArrowUpRight,
  MessageSquarePlus,
  Pencil,
  Trash2,
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { ActionMenu } from '../../components/common/ActionMenu';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { useApp } from '../../contexts/AppContext';
import { ChatConversation } from '../../types';
import { formatDateTime } from '../../utils/formatters';

function getBucket(iso: string): 'Today' | 'Yesterday' | 'Previous 7 Days' | 'Earlier' {
  const d = dayjs(iso);
  const now = dayjs();
  if (d.isSame(now, 'day')) return 'Today';
  if (d.isSame(now.subtract(1, 'day'), 'day')) return 'Yesterday';
  if (d.isAfter(now.subtract(8, 'day'))) return 'Previous 7 Days';
  return 'Earlier';
}

export const ChatHistoryPage: React.FC = () => {
  const { conversations, renameConversation, deleteConversation } = useApp();
  const [search, setSearch] = useState('');
  const [renameTarget, setRenameTarget] = useState<ChatConversation | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<ChatConversation | null>(null);
  const navigate = useNavigate();

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return conversations.filter((c) => {
      if (!q) return true;
      return (
        c.title.toLowerCase().includes(q) ||
        c.messages.some((m) => m.content.toLowerCase().includes(q))
      );
    });
  }, [conversations, search]);

  const grouped = useMemo(() => {
    const order: Array<'Today' | 'Yesterday' | 'Previous 7 Days' | 'Earlier'> = [
      'Today',
      'Yesterday',
      'Previous 7 Days',
      'Earlier',
    ];
    return order
      .map((label) => ({
        label,
        items: filtered.filter((c) => getBucket(c.updatedAt) === label),
      }))
      .filter((g) => g.items.length > 0);
  }, [filtered]);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Chat History"
        subtitle="Revisit past HR policy questions, rename threads, or pick up where you left off."
        breadcrumbs={[{ label: 'Employee', to: '/employee/dashboard' }, { label: 'Chat History' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<MessageSquarePlus className="w-4 h-4" />}
            onClick={() => navigate('/employee/assistant')}
            sx={{ width: { xs: '100%', sm: 'auto' } }}
          >
            New Conversation
          </Button>
        }
      />

      <SearchInput
        value={search}
        onChange={setSearch}
        placeholder="Search past conversations or policy answers..."
        className="w-full sm:max-w-md"
      />

      {grouped.length === 0 ? (
        <EmptyState
          title="No conversations match your search"
          description="Start a fresh conversation with the AI HR Assistant to get cited answers about company policies."
          note="Answers in English, Hindi & Kannada"
          action={
            <Button variant="contained" onClick={() => navigate('/employee/assistant')}>
              Ask a Policy Question
            </Button>
          }
        />
      ) : (
        <div className="space-y-6">
          {grouped.map((group) => (
            <section key={group.label}>
              <h2 className="text-heading-overline font-semibold uppercase text-[#5E5E61] mb-2.5">
                {group.label}
              </h2>
              <div className="bg-white border border-[#E3E9DD] rounded-[14px] divide-y divide-[#EDF1E9] overflow-hidden">
                {group.items.map((conv) => {
                  const lastMsg = conv.messages[conv.messages.length - 1];
                  return (
                    <div
                      key={conv.id}
                      className="p-4 hover:bg-[#F2F6EC]/60 transition-colors duration-150 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                    >
                      <div className="flex items-start justify-between gap-2 min-w-0 flex-1">
                        <button
                          type="button"
                          onClick={() =>
                            navigate('/employee/assistant', { state: { conversationId: conv.id } })
                          }
                          className="text-left min-w-0 flex-1"
                        >
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[15px] font-semibold text-[#101410] hover:text-[#08482D] break-anywhere">
                              {conv.title}
                            </span>
                            <span className="text-[12px] font-medium text-[#08482D] bg-[#EAF2DF] px-2 py-0.5 rounded-full shrink-0">
                              {conv.language}
                            </span>
                          </div>
                          <p className="text-[13.5px] text-[#5E5E61] truncate mt-1">
                            {lastMsg?.content || 'Empty conversation'}
                          </p>
                          <p className="text-[12px] text-[#6F7570] mt-1 tabular-nums">
                            Updated {formatDateTime(conv.updatedAt)} · {conv.messages.length} messages
                          </p>
                        </button>

                        {/* Mobile overflow menu */}
                        <div className="sm:hidden shrink-0">
                          <ActionMenu
                            ariaLabel={`Actions for ${conv.title}`}
                            items={[
                              {
                                label: 'Open conversation',
                                icon: <ArrowUpRight className="w-4 h-4" />,
                                tone: 'primary',
                                onClick: () =>
                                  navigate('/employee/assistant', {
                                    state: { conversationId: conv.id },
                                  }),
                              },
                              {
                                label: 'Rename',
                                icon: <Pencil className="w-4 h-4" />,
                                onClick: () => {
                                  setRenameTarget(conv);
                                  setRenameValue(conv.title);
                                },
                              },
                              {
                                label: 'Delete',
                                icon: <Trash2 className="w-4 h-4" />,
                                tone: 'danger',
                                onClick: () => setDeleteTarget(conv),
                              },
                            ]}
                          />
                        </div>
                      </div>

                      {/* Desktop/Tablet inline actions */}
                      <div className="hidden sm:flex items-center gap-1.5 shrink-0">
                        <Button
                          size="small"
                          variant="outlined"
                          endIcon={<ArrowUpRight className="w-3.5 h-3.5" />}
                          onClick={() =>
                            navigate('/employee/assistant', { state: { conversationId: conv.id } })
                          }
                        >
                          Open
                        </Button>
                        <button
                          type="button"
                          aria-label="Rename conversation"
                          onClick={() => {
                            setRenameTarget(conv);
                            setRenameValue(conv.title);
                          }}
                          className="w-9 h-9 rounded-full text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center transition-colors duration-150"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          aria-label="Delete conversation"
                          onClick={() => setDeleteTarget(conv)}
                          className="w-9 h-9 rounded-full text-[#5E5E61] hover:bg-[#FCEAEA] hover:text-[#C74646] inline-flex items-center justify-center transition-colors duration-150"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            </section>
          ))}
        </div>
      )}

      {/* Rename Dialog */}
      <FormDialog
        open={Boolean(renameTarget)}
        onClose={() => setRenameTarget(null)}
        title="Rename Conversation"
        maxWidth="xs"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (renameTarget && renameValue.trim()) {
              renameConversation(renameTarget.id, renameValue);
              setRenameTarget(null);
            }
          }}
          className="space-y-4 pt-1"
        >
          <TextField
            fullWidth
            size="small"
            label="Conversation Title"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            required
          />
          <div className="flex justify-end gap-2">
            <Button variant="outlined" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button type="submit" variant="contained" disabled={!renameValue.trim()}>
              Save Name
            </Button>
          </div>
        </form>
      </FormDialog>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete conversation?"
        description={`"${deleteTarget?.title}" will be permanently removed from your history.`}
        confirmLabel="Delete"
        tone="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteConversation(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
