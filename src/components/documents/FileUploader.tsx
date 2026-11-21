import React, { useRef, useState } from 'react';
import { AlertTriangle, FileText, UploadCloud, X } from 'lucide-react';

export interface SelectedUploadFile {
  name: string;
  sizeBytes: number;
  sizeLabel: string;
  extension: 'PDF' | 'DOCX' | 'TXT';
}

interface FileUploaderProps {
  selectedFile: SelectedUploadFile | null;
  onSelectFile: (file: SelectedUploadFile | null) => void;
  existingFileNames?: string[];
  accept?: string;
}

const ALLOWED_EXTS = ['PDF', 'DOCX', 'TXT'] as const;
const MAX_SIZE_BYTES = 15 * 1024 * 1024; // 15 MB

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(0)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  selectedFile,
  onSelectFile,
  existingFileNames = [],
  accept = '.pdf,.docx,.txt',
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isDuplicate =
    selectedFile &&
    existingFileNames.some((n) => n.toLowerCase() === selectedFile.name.toLowerCase());

  const processRawFile = (file: File) => {
    setError(null);
    const ext = file.name.split('.').pop()?.toUpperCase() || '';
    if (!ALLOWED_EXTS.includes(ext as (typeof ALLOWED_EXTS)[number])) {
      setError('Unsupported file format. Please upload a PDF, DOCX, or TXT document.');
      return;
    }
    if (file.size > MAX_SIZE_BYTES) {
      setError('File exceeds the 15 MB maximum upload size.');
      return;
    }
    onSelectFile({
      name: file.name,
      sizeBytes: file.size,
      sizeLabel: formatSize(file.size),
      extension: ext as 'PDF' | 'DOCX' | 'TXT',
    });
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) processRawFile(file);
  };

  return (
    <div>
      <input
        ref={inputRef}
        type="file"
        accept={accept}
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) processRawFile(f);
          e.target.value = '';
        }}
      />

      {!selectedFile ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragging(true);
          }}
          onDragLeave={() => setDragging(false)}
          onDrop={handleDrop}
          onClick={() => inputRef.current?.click()}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') {
              e.preventDefault();
              inputRef.current?.click();
            }
          }}
          className={`border-2 border-dashed rounded-[14px] p-5 sm:p-8 text-center cursor-pointer transition-colors ${
            dragging
              ? 'border-[#08482D] bg-[#EAF2DF]'
              : 'border-[#CFD9C6] bg-[#FAFBF7] hover:border-[#08482D] hover:bg-[#F3F8EB]'
          }`}
        >
          <div className="w-11 h-11 sm:w-12 sm:h-12 rounded-2xl bg-[#DAE7C7] text-[#08482D] mx-auto flex items-center justify-center mb-3">
            <UploadCloud className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <p className="text-[14px] sm:text-[15px] font-semibold text-[#101410]">
            Drop your HR policy document here, or <span className="text-[#08482D] underline">browse files</span>
          </p>
          <p className="text-[12.5px] sm:text-[13px] text-[#5E5E61] mt-1">
            Supports PDF, DOCX, and TXT up to 15 MB
          </p>
        </div>
      ) : (
        <div className="border border-[#D4E2C2] bg-[#F7FAF2] rounded-[14px] p-3.5 sm:p-4 flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-xl bg-[#DAE7C7] text-[#08482D] flex items-center justify-center shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <p className="text-[14px] font-semibold text-[#101410] truncate">
                {selectedFile.name}
              </p>
              <p className="text-[12.5px] text-[#5E5E61] tabular-nums">
                {selectedFile.extension} · {selectedFile.sizeLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={() => onSelectFile(null)}
            aria-label="Remove selected file"
            className="w-9 h-9 rounded-full flex items-center justify-center text-[#5E5E61] hover:bg-white hover:text-[#C74646] transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {error && (
        <p className="mt-2.5 text-[13px] text-[#C74646] flex items-center gap-1.5">
          <AlertTriangle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </p>
      )}

      {isDuplicate && (
        <div className="mt-2.5 rounded-[11px] border border-[#F2DFB5] bg-[#FDF4E3] px-3.5 py-2.5 text-[13px] text-[#8F6214] flex items-start gap-2 break-anywhere">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-[#C58A24]" />
          <span>
            A document named <strong>{selectedFile?.name}</strong> already exists in the Knowledge Base. Increment the version number below if this is a policy revision.
          </span>
        </div>
      )}
    </div>
  );
};
