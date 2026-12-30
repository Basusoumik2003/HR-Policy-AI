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
          <span className="text-sm font-semibold text-[#101410] truncate">
            {document.name}
          </span>
          <span className="text-xs text-[#6F7570] tabular-nums shrink-0">
            v{document.version}
          </span>
        </div>
        <StatusBadge status={document.status} />
      </div>

      {document.samplePages.length > 1 && (
        <div className="px-4 py-2.5 bg-[#F5F8EF] border-b border-[#E3E9DD] flex items-center gap-1.5 overflow-x-auto no-scrollbar">
          {document.samplePages.map((pg, idx) => (
            <button
              key={pg.pageNumber}
              type="button"
              onClick={() => setPageIdx(idx)}
              className={`h-8 px-3 rounded-full text-xs font-medium transition-colors duration-150 whitespace-nowrap ${
                idx === pageIdx
                  ? 'bg-[#08482D] text-white'
                  : 'bg-white border border-[#E3E9DD] text-[#5E5E61] hover:border-[#CFD9C6] hover:text-[#101410]'
              }`}
            >
              Page {pg.pageNumber} · {pg.section}
            </button>
          ))}
        </div>
      )}

      <div className="p-4 sm:p-6 bg-[#FAFBF7] flex-1">
        <div className="bg-white border border-[#E3E9DD] rounded-[12px] p-4 sm:p-6 max-w-2xl mx-auto">
          <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F7570] pb-3 mb-4 border-b border-[#EDF1E9]">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#08482D]">
              <BookOpen className="w-3.5 h-3.5 shrink-0" />
              <span>{activePage?.section || 'Policy Excerpt'}</span>
            </span>
            <span className="tabular-nums">Page {activePage?.pageNumber ?? 1}</span>
          </div>

          <p className="text-sm text-[#101410] leading-[1.7] whitespace-pre-line break-anywhere">
            {activePage?.content || document.description}
          </p>

          <div className="mt-6 pt-3 border-t border-[#EDF1E9] flex flex-wrap items-center justify-between gap-2 text-xs text-[#6F7570]">
            <span>Illustrative Mock Policy Preview · {document.category}</span>
            <span className="tabular-nums">Effective {document.effectiveDate}</span>
          </div>
        </div>
      </div>
    </div>
  );
};
