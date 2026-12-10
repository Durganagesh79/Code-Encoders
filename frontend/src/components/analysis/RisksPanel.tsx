import React from 'react';
import { ShieldAlert } from 'lucide-react';
import { ScopeRisk } from '../../types/analysis';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

export const RisksPanel: React.FC<{ risks: ScopeRisk[] }> = ({ risks }) => {
  const highCount = risks.filter((r) => r.severity === 'high').length;
  const medCount = risks.filter((r) => r.severity === 'medium').length;
  const lowCount = risks.filter((r) => r.severity === 'low').length;

  return (
    <div className="space-y-3">
      {/* Compact Risk Summary */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#E8E3EE] bg-[#FAF8F4] p-3.5 text-xs text-[#858095] dark:border-[#2C2944] dark:bg-[#11101E] dark:text-[#9E99B5]">
        <span>
          Potential project scope risks identified from unresolved or ambiguous decisions.
        </span>
        <div className="flex flex-wrap gap-1.5">
          <Badge tone="high">{highCount} High</Badge>
          <Badge tone="medium">{medCount} Medium</Badge>
          <Badge tone="low">{lowCount} Low</Badge>
        </div>
      </div>

      {risks.length === 0 ? (
        <Card>
          <p className="text-sm text-[#858095]">No potential scope risks flagged.</p>
        </Card>
      ) : (
        risks.map((risk) => {
          const iconColor =
            risk.severity === 'high'
              ? 'text-[#F06B75]'
              : risk.severity === 'medium'
                ? 'text-[#F5B84B]'
                : 'text-[#36CFA3]';

          return (
            <Card key={risk.id} padding="sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <ShieldAlert className={`h-4 w-4 shrink-0 ${iconColor}`} />
                  <h4 className="text-sm font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                    {risk.title}
                  </h4>
                  {risk.related_requirement && (
                    <Badge tone="violet">{risk.related_requirement}</Badge>
                  )}
                </div>
                <Badge tone={risk.severity}>{risk.severity} severity</Badge>
              </div>

              <p className="mt-2 text-xs text-[#5C576F] dark:text-[#B9B3CE]">
                {risk.explanation}
              </p>

              <div className="mt-3 grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-2">
                <div className="rounded-xl border border-[#F06B75]/25 bg-[#F06B75]/8 p-3">
                  <span className="font-semibold text-[#C83E4A] dark:text-[#F58E96]">
                    Potential impact:{' '}
                  </span>
                  <span className="text-[#211E31] dark:text-[#F4F1FB]">
                    {risk.potential_impact}
                  </span>
                </div>
                <div className="rounded-xl border border-[#36CFA3]/25 bg-[#36CFA3]/8 p-3">
                  <span className="font-semibold text-[#169C77] dark:text-[#5BE3BC]">
                    Suggested mitigation:{' '}
                  </span>
                  <span className="text-[#211E31] dark:text-[#F4F1FB]">
                    {risk.suggested_mitigation}
                  </span>
                </div>
              </div>
            </Card>
          );
        })
      )}
    </div>
  );
};
