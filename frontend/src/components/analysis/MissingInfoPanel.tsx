import React from 'react';
import {
  HelpCircle,
  Layers,
  Cpu,
  Palette,
  FileText,
  Calendar,
  Wrench,
  Users,
  CheckSquare,
} from 'lucide-react';
import { MissingInfoItem, RequirementCategory } from '../../types/analysis';
import { Badge } from '../ui/Badge';
import { Card } from '../ui/Card';

const CATEGORY_META: Record<
  RequirementCategory,
  { label: string; icon: React.ComponentType<{ className?: string }> }
> = {
  scope: { label: 'Scope & Budget', icon: Layers },
  functionality: { label: 'Functionality', icon: Cpu },
  design: { label: 'Design', icon: Palette },
  content: { label: 'Content', icon: FileText },
  timeline: { label: 'Timeline', icon: Calendar },
  technical: { label: 'Technical', icon: Wrench },
  responsibility: { label: 'Responsibilities', icon: Users },
  acceptance: { label: 'Acceptance Criteria', icon: CheckSquare },
  deliverable: { label: 'Deliverables', icon: Layers },
};

export const MissingInfoPanel: React.FC<{ items: MissingInfoItem[] }> = ({ items }) => {
  if (!items.length) {
    return (
      <Card>
        <p className="text-sm text-[#858095]">
          No applicable missing decisions were flagged for this request.
        </p>
      </Card>
    );
  }

  // Group items by category cleanly
  const grouped = items.reduce<Record<string, MissingInfoItem[]>>((acc, item) => {
    const key = item.category;
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <div className="space-y-4">
      <div className="rounded-xl border border-[#F06B75]/30 bg-[#F06B75]/8 px-3.5 py-2.5 text-xs text-[#C83E4A] dark:text-[#F58E96]">
        <strong>Not Agreed Scope:</strong> Missing decisions below were never provided by the
        client and must not be treated as confirmed requirements.
      </div>

      {Object.entries(grouped).map(([catKey, catItems]) => {
        const meta = CATEGORY_META[catKey as RequirementCategory] ?? {
          label: catKey,
          icon: HelpCircle,
        };
        const Icon = meta.icon;
        return (
          <Card key={catKey} padding="sm">
            <div className="mb-3 flex items-center justify-between gap-2 border-b border-[#E8E3EE] pb-2.5 dark:border-[#2C2944]">
              <div className="flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#F06B75]/12 text-[#F06B75]">
                  <Icon className="h-3.5 w-3.5" />
                </div>
                <h4 className="text-sm font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                  {meta.label}
                </h4>
              </div>
              <Badge tone="missing">{catItems.length} missing</Badge>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {catItems.map((item) => (
                <div
                  key={item.id}
                  className="rounded-xl border border-dashed border-[#F06B75]/35 bg-[#FAF8F4] p-3 dark:bg-[#11101E]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-1.5">
                      <HelpCircle className="h-3.5 w-3.5 shrink-0 text-[#F06B75]" />
                      <span className="text-xs font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                        {item.item}
                      </span>
                    </div>
                    <Badge tone={item.priority}>{item.priority}</Badge>
                  </div>
                  <p className="mt-1.5 text-xs leading-relaxed text-[#858095] dark:text-[#9E99B5]">
                    {item.why_relevant}
                  </p>
                </div>
              ))}
            </div>
          </Card>
        );
      })}
    </div>
  );
};
