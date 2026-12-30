import React, { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import Button from '@mui/material/Button';
import LinearProgress from '@mui/material/LinearProgress';
import MenuItem from '@mui/material/MenuItem';
import TextField from '@mui/material/TextField';
import { ArrowRight, CheckCircle2, Lock, ShieldCheck } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { Loader } from '../../components/common/Loader';
import { PageHeader } from '../../components/common/PageHeader';
import { StatusBadge } from '../../components/common/StatusBadge';
import { FileUploader, SelectedUploadFile } from '../../components/documents/FileUploader';
import { useApp } from '../../contexts/AppContext';
import { ragApi } from '../../services/rag.api';
import { DOCUMENT_CATEGORIES } from '../../mocks/documents.mock';
import { DocumentCategory, HRDocument, ProcessingStepStatus } from '../../types';

const uploadSchema = z.object({
  name: z.string().min(4, 'Document name must be at least 4 characters'),
  description: z.string().min(12, 'Add a short policy summary (min 12 characters)'),
  category: z.string().min(1, 'Category is required'),
  version: z.string().min(1, 'Version is required'),
  effectiveDate: z.string().min(1, 'Effective date is required'),
  expiryDate: z.string().optional(),
  accessScope: z.enum(['All Employees', 'Full-Time Only', 'People Managers', 'HR Only']),
  tags: z.string().optional(),
});

type UploadFormValues = z.infer<typeof uploadSchema>;

const WORKFLOW_STEPS = [
  'DRAFT',
  'PROCESSING',
  'PENDING APPROVAL',
  'APPROVED / REJECTED',
  'PUBLISHED',
];

export const UploadDocumentPage: React.FC = () => {
  const { currentUser, documents, addDocument, pushToast } = useApp();
  const navigate = useNavigate();

  const [selectedFile, setSelectedFile] = useState<SelectedUploadFile | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isSimulating, setIsSimulating] = useState(false);
  const [pipelineState, setPipelineState] = useState<{
    textExtraction: ProcessingStepStatus;
    chunking: ProcessingStepStatus;
    embedding: ProcessingStepStatus;
    vectorIndexing: ProcessingStepStatus;
  }>({
    textExtraction: 'Pending',
    chunking: 'Pending',
    embedding: 'Pending',
    vectorIndexing: 'Pending',
  });
  const [createdDocId, setCreatedDocId] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    setValue,
    formState: { errors },
  } = useForm<UploadFormValues>({
    resolver: zodResolver(uploadSchema),
    defaultValues: {
      name: '',
      description: '',
      category: 'Leave & Attendance',
      version: '1.0',
      effectiveDate: new Date().toISOString().slice(0, 10),
      expiryDate: '',
      accessScope: 'All Employees',
      tags: '',
    },
  });

  const handleFileChange = (file: SelectedUploadFile | null) => {
    setSelectedFile(file);
    if (file) {
      setValue('name', file.name, { shouldValidate: true });
    }
  };

  const simulateProcessingAndSubmit = async (
    values: UploadFormValues,
    saveAsDraftOnly: boolean
  ) => {
    if (!selectedFile) {
      pushToast('Please select a PDF, DOCX, or TXT file first', 'warning');
      return;
    }

    setIsSimulating(true);
    setUploadProgress(15);

    if (!saveAsDraftOnly) {
      try {
        const response = await ragApi.uploadDocument(selectedFile.file, {
          name: values.name.trim(),
          version: values.version.trim(),
          category: values.category,
          accessScope: values.accessScope,
        });
        const nowIso = new Date().toISOString();
        const backendDocument: HRDocument = {
          id: response.document.id,
          name: values.name.trim(),
          fileName: selectedFile.name,
          fileType: selectedFile.extension,
          fileSize: selectedFile.sizeLabel,
          description: values.description.trim(),
          category: values.category as DocumentCategory,
          version: values.version.trim(),
          uploadedBy: currentUser.name,
          uploadedDate: nowIso.slice(0, 10),
          effectiveDate: values.effectiveDate,
          expiryDate: values.expiryDate || undefined,
          accessScope: values.accessScope,
          tags: (values.tags || '').split(',').map((tag) => tag.trim()).filter(Boolean),
          status: 'PENDING_APPROVAL',
          processing: { textExtraction: 'Completed', chunking: 'Completed', embedding: 'Completed', vectorIndexing: 'Completed', chunksCount: 0, lastUpdated: nowIso },
          versions: [{ version: values.version.trim(), uploadedBy: currentUser.name, uploadedDate: nowIso.slice(0, 10), notes: 'Indexed by background worker; awaiting HR approval', status: 'PENDING_APPROVAL' }],
          approvalHistory: [{ id: `ap-${Date.now()}`, actor: currentUser.name, action: 'Submitted', timestamp: nowIso, comment: 'Document uploaded to the RAG ingestion queue.' }],
          samplePages: [],
        };
        addDocument(backendDocument);
        setUploadProgress(100);
        setPipelineState({ textExtraction: 'Completed', chunking: 'Completed', embedding: 'Completed', vectorIndexing: 'Completed' });
        setCreatedDocId(response.document.id);
        pushToast('Document queued for background indexing and approval', 'success');
      } catch (error) {
        pushToast(error instanceof Error ? error.message : 'Document upload failed', 'error');
      } finally {
        setIsSimulating(false);
      }
      return;
    }

    if (!saveAsDraftOnly) {
      setPipelineState({
        textExtraction: 'Running',
        chunking: 'Pending',
        embedding: 'Pending',
        vectorIndexing: 'Pending',
      });
      await new Promise((r) => setTimeout(r, 380));
      setUploadProgress(42);
      setPipelineState({
        textExtraction: 'Completed',
        chunking: 'Running',
        embedding: 'Pending',
        vectorIndexing: 'Pending',
      });
      await new Promise((r) => setTimeout(r, 380));
      setUploadProgress(70);
      setPipelineState({
        textExtraction: 'Completed',
        chunking: 'Completed',
        embedding: 'Running',
        vectorIndexing: 'Pending',
      });
      await new Promise((r) => setTimeout(r, 380));
      setUploadProgress(92);
      setPipelineState({
        textExtraction: 'Completed',
        chunking: 'Completed',
        embedding: 'Completed',
        vectorIndexing: 'Running',
      });
      await new Promise((r) => setTimeout(r, 320));
      setUploadProgress(100);
      setPipelineState({
        textExtraction: 'Completed',
        chunking: 'Completed',
        embedding: 'Completed',
        vectorIndexing: 'Completed',
      });
    } else {
      setUploadProgress(100);
    }

    const nowIso = new Date().toISOString();
    const id = `doc-${Date.now().toString().slice(-4)}`;
    const status = saveAsDraftOnly ? 'DRAFT' : 'PENDING_APPROVAL';
    const tagsArray = (values.tags || '')
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean);

    const newDoc: HRDocument = {
      id,
      name: values.name.trim(),
      fileName: selectedFile.name,
      fileType: selectedFile.extension,
      fileSize: selectedFile.sizeLabel,
      description: values.description.trim(),
      category: values.category as DocumentCategory,
      version: values.version.trim(),
      uploadedBy: currentUser.name,
      uploadedDate: nowIso.slice(0, 10),
      effectiveDate: values.effectiveDate,
      expiryDate: values.expiryDate || undefined,
      accessScope: values.accessScope,
      tags: tagsArray.length ? tagsArray : [values.category.toLowerCase().split(' ')[0]],
      status,
      processing: {
        textExtraction: saveAsDraftOnly ? 'Pending' : 'Completed',
        chunking: saveAsDraftOnly ? 'Pending' : 'Completed',
        embedding: saveAsDraftOnly ? 'Pending' : 'Completed',
        vectorIndexing: saveAsDraftOnly ? 'Pending' : 'Completed',
        chunksCount: saveAsDraftOnly ? 0 : 28,
        lastUpdated: nowIso,
      },
      versions: [
        {
          version: values.version.trim(),
          uploadedBy: currentUser.name,
          uploadedDate: nowIso.slice(0, 10),
          notes: saveAsDraftOnly ? 'Saved as draft' : 'Processed and submitted for HR approval',
          status,
        },
      ],
      approvalHistory: saveAsDraftOnly
        ? []
        : [
            {
              id: `ap-${Date.now()}`,
              actor: currentUser.name,
              action: 'Submitted',
              timestamp: nowIso,
              comment: 'Automated ingestion pipeline completed; awaiting HR approval.',
            },
          ],
      samplePages: [
        {
          pageNumber: 1,
          section: 'Policy Overview',
          content: `[Illustrative Uploaded Policy] ${values.description.trim()} — This document remains quarantined from the employee AI Assistant until formally approved in the Approval Queue.`,
        },
      ],
    };

    addDocument(newDoc);
    setIsSimulating(false);
    setCreatedDocId(id);
    pushToast(
      saveAsDraftOnly
        ? 'Document saved as Draft'
        : 'Ingestion complete — submitted to Approval Queue (not yet employee-searchable)',
      'success'
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title="Upload HR Document"
        subtitle="Upload policy files, attach metadata, and run simulated ingestion before submitting for approval."
        breadcrumbs={[
          { label: 'Admin', to: '/admin/dashboard' },
          { label: 'Knowledge Base', to: '/admin/documents' },
          { label: 'Upload Document' },
        ]}
      />

      {/* Status Workflow Strip */}
      <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 grid grid-cols-1 sm:flex sm:flex-wrap items-center justify-between gap-2.5">
        {WORKFLOW_STEPS.map((step, idx) => (
          <React.Fragment key={step}>
            <div className="flex items-center gap-2 text-[12px] font-semibold">
              <span
                className={`w-6 h-6 rounded-full inline-flex items-center justify-center tabular-nums shrink-0 ${
                  createdDocId && idx <= 2
                    ? 'bg-[#08482D] text-white'
                    : idx === 0
                    ? 'bg-[#DAE7C7] text-[#08482D]'
                    : 'bg-[#F2F6EC] text-[#5E5E61]'
                }`}
              >
                {idx + 1}
              </span>
              <span className="text-[#101410]">{step}</span>
            </div>
            {idx < WORKFLOW_STEPS.length - 1 && (
              <ArrowRight className="w-3.5 h-3.5 text-[#9AA396] hidden md:block shrink-0" />
            )}
          </React.Fragment>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Left: Uploader & Metadata Form */}
        <form
          onSubmit={handleSubmit((vals) => simulateProcessingAndSubmit(vals, false))}
          className="lg:col-span-8 min-w-0 bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-6 space-y-5"
          noValidate
        >
          <FileUploader
            selectedFile={selectedFile}
            onSelectFile={handleFileChange}
            existingFileNames={documents.map((d) => d.fileName)}
          />

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              fullWidth
              size="small"
              label="Document Name"
              placeholder="e.g. Parental_Leave_Policy_2027.pdf"
              {...register('name')}
              error={Boolean(errors.name)}
              helperText={errors.name?.message}
            />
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
              {DOCUMENT_CATEGORIES.map((c) => (
                <MenuItem key={c} value={c}>
                  {c}
                </MenuItem>
              ))}
            </TextField>
          </div>

          <TextField
            fullWidth
            multiline
            minRows={3}
            size="small"
            label="Description"
            placeholder="Summarize what this policy covers and key changes in this revision..."
            {...register('description')}
            error={Boolean(errors.description)}
            helperText={errors.description?.message}
          />

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <TextField
              fullWidth
              size="small"
              label="Version"
              placeholder="1.0"
              {...register('version')}
              error={Boolean(errors.version)}
              helperText={errors.version?.message}
            />
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Effective Date"
              slotProps={{ inputLabel: { shrink: true } }}
              {...register('effectiveDate')}
              error={Boolean(errors.effectiveDate)}
              helperText={errors.effectiveDate?.message}
            />
            <TextField
              fullWidth
              size="small"
              type="date"
              label="Expiry Date (Optional)"
              slotProps={{ inputLabel: { shrink: true } }}
              {...register('expiryDate')}
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <TextField
              select
              fullWidth
              size="small"
              label="Access Scope"
              defaultValue="All Employees"
              {...register('accessScope')}
            >
              {(['All Employees', 'Full-Time Only', 'People Managers', 'HR Only'] as const).map(
                (scope) => (
                  <MenuItem key={scope} value={scope}>
                    {scope}
                  </MenuItem>
                )
              )}
            </TextField>

            <TextField
              fullWidth
              size="small"
              label="Tags (comma-separated)"
              placeholder="leave, parental, benefits"
              {...register('tags')}
            />
          </div>

          {uploadProgress > 0 && (
            <div className="pt-1">
              <div className="flex items-center justify-between text-[12px] font-medium text-[#08482D] mb-1 tabular-nums">
                <span className="inline-flex items-center gap-2">
                  {isSimulating && <Loader size="sm" />}
                  <span>
                    {isSimulating ? 'Running simulated ingestion pipeline…' : 'Pipeline finished'}
                  </span>
                </span>
                <span>{uploadProgress}%</span>
              </div>
              <LinearProgress
                variant="determinate"
                value={uploadProgress}
                sx={{
                  height: 7,
                  borderRadius: 99,
                  backgroundColor: '#EAF2DF',
                  '& .MuiLinearProgress-bar': { backgroundColor: '#08482D' },
                }}
              />
            </div>
          )}

          <div className="flex flex-col-reverse sm:flex-row sm:flex-wrap items-stretch sm:items-center justify-between gap-2.5 pt-3 border-t border-[#EDF1E9]">
            <Button
              variant="outlined"
              disabled={isSimulating}
              onClick={handleSubmit((vals) => simulateProcessingAndSubmit(vals, true))}
              className="w-full sm:w-auto"
            >
              Save as Draft
            </Button>
            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
              {createdDocId && (
                <Button
                  variant="outlined"
                  onClick={() => navigate('/admin/approvals', { state: { docId: createdDocId } })}
                  className="w-full sm:w-auto"
                >
                  Open Approval Queue
                </Button>
              )}
              <Button
                type="submit"
                variant="contained"
                disabled={isSimulating}
                className="w-full sm:w-auto"
              >
                {isSimulating ? 'Processing…' : 'Process & Submit for Approval'}
              </Button>
            </div>
          </div>
        </form>

        {/* Right: Simulated Processing & Governance Guardrail */}
        <aside className="lg:col-span-4 min-w-0 space-y-4">
          <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5">
            <h2 className="font-display font-bold text-heading-sm text-[#101410] mb-1">
              Processing Pipeline
            </h2>
            <p className="text-[13px] text-[#5E5E61] mb-4">
              Simulated RAG ingestion stages (ready for FastAPI worker hooks).
            </p>

            <div className="space-y-2.5">
              {[
                { label: '1. Text Extraction', status: pipelineState.textExtraction },
                { label: '2. Semantic Chunking', status: pipelineState.chunking },
                { label: '3. Embedding Generation', status: pipelineState.embedding },
                { label: '4. Staging Vector Index', status: pipelineState.vectorIndexing },
              ].map((item) => (
                <div
                  key={item.label}
                  className="p-3 rounded-[10px] bg-[#FAFBF7] border border-[#E3E9DD] flex items-center justify-between gap-2"
                >
                  <span className="text-[13px] font-medium text-[#101410]">
                    {item.label}
                  </span>
                  <StatusBadge status={item.status} />
                </div>
              ))}
            </div>
          </div>

          <div className="bg-[#EAF2DF] border border-[#CFE0B9] rounded-[14px] p-4 sm:p-5">
            <div className="flex items-center gap-2 text-[#08482D] font-semibold text-sm mb-2">
              <Lock className="w-4 h-4 shrink-0" />
              <span>Pre-Approval Search Isolation</span>
            </div>
            <p className="text-[13px] text-[#1E3B2B] leading-relaxed">
              Uploaded documents are indexed into staging only and{' '}
              <strong>never become searchable by employees</strong> until an authorized HR reviewer
              approves and publishes them in the Approval Queue.
            </p>
            {createdDocId && (
              <div className="mt-3 pt-3 border-t border-[#CFE0B9] flex items-center gap-2 text-[13px] font-semibold text-[#08482D]">
                <CheckCircle2 className="w-4 h-4 shrink-0" />
                <span>Document queued securely for review</span>
              </div>
            )}
          </div>

          <div className="bg-white border border-[#E3E9DD] rounded-[14px] p-4 sm:p-5 flex items-start gap-3">
            <ShieldCheck className="w-5 h-5 text-[#08482D] shrink-0 mt-0.5" />
            <p className="text-[12.5px] text-[#5E5E61] leading-relaxed break-anywhere">
              Tip: Select any local <code>.pdf</code>, <code>.docx</code>, or <code>.txt</code>{' '}
              file—or test duplicate warnings by uploading a file named{' '}
              <strong>Leave_Policy_2026.pdf</strong>.
            </p>
          </div>
        </aside>
      </div>
    </div>
  );
};
