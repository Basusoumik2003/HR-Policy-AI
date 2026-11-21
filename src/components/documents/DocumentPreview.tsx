import React, { useState } from 'react';
import { BookOpen, FileText } from 'lucide-react';
import { HRDocument } from '../../types';
import { StatusBadge } from '../common/StatusBadge';

interface DocumentPreviewProps {
  document: HRDocument;
  highlightPage?: number;
}

export const DocumentPreview: React.FC<DocumentPreviewProps> = ({
  document,
  highlightPage,
}) => {
  const initialIndex = highlightPage
    ? Math.max(
        0,
        document.samplePages.findIndex((p) => p.pageNumber === highlightPage)
      )
    : 0;
  const [pageIdx, setPageIdx] = useState(initialIndex);

  const activePage = document.samplePages[pageIdx] || document.samplePages[0];

  return (
    <div className="bg-white border border-[#E3E9DD] rounded-[14px] overflow-hidden flex flex-col">
      <div className="px-4 py-3 bg-[#FAFBF7] border-b border-[#E3E9DD] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2 min-w-0">
          <FileText className="w-4 h-4 text-[#08482D] shrink-0" />
          <span className="text-[13.5px] font-semibold text-[#101410] truncate">
            {document.name}
          </span>
          <span className="text-[12px] text-[#5E5E61] tabular-nums shrink-0">
            v{document.version}
          </span>
        </div>
        <StatusBadge status={document.status} />
      </div>

      {document.samplePages.length > 1 && (
        <div className="px-4 py-2 bg-[#F5F8EF] border-b border-[#E3E9DD] flex items-center gap-1.5 overflow-x-auto">
          {document.samplePages.map((pg, idx) => (
            <button
              key={pg.pageNumber}
              type="button"
              onClick={() => setPageIdx(idx)}
              className={`px-3 py-1 rounded-full text-[12px] font-medium transition-colors whitespace-nowrap ${
                idx === pageIdx
                  ? 'bg-[#08482D] text-white'
                  : 'bg-white border border-[#E3E9DD] text-[#5E5E61] hover:text-[#101410]'
              }`}
            >
              Page {pg.pageNumber} · {pg.section}
            </button>
          ))}
        </div>
      )}

      <div className="p-3.5 sm:p-6 bg-[#FAFBF7] flex-1">
        <div className="bg-white border border-[#E3E9DD] rounded-[12px] p-4 sm:p-6 max-w-2xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 text-[12px] text-[#5E5E61] pb-3 mb-4 border-b border-[#EFF3EB]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#08482D]">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{activePage?.section || 'Policy Excerpt'}</span>
            </span>
            <span className="tabular-nums">Page {activePage?.pageNumber ?? 1}</span>
          </div>

          <p className="text-[14px] sm:text-[14.5px] text-[#101410] leading-[1.75] whitespace-pre-line break-anywhere">
            {activePage?.content || document.description}
          </p>

          <div className="mt-6 pt-3 border-t border-[#EFF3EB] flex flex-wrap items-center justify-between gap-2 text-[11.5px] text-[#5E5E61]">
            <span>Illustrative Mock Policy Preview · {document.category}</span>
            <span className="tabular-nums">Effective {document.effectiveDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
