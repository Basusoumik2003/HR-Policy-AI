import React, { useMemo, useState } from 'react';
import Button from '@mui/material/Button';
import TextField from '@mui/material/TextField';
import { CheckCircle2, Eye, XCircle } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { ConfirmationDialog } from '../../components/common/ConfirmationDialog';
import { EmptyState } from '../../components/common/EmptyState';
import { FormDialog } from '../../components/common/FormDialog';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DocumentPreview } from '../../components/documents/DocumentPreview';
import { DataTable, DataTableColumn } from '../../components/tables/DataTable';
import { useApp } from '../../contexts/AppContext';
import { HRDocument } from '../../types';
import { formatDate, formatDateTime } from '../../utils/formatters';

export const ApprovalQueuePage: React.FC = () => {
  const { documents, approveDocument, rejectDocument } = useApp();
  const location = useLocation();
  const initialDocId = (location.state as { docId?: string } | null)?.docId || null;

  const pendingDocs = useMemo(
    () => documents.filter((d) => d.status === 'PENDING_APPROVAL'),
    [documents]
  );

  const [selectedId, setSelectedId] = useState<string | null>(
    initialDocId || pendingDocs[0]?.id || null
  );
  const [mobilePreviewDoc, setMobilePreviewDoc] = useState<HRDocument | null>(null);
  const [approveOpen, setApproveOpen] = useState(false);
  const [approveComment, setApproveComment] = useState('');
  const [rejectOpen, setRejectOpen] = useState(false);
  const [rejectReason, setRejectReason] = useState('');

  const selectedDoc = useMemo(
    () => pendingDocs.find((d) => d.id === selectedId) || pendingDocs[0] || null,
    [pendingDocs, selectedId]
  );

  const openApproveFor = (doc: HRDocument) => {
    setSelectedId(doc.id);
    setApproveOpen(true);
  };

  const openRejectFor = (doc: HRDocument) => {
    setSelectedId(doc.id);
    setRejectOpen(true);
  };

  const columns: DataTableColumn<HRDocument>[] = [
    {
      key: 'name',
      header: 'Document Name',
      sortable: true,
      render: (d) => <span className="font-semibold text-[#101410]">{d.name}</span>,
    },
    {
      key: 'category',
      header: 'Category',
      sortable: true,
      render: (d) => d.category,
    },
    {
      key: 'version',
      header: 'Version',
      sortable: true,
      render: (d) => <span className="tabular-nums">v{d.version}</span>,
    },
    {
      key: 'uploadedBy',
      header: 'Uploaded By',
      sortable: true,
      hideOnTablet: true,
      render: (d) => d.uploadedBy,
    },
    {
      key: 'uploadedDate',
      header: 'Submitted',
      sortable: true,
      hideOnTablet: true,
      render: (d) => <span className="tabular-nums">{formatDate(d.uploadedDate)}</span>,
    },
    {
      key: 'effectiveDate',
      header: 'Effective Date',
      sortable: true,
      render: (d) => <span className="tabular-nums">{formatDate(d.effectiveDate)}</span>,
    },
    {
      key: 'processing',
      header: 'Processing',
      render: (d) => <StatusBadge status={d.processing.vectorIndexing} />,
    },
    {
      key: 'actions',
      header: 'Review',
      align: 'right',
      render: (d) => (
        <Button
          size="small"
          variant={selectedDoc?.id === d.id ? 'contained' : 'outlined'}
          startIcon={<Eye className="w-3.5 h-3.5" />}
          onClick={(e) => {
            e.stopPropagation();
            setSelectedId(d.id);
          }}
        >
          Inspect
        </Button>
      ),
    },
  ];

  const handleConfirmApprove = () => {
    if (!selectedDoc) return;
    approveDocument(selectedDoc.id, approveComment.trim() || undefined);
    setApproveOpen(false);
    setApproveComment('');
    if (mobilePreviewDoc?.id === selectedDoc.id) {
      setMobilePreviewDoc(null);
    }
  };

  const handleConfirmReject = () => {
    if (!selectedDoc || !rejectReason.trim()) return;
    rejectDocument(selectedDoc.id, rejectReason.trim());
    setRejectOpen(false);
    setRejectReason('');
    if (mobilePreviewDoc?.id === selectedDoc.id) {
      setMobilePreviewDoc(null);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Document Approval Queue"
        subtitle="Verify extracted content, effective dates, and ingestion checks before publishing policies to employees."
        breadcrumbs={[{ label: 'Admin', to: '/admin/dashboard' }, { label: 'Approval Queue' }]}
      />

      {pendingDocs.length === 0 ? (
        <EmptyState
          title="Approval queue is clear"
          description="Every submitted HR policy document has been reviewed. New submissions will appear here before becoming searchable by employees."
          note="All caught up!"
          icon={<CheckCircle2 className="w-5 h-5" />}
        />
      ) : (
        <>
          <DataTable
            rows={pendingDocs}
            columns={columns}
            getRowKey={(d) => d.id}
            onRowClick={(d) => setSelectedId(d.id)}
            pageSize={5}
            renderMobileCard={(doc) => (
              <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-[#08482D]">
                      Pending HR Approval
                    </p>
                    <h3 className="font-display font-bold text-heading-sm text-[#101410] mt-0.5 break-anywhere">
                      {doc.name}
                    </h3>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={doc.status} />
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-2.5 text-[12.5px] p-3 rounded-[12px] bg-[#FAFBF7] border border-[#E3E9DD]">
                  <div>
                    <dt className="text-[#5E5E61]">Category</dt>
                    <dd className="font-semibold text-[#101410] mt-0.5">{doc.category}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5E5E61]">Version</dt>
                    <dd className="font-semibold text-[#101410] mt-0.5 tabular-nums">
                      v{doc.version}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5E5E61]">Uploaded By</dt>
                    <dd className="font-semibold text-[#101410] mt-0.5">{doc.uploadedBy}</dd>
                  </div>
                  <div>
                    <dt className="text-[#5E5E61]">Effective Date</dt>
                    <dd className="font-semibold text-[#101410] mt-0.5 tabular-nums">
                      {formatDate(doc.effectiveDate)}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5E5E61]">Extraction</dt>
                    <dd className="mt-1">
                      <StatusBadge status={doc.processing.textExtraction} />
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[#5E5E61]">Indexing</dt>
                    <dd className="mt-1">
                      <StatusBadge status={doc.processing.vectorIndexing} />
                    </dd>
                  </div>
                </dl>

                <div className="space-y-2 pt-1">
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<Eye className="w-4 h-4" />}
                    onClick={() => {
                      setSelectedId(doc.id);
                      setMobilePreviewDoc(doc);
                    }}
                  >
                    Preview Document
                  </Button>
                  <div className="grid grid-cols-2 gap-2">
                    <Button
                      variant="outlined"
                      fullWidth
                      startIcon={<XCircle className="w-4 h-4" />}
                      onClick={() => openRejectFor(doc)}
                      sx={{
                        borderColor: '#F2C7C7',
                        color: '#C74646',
                        '&:hover': { borderColor: '#C74646', backgroundColor: '#FCEAEA' },
                      }}
                    >
                      Reject
                    </Button>
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<CheckCircle2 className="w-4 h-4" />}
                      onClick={() => openApproveFor(doc)}
                    >
                      Approve
                    </Button>
                  </div>
                </div>
              </div>
            )}
          />

          {/* Detailed Split Approval View (Tablet & Desktop) */}
          {selectedDoc && (
            <div className="hidden md:grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
              {/* Left Panel: Document Preview */}
              <div className="lg:col-span-7 min-w-0">
                <DocumentPreview document={selectedDoc} />
              </div>

              {/* Right Panel: Metadata, Processing & Decision Controls */}
              <div className="lg:col-span-5 min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-5 space-y-5">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <p className="text-[12px] font-semibold text-[#08482D] uppercase tracking-wide">
                      Reviewing Submission
                    </p>
                    <h2 className="font-display font-bold text-heading-md text-[#101410] mt-0.5 break-anywhere">
                      {selectedDoc.name}
                    </h2>
                  </div>
                  <div className="shrink-0">
                    <StatusBadge status={selectedDoc.status} size="md" />
                  </div>
                </div>

                <dl className="grid grid-cols-2 gap-3 text-[13.5px] p-3.5 rounded-[12px] bg-[#FAFBF7] border border-[#E3E9DD]">
                  <div>
                    <dt className="text-[12px] text-[#5E5E61]">Category</dt>
                    <dd className="font-semibold text-[#101410]">{selectedDoc.category}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#5E5E61]">Version</dt>
                    <dd className="font-semibold text-[#101410] tabular-nums">
                      v{selectedDoc.version}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#5E5E61]">Uploaded By</dt>
                    <dd className="font-semibold text-[#101410]">{selectedDoc.uploadedBy}</dd>
                  </div>
                  <div>
                    <dt className="text-[12px] text-[#5E5E61]">Effective Date</dt>
                    <dd className="font-semibold text-[#101410] tabular-nums">
                      {formatDate(selectedDoc.effectiveDate)}
                    </dd>
                  </div>
                </dl>

                <div>
                  <h3 className="text-[13px] font-semibold text-[#101410] mb-2">
                    Processing Status
                  </h3>
                  <div className="grid grid-cols-2 gap-2 text-[12.5px]">
                    <div className="p-2.5 rounded-[10px] bg-[#FAFBF7] border border-[#E3E9DD] flex items-center justify-between gap-1.5">
                      <span>Extraction</span>
                      <StatusBadge status={selectedDoc.processing.textExtraction} />
                    </div>
                    <div className="p-2.5 rounded-[10px] bg-[#FAFBF7] border border-[#E3E9DD] flex items-center justify-between gap-1.5">
                      <span>Indexing</span>
                      <StatusBadge status={selectedDoc.processing.vectorIndexing} />
                    </div>
                  </div>
                </div>

                <div>
                  <h3 className="text-[13px] font-semibold text-[#101410] mb-2">
                    Approval History
                  </h3>
                  <div className="space-y-2">
                    {selectedDoc.approvalHistory.map((item) => (
                      <div key={item.id} className="text-[12.5px] text-[#5E5E61] break-anywhere">
                        <strong className="text-[#101410]">{item.actor}</strong>{' '}
                        {item.action.toLowerCase()} ·{' '}
                        <span className="tabular-nums">{formatDateTime(item.timestamp)}</span>
                        {item.comment && <p className="mt-0.5">{item.comment}</p>}
                      </div>
                    ))}
                  </div>
                </div>

                <div className="pt-4 border-t border-[#E3E9DD] flex items-center gap-3">
                  <Button
                    variant="outlined"
                    fullWidth
                    startIcon={<XCircle className="w-4 h-4" />}
                    onClick={() => openRejectFor(selectedDoc)}
                    sx={{
                      borderColor: '#F2C7C7',
                      color: '#C74646',
                      '&:hover': { borderColor: '#C74646', backgroundColor: '#FCEAEA' },
                    }}
                  >
                    Reject
                  </Button>
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<CheckCircle2 className="w-4 h-4" />}
                    onClick={() => openApproveFor(selectedDoc)}
                  >
                    Approve &amp; Publish
                  </Button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {/* Mobile Full-Screen Document Preview Modal */}
      <FormDialog
        open={Boolean(mobilePreviewDoc)}
        onClose={() => setMobilePreviewDoc(null)}
        title={mobilePreviewDoc?.name || 'Document Preview'}
        subtitle={
          mobilePreviewDoc
            ? `v${mobilePreviewDoc.version} · ${mobilePreviewDoc.category} · Effective ${formatDate(mobilePreviewDoc.effectiveDate)}`
            : undefined
        }
        maxWidth="md"
        fullScreenOnMobile
      >
        {mobilePreviewDoc && (
          <div className="space-y-4">
            <DocumentPreview document={mobilePreviewDoc} />
            <div className="pt-3 border-t border-[#E3E9DD] flex flex-col-reverse sm:flex-row gap-2">
              <Button
                variant="outlined"
                fullWidth
                startIcon={<XCircle className="w-4 h-4" />}
                onClick={() => openRejectFor(mobilePreviewDoc)}
                sx={{
                  borderColor: '#F2C7C7',
                  color: '#C74646',
                  '&:hover': { borderColor: '#C74646', backgroundColor: '#FCEAEA' },
                }}
              >
                Reject
              </Button>
              <Button
                variant="contained"
                fullWidth
                startIcon={<CheckCircle2 className="w-4 h-4" />}
                onClick={() => openApproveFor(mobilePreviewDoc)}
              >
                Approve &amp; Publish
              </Button>
            </div>
          </div>
        )}
      </FormDialog>

      {/* Approve Confirmation Dialog */}
      <ConfirmationDialog
        open={approveOpen}
        title="Approve & publish policy?"
        description={`Approving "${selectedDoc?.name}" will immediately set its status to Published and make it searchable in the Employee AI HR Assistant.`}
        confirmLabel="Approve & Publish"
        onConfirm={handleConfirmApprove}
        onCancel={() => setApproveOpen(false)}
      >
        <TextField
          fullWidth
          size="small"
          multiline
          minRows={2}
          label="Approval Note (Optional)"
          placeholder="e.g. Verified with People Ops & Legal"
          value={approveComment}
          onChange={(e) => setApproveComment(e.target.value)}
        />
      </ConfirmationDialog>

      {/* Reject Reason Dialog */}
      <ConfirmationDialog
        open={rejectOpen}
        title="Reject policy document"
        description={`Provide a required rejection reason for "${selectedDoc?.name}" so the uploader knows what to revise.`}
        confirmLabel="Confirm Rejection"
        tone="danger"
        confirmDisabled={rejectReason.trim().length < 5}
        onConfirm={handleConfirmReject}
        onCancel={() => {
          setRejectOpen(false);
          setRejectReason('');
        }}
      >
        <TextField
          fullWidth
          required
          size="small"
          multiline
          minRows={3}
          label="Rejection Reason"
          placeholder="Explain missing clauses, formatting issues, or effective date mismatches..."
          value={rejectReason}
          onChange={(e) => setRejectReason(e.target.value)}
          helperText="Minimum 5 characters required"
        />
      </ConfirmationDialog>
    </div>
  );
};
