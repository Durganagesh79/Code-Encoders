import React from 'react';
import { Info } from 'lucide-react';
import { CompletenessSummary } from '../../types/analysis';
import { Card } from '../ui/Card';
import { Badge } from '../ui/Badge';
import { Tooltip } from '../ui/Tooltip';

export const CompletenessCard: React.FC<{ completeness: CompletenessSummary }> = ({
  completeness,
}) => {
  const radius = 36;
  const circumference = 2 * Math.PI * radius;
  const clamped = Math.max(0, Math.min(100, completeness.score));
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <Card>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          {/* Circular Progress Ring */}
          <div className="relative flex h-24 w-24 shrink-0 items-center justify-center">
            <svg className="h-24 w-24 -rotate-90" viewBox="0 0 88 88" aria-hidden="true">
              <defs>
                <linearGradient id="briefreadyRing" x1="0%" y1="0%" x2="100%" y2="100%">
                  <stop offset="0%" stopColor="#8B5CF6" />
                  <stop offset="100%" stopColor="#36CFA3" />
                </linearGradient>
              </defs>
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                strokeWidth="7"
                className="stroke-[#E8E3EE] dark:stroke-[#2C2944]"
              />
              <circle
                cx="44"
                cy="44"
                r={radius}
                fill="none"
                stroke="url(#briefreadyRing)"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={offset}
                className="transition-all duration-500"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="tabular-nums font-display text-xl font-extrabold text-[#17152D] dark:text-white">
                {completeness.score}%
              </span>
              <span className="font-mono text-[9px] uppercase tracking-wider text-[#858095]">
                Defined
              </span>
            </div>
          </div>

          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-[#17152D] dark:text-[#F4F1FB]">
                Scope Completeness Indicator
              </h3>
              <Tooltip content={completeness.explanation}>
                <Info className="h-4 w-4 text-[#858095]" />
              </Tooltip>
            </div>
            <p className="mt-1 max-w-xl text-xs leading-relaxed text-[#858095] dark:text-[#9E99B5]">
              {completeness.explanation}
            </p>
            <div className="mt-2">
              <Badge tone={completeness.unresolved_high_priority > 0 ? 'coral' : 'confirmed'}>
                {completeness.unresolved_high_priority} unresolved high-priority decisions
              </Badge>
            </div>
          </div>
        </div>
      </div>

      <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
        {completeness.categories.map((cat) => (
          <div
            key={cat.category}
            className="rounded-xl border border-[#E8E3EE] bg-[#FAF8F4] p-3.5 dark:border-[#2C2944] dark:bg-[#11101E]"
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                {cat.label}
              </span>
              {cat.applicable ? (
                <span className="tabular-nums font-mono text-xs font-bold text-[#8B5CF6]">
                  {cat.score}%
                </span>
              ) : (
                <Badge tone="neutral">N/A</Badge>
              )}
            </div>
            {cat.applicable ? (
              <>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-[#E8E3EE] dark:bg-[#2C2944]">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#36CFA3] transition-all duration-300"
                    style={{ width: `${cat.score}%` }}
                  />
                </div>
                <div className="mt-1.5 font-mono text-[10px] text-[#858095]">
                  {cat.confirmed_count} conf · {cat.unclear_count} unc · {cat.missing_count} mis
                </div>
              </>
            ) : (
              <p className="mt-2 text-[11px] text-[#858095]">Not applicable to this project</p>
            )}
          </div>
        ))}
      </div>
    </Card>
  );
};
