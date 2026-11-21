import React from 'react';
import Button from '@mui/material/Button';
import { Archive, ArrowLeft, CheckSquare, Send } from 'lucide-react';
import { useNavigate, useParams } from 'react-router-dom';
import { ErrorState } from '../../components/common/ErrorState';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DocumentPreview } from '../../components/documents/DocumentPreview';
import { useApp } from '../../contexts/AppContext';
import { formatDate, formatDateTime } from '../../utils/formatters';

export const DocumentDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const { documents, submitDocumentForApproval, archiveDocument } = useApp();
  const navigate = useNavigate();

  const doc = documents.find((d) => d.id === id);

  if (!doc) {
    return (
      <ErrorState
        title="Document not found"
        description="The requested HR policy document could not be located in the Knowledge Base."
        onRetry={() => navigate('/admin/documents')}
      />
    );
  }

  return (
    <div className="space-y-6">
      <PageHeader
        title={doc.name}
        subtitle={doc.description}
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Knowledge Base', to: '/admin/documents' },
          { label: doc.name },
        ]}
        actions={
          <>
            <Button
              variant="outlined"
              startIcon={<ArrowLeft className="w-4 h-4" />}
              onClick={() => navigate('/admin/documents')}
            >
              Back
            </Button>
            {(doc.status === 'DRAFT' || doc.status === 'PROCESSING' || doc.status === 'REJECTED') && (
              <Button
                variant="contained"
                startIcon={<Send className="w-4 h-4" />}
                onClick={() => submitDocumentForApproval(doc.id)}
              >
                Submit for Approval
              </Button>
            )}
            {doc.status === 'PENDING_APPROVAL' && (
              <Button
                variant="contained"
                startIcon={<CheckSquare className="w-4 h-4" />}
                onClick={() => navigate('/admin/approvals', { state: { docId: doc.id } })}
              >
                Review in Approval Queue
              </Button>
            )}
            {doc.status === 'PUBLISHED' && (
              <Button
                variant="outlined"
                startIcon={<Archive className="w-4 h-4" />}
                onClick={() => archiveDocument(doc.id)}
              >
                Archive
              </Button>
            )}
          </>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-6">
        <div className="lg:col-span-7 min-w-0">
          <DocumentPreview document={doc} />
        </div>

        <div className="lg:col-span-5 min-w-0 space-y-5">
          <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5 space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-display font-bold text-heading-sm text-[#101410]">
                Document Metadata
              </h2>
              <StatusBadge status={doc.status} size="md" />
            </div>

            {doc.rejectionReason && (
              <div className="p-3 rounded-xl bg-[#FCEAEA] border border-[#F3C7C7] text-[13px] text-[#9E2E2E] break-anywhere">
                <strong>Rejection Reason:</strong> {doc.rejectionReason}
              </div>
            )}

            <dl className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-[13.5px] pt-1">
              <div>
                <dt className="text-[#5E5E61] text-[12px]">Category</dt>
                <dd className="font-semibold text-[#101410] mt-0.5">{doc.category}</dd>
              </div>
              <div>
                <dt className="text-[#5E5E61] text-[12px]">Version</dt>
                <dd className="font-semibold text-[#101410] mt-0.5 tabular-nums">v{doc.version}</dd>
              </div>
              <div>
                <dt className="text-[#5E5E61] text-[12px]">Uploaded By</dt>
                <dd className="font-semibold text-[#101410] mt-0.5">{doc.uploadedBy}</dd>
              </div>
              <div>
                <dt className="text-[#5E5E61] text-[12px]">Access Scope</dt>
                <dd className="font-semibold text-[#101410] mt-0.5">{doc.accessScope}</dd>
              </div>
              <div>
                <dt className="text-[#5E5E61] text-[12px]">Uploaded Date</dt>
                <dd className="font-semibold text-[#101410] mt-0.5 tabular-nums">
                  {formatDate(doc.uploadedDate)}
                </dd>
              </div>
              <div>
                <dt className="text-[#5E5E61] text-[12px]">Effective Date</dt>
                <dd className="font-semibold text-[#101410] mt-0.5 tabular-nums">
                  {formatDate(doc.effectiveDate)}
                </dd>
              </div>
            </dl>

            <div className="pt-2 border-t border-[#EFF3EB] text-[12.5px] text-[#5E5E61] break-anywhere">
              Tags: <span className="text-[#101410] font-medium">{doc.tags.join(' · ')}</span>
            </div>
          </section>

          <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
            <h2 className="font-display font-bold text-heading-sm text-[#101410] mb-3">
              Ingestion Pipeline
            </h2>
            <div className="space-y-2">
              {[
                { label: 'Text Extraction', val: doc.processing.textExtraction },
                { label: 'Chunking', val: doc.processing.chunking },
                { label: 'Embedding', val: doc.processing.embedding },
                { label: 'Vector Indexing', val: doc.processing.vectorIndexing },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex items-center justify-between gap-2 py-1.5 text-[13.5px]"
                >
                  <span className="text-[#5E5E61]">{row.label}</span>
                  <StatusBadge status={row.val} />
                </div>
              ))}
              <p className="text-[12px] text-[#5E5E61] pt-2 border-t border-[#EFF3EB] tabular-nums">
                Indexed chunks: <strong>{doc.processing.chunksCount}</strong>
              </p>
            </div>
          </section>

          <section className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
            <h2 className="font-display font-bold text-heading-sm text-[#101410] mb-3">
              Approval &amp; Audit History
            </h2>
            {doc.approvalHistory.length === 0 ? (
              <p className="text-[13px] text-[#5E5E61]">No approval activity recorded yet.</p>
            ) : (
              <div className="space-y-3">
                {doc.approvalHistory.map((item) => (
                  <div
                    key={item.id}
                    className="text-[13px] border-b border-[#EFF3EB] pb-2.5 last:border-b-0 last:pb-0"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-1.5">
                      <span className="font-semibold text-[#101410]">
                        {item.action} · {item.actor}
                      </span>
                      <span className="text-[11.5px] text-[#5E5E61] tabular-nums">
                        {formatDateTime(item.timestamp)}
                      </span>
                    </div>
                    {item.comment && (
                      <p className="text-[#5E5E61] mt-0.5 break-anywhere">{item.comment}</p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
};
