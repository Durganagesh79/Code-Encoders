import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  FileCheck2,
  AlertTriangle,
  XCircle,
  Layers,
  Plus,
  ArrowUpRight,
  Sparkles,
  Search,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { EmptyState } from '../components/ui/EmptyState';
import { HistorySkeleton } from '../components/ui/Skeleton';
import { AppSettings, HistorySummary } from '../types/analysis';
import { fetchHistory } from '../api/client';
import { loadLocalAnalyses, toHistorySummary } from '../storage/localStore';

interface DashboardPageProps {
  settings: AppSettings;
  onToggleTheme: () => void;
}

export const DashboardPage: React.FC<DashboardPageProps> = ({ settings, onToggleTheme }) => {
  const [history, setHistory] = useState<HistorySummary[]>(() =>
    loadLocalAnalyses().map(toHistorySummary),
  );
  const [syncing, setSyncing] = useState(history.length === 0);
  const [searchQuery, setSearchQuery] = useState('');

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
        setHistory(merged);
      })
      .catch(() => {
        // Gracefully stay on local history when backend is offline
      })
      .finally(() => {
        if (active) setSyncing(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const stats = useMemo(() => {
    return history.reduce(
      (acc, item) => {
        acc.total += 1;
        acc.confirmed += item.confirmed_count;
        acc.unclear += item.unclear_count;
        acc.missing += item.missing_count;
        return acc;
      },
      { total: 0, confirmed: 0, unclear: 0, missing: 0 },
    );
  }, [history]);

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return history;
    return history.filter((item) => item.project_title.toLowerCase().includes(q));
  }, [history, searchQuery]);

  const latestId = history[0]?.analysis_id;

  const statCards = [
    {
      label: 'Total Analyses',
      value: stats.total,
      icon: Layers,
      accent: 'text-[#8B5CF6] bg-[#8B5CF6]/12',
      strip: 'border-t-2 border-t-[#8B5CF6]',
    },
    {
      label: 'Confirmed Requirements',
      value: stats.confirmed,
      icon: FileCheck2,
      accent: 'text-[#169C77] bg-[#36CFA3]/12 dark:text-[#5BE3BC]',
      strip: 'border-t-2 border-t-[#36CFA3]',
    },
    {
      label: 'Unclear Requirements',
      value: stats.unclear,
      icon: AlertTriangle,
      accent: 'text-[#B47812] bg-[#F5B84B]/15 dark:text-[#F7C972]',
      strip: 'border-t-2 border-t-[#F5B84B]',
    },
    {
      label: 'Missing Decisions',
      value: stats.missing,
      icon: XCircle,
      accent: 'text-[#C83E4A] bg-[#F06B75]/12 dark:text-[#F58E96]',
      strip: 'border-t-2 border-t-[#F06B75]',
    },
  ];

  return (
    <AppShell
      breadcrumbs={[{ label: 'BriefReady', to: '/' }, { label: 'Overview' }]}
      settings={settings}
      onToggleTheme={onToggleTheme}
      latestAnalysisId={latestId}
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
      showSearch
    >
      <div className="mx-auto max-w-6xl space-y-6 animate-fade-up">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-[#17152D] sm:text-3xl dark:text-white">
              Your Project Intelligence Workspace
            </h1>
            <p className="mt-1 text-sm text-[#858095] dark:text-[#9E99B5]">
              Every clear project begins with the right questions.
            </p>
          </div>
          <Link to="/analyze">
            <Button variant="gradient" icon={<Plus className="h-4 w-4" />}>
              Start New Analysis
            </Button>
          </Link>
        </div>

        {/* Mobile Search Bar */}
        <div className="relative sm:hidden">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#858095]" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search analyses..."
            aria-label="Search analyses mobile"
            className="w-full rounded-input border border-[#E8E3EE] bg-white py-2 pl-9 pr-3 text-sm text-[#211E31] placeholder:text-[#858095] focus:border-[#8B5CF6] focus:outline-none dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:text-[#F4F1FB]"
          />
        </div>

        {/* Summary Cards calculated from real saved analyses */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {statCards.map((card) => {
            const Icon = card.icon;
            return (
              <Card key={card.label} padding="md" className={card.strip}>
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-[#858095] dark:text-[#9E99B5]">
                    {card.label}
                  </span>
                  <div className={`flex h-9 w-9 items-center justify-center rounded-xl ${card.accent}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                </div>
                <div className="tabular-nums mt-3 font-display text-3xl font-bold text-[#17152D] dark:text-white">
                  {card.value}
                </div>
              </Card>
            );
          })}
        </div>

        {/* Recent Analyses */}
        <Card>
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-semibold text-[#17152D] dark:text-white">
                Recent Analyses
              </h2>
              <p className="text-xs text-[#858095] dark:text-[#9E99B5]">
                Inspect requirement breakdowns, clarification questions, and editable briefs.
              </p>
            </div>
            {history.length > 0 && (
              <Link
                to="/history"
                className="text-xs font-semibold text-[#8B5CF6] hover:underline"
              >
                View all history ({history.length})
              </Link>
            )}
          </div>

          {syncing && history.length === 0 ? (
            <HistorySkeleton />
          ) : filtered.length === 0 ? (
            <EmptyState
              icon={<Sparkles className="h-6 w-6" />}
              title={history.length === 0 ? 'No analyses yet' : 'No matching analyses'}
              description={
                history.length === 0
                  ? 'Paste a client request to extract confirmed requirements, detect vague wording, and generate your first structured brief.'
                  : 'Try clearing your search filter to view saved analyses.'
              }
              action={
                history.length === 0 ? (
                  <Link to="/analyze">
                    <Button variant="gradient" icon={<Plus className="h-4 w-4" />}>
                      Start New Analysis
                    </Button>
                  </Link>
                ) : (
                  <Button variant="outline" onClick={() => setSearchQuery('')}>
                    Clear Search
                  </Button>
                )
              }
            />
          ) : (
            <>
              {/* Mobile Card List */}
              <div className="space-y-3 md:hidden">
                {filtered.slice(0, 8).map((item) => (
                  <div
                    key={item.analysis_id}
                    className="rounded-xl border border-[#E8E3EE] bg-[#FAF8F4] p-4 dark:border-[#2C2944] dark:bg-[#11101E]"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                          {item.project_title}
                        </p>
                        <p className="mt-0.5 font-mono text-[11px] text-[#858095]">
                          {new Date(item.created_at).toLocaleDateString()} &bull;{' '}
                          <span className="tabular-nums font-semibold text-[#8B5CF6]">
                            {item.completeness_score}%
                          </span>
                        </p>
                      </div>
                      {item.analysis_mode === 'demo' && <Badge tone="violet">Demo</Badge>}
                    </div>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      <Badge tone="confirmed">{item.confirmed_count} conf</Badge>
                      <Badge tone="unclear">{item.unclear_count} unc</Badge>
                      <Badge tone="missing">{item.missing_count} mis</Badge>
                    </div>
                    <div className="mt-3 flex justify-end">
                      <Link to={`/analysis/${item.analysis_id}`}>
                        <Button
                          size="sm"
                          variant="outline"
                          icon={<ArrowUpRight className="h-3.5 w-3.5" />}
                        >
                          Open Analysis
                        </Button>
                      </Link>
                    </div>
                  </div>
                ))}
              </div>

              {/* Desktop Table */}
              <div className="hidden overflow-x-auto md:block">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E8E3EE] font-mono text-[11px] font-semibold uppercase tracking-wider text-[#858095] dark:border-[#2C2944]">
                      <th className="pb-3 pr-4">Project Name</th>
                      <th className="pb-3 pr-4">Date</th>
                      <th className="pb-3 pr-4">Requirements</th>
                      <th className="pb-3 pr-4">Completeness</th>
                      <th className="pb-3 pr-4">Status</th>
                      <th className="pb-3 text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E8E3EE] dark:divide-[#2C2944]">
                    {filtered.slice(0, 8).map((item) => (
                      <tr
                        key={item.analysis_id}
                        className="transition-colors hover:bg-[#FAF8F4] dark:hover:bg-[#161426]"
                      >
                        <td className="py-3.5 pr-4 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                          <div className="flex items-center gap-2">
                            <span>{item.project_title}</span>
                            {item.analysis_mode === 'demo' && <Badge tone="violet">Demo</Badge>}
                          </div>
                        </td>
                        <td className="py-3.5 pr-4 font-mono text-xs text-[#858095]">
                          {new Date(item.created_at).toLocaleDateString()}
                        </td>
                        <td className="py-3.5 pr-4">
                          <div className="flex flex-wrap gap-1.5">
                            <Badge tone="confirmed">{item.confirmed_count} conf</Badge>
                            <Badge tone="unclear">{item.unclear_count} unc</Badge>
                            <Badge tone="missing">{item.missing_count} mis</Badge>
                          </div>
                        </td>
                        <td className="tabular-nums py-3.5 pr-4 font-mono text-xs font-semibold text-[#8B5CF6]">
                          {item.completeness_score}%
                        </td>
                        <td className="py-3.5 pr-4">
                          <Badge tone="neutral">{item.status.replace('_', ' ')}</Badge>
                        </td>
                        <td className="py-3.5 text-right">
                          <Link to={`/analysis/${item.analysis_id}`}>
                            <Button
                              size="sm"
                              variant="outline"
                              icon={<ArrowUpRight className="h-3.5 w-3.5" />}
                            >
                              Open
                            </Button>
                          </Link>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </>
          )}
        </Card>
      </div>
    </AppShell>
  );
};
