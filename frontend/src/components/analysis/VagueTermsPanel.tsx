import React, { useEffect, useState } from 'react';
import { AlertTriangle, MessageCircleQuestion, Sparkles } from 'lucide-react';
import { VagueTerm } from '../../types/analysis';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';

interface VagueTermsPanelProps {
  terms: VagueTerm[];
  onHighlightEvidence?: (evidence: string) => void;
}

export const VagueTermsPanel: React.FC<VagueTermsPanelProps> = ({
  terms,
  onHighlightEvidence,
}) => {
  const [activeId, setActiveId] = useState<string | null>(terms[0]?.id ?? null);

  useEffect(() => {
    setActiveId(terms[0]?.id ?? null);
  }, [terms]);

  if (!terms.length) {
    return (
      <Card>
        <p className="text-sm text-[#858095]">
          No subjective or ambiguous phrasing was detected in the original request.
        </p>
      </Card>
    );
  }

  const activeTerm = terms.find((t) => t.id === activeId) ?? terms[0];

  return (
    <div className="space-y-4">
      {/* Interactive Vocabulary Chips */}
      <Card padding="sm">
        <div className="mb-2.5 flex items-center justify-between gap-2">
          <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#858095]">
            Detected Ambiguous Vocabulary ({terms.length})
          </span>
          <span className="text-[11px] text-[#858095]">Click a chip to inspect</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {terms.map((term) => {
            const isActive = term.id === activeTerm.id;
            return (
              <button
                key={term.id}
                type="button"
                onClick={() => {
                  setActiveId(term.id);
                  onHighlightEvidence?.(term.evidence);
                }}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-semibold transition-all ${
                  isActive
                    ? 'border-[#F5B84B] bg-[#F5B84B]/20 text-[#96620C] shadow-sm dark:text-[#F7C972]'
                    : 'border-[#F97366]/30 bg-[#F97366]/8 text-[#C94538] hover:bg-[#F97366]/15 dark:text-[#FCA299]'
                }`}
              >
                <AlertTriangle className="h-3.5 w-3.5 shrink-0" />
                &ldquo;{term.term}&rdquo;
              </button>
            );
          })}
        </div>
      </Card>

      {/* Active Term Inspection Card */}
      {activeTerm && (
        <Card padding="md" className="border-l-4 border-l-[#F5B84B]">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-[#F5B84B]" />
              <span className="text-base font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                &ldquo;{activeTerm.term}&rdquo;
              </span>
              <Badge tone="unclear">Vague wording</Badge>
            </div>
            {onHighlightEvidence && (
              <button
                type="button"
                onClick={() => onHighlightEvidence(activeTerm.evidence)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-[#8B5CF6] hover:underline"
              >
                <Sparkles className="h-3.5 w-3.5" />
                Highlight in request
              </button>
            )}
          </div>

          <div className="mt-3 rounded-xl border border-[#E8E3EE] bg-[#FAF8F4] px-3 py-2 text-xs dark:border-[#2C2944] dark:bg-[#11101E]">
            <span className="font-mono text-[10px] uppercase tracking-wider text-[#858095]">
              Original Phrase
            </span>
            <p className="mt-0.5 font-medium italic text-[#211E31] dark:text-[#F4F1FB]">
              &ldquo;{activeTerm.evidence}&rdquo;
            </p>
          </div>

          <div className="mt-3 grid grid-cols-1 gap-3 text-xs sm:grid-cols-2">
            <div className="rounded-xl bg-[#FAF8F4] p-3 dark:bg-[#11101E]">
              <span className="font-semibold text-[#858095]">Why it is ambiguous:</span>
              <p className="mt-1 leading-relaxed text-[#211E31] dark:text-[#F4F1FB]">
                {activeTerm.why_vague}
              </p>
            </div>
            <div className="rounded-xl bg-[#FAF8F4] p-3 dark:bg-[#11101E]">
              <span className="font-semibold text-[#858095]">Decision needed:</span>
              <p className="mt-1 leading-relaxed text-[#211E31] dark:text-[#F4F1FB]">
                {activeTerm.decision_needed}
              </p>
            </div>
          </div>

          <div className="mt-3 flex items-start gap-2.5 rounded-xl border border-[#F5B84B]/35 bg-[#F5B84B]/10 p-3 text-xs">
            <MessageCircleQuestion className="mt-0.5 h-4 w-4 shrink-0 text-[#F5B84B]" />
            <div>
              <span className="font-semibold text-[#96620C] dark:text-[#F7C972]">
                Suggested clarification question:{' '}
              </span>
              <span className="text-[#211E31] dark:text-[#F4F1FB]">
                {activeTerm.suggested_question}
              </span>
            </div>
          </div>
        </Card>
      )}
    </div>
  );
};
