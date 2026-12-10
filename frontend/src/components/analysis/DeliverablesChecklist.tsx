import React, { useState } from 'react';
import { CheckSquare, Square, Plus, Trash2, Pencil, Save, X } from 'lucide-react';
import { DeliverableItem, RequirementCategory } from '../../types/analysis';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';

interface DeliverablesChecklistProps {
  items: DeliverableItem[];
  onChange: (updated: DeliverableItem[]) => void;
}

export const DeliverablesChecklist: React.FC<DeliverablesChecklistProps> = ({
  items,
  onChange,
}) => {
  const [newTask, setNewTask] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newSection, setNewSection] = useState<DeliverableItem['status']>('confirmed');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editText, setEditText] = useState('');

  const completedCount = items.filter((d) => d.completed).length;
  const pct = items.length ? Math.round((completedCount / items.length) * 100) : 0;

  const toggle = (id: string) => {
    onChange(items.map((d) => (d.id === id ? { ...d, completed: !d.completed } : d)));
  };

  const remove = (id: string) => {
    onChange(items.filter((d) => d.id !== id));
  };

  const startEdit = (item: DeliverableItem) => {
    setEditingId(item.id);
    setEditText(item.task_name);
  };

  const saveEdit = (id: string) => {
    if (!editText.trim()) return;
    onChange(items.map((d) => (d.id === id ? { ...d, task_name: editText.trim() } : d)));
    setEditingId(null);
  };

  const addCustom = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    const created: DeliverableItem = {
      id: `DEL-${Date.now().toString(36)}`,
      task_name: newTask.trim(),
      description: newDesc.trim() || 'Custom task added in project review.',
      related_requirement: null,
      status: newSection,
      category: 'deliverable' as RequirementCategory,
      completed: false,
    };
    onChange([...items, created]);
    setNewTask('');
    setNewDesc('');
  };

  const sections: Array<{
    key: DeliverableItem['status'];
    title: string;
    subtitle: string;
    tone: 'confirmed' | 'unclear' | 'violet';
  }> = [
    {
      key: 'confirmed',
      title: 'A. Confirmed Deliverables',
      subtitle: 'Directly backed by confirmed client requirements.',
      tone: 'confirmed',
    },
    {
      key: 'awaiting_clarification',
      title: 'B. Pending Clarification',
      subtitle: 'Not agreed deliverables yet — resolve with client before committing.',
      tone: 'unclear',
    },
    {
      key: 'optional_suggestion',
      title: 'C. Optional Recommendations',
      subtitle: 'Non-binding engineering recommendations for client consideration.',
      tone: 'violet',
    },
  ];

  return (
    <div className="space-y-5">
      <Card padding="sm">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="tabular-nums text-sm font-semibold text-[#211E31] dark:text-[#F4F1FB]">
              Checklist Completion: {pct}%
            </p>
            <p className="font-mono text-[11px] text-[#858095]">
              {completedCount} of {items.length} tasks checked
            </p>
          </div>
          <div className="h-2.5 w-full max-w-xs overflow-hidden rounded-full bg-[#E8E3EE] dark:bg-[#2C2944]">
            <div
              className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#36CFA3] transition-all duration-300"
              style={{ width: `${pct}%` }}
            />
          </div>
        </div>
      </Card>

      {sections.map((sec) => {
        const sectionItems = items.filter((i) => i.status === sec.key);
        return (
          <Card key={sec.key}>
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div>
                <h4 className="text-sm font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                  {sec.title}
                </h4>
                <p className="text-xs text-[#858095] dark:text-[#9E99B5]">{sec.subtitle}</p>
              </div>
              <Badge tone={sec.tone}>{sectionItems.length} items</Badge>
            </div>

            {sectionItems.length === 0 ? (
              <p className="text-xs text-[#858095]">No items in this section.</p>
            ) : (
              <div className="divide-y divide-[#E8E3EE] dark:divide-[#2C2944]">
                {sectionItems.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-start gap-3 py-3 transition-opacity first:pt-0 last:pb-0"
                  >
                    <button
                      type="button"
                      onClick={() => toggle(item.id)}
                      aria-label={`Toggle ${item.task_name}`}
                      className="mt-0.5 rounded transition-transform active:scale-90"
                    >
                      {item.completed ? (
                        <CheckSquare className="h-4 w-4 text-[#36CFA3]" />
                      ) : (
                        <Square className="h-4 w-4 text-[#858095] hover:text-[#8B5CF6]" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      {editingId === item.id ? (
                        <div className="flex flex-wrap gap-2">
                          <input
                            type="text"
                            value={editText}
                            onChange={(e) => setEditText(e.target.value)}
                            className="flex-1 rounded-lg border border-[#8B5CF6] px-2.5 py-1 text-sm focus:outline-none dark:bg-[#11101E]"
                          />
                          <Button
                            size="sm"
                            icon={<Save className="h-3.5 w-3.5" />}
                            onClick={() => saveEdit(item.id)}
                          >
                            Save
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            icon={<X className="h-3.5 w-3.5" />}
                            onClick={() => setEditingId(null)}
                          />
                        </div>
                      ) : (
                        <p
                          className={`text-sm font-medium transition-colors ${
                            item.completed
                              ? 'text-[#858095] line-through'
                              : 'text-[#211E31] dark:text-[#F4F1FB]'
                          }`}
                        >
                          {item.task_name}
                        </p>
                      )}
                      <p className="mt-0.5 text-xs text-[#858095] dark:text-[#9E99B5]">
                        {item.description}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => startEdit(item)}
                        aria-label="Edit deliverable"
                        className="rounded-lg p-1 text-[#858095] hover:bg-[#F4F0E8] dark:hover:bg-[#25223B]"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        aria-label="Delete deliverable"
                        className="rounded-lg p-1 text-[#858095] hover:bg-[#F06B75]/12 hover:text-[#F06B75]"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        );
      })}

      <Card>
        <h4 className="text-sm font-semibold text-[#211E31] dark:text-[#F4F1FB]">
          Add Custom Checklist Item
        </h4>
        <form onSubmit={addCustom} className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-12">
          <input
            type="text"
            value={newTask}
            onChange={(e) => setNewTask(e.target.value)}
            placeholder="Task name..."
            className="rounded-input border border-[#E8E3EE] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#8B5CF6] focus:bg-white focus:outline-none sm:col-span-4 dark:border-[#2C2944] dark:bg-[#11101E]"
          />
          <input
            type="text"
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
            placeholder="Short description..."
            className="rounded-input border border-[#E8E3EE] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#8B5CF6] focus:bg-white focus:outline-none sm:col-span-4 dark:border-[#2C2944] dark:bg-[#11101E]"
          />
          <select
            value={newSection}
            onChange={(e) => setNewSection(e.target.value as DeliverableItem['status'])}
            className="rounded-input border border-[#E8E3EE] bg-[#FAF8F4] px-3 py-2 text-sm focus:border-[#8B5CF6] focus:outline-none sm:col-span-2 dark:border-[#2C2944] dark:bg-[#11101E]"
          >
            <option value="confirmed">Confirmed</option>
            <option value="awaiting_clarification">Pending Clarification</option>
            <option value="optional_suggestion">Optional</option>
          </select>
          <Button type="submit" icon={<Plus className="h-4 w-4" />} className="sm:col-span-2">
            Add
          </Button>
        </form>
      </Card>
    </div>
  );
};
