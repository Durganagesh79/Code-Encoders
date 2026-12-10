import React from 'react';
import { Quote, X } from 'lucide-react';
import { RequirementItem } from '../../types/analysis';

interface EvidenceHighlighterProps {
  originalRequest: string;
  selectedRequirement: RequirementItem | null;
  selectedEvidenceOverride?: string | null;
  onClearOverride?: () => void;
}

export const EvidenceHighlighter: React.FC<EvidenceHighlighterProps> = ({
  originalRequest,
  selectedRequirement,
  selectedEvidenceOverride,
  onClearOverride,
}) => {
  const activeQuote = selectedEvidenceOverride ?? selectedRequirement?.evidence ?? null;
  const hasMatch = Boolean(activeQuote && originalRequest.includes(activeQuote));

  if (!hasMatch || !activeQuote) {
    return (
      <div className="whitespace-pre-wrap rounded-input border border-[#E8E3EE] bg-[#FAF8F4] p-4 text-sm leading-relaxed text-[#211E31] dark:border-[#2C2944] dark:bg-[#11101E] dark:text-[#F4F1FB]">
        {originalRequest}
      </div>
    );
  }

  const index = originalRequest.indexOf(activeQuote);
  const before = originalRequest.slice(0, index);
  const match = originalRequest.slice(index, index + activeQuote.length);
  const after = originalRequest.slice(index + activeQuote.length);

  const highlightStyle = selectedEvidenceOverride
    ? 'bg-[#F5B84B]/35 text-[#211E31] ring-2 ring-[#F5B84B]/70 dark:bg-[#F5B84B]/30 dark:text-[#F4F1FB]'
    : selectedRequirement?.status === 'confirmed'
      ? 'bg-[#36CFA3]/30 text-[#17152D] ring-2 ring-[#36CFA3]/70 dark:bg-[#36CFA3]/25 dark:text-[#F4F1FB]'
      : 'bg-[#F5B84B]/35 text-[#211E31] ring-2 ring-[#F5B84B]/70 dark:bg-[#F5B84B]/30 dark:text-[#F4F1FB]';

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between gap-2 rounded-xl border border-[#8B5CF6]/20 bg-[#8B5CF6]/8 px-3 py-1.5 text-[11px] text-[#6D28D9] dark:text-[#C4B5FD]">
        <span className="inline-flex min-w-0 items-center gap-1.5 truncate">
          <Quote className="h-3 w-3 shrink-0 text-[#8B5CF6]" />
          <span className="truncate">
            Source match: <strong className="font-semibold">&ldquo;{match}&rdquo;</strong>
          </span>
        </span>
        {selectedEvidenceOverride && onClearOverride && (
          <button
            type="button"
            onClick={onClearOverride}
            className="inline-flex shrink-0 items-center gap-0.5 rounded-md px-1.5 py-0.5 font-medium hover:bg-[#8B5CF6]/15"
          >
            <X className="h-3 w-3" />
            Reset
          </button>
        )}
      </div>

      <div className="whitespace-pre-wrap rounded-input border border-[#E8E3EE] bg-[#FAF8F4] p-4 text-sm leading-relaxed text-[#211E31] dark:border-[#2C2944] dark:bg-[#11101E] dark:text-[#F4F1FB]">
        <span>{before}</span>
        <mark className={`rounded px-1.5 py-0.5 font-medium transition-colors ${highlightStyle}`}>
          {match}
        </mark>
        <span>{after}</span>
      </div>
    </div>
  );
};
