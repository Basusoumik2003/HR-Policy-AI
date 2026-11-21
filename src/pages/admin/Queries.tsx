import React, { useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import { Eye, Flag, ShieldAlert } from 'lucide-react';
import { EmptyState } from '../../components/common/EmptyState';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, DataTableColumn } from '../../components/tables/DataTable';
import { useApp } from '../../contexts/AppContext';
import { DOCUMENT_CATEGORIES } from '../../mocks/documents.mock';
import { EmployeeQueryLog } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const AdminQueriesPage: React.FC = () => {
  const { queries, toggleQueryEscalation } = useApp();
  const [search, setSearch] = useState('');
  const [language, setLanguage] = useState('ALL');
  const [category, setCategory] = useState('ALL');
  const [signal, setSignal] = useState('ALL');
  const [selected, setSelected] = useState<EmployeeQueryLog | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return queries.filter((item) => {
      if (
        q &&
        !item.question.toLowerCase().includes(q) &&
        !item.employeeName.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (language !== 'ALL' && item.language !== language) return false;
      if (category !== 'ALL' && item.category !== category) return false;
      if (signal === 'POSITIVE' && item.feedback !== 'Helpful') return false;
      if (signal === 'NEGATIVE' && item.feedback !== 'Not Helpful') return false;
      if (signal === 'UNANSWERED' && item.status !== 'Unanswered') return false;
      if (signal === 'ESCALATED' && !item.escalated) return false;
      return true;
    });
  }, [queries, search, language, category, signal]);

  const activeSelected = selected
    ? queries.find((q) => q.id === selected.id) || selected
    : null;

  const columns: DataTableColumn<EmployeeQueryLog>[] = [
    {
      key: 'employeeName',
      header: 'Employee',
      sortable: true,
      render: (q) => (
        <div>
          <p className="font-semibold text-[#101410] whitespace-nowrap">{q.employeeName}</p>
          <p className="text-[12px] text-[#5E5E61]">{q.department}</p>
        </div>
      ),
    },
    {
      key: 'question',
      header: 'Question',
      sortable: true,
      render: (q) => <p className="max-w-sm truncate font-medium text-[#101410]">{q.question}</p>,
    },
    {
      key: 'language',
      header: 'Language',
      sortable: true,
      hideOnTablet: true,
      render: (q) => <span className="font-medium text-[#08482D]">{q.language}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (q) => <span className="whitespace-nowrap">{q.category}</span>,
    },
    {
      key: 'status',
      header: 'AI Status',
      sortable: true,
      render: (q) => <StatusBadge status={q.status} />,
    },
    {
      key: 'feedback',
      header: 'Feedback',
      sortable: true,
      render: (q) => <StatusBadge status={q.feedback} />,
    },
    {
      key: 'date',
      header: 'Date',
      sortable: true,
      hideOnTablet: true,
      render: (q) => (
        <span className="tabular-nums text-[#5E5E61] whitespace-nowrap">
          {formatDateTime(q.date)}
        </span>
      ),
    },
    {
      key: 'actions',
      header: 'Action',
      align: 'right',
      render: (q) => (
        <Button
          size="small"
          variant="outlined"
          startIcon={<Eye className="w-3.5 h-3.5" />}
          onClick={(e) => {
            e.stopPropagation();
            setSelected(q);
          }}
        >
          Inspect
        </Button>
      ),
    },
  ];

  return (
    <div className="space-y-5">
      <PageHeader
        title="Employee Queries"
        subtitle="Audit policy questions, citation accuracy, and escalations across supported languages."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Employee Queries' }]}
      />

      <div className="bg-[#EAF2DF] border border-[#CFE0B9] rounded-[12px] px-4 py-2.5 flex items-start sm:items-center gap-2.5 text-[13px] text-[#08482D]">
        <ShieldAlert className="w-4 h-4 shrink-0 mt-0.5 sm:mt-0" />
        <span>
          <strong>Privacy Governance Active:</strong> Query inspection is scoped to authorized HR
          reviewers and logged in Audit Logs.
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search employee or question..."
          className="sm:col-span-2 lg:w-64"
        />
        <FilterDropdown
          label="Language"
          value={language}
          onChange={setLanguage}
          className="w-full lg:w-auto"
          options={[
            { label: 'All Languages', value: 'ALL' },
            { label: 'English', value: 'English' },
            { label: 'Hindi', value: 'Hindi' },
            { label: 'Kannada', value: 'Kannada' },
          ]}
        />
        <FilterDropdown
          label="Category"
          value={category}
          onChange={setCategory}
          className="w-full lg:w-auto"
          options={[
            { label: 'All Categories', value: 'ALL' },
            ...DOCUMENT_CATEGORIES.map((c) => ({ label: c, value: c })),
            { label: 'General', value: 'General' },
          ]}
        />
        <FilterDropdown
          label="Quality Signal"
          value={signal}
          onChange={setSignal}
          className="w-full lg:w-auto"
          options={[
            { label: 'All Signals', value: 'ALL' },
            { label: 'Positive Feedback', value: 'POSITIVE' },
            { label: 'Negative Feedback', value: 'NEGATIVE' },
            { label: 'Unanswered', value: 'UNANSWERED' },
            { label: 'Escalated', value: 'ESCALATED' },
          ]}
        />
      </div>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(q) => q.id}
        onRowClick={(q) => setSelected(q)}
        renderMobileCard={(q) => (
          <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div className="min-w-0">
                <p className="font-semibold text-[14px] text-[#101410] truncate">
                  {q.employeeName}
                </p>
                <p className="text-[12px] text-[#5E5E61] truncate">
                  {q.department} · {q.language}
                </p>
              </div>
              <span className="text-[11.5px] text-[#5E5E61] tabular-nums shrink-0">
                {formatDateTime(q.date)}
              </span>
            </div>

            <p className="text-[14.5px] font-medium text-[#101410] break-anywhere leading-snug">
              {q.question}
            </p>

            <div className="flex flex-wrap items-center gap-1.5">
              <StatusBadge status={q.status} />
              <StatusBadge status={q.feedback} />
              {q.escalated && <StatusBadge status="Escalated" />}
              <span className="text-[11.5px] text-[#5E5E61] ml-auto">{q.category}</span>
            </div>

            <Button
              size="small"
              variant="outlined"
              fullWidth
              startIcon={<Eye className="w-3.5 h-3.5" />}
              onClick={() => setSelected(q)}
            >
              Inspect Answer &amp; Source
            </Button>
          </div>
        )}
        emptyState={
          <EmptyState
            title="No employee queries match these filters"
            description="Try clearing a filter to inspect all recent HR policy interactions."
          />
        }
      />

      <FormDialog
        open={Boolean(activeSelected)}
        onClose={() => setSelected(null)}
        title="Query Inspection Detail"
        subtitle={
          activeSelected
            ? `${activeSelected.employeeName} (${activeSelected.department}) · ${activeSelected.language}`
            : undefined
        }
        maxWidth="md"
        fullScreenOnMobile
      >
        {activeSelected && (
          <div className="space-y-4 pt-1">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={activeSelected.status} size="md" />
              <StatusBadge status={activeSelected.feedback} size="md" />
              {activeSelected.escalated && <StatusBadge status="Escalated" size="md" />}
              <span className="text-[12px] text-[#5E5E61] tabular-nums sm:ml-auto">
                {formatDateTime(activeSelected.date)}
              </span>
            </div>

            <div className="p-3.5 sm:p-4 rounded-[12px] bg-[#FAFBF7] border border-[#E3E9DD]">
              <p className="text-[12px] font-semibold text-[#5E5E61] mb-1">Employee Question</p>
              <p className="text-[14.5px] font-medium text-[#101410] break-anywhere">
                {activeSelected.question}
              </p>
            </div>

            <div className="p-3.5 sm:p-4 rounded-[12px] bg-white border border-[#E3E9DD]">
              <p className="text-[12px] font-semibold text-[#08482D] mb-1">AI Assistant Answer</p>
              <p className="text-[14px] text-[#101410] leading-relaxed break-anywhere">
                {activeSelected.aiResponse}
              </p>
            </div>

            <div className="p-3.5 sm:p-4 rounded-[12px] bg-[#F7FAF2] border border-[#DCE6D2]">
              <p className="text-[12px] font-semibold text-[#08482D] mb-1">Retrieved Source</p>
              {activeSelected.source ? (
                <div className="text-[13.5px] text-[#101410] break-anywhere">
                  <p className="font-semibold">
                    {activeSelected.source.documentName} (v{activeSelected.source.version} · Page{' '}
                    {activeSelected.source.page} · {activeSelected.source.section})
                  </p>
                  <p className="text-[#5E5E61] mt-1 italic">“{activeSelected.source.excerpt}”</p>
                </div>
              ) : (
                <p className="text-[13px] text-[#5E5E61]">
                  No approved published document met the similarity threshold.
                </p>
              )}
            </div>

            <div className="text-[13px] text-[#5E5E61] break-anywhere">
              <strong>Conversation Context:</strong> {activeSelected.conversationContext}
            </div>

            <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-2 border-t border-[#EFF3EB]">
              <Button
                variant="outlined"
                startIcon={<Flag className="w-4 h-4" />}
                onClick={() => toggleQueryEscalation(activeSelected.id)}
                className="w-full sm:w-auto"
              >
                {activeSelected.escalated ? 'Clear Escalation' : 'Escalate for Policy Review'}
              </Button>
              <Button
                variant="contained"
                onClick={() => setSelected(null)}
                className="w-full sm:w-auto"
              >
                Done
              </Button>
            </div>
          </div>
        )}
      </FormDialog>
    </div>
  );
};
