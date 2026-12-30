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
    <div className="mt-3 rounded-[12px] border border-[#E3E9DD] bg-[#FAFBF7] p-3">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
        <div className="flex items-start sm:items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-[9px] bg-[#EAF2DF] text-[#08482D] flex items-center justify-center shrink-0 mt-0.5 sm:mt-0">
            <FileText className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <p className="text-[13px] font-semibold text-[#101410] break-anywhere">
              {source.documentName}
            </p>
            <p className="text-xs text-[#6F7570] tabular-nums break-anywhere">
              Version {source.version} · Page {source.page} · {source.section}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 flex-wrap shrink-0">
          <button
            type="button"
            onClick={() => setExpanded((v) => !v)}
            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-full text-xs font-medium text-[#5E5E61] hover:text-[#08482D] hover:bg-[#EAF2DF] transition-colors duration-150"
          >
            <span>{expanded ? 'Hide excerpt' : 'Excerpt'}</span>
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>
          <button
            type="button"
            onClick={() => onViewSource(source)}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full text-xs font-medium bg-[#08482D] text-white hover:bg-[#0A5B39] transition-colors duration-150"
          >
            <span>View Source</span>
            <ExternalLink className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {expanded && (
        <div className="mt-2.5 pt-2.5 border-t border-[#EDF1E9] text-[13px] text-[#5E5E61] leading-relaxed italic break-anywhere">
          “{source.excerpt}”
        </div>
      )}
    </div>
  );
};
