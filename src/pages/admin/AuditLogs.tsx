import React, { useMemo, useState } from 'react';
import { ChevronDown, ChevronUp, Lock } from 'lucide-react';
import { DateRangePicker } from '../../components/common/DateRangePicker';
import { EmptyState } from '../../components/common/EmptyState';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, DataTableColumn } from '../../components/tables/DataTable';
import { useApp } from '../../contexts/AppContext';
import { AuditLogEntry } from '../../types';
import { formatDateTime } from '../../utils/formatters';

export const AdminAuditLogsPage: React.FC = () => {
  const { auditLogs } = useApp();
  const [search, setSearch] = useState('');
  const [moduleFilter, setModuleFilter] = useState('ALL');
  const [resultFilter, setResultFilter] = useState('ALL');
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [expandedLogs, setExpandedLogs] = useState<Record<string, boolean>>({});

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return auditLogs.filter((log) => {
      if (
        q &&
        !log.user.toLowerCase().includes(q) &&
        !log.action.toLowerCase().includes(q) &&
        !log.description.toLowerCase().includes(q)
      ) {
        return false;
      }
      if (moduleFilter !== 'ALL' && log.module !== moduleFilter) return false;
      if (resultFilter !== 'ALL' && log.result !== resultFilter) return false;
      const day = log.timestamp.slice(0, 10);
      if (dateFrom && day < dateFrom) return false;
      if (dateTo && day > dateTo) return false;
      return true;
    });
  }, [auditLogs, search, moduleFilter, resultFilter, dateFrom, dateTo]);

  const toggleExpand = (id: string) => {
    setExpandedLogs((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const columns: DataTableColumn<AuditLogEntry>[] = [
    {
      key: 'user',
      header: 'User',
      sortable: true,
      render: (l) => (
        <div>
          <p className="font-semibold text-[#101410] whitespace-nowrap">{l.user}</p>
          <p className="text-[11.5px] text-[#5E5E61]">{l.role}</p>
        </div>
      ),
    },
    {
      key: 'action',
      header: 'Action',
      sortable: true,
      render: (l) => <span className="font-medium text-[#101410] whitespace-nowrap">{l.action}</span>,
    },
    {
      key: 'module',
      header: 'Module',
      sortable: true,
      render: (l) => (
        <span className="text-[12.5px] font-medium text-[#08482D] bg-[#EAF2DF] px-2.5 py-0.5 rounded-full whitespace-nowrap">
          {l.module}
        </span>
      ),
    },
    {
      key: 'description',
      header: 'Description',
      hideOnTablet: true,
      render: (l) => <span className="text-[#5E5E61]">{l.description}</span>,
    },
    {
      key: 'timestamp',
      header: 'Timestamp',
      sortable: true,
      render: (l) => (
        <span className="tabular-nums text-[#5E5E61] whitespace-nowrap">
          {formatDateTime(l.timestamp)}
        </span>
      ),
    },
    {
      key: 'ipAddress',
      header: 'IP Address',
      hideOnTablet: true,
      render: (l) => <span className="tabular-nums font-mono text-[12.5px]">{l.ipAddress}</span>,
    },
    {
      key: 'result',
      header: 'Result',
      sortable: true,
      render: (l) => <StatusBadge status={l.result} />,
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Audit Logs"
        subtitle="Immutable, read-only record of policy publishing, user governance, ticket routing, and security events."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Audit Logs' }]}
        actions={
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-white border border-[#E3E9DD] text-[12.5px] font-medium text-[#5E5E61]">
            <Lock className="w-3.5 h-3.5 text-[#08482D]" />
            Read-Only Ledger
          </span>
        }
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center gap-2.5">
        <SearchInput
          value={search}
          onChange={setSearch}
          placeholder="Search user, action, or description..."
          className="sm:col-span-2 lg:w-72"
        />
        <FilterDropdown
          label="Module"
          value={moduleFilter}
          onChange={setModuleFilter}
          className="w-full lg:w-auto"
          options={[
            { label: 'All Modules', value: 'ALL' },
            { label: 'Documents', value: 'Documents' },
            { label: 'Approvals', value: 'Approvals' },
            { label: 'Tickets', value: 'Tickets' },
            { label: 'Users', value: 'Users' },
            { label: 'Roles', value: 'Roles' },
            { label: 'AI Config', value: 'AI Config' },
            { label: 'Auth', value: 'Auth' },
          ]}
        />
        <FilterDropdown
          label="Result"
          value={resultFilter}
          onChange={setResultFilter}
          className="w-full lg:w-auto"
          options={[
            { label: 'All Results', value: 'ALL' },
            { label: 'Success', value: 'Success' },
            { label: 'Denied', value: 'Denied' },
            { label: 'Failed', value: 'Failed' },
          ]}
        />
        <div className="sm:col-span-2 lg:w-auto">
          <DateRangePicker
            from={dateFrom}
            to={dateTo}
            onChangeFrom={setDateFrom}
            onChangeTo={setDateTo}
          />
        </div>
      </div>

      <DataTable
        rows={filtered}
        columns={columns}
        getRowKey={(l) => l.id}
        pageSize={10}
        renderMobileCard={(log) => {
          const isOpen = Boolean(expandedLogs[log.id]);
          return (
            <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 space-y-2.5">
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-semibold text-[14.5px] text-[#101410] break-anywhere">
                    {log.action}
                  </p>
                  <p className="text-[12.5px] text-[#5E5E61] mt-0.5">
                    <strong className="text-[#101410] font-medium">{log.user}</strong> ·{' '}
                    <span className="tabular-nums">{formatDateTime(log.timestamp)}</span>
                  </p>
                </div>
                <div className="shrink-0">
                  <StatusBadge status={log.result} />
                </div>
              </div>

              <div className="flex items-center justify-between gap-2 pt-1">
                <span className="text-[11.5px] font-medium text-[#08482D] bg-[#EAF2DF] px-2.5 py-0.5 rounded-full">
                  {log.module}
                </span>
                <button
                  type="button"
                  onClick={() => toggleExpand(log.id)}
                  aria-expanded={isOpen}
                  className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#08482D] py-1 px-2 rounded-[8px] hover:bg-[#EAF2DF] transition-colors duration-150"
                >
                  <span>{isOpen ? 'Hide metadata' : 'Metadata'}</span>
                  {isOpen ? (
                    <ChevronUp className="w-3.5 h-3.5" />
                  ) : (
                    <ChevronDown className="w-3.5 h-3.5" />
                  )}
                </button>
              </div>

              {isOpen && (
                <div className="pt-2.5 border-t border-[#EDF1E9] space-y-2 text-[12.5px]">
                  <p className="text-[#101410] leading-relaxed break-anywhere">{log.description}</p>
                  <div className="flex flex-wrap items-center justify-between gap-2 text-[#5E5E61]">
                    <span>Role: {log.role}</span>
                    <span className="font-mono tabular-nums">IP: {log.ipAddress}</span>
                  </div>
                </div>
              )}
            </div>
          );
        }}
        emptyState={
          <EmptyState
            title="No audit events match your filters"
            description="Clear your date or module filter to inspect the full governance trail."
          />
        }
      />
    </div>
  );
};
