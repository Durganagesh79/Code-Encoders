import React, { useState } from 'react';
import { ChevronDown, ChevronUp, Quote, ShieldAlert, ShieldCheck } from 'lucide-react';
import { RequirementItem } from '../../types/analysis';
import { Badge } from '../ui/Badge';

interface RequirementCardProps {
  requirement: RequirementItem;
  selected: boolean;
  onSelect: () => void;
}

export const RequirementCard: React.FC<RequirementCardProps> = ({
  requirement,
  selected,
  onSelect,
}) => {
  const [expanded, setExpanded] = useState(selected);

  return (
    <div
      onClick={() => {
        onSelect();
        setExpanded((prev) => (selected ? !prev : true));
      }}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect();
          setExpanded(true);
        }
      }}
      className={`cursor-pointer rounded-card border p-4 transition-all duration-150 ${
        selected
          ? 'border-[#8B5CF6] bg-[#8B5CF6]/6 shadow-[0_0_0_2px_rgba(139,92,246,0.16)] dark:bg-[#8B5CF6]/12'
          : 'border-[#E8E3EE] bg-white hover:border-[#D4CBE0] dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:hover:border-[#3E3960]'
      }`}
    >
      <div className="flex flex-wrap items-start justify-between gap-2">
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-mono text-[11px] font-medium text-[#858095]">
              {requirement.id}
            </span>
            <Badge tone={requirement.status} showIcon>
              {requirement.status}
            </Badge>
            <Badge tone="neutral">{requirement.category}</Badge>
            <Badge tone={requirement.priority}>{requirement.priority} priority</Badge>
            {requirement.needs_review && (
              <Badge tone="high">
                <ShieldAlert className="mr-1 h-3 w-3" />
                Needs Review
              </Badge>
            )}
          </div>
          <h4 className="mt-2.5 text-sm font-semibold text-[#211E31] dark:text-[#F4F1FB]">
            {requirement.item}
          </h4>
        </div>

        <button
          type="button"
          aria-label="Toggle requirement details"
          className="rounded-lg p-1 text-[#858095] hover:bg-[#F4F0E8] dark:hover:bg-[#25223B]"
          onClick={(e) => {
            e.stopPropagation();
            setExpanded((v) => !v);
          }}
        >
          {expanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
        </button>
      </div>

      {expanded && (
        <div className="mt-3 space-y-2.5 border-t border-[#E8E3EE] pt-3 text-xs dark:border-[#2C2944]">
          <p className="leading-relaxed text-[#5C576F] dark:text-[#B9B3CE]">
            {requirement.explanation}
          </p>

          {requirement.status !== 'missing' ? (
            <div className="rounded-xl border border-[#E8E3EE] bg-[#FAF8F4] p-3 dark:border-[#2C2944] dark:bg-[#11101E]">
              <div className="flex items-center justify-between gap-2 text-[11px] font-medium text-[#858095]">
                <span className="inline-flex items-center gap-1.5">
                  <Quote className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  Source Evidence
                </span>
                {requirement.evidence_verified ? (
                  <span className="inline-flex items-center gap-1 text-[#169C77] dark:text-[#5BE3BC]">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Exact quote verified
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 text-[#C83E4A] dark:text-[#F58E96]">
                    <ShieldAlert className="h-3.5 w-3.5" />
                    Quote unverified — verify manually
                  </span>
                )}
              </div>
              <p className="mt-1.5 font-medium italic text-[#211E31] dark:text-[#F4F1FB]">
                {requirement.evidence ? `"${requirement.evidence}"` : 'No verified source quote.'}
              </p>
            </div>
          ) : (
            <div className="rounded-xl border border-[#F06B75]/30 bg-[#F06B75]/8 p-3 text-[11px] text-[#C83E4A] dark:text-[#F58E96]">
              Evidence: None — this decision was not specified in the original request.
            </div>
          )}
        </div>
      )}
    </div>
  );
};
