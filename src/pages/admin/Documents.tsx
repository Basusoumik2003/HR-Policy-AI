import React, { useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import {
  Archive,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Cpu,
  Eye,
  FileStack,
  FolderKanban,
  History,
  Pencil,
  Plus,
  Send,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ActionMenu, ActionMenuItem } from '../../components/common/ActionMenu';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { FilterDropdown } from '../../components/common/FilterDropdown';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { SearchInput } from '../../components/common/SearchInput';
import { StatCard } from '../../components/common/StatCard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable, DataTableColumn } from '../../components/tables/DataTable';
import { useApp } from '../../contexts/AppContext';
import { DOCUMENT_CATEGORIES } from '../../mocks/documents.mock';
import { DocumentCategory, HRDocument } from '../../types';
import { formatDate } from '../../utils/formatters';

export const AdminDocumentsPage: React.FC = () => {
  const {
    documents,
    updateDocument,
    deleteDocument,
    submitDocumentForApproval,
    archiveDocument,
  } = useApp();

  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const activeView = searchParams.get('view') || 'all';

  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('ALL');
  const [status, setStatus] = useState('ALL');
  const [uploadedAfter, setUploadedAfter] = useState('');
  const [effectiveAfter, setEffectiveAfter] = useState('');
  const [expandedCards, setExpandedCards] = useState<Record<string, boolean>>({});

  const [editTarget, setEditTarget] = useState<HRDocument | null>(null);
  const [editName, setEditName] = useState('');
  const [editCategory, setEditCategory] = useState<DocumentCategory>('Leave & Attendance');
  const [editVersion, setEditVersion] = useState('');
  const [editEffective, setEditEffective] = useState('');
  const [editDesc, setEditDesc] = useState('');

  const [versionsTarget, setVersionsTarget] = useState<HRDocument | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HRDocument | null>(null);

  const filteredDocs = useMemo(() => {
    const q = search.trim().toLowerCase();
    return documents.filter((d) => {
      if (q && !d.name.toLowerCase().includes(q) && !d.tags.some((t) => t.toLowerCase().includes(q))) {
        return false;
      }
      if (category !== 'ALL' && d.category !== category) return false;
      if (status !== 'ALL' && d.status !== status) return false;
      if (uploadedAfter && d.uploadedDate < uploadedAfter) return false;
      if (effectiveAfter && d.effectiveDate < effectiveAfter) return false;
      return true;
    });
  }, [documents, search, category, status, uploadedAfter, effectiveAfter]);

  const openEdit = (doc: HRDocument) => {
    setEditTarget(doc);
    setEditName(doc.name);
    setEditCategory(doc.category);
    setEditVersion(doc.version);
    setEditEffective(doc.effectiveDate);
    setEditDesc(doc.description);
  };

  const handleSaveEdit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editTarget || !editName.trim()) return;
    updateDocument(editTarget.id, {
      name: editName.trim(),
      category: editCategory,
      version: editVersion.trim() || editTarget.version,
      effectiveDate: editEffective || editTarget.effectiveDate,
      description: editDesc.trim(),
    });
    setEditTarget(null);
  };

  const toggleExpandCard = (id: string) => {
    setExpandedCards((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const getDocumentMenuItems = (doc: HRDocument): ActionMenuItem[] => {
    const items: ActionMenuItem[] = [
      {
        label: 'View Document',
        icon: <Eye className="w-4 h-4" />,
        onClick: () => navigate(`/admin/documents/${doc.id}`),
      },
      {
        label: 'Edit Metadata',
        icon: <Pencil className="w-4 h-4" />,
        onClick: () => openEdit(doc),
      },
      {
        label: 'Version History',
        icon: <History className="w-4 h-4" />,
        onClick: () => setVersionsTarget(doc),
      },
    ];
    if (doc.status === 'DRAFT' || doc.status === 'PROCESSING' || doc.status === 'REJECTED') {
      items.push({
        label: 'Submit for Approval',
        icon: <Send className="w-4 h-4" />,
        tone: 'primary',
        onClick: () => submitDocumentForApproval(doc.id),
      });
    }
    if (doc.status === 'PUBLISHED') {
      items.push({
        label: 'Archive Policy',
        icon: <Archive className="w-4 h-4" />,
        tone: 'warning',
        onClick: () => archiveDocument(doc.id),
      });
    }
    items.push({
      label: 'Delete Document',
      icon: <Trash2 className="w-4 h-4" />,
      tone: 'danger',
      onClick: () => setDeleteTarget(doc),
    });
    return items;
  };

  const columns: DataTableColumn<HRDocument>[] = [
    {
      key: 'name',
      header: 'Document Name',
      sortable: true,
      render: (doc) => (
        <div className="min-w-[200px]">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              navigate(`/admin/documents/${doc.id}`);
            }}
            className="font-semibold text-[#101410] hover:text-[#08482D] text-left"
          >
            {doc.name}
          </button>
          <p className="text-[12px] text-[#5E5E61]">
            {doc.fileType} · {doc.fileSize} · {doc.accessScope}
          </p>
        </div>
      ),
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (doc) => <span className="whitespace-nowrap">{doc.category}</span>,
    },
    {
      key: 'version',
      header: 'Version',
      sortable: true,
      render: (doc) => <span className="tabular-nums font-medium">v{doc.version}</span>,
    },
    {
      key: 'uploadedBy',
      header: 'Uploaded By',
      sortable: true,
      hideOnTablet: true,
      render: (doc) => <span className="whitespace-nowrap">{doc.uploadedBy}</span>,
    },
    {
      key: 'uploadedDate',
      header: 'Uploaded',
      sortable: true,
      hideOnTablet: true,
      render: (doc) => <span className="tabular-nums text-[#5E5E61]">{formatDate(doc.uploadedDate)}</span>,
    },
    {
      key: 'effectiveDate',
      header: 'Effective',
      sortable: true,
      render: (doc) => <span className="tabular-nums text-[#5E5E61]">{formatDate(doc.effectiveDate)}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      sortable: true,
      render: (doc) => <StatusBadge status={doc.status} />,
    },
    {
      key: 'actions',
      header: 'Actions',
      align: 'right',
      render: (doc) => (
        <div
          className="inline-flex items-center gap-1 justify-end"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            title="View Document"
            aria-label={`View ${doc.name}`}
            onClick={() => navigate(`/admin/documents/${doc.id}`)}
            className="w-8 h-8 rounded-[8px] text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center transition-colors duration-150"
          >
            <Eye className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="Edit Metadata"
            aria-label={`Edit ${doc.name}`}
            onClick={() => openEdit(doc)}
            className="w-8 h-8 rounded-[8px] text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center transition-colors duration-150"
          >
            <Pencil className="w-4 h-4" />
          </button>
          <button
            type="button"
            title="View Versions"
            aria-label={`Versions for ${doc.name}`}
            onClick={() => setVersionsTarget(doc)}
            className="w-8 h-8 rounded-[8px] text-[#5E5E61] hover:bg-[#EDF3E4] hover:text-[#08482D] inline-flex items-center justify-center transition-colors duration-150"
          >
            <History className="w-4 h-4" />
          </button>
          {(doc.status === 'DRAFT' || doc.status === 'PROCESSING' || doc.status === 'REJECTED') && (
            <button
              type="button"
              title="Submit for Approval"
              aria-label={`Submit ${doc.name} for approval`}
              onClick={() => submitDocumentForApproval(doc.id)}
              className="w-8 h-8 rounded-[8px] text-[#08482D] hover:bg-[#DAE7C7] inline-flex items-center justify-center transition-colors duration-150"
            >
              <Send className="w-4 h-4" />
            </button>
          )}
          {doc.status === 'PUBLISHED' && (
            <button
              type="button"
              title="Archive"
              aria-label={`Archive ${doc.name}`}
              onClick={() => archiveDocument(doc.id)}
              className="w-8 h-8 rounded-[8px] text-[#5E5E61] hover:bg-[#FDF4E3] hover:text-[#9A6B16] inline-flex items-center justify-center transition-colors duration-150"
            >
              <Archive className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            title="Delete"
            aria-label={`Delete ${doc.name}`}
            onClick={() => setDeleteTarget(doc)}
            className="w-8 h-8 rounded-[8px] text-[#5E5E61] hover:bg-[#FCEAEA] hover:text-[#C74646] inline-flex items-center justify-center transition-colors duration-150"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <PageHeader
        title="Docs Management"
        subtitle="Manage all policy documents, categories, and processing jobs in one place."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Docs Management' }]}
        actions={
          <Button
            variant="contained"
            startIcon={<Plus className="w-4 h-4" />}
            onClick={() => navigate('/admin/documents/upload')}
            className="w-full sm:w-auto"
          >
            Upload Document
          </Button>
        }
      />

      {/* Unified Docs Management Tabs */}
      <div
        role="tablist"
        aria-label="Docs Management sections"
        className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1 sm:flex-wrap sm:overflow-visible"
      >
        {[
          { key: 'all', label: 'All Documents', icon: <FileStack className="w-4 h-4 shrink-0" /> },
          {
            key: 'categories',
            label: 'Document Categories',
            icon: <FolderKanban className="w-4 h-4 shrink-0" />,
          },
          { key: 'jobs', label: 'Processing Jobs', icon: <Cpu className="w-4 h-4 shrink-0" /> },
        ].map((tab) => {
          const isActive = activeView === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => setSearchParams(tab.key === 'all' ? {} : { view: tab.key })}
              className={`inline-flex items-center gap-2 h-10 px-4 rounded-full text-[13px] font-medium whitespace-nowrap shrink-0 transition-colors duration-150 ${
                isActive
                  ? 'bg-[#08482D] text-white'
                  : 'bg-white border border-[#E3E9DD] text-[#5E5E61] hover:text-[#101410] hover:border-[#CFD9C6]'
              }`}
            >
              {tab.icon}
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 5 Summary Cards */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
        <StatCard
          label="Total Documents"
          value={documents.length}
          icon={<FileStack className="w-5 h-5" />}
          accent="primary"
        />
        <StatCard
          label="Published"
          value={documents.filter((d) => d.status === 'PUBLISHED').length}
          icon={<CheckCircle2 className="w-5 h-5" />}
          accent="success"
        />
        <StatCard
          label="Pending Approval"
          value={documents.filter((d) => d.status === 'PENDING_APPROVAL').length}
          icon={<Clock className="w-5 h-5" />}
          accent="warning"
        />
        <StatCard
          label="Processing"
          value={documents.filter((d) => d.status === 'PROCESSING').length}
          icon={<Cpu className="w-5 h-5" />}
          accent="warning"
        />
        <StatCard
          label="Failed / Rejected"
          value={documents.filter((d) => d.status === 'REJECTED').length}
          icon={<XCircle className="w-5 h-5" />}
          accent="danger"
        />
      </section>

      {activeView === 'categories' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {DOCUMENT_CATEGORIES.map((cat) => {
            const items = documents.filter((d) => d.category === cat);
            const published = items.filter((d) => d.status === 'PUBLISHED').length;
            return (
              <div
                key={cat}
                className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5 flex flex-col justify-between transition-all duration-200 hover:border-[#CFD9C6] hover:shadow-[0_6px_18px_rgba(8,72,45,0.06)]"
              >
                <div>
                  <h3 className="font-display font-bold text-heading-sm text-[#101410]">{cat}</h3>
                  <p className="text-[13px] text-[#5E5E61] mt-1 tabular-nums">
                    {items.length} total documents · {published} published
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[#EDF1E9] flex justify-end">
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => {
                      setCategory(cat);
                      setSearchParams({});
                    }}
                  >
                    Filter Documents
                  </Button>
                </div>
              </div>
            );
          })}
        </div>
      ) : activeView === 'jobs' ? (
        <div className="bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden">
          {/* Desktop Table */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[#FAFBF7] border-b border-[#E3E9DD] text-xs uppercase tracking-[0.03em] text-[#5E5E61]">
                  <th className="px-4 py-3 font-semibold">Document</th>
                  <th className="px-4 py-3 font-semibold">Text Extraction</th>
                  <th className="px-4 py-3 font-semibold">Chunking</th>
                  <th className="px-4 py-3 font-semibold">Embedding</th>
                  <th className="px-4 py-3 font-semibold">Vector Indexing</th>
                  <th className="px-4 py-3 font-semibold text-right">Chunks</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EDF1E9] text-sm">
                {documents.map((d) => (
                  <tr key={d.id} className="hover:bg-[#FAFBF7] transition-colors duration-150">
                    <td className="px-4 py-3.5 font-semibold text-[#101410]">{d.name}</td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={d.processing.textExtraction} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={d.processing.chunking} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={d.processing.embedding} />
                    </td>
                    <td className="px-4 py-3.5">
                      <StatusBadge status={d.processing.vectorIndexing} />
                    </td>
                    <td className="px-4 py-3.5 text-right tabular-nums font-medium">
                      {d.processing.chunksCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* Mobile Processing Job Cards */}
          <div className="md:hidden divide-y divide-[#E3E9DD]">
            {documents.map((d) => (
              <div key={d.id} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <p className="font-semibold text-[14.5px] text-[#101410] break-anywhere">
                    {d.name}
                  </p>
                  <span className="text-[12px] font-semibold text-[#08482D] bg-[#EAF2DF] px-2.5 py-0.5 rounded-full tabular-nums shrink-0">
                    {d.processing.chunksCount} chunks
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-[12px]">
                  <div className="p-2 rounded-lg bg-[#FAFBF7] border border-[#E3E9DD] flex items-center justify-between gap-1.5">
                    <span className="text-[#5E5E61]">Extract</span>
                    <StatusBadge status={d.processing.textExtraction} />
                  </div>
                  <div className="p-2 rounded-lg bg-[#FAFBF7] border border-[#E3E9DD] flex items-center justify-between gap-1.5">
                    <span className="text-[#5E5E61]">Chunk</span>
                    <StatusBadge status={d.processing.chunking} />
                  </div>
                  <div className="p-2 rounded-lg bg-[#FAFBF7] border border-[#E3E9DD] flex items-center justify-between gap-1.5">
                    <span className="text-[#5E5E61]">Embed</span>
                    <StatusBadge status={d.processing.embedding} />
                  </div>
                  <div className="p-2 rounded-lg bg-[#FAFBF7] border border-[#E3E9DD] flex items-center justify-between gap-1.5">
                    <span className="text-[#5E5E61]">Index</span>
                    <StatusBadge status={d.processing.vectorIndexing} />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <>
          {/* Responsive Filter Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:flex lg:flex-wrap lg:items-center gap-2.5">
            <SearchInput
              value={search}
              onChange={setSearch}
              placeholder="Search document name or tags..."
              className="sm:col-span-2 lg:w-64"
            />
            <FilterDropdown
              label="Filter by category"
              value={category}
              onChange={setCategory}
              className="w-full lg:w-auto"
              options={[
                { label: 'All Categories', value: 'ALL' },
                ...DOCUMENT_CATEGORIES.map((c) => ({ label: c, value: c })),
              ]}
            />
            <FilterDropdown
              label="Filter by status"
              value={status}
              onChange={setStatus}
              className="w-full lg:w-auto"
              options={[
                { label: 'All Statuses', value: 'ALL' },
                { label: 'Published', value: 'PUBLISHED' },
                { label: 'Pending Approval', value: 'PENDING_APPROVAL' },
                { label: 'Processing', value: 'PROCESSING' },
                { label: 'Draft', value: 'DRAFT' },
                { label: 'Rejected', value: 'REJECTED' },
                { label: 'Archived', value: 'ARCHIVED' },
              ]}
            />
            <label className="control-field flex items-center justify-between sm:justify-start gap-2 px-3 text-[13px] text-[#5E5E61] w-full lg:w-auto">
              <span className="shrink-0">Uploaded ≥</span>
              <input
                type="date"
                value={uploadedAfter}
                onChange={(e) => setUploadedAfter(e.target.value)}
                className="bg-transparent text-[#101410] focus:outline-none tabular-nums min-w-0"
              />
            </label>
            <label className="control-field flex items-center justify-between sm:justify-start gap-2 px-3 text-[13px] text-[#5E5E61] w-full lg:w-auto">
              <span className="shrink-0">Effective ≥</span>
              <input
                type="date"
                value={effectiveAfter}
                onChange={(e) => setEffectiveAfter(e.target.value)}
                className="bg-transparent text-[#101410] focus:outline-none tabular-nums min-w-0"
              />
            </label>
          </div>

          <DataTable
            rows={filteredDocs}
            columns={columns}
            getRowKey={(d) => d.id}
            onRowClick={(d) => navigate(`/admin/documents/${d.id}`)}
            pageSize={8}
            renderMobileCard={(doc) => {
              const isExpanded = Boolean(expandedCards[doc.id]);
              return (
                <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <button
                        type="button"
                        onClick={() => navigate(`/admin/documents/${doc.id}`)}
                        className="text-left font-semibold text-[15px] text-[#101410] hover:text-[#08482D] break-anywhere"
                      >
                        {doc.name}
                      </button>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1 mt-1 text-[12.5px] text-[#5E5E61]">
                        <span>{doc.category}</span>
                        <span>·</span>
                        <span className="tabular-nums font-medium text-[#101410]">
                          v{doc.version}
                        </span>
                      </div>
                    </div>
                    <ActionMenu
                      ariaLabel={`Actions for ${doc.name}`}
                      items={getDocumentMenuItems(doc)}
                    />
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <StatusBadge status={doc.status} />
                    <button
                      type="button"
                      onClick={() => toggleExpandCard(doc.id)}
                      aria-expanded={isExpanded}
                      className="inline-flex items-center gap-1 text-[12.5px] font-semibold text-[#08482D] py-1 px-2 rounded-lg hover:bg-[#EAF2DF]"
                    >
                      <span>{isExpanded ? 'Hide details' : 'Details'}</span>
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5" />
                      )}
                    </button>
                  </div>

                  {isExpanded && (
                    <dl className="pt-3 border-t border-[#EDF1E9] grid grid-cols-2 gap-2.5 text-[12.5px]">
                      <div>
                        <dt className="text-[#5E5E61]">Format</dt>
                        <dd className="font-medium text-[#101410] mt-0.5">
                          {doc.fileType} · {doc.fileSize}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#5E5E61]">Access Scope</dt>
                        <dd className="font-medium text-[#101410] mt-0.5">{doc.accessScope}</dd>
                      </div>
                      <div>
                        <dt className="text-[#5E5E61]">Uploaded By</dt>
                        <dd className="font-medium text-[#101410] mt-0.5">{doc.uploadedBy}</dd>
                      </div>
                      <div>
                        <dt className="text-[#5E5E61]">Uploaded</dt>
                        <dd className="font-medium text-[#101410] mt-0.5 tabular-nums">
                          {formatDate(doc.uploadedDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#5E5E61]">Effective Date</dt>
                        <dd className="font-medium text-[#101410] mt-0.5 tabular-nums">
                          {formatDate(doc.effectiveDate)}
                        </dd>
                      </div>
                      <div>
                        <dt className="text-[#5E5E61]">Tags</dt>
                        <dd className="font-medium text-[#101410] mt-0.5 break-anywhere">
                          {doc.tags.join(', ')}
                        </dd>
                      </div>
                    </dl>
                  )}
                </div>
              );
            }}
            emptyState={
              <EmptyState
                title="No documents match your filters"
                description="Adjust your search criteria or upload a new HR policy document."
                action={
                  <Button variant="contained" onClick={() => navigate('/admin/documents/upload')}>
                    Upload Document
                  </Button>
                }
              />
            }
          />
        </>
      )}

      {/* Edit Metadata Dialog */}
      <FormDialog
        open={Boolean(editTarget)}
        onClose={() => setEditTarget(null)}
        title="Edit Document Metadata"
        subtitle={editTarget?.fileName}
      >
        <form onSubmit={handleSaveEdit} className="space-y-4 pt-1">
          <TextField
            fullWidth
            size="small"
            label="Document Name"
            value={editName}
            onChange={(e) => setEditName(e.target.value)}
            required
          />
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <TextField
              select
              fullWidth
              size="small"
              label="Category"
              value={editCategory}
              onChange={(e) => setEditCategory(e.target.value as DocumentCategory)}
            >
              {DOCUMENT_CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
            <TextField
              fullWidth
              size="small"
              label="Version"
              value={editVersion}
              onChange={(e) => setEditVersion(e.target.value)}
            />
          </div>
          <TextField
            fullWidth
            size="small"
            type="date"
            label="Effective Date"
            slotProps={{ inputLabel: { shrink: true } }}
            value={editEffective}
            onChange={(e) => setEditEffective(e.target.value)}
          />
          <TextField
            fullWidth
            multiline
            minRows={3}
            size="small"
            label="Description"
            value={editDesc}
            onChange={(e) => setEditDesc(e.target.value)}
          />
          <div className="flex flex-col-reverse sm:flex-row sm:justify-end gap-2 pt-1">
            <Button
              variant="outlined"
              onClick={() => setEditTarget(null)}
              className="w-full sm:w-auto"
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" className="w-full sm:w-auto">
              Save Changes
            </Button>
          </div>
        </form>
      </FormDialog>

      {/* Version History Dialog */}
      <FormDialog
        open={Boolean(versionsTarget)}
        onClose={() => setVersionsTarget(null)}
        title="Version History"
        subtitle={versionsTarget?.name}
      >
        <div className="space-y-3 pt-1">
          {versionsTarget?.versions.map((v) => (
            <div
              key={`${v.version}-${v.uploadedDate}`}
              className="p-3.5 rounded-[12px] border border-[#E3E9DD] bg-[#FAFBF7] flex flex-col sm:flex-row sm:items-start justify-between gap-2.5"
            >
              <div className="min-w-0">
                <p className="text-[14px] font-semibold text-[#101410] tabular-nums">
                  Version {v.version}
                </p>
                <p className="text-[13px] text-[#5E5E61] mt-0.5 break-anywhere">{v.notes}</p>
                <p className="text-[12px] text-[#6F7570] mt-1">
                  Uploaded by {v.uploadedBy} on {formatDate(v.uploadedDate)}
                </p>
              </div>
              <div className="shrink-0 self-start">
                <StatusBadge status={v.status} />
              </div>
            </div>
          ))}
        </div>
      </FormDialog>

      {/* Delete Confirmation */}
      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        title="Delete policy document?"
        description={`"${deleteTarget?.name}" will be permanently removed from the Knowledge Base and vector index.`}
        confirmLabel="Delete Document"
        tone="danger"
        onConfirm={() => {
          if (deleteTarget) {
            deleteDocument(deleteTarget.id);
            setDeleteTarget(null);
          }
        }}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
};
