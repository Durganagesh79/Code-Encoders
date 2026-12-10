import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { History, Pencil, Trash2, ArrowUpRight, FileText, Plus, Search } from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { Dialog } from '../components/ui/Dialog';
import { HistorySkeleton } from '../components/ui/Skeleton';
import {
  deleteAnalysisRemote,
  fetchHistory,
  renameAnalysisRemote,
} from '../api/client';
import {
  deleteLocalAnalysis,
  loadLocalAnalyses,
  renameLocalAnalysis,
  toHistorySummary,
} from '../storage/localStore';
import { AppSettings, HistorySummary } from '../types/analysis';
import { useToast } from '../components/ui/Toast';

interface HistoryPageProps {
  settings: AppSettings;
  onToggleTheme: () => void;
}

export const HistoryPage: React.FC<HistoryPageProps> = ({ settings, onToggleTheme }) => {
  const { pushToast } = useToast();
  const [items, setItems] = useState<HistorySummary[]>(() =>
    loadLocalAnalyses().map(toHistorySummary),
  );
  const [loading, setLoading] = useState(items.length === 0);
  const [searchQuery, setSearchQuery] = useState('');
  const [modeFilter, setModeFilter] = useState<'all' | 'gemini' | 'demo'>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'score' | 'title'>('newest');
  const [renameTarget, setRenameTarget] = useState<HistorySummary | null>(null);
  const [renameValue, setRenameValue] = useState('');
  const [deleteTarget, setDeleteTarget] = useState<HistorySummary | null>(null);

  useEffect(() => {
    let active = true;
    const localList = loadLocalAnalyses().map(toHistorySummary);
    fetchHistory()
      .then((remote) => {
        if (!active) return;
        const map = new Map<string, HistorySummary>();
        for (const item of localList) map.set(item.analysis_id, item);
        for (const item of remote) map.set(item.analysis_id, item);
        const merged = Array.from(map.values()).sort(
          (a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime(),
        );
        setItems(merged);
      })
      .catch(() => {
        // Safely fallback to local history
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = items.filter((item) => {
      const matchesSearch = !q || item.project_title.toLowerCase().includes(q);
      const matchesMode = modeFilter === 'all' || item.analysis_mode === modeFilter;
      return matchesSearch && matchesMode;
    });
    return [...list].sort((a, b) => {
      if (sortBy === 'score') return b.completeness_score - a.completeness_score;
      if (sortBy === 'title') return a.project_title.localeCompare(b.project_title);
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    });
  }, [items, searchQuery, modeFilter, sortBy]);

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    const analysisId = deleteTarget.analysis_id;
    deleteLocalAnalysis(analysisId);
    setItems((prev) => prev.filter((i) => i.analysis_id !== analysisId));
    setDeleteTarget(null);
    try {
      await deleteAnalysisRemote(analysisId);
    } catch {
      // Ignore if only stored locally
    }
    pushToast({ title: 'Analysis deleted', tone: 'info' });
  };

  const handleRenameSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!renameTarget || !renameValue.trim()) return;
    const newTitle = renameValue.trim();
    renameLocalAnalysis(renameTarget.analysis_id, newTitle);
    setItems((prev) =>
      prev.map((i) =>
        i.analysis_id === renameTarget.analysis_id ? { ...i, project_title: newTitle } : i,
      ),
    );
    try {
      await renameAnalysisRemote(renameTarget.analysis_id, newTitle);
    } catch {
      // Local rename still succeeded
    }
    setRenameTarget(null);
    pushToast({ title: 'Project renamed', tone: 'success' });
  };

  return (
    <AppShell
      breadcrumbs={[
        { label: 'BriefReady', to: '/' },
        { label: 'Dashboard', to: '/dashboard' },
        { label: 'Analysis History' },
      ]}
      settings={settings}
      onToggleTheme={onToggleTheme}
      latestAnalysisId={items[0]?.analysis_id}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      showSearch
    >
      <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#17152D] sm:text-3xl dark:text-white">
              Analysis History
            </h1>
            <p className="mt-1 text-sm text-[#858095] dark:text-[#9E99B5]">
              Revisit previous client analyses, open project briefs, rename projects, or delete
              records.
            </p>
          </div>
          <Link to="/analyze">
            <Button variant="gradient" icon={<Plus className="h-4 w-4" />}>
              New Analysis
            </Button>
          </Link>
        </div>

        {/* Filter & Sort Controls */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="relative w-full sm:hidden">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858095]" />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search analyses..."
              className="w-full rounded-input border border-[#E8E3EE] bg-white py-2 pl-9 pr-3 text-sm focus:border-[#8B5CF6] focus:outline-none dark:border-[#2C2944] dark:bg-[#1C1A2D]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                { key: 'all', label: 'All Modes' },
                { key: 'gemini', label: 'Gemini AI' },
                { key: 'demo', label: 'Demo Mode' },
              ] as const
            ).map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => setModeFilter(opt.key)}
                className={`rounded-full border px-3 py-1 text-xs font-medium transition-colors ${
                  modeFilter === opt.key
                    ? 'border-[#8B5CF6] bg-[#8B5CF6]/12 text-[#6D28D9] dark:text-[#C4B5FD]'
                    : 'border-[#E8E3EE] bg-white text-[#858095] hover:border-[#D4CBE0] dark:border-[#2C2944] dark:bg-[#1C1A2D]'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="font-medium text-[#858095]">Sort by:</span>
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'newest' | 'score' | 'title')}
              aria-label="Sort analyses"
              className="rounded-btn border border-[#E8E3EE] bg-white px-2.5 py-1.5 text-xs font-medium text-[#211E31] focus:border-[#8B5CF6] focus:outline-none dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:text-[#F4F1FB]"
            >
              <option value="newest">Newest first</option>
              <option value="score">Highest completeness</option>
              <option value="title">Project title (A–Z)</option>
            </select>
          </div>
        </div>

        {loading ? (
          <HistorySkeleton />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={<History className="h-6 w-6" />}
            title={items.length === 0 ? 'No saved analyses found' : 'No matching analyses'}
            description={
              items.length === 0
                ? 'Analyze a client request to store your requirement breakdown and editable brief here.'
                : 'Try adjusting your search query or mode filter.'
            }
            action={
              items.length === 0 ? (
                <Link to="/analyze">
                  <Button variant="gradient">Analyze a Project</Button>
                </Link>
              ) : (
                <Button
                  variant="outline"
                  onClick={() => {
                    setSearchQuery('');
                    setModeFilter('all');
                  }}
                >
                  Reset Filters
                </Button>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4">
            {filtered.map((item) => (
              <Card key={item.analysis_id} padding="md" hover>
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="space-y-1.5">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="text-base font-semibold text-[#17152D] dark:text-white">
                        {item.project_title}
                      </h3>
                      <Badge tone={item.analysis_mode === 'demo' ? 'violet' : 'confirmed'}>
                        {item.analysis_mode}
                      </Badge>
                      <Badge tone="neutral">{item.status.replace('_', ' ')}</Badge>
                    </div>
                    <p className="font-mono text-[11px] text-[#858095]">
                      Created {new Date(item.created_at).toLocaleString()} &bull; Completeness:{' '}
                      <strong className="tabular-nums text-[#8B5CF6]">
                        {item.completeness_score}%
                      </strong>
                    </p>
                    <div className="flex flex-wrap gap-2 pt-1">
                      <Badge tone="confirmed">{item.confirmed_count} confirmed</Badge>
                      <Badge tone="unclear">{item.unclear_count} unclear</Badge>
                      <Badge tone="missing">{item.missing_count} missing</Badge>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <Link to={`/analysis/${item.analysis_id}`}>
                      <Button size="sm" icon={<ArrowUpRight className="h-3.5 w-3.5" />}>
                        Open Analysis
                      </Button>
                    </Link>
                    <Link to={`/brief/${item.analysis_id}`}>
                      <Button
                        size="sm"
                        variant="outline"
                        icon={<FileText className="h-3.5 w-3.5" />}
                      >
                        Brief
                      </Button>
                    </Link>
                    <Button
                      size="sm"
                      variant="ghost"
                      icon={<Pencil className="h-3.5 w-3.5" />}
                      onClick={() => {
                        setRenameTarget(item);
                        setRenameValue(item.project_title);
                      }}
                    >
                      Rename
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-[#F06B75] hover:bg-[#F06B75]/12"
                      icon={<Trash2 className="h-3.5 w-3.5" />}
                      onClick={() => setDeleteTarget(item)}
                    >
                      Delete
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Rename Dialog */}
      <Dialog
        open={Boolean(renameTarget)}
        title="Rename Project"
        description="Update the project title across this analysis and its brief."
        onClose={() => setRenameTarget(null)}
      >
        <form onSubmit={handleRenameSubmit} className="space-y-4">
          <input
            type="text"
            value={renameValue}
            onChange={(e) => setRenameValue(e.target.value)}
            maxLength={160}
            className="w-full rounded-input border border-[#E8E3EE] px-3 py-2 text-sm focus:border-[#8B5CF6] focus:outline-none dark:border-[#2C2944] dark:bg-[#11101E]"
            autoFocus
          />
          <div className="flex justify-end gap-2">
            <Button type="button" variant="outline" onClick={() => setRenameTarget(null)}>
              Cancel
            </Button>
            <Button type="submit">Save Title</Button>
          </div>
        </form>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog
        open={Boolean(deleteTarget)}
        title="Delete Analysis"
        description={
          deleteTarget
            ? `Are you sure you want to delete "${deleteTarget.project_title}"? This removes the analysis and its edited brief.`
            : ''
        }
        onClose={() => setDeleteTarget(null)}
      >
        <div className="flex justify-end gap-2 pt-2">
          <Button type="button" variant="outline" onClick={() => setDeleteTarget(null)}>
            Cancel
          </Button>
          <Button type="button" variant="danger" onClick={() => void confirmDelete()}>
            Delete Permanently
          </Button>
        </div>
      </Dialog>
    </AppShell>
  );
};
