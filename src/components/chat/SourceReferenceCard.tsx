import React, { useState } from 'react';
import { ChevronDown, ChevronUp, ExternalLink, FileText } from 'lucide-react';
import { SourceCitation } from '../../types';

interface SourceReferenceCardProps {
  source: SourceCitation;
  onViewSource: (source: SourceCitation) => void;
}

export const SourceReferenceCard: React.FC<SourceReferenceCardProps> = ({
  source,
  onViewSource,
}) => {
  const [expanded, setExpanded] = useState(false);

  return (
    <div className="mt-3 rounded-[12px] border border-[#DCE6D2] bg-[#F7FAF2] p-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-[#DAE7C7] text-[#08482D] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <FileText className="w-3.5 h-3.5" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#101410] break-anywhere">
              {source.documentName}
            </p>
            <p className="text-[11.5px] text-[#5E5E61] tabular-nums break-anywhere">
              Version {source.version} · Page {source.page} · {source.section}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-[12px] font-medium text-[#5E5E61] hover:text-[#08482D] hover:bg-[#EAF2DF] transition-colors"
          >
            <span>{expanded ? 'Hide excerpt' : 'Excerpt'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onViewSource(source)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-[12px] font-medium bg-[#08482D] text-white hover:bg-[#0A5B39] transition-colors"
          >
            <span>View Source</span>
            <ExternalLink className="w-3 h-3" />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-2.5 pt-2.5 border-t border-[#DCE6D2] text-[12.5px] text-[#3E443E] leading-relaxed italic break-anywhere">
          “{source.excerpt}”
        </div>
      )}
    </div>
  );
};
