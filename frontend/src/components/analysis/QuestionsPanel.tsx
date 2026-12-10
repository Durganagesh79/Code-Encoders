import React, { useState } from 'react';
import { Check, Copy, Pencil, Trash2, Save, X } from 'lucide-react';
import { ClarificationQuestion, Priority } from '../../types/analysis';
import { Badge } from '../ui/Badge';
import { Button } from '../ui/Button';
import { Card } from '../ui/Card';
import { useToast } from '../ui/Toast';

interface QuestionsPanelProps {
  questions: ClarificationQuestion[];
  onChange: (updated: ClarificationQuestion[]) => void;
}

const PRIORITY_GROUPS: Array<{
  key: Priority;
  title: string;
  tone: 'high' | 'medium' | 'low';
}> = [
  { key: 'high', title: 'High Priority', tone: 'high' },
  { key: 'medium', title: 'Medium Priority', tone: 'medium' },
  { key: 'low', title: 'Low Priority', tone: 'low' },
];

export const QuestionsPanel: React.FC<QuestionsPanelProps> = ({ questions, onChange }) => {
  const { pushToast } = useToast();
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');

  const copyText = async (text: string, id: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
      pushToast({ title: 'Copied to clipboard', tone: 'success' });
    } catch {
      pushToast({
        title: 'Clipboard unavailable',
        description: 'Your browser blocked clipboard access. Please copy manually.',
        tone: 'error',
      });
    }
  };

  const copyAll = () => {
    const formatted = questions
      .map((q, idx) => `${idx + 1}. [${q.priority.toUpperCase()}] ${q.question}`)
      .join('\n');
    void copyText(formatted, 'all');
  };

  const startEdit = (q: ClarificationQuestion) => {
    setEditingId(q.question_id);
    setDraftText(q.question);
  };

  const saveEdit = (id: string) => {
    if (!draftText.trim()) return;
    onChange(
      questions.map((q) => (q.question_id === id ? { ...q, question: draftText.trim() } : q)),
    );
    setEditingId(null);
  };

  const removeQuestion = (id: string) => {
    onChange(questions.filter((q) => q.question_id !== id));
    pushToast({ title: 'Question removed', tone: 'info' });
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs text-[#858095] dark:text-[#9E99B5]">
          Grouped by priority. Edit, copy, or remove questions before sending to your client.
        </p>
        {questions.length > 0 && (
          <Button
            size="sm"
            variant="gradient"
            icon={copiedId === 'all' ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
            onClick={copyAll}
          >
            {copiedId === 'all' ? 'Copied All' : 'Copy All Questions'}
          </Button>
        )}
      </div>

      {questions.length === 0 ? (
        <Card>
          <p className="text-sm text-[#858095]">No clarification questions remain.</p>
        </Card>
      ) : (
        PRIORITY_GROUPS.map((group) => {
          const groupItems = questions.filter((q) => q.priority === group.key);
          if (!groupItems.length) return null;
          return (
            <div key={group.key} className="space-y-2.5">
              <div className="flex items-center gap-2">
                <Badge tone={group.tone}>{group.title}</Badge>
                <span className="font-mono text-[11px] text-[#858095]">
                  ({groupItems.length})
                </span>
              </div>

              {groupItems.map((q) => (
                <Card key={q.question_id} padding="sm">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono text-[11px] text-[#858095]">
                        {q.question_id}
                      </span>
                      <Badge tone="neutral">{q.category}</Badge>
                      {q.related_requirement_id && (
                        <Badge tone="violet">{q.related_requirement_id}</Badge>
                      )}
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => copyText(q.question, q.question_id)}
                        aria-label="Copy question"
                        className="rounded-lg p-1.5 text-[#858095] transition-colors hover:bg-[#F4F0E8] hover:text-[#211E31] dark:hover:bg-[#25223B]"
                      >
                        {copiedId === q.question_id ? (
                          <Check className="h-4 w-4 text-[#36CFA3]" />
                        ) : (
                          <Copy className="h-4 w-4" />
                        )}
                      </button>
                      <button
                        type="button"
                        onClick={() => startEdit(q)}
                        aria-label="Edit question"
                        className="rounded-lg p-1.5 text-[#858095] transition-colors hover:bg-[#F4F0E8] hover:text-[#211E31] dark:hover:bg-[#25223B]"
                      >
                        <Pencil className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => removeQuestion(q.question_id)}
                        aria-label="Remove question"
                        className="rounded-lg p-1.5 text-[#858095] transition-colors hover:bg-[#F06B75]/12 hover:text-[#F06B75]"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  {editingId === q.question_id ? (
                    <div className="mt-2.5 flex flex-col gap-2 sm:flex-row">
                      <input
                        type="text"
                        value={draftText}
                        onChange={(e) => setDraftText(e.target.value)}
                        className="flex-1 rounded-xl border border-[#8B5CF6] bg-white px-3 py-1.5 text-sm focus:outline-none dark:bg-[#11101E] dark:text-[#F4F1FB]"
                      />
                      <div className="flex gap-1.5">
                        <Button
                          size="sm"
                          icon={<Save className="h-3.5 w-3.5" />}
                          onClick={() => saveEdit(q.question_id)}
                        >
                          Save
                        </Button>
                        <Button
                          size="sm"
                          variant="ghost"
                          icon={<X className="h-3.5 w-3.5" />}
                          onClick={() => setEditingId(null)}
                        >
                          Cancel
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-2 text-sm font-medium text-[#211E31] dark:text-[#F4F1FB]">
                      {q.question}
                    </p>
                  )}

                  <p className="mt-1.5 text-xs text-[#858095] dark:text-[#9E99B5]">{q.reason}</p>
                </Card>
              ))}
            </div>
          );
        })
      )}
    </div>
  );
};
