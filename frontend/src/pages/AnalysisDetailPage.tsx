import React, { useEffect, useMemo, useState } from 'react';
import { Link, useLocation, useParams } from 'react-router-dom';
import {
  FileText,
  Download,
  Copy,
  AlertTriangle,
  FlaskConical,
  ShieldCheck,
  Check,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { AppShell } from '../components/layout/AppShell';
import { Card } from '../components/ui/Card';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { AnalysisSkeleton } from '../components/ui/Skeleton';
import { EmptyState } from '../components/ui/EmptyState';
import { EvidenceHighlighter } from '../components/analysis/EvidenceHighlighter';
import { RequirementCard } from '../components/analysis/RequirementCard';
import { VagueTermsPanel } from '../components/analysis/VagueTermsPanel';
import { MissingInfoPanel } from '../components/analysis/MissingInfoPanel';
import { QuestionsPanel } from '../components/analysis/QuestionsPanel';
import { DeliverablesChecklist } from '../components/analysis/DeliverablesChecklist';
import { RisksPanel } from '../components/analysis/RisksPanel';
import { CompletenessCard } from '../components/analysis/CompletenessCard';
import {
  exportBriefPdf,
  fetchAnalysisById,
  updateAnalysisDeliverables,
  updateAnalysisQuestions,
} from '../api/client';
import { getLocalAnalysisById, saveLocalAnalysis } from '../storage/localStore';
import {
  AnalysisResult,
  AppSettings,
  ClarificationQuestion,
  DeliverableItem,
  RequirementItem,
  RequirementStatus,
} from '../types/analysis';
import { useToast } from '../components/ui/Toast';

type TabKey =
  | 'requirements'
  | 'vague'
  | 'missing'
  | 'questions'
  | 'deliverables'
  | 'risks';

interface AnalysisDetailPageProps {
  settings: AppSettings;
  onToggleTheme: () => void;
}

export const AnalysisDetailPage: React.FC<AnalysisDetailPageProps> = ({
  settings,
  onToggleTheme,
}) => {
  const { id } = useParams<{ id: string }>();
  const location = useLocation();
  const { pushToast } = useToast();

  const initialState = (location.state as { analysis?: AnalysisResult } | null)?.analysis ?? null;
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(() => {
    if (initialState && initialState.analysis_id === id) return initialState;
    return id ? getLocalAnalysisById(id) : null;
  });
  const [loading, setLoading] = useState(!analysis);
  const [activeTab, setActiveTab] = useState<TabKey>('requirements');
  const [statusFilter, setStatusFilter] = useState<'all' | RequirementStatus>('all');
  const [selectedReq, setSelectedReq] = useState<RequirementItem | null>(null);
  const [highlightOverride, setHighlightOverride] = useState<string | null>(null);
  const [exportingPdf, setExportingPdf] = useState(false);
  const [copiedSummary, setCopiedSummary] = useState(false);

  useEffect(() => {
    if (!id) return;
    if (initialState && initialState.analysis_id === id) {
      setAnalysis(initialState);
      setLoading(false);
      return;
    }
    const local = getLocalAnalysisById(id);
    if (local) {
      setAnalysis(local);
      setLoading(false);
      return;
    }
    let active = true;
    setLoading(true);
    fetchAnalysisById(id)
      .then((res) => {
        if (!active) return;
        setAnalysis(res);
        saveLocalAnalysis(res);
      })
      .catch(() => {
        if (!active) return;
        setAnalysis(null);
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [id, initialState]);

  useEffect(() => {
    setSelectedReq(analysis?.requirements[0] ?? null);
    setHighlightOverride(null);
  }, [analysis?.analysis_id]);

  const counts = useMemo(() => {
    if (!analysis) return { confirmed: 0, unclear: 0, missing: 0, missingReqs: 0 };
    const missingReqNames = new Set(
      analysis.requirements
        .filter((r) => r.status === 'missing')
        .map((r) => r.item.toLowerCase().trim()),
    );
    const extraMissing = analysis.missing_information.filter(
      (m) => !missingReqNames.has(m.item.toLowerCase().trim()),
    ).length;
    return {
      confirmed: analysis.requirements.filter((r) => r.status === 'confirmed').length,
      unclear: analysis.requirements.filter((r) => r.status === 'unclear').length,
      missingReqs: missingReqNames.size,
      missing: missingReqNames.size + extraMissing,
    };
  }, [analysis]);

  const filteredRequirements = useMemo(() => {
    if (!analysis) return [];
    if (statusFilter === 'all') return analysis.requirements;
    return analysis.requirements.filter((r) => r.status === statusFilter);
  }, [analysis, statusFilter]);

  const relatedQuestion = useMemo(() => {
    if (!analysis || !selectedReq) return null;
    return (
      analysis.clarification_questions.find(
        (q) => q.related_requirement_id === selectedReq.id,
      ) ?? null
    );
  }, [analysis, selectedReq]);

  const handleQuestionsChange = (updated: ClarificationQuestion[]) => {
    if (!analysis) return;
    const next = { ...analysis, clarification_questions: updated };
    setAnalysis(next);
    saveLocalAnalysis(next);
    void updateAnalysisQuestions(analysis.analysis_id, updated).catch(() => {
      // Local store persists changes even if backend is unavailable
    });
  };

  const handleDeliverablesChange = (updated: DeliverableItem[]) => {
    if (!analysis) return;
    const next = { ...analysis, deliverables: updated };
    setAnalysis(next);
    saveLocalAnalysis(next);
    void updateAnalysisDeliverables(analysis.analysis_id, updated).catch(() => {
      // Local store persists changes even if backend is unavailable
    });
  };

  const handleCopySummary = async () => {
    if (!analysis) return;
    const lines = [
      `BriefReady Analysis: ${analysis.project_title}`,
      `Completeness: ${analysis.completeness.score}%`,
      '',
      'CONFIRMED REQUIREMENTS:',
      ...analysis.requirements
        .filter((r) => r.status === 'confirmed')
        .map((r) => `- ${r.item}${r.evidence ? ` ("${r.evidence}")` : ''}`),
      '',
      'CLARIFICATION QUESTIONS:',
      ...analysis.clarification_questions.map((q, i) => `${i + 1}. ${q.question}`),
    ].join('\n');
    try {
      await navigator.clipboard.writeText(lines);
      setCopiedSummary(true);
      setTimeout(() => setCopiedSummary(false), 1800);
      pushToast({ title: 'Summary copied to clipboard', tone: 'success' });
    } catch {
      pushToast({ title: 'Clipboard unavailable', tone: 'error' });
    }
  };

  const handleDownloadPdf = async () => {
    if (!analysis) return;
    setExportingPdf(true);
    try {
      const blob = await exportBriefPdf(analysis);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `BriefReady-${analysis.project_title.replace(/[^a-z0-9]+/gi, '-')}.pdf`;
      a.click();
      URL.revokeObjectURL(url);
      pushToast({ title: 'PDF downloaded', tone: 'success' });
    } catch {
      pushToast({
        title: 'PDF export failed',
        description: 'Ensure the backend server is running and try again.',
        tone: 'error',
      });
    } finally {
      setExportingPdf(false);
    }
  };

  if (loading) {
    return (
      <AppShell
        breadcrumbs={[
          { label: 'BriefReady', to: '/' },
          { label: 'Analysis', to: '/history' },
          { label: 'Loading...' },
        ]}
        settings={settings}
        onToggleTheme={onToggleTheme}
      >
        <AnalysisSkeleton />
      </AppShell>
    );
  }

  if (!analysis) {
    return (
      <AppShell
        breadcrumbs={[
          { label: 'BriefReady', to: '/' },
          { label: 'Analysis Not Found' },
        ]}
        settings={settings}
        onToggleTheme={onToggleTheme}
      >
        <EmptyState
          icon={<AlertTriangle className="h-6 w-6" />}
          title="Analysis not found"
          description="This analysis could not be loaded from the server or local browser storage."
          action={
            <Link to="/analyze">
              <Button variant="gradient">Analyze a New Request</Button>
            </Link>
          }
        />
      </AppShell>
    );
  }

  const tabs: Array<{ key: TabKey; label: string; count: number }> = [
    { key: 'requirements', label: 'Requirements', count: analysis.requirements.length },
    { key: 'vague', label: 'Vague Terms', count: analysis.vague_terms.length },
    { key: 'missing', label: 'Missing Decisions', count: analysis.missing_information.length },
    { key: 'questions', label: 'Questions', count: analysis.clarification_questions.length },
    { key: 'deliverables', label: 'Checklist', count: analysis.deliverables.length },
    { key: 'risks', label: 'Scope Risks', count: analysis.risks.length },
  ];

  const requestPreview =
    analysis.original_request.length > 140
      ? `${analysis.original_request.slice(0, 140).trim()}...`
      : analysis.original_request;

  return (
    <AppShell
      breadcrumbs={[
        { label: 'BriefReady', to: '/' },
        { label: 'History', to: '/history' },
        { label: analysis.project_title },
      ]}
      settings={settings}
      onToggleTheme={onToggleTheme}
      latestAnalysisId={analysis.analysis_id}
    >
      <div className="mx-auto max-w-7xl space-y-6 animate-fade-up">
        {/* Top Header */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="max-w-2xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <h1 className="text-2xl font-bold text-[#17152D] sm:text-3xl dark:text-white">
                {analysis.project_title}
              </h1>
              {analysis.analysis_mode === 'demo' ? (
                <Badge tone="violet">
                  <FlaskConical className="mr-1 h-3 w-3" />
                  Demo Mode
                </Badge>
              ) : (
                <Badge tone="confirmed">
                  <ShieldCheck className="mr-1 h-3 w-3" />
                  Gemini AI ({analysis.model_used})
                </Badge>
              )}
            </div>
            <p className="mt-1.5 text-xs text-[#858095] dark:text-[#9E99B5]">
              {requestPreview}
            </p>
            <p className="mt-1 font-mono text-[11px] text-[#858095]">
              {new Date(analysis.generated_at).toLocaleString()} &bull; Type:{' '}
              {analysis.project_info.project_type || 'To be confirmed'}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              icon={
                copiedSummary ? (
                  <Check className="h-4 w-4 text-[#36CFA3]" />
                ) : (
                  <Copy className="h-4 w-4" />
                )
              }
              onClick={handleCopySummary}
            >
              {copiedSummary ? 'Copied' : 'Copy Summary'}
            </Button>
            <Button
              variant="outline"
              size="sm"
              loading={exportingPdf}
              icon={<Download className="h-4 w-4" />}
              onClick={handleDownloadPdf}
            >
              Export PDF
            </Button>
            <Link to={`/brief/${analysis.analysis_id}`} state={{ analysis }}>
              <Button variant="gradient" size="sm" icon={<FileText className="h-4 w-4" />}>
                Edit Project Brief
              </Button>
            </Link>
          </div>
        </div>

        {/* Disclaimer Banner */}
        <div className="rounded-card border border-[#F5B84B]/40 bg-[#F5B84B]/10 px-4 py-3 text-xs text-[#8F5F0D] dark:text-[#F7C972]">
          <strong>Verification Required:</strong> {analysis.disclaimer}
        </div>

        {/* Three Distinctive Status Cards: Confirmed (Mint), Unclear (Amber), Missing (Coral) */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card padding="md" className="border-t-2 border-t-[#36CFA3]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#169C77] dark:text-[#5BE3BC]">
                Confirmed
              </span>
              <CheckCircle2 className="h-4 w-4 text-[#36CFA3]" />
            </div>
            <div className="tabular-nums mt-2 font-display text-3xl font-bold text-[#17152D] dark:text-white">
              {counts.confirmed}
            </div>
            <p className="mt-1 text-xs text-[#858095]">Explicitly evidenced in request</p>
          </Card>

          <Card padding="md" className="border-t-2 border-t-[#F5B84B]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#B47812] dark:text-[#F7C972]">
                Unclear
              </span>
              <AlertTriangle className="h-4 w-4 text-[#F5B84B]" />
            </div>
            <div className="tabular-nums mt-2 font-display text-3xl font-bold text-[#17152D] dark:text-white">
              {counts.unclear}
            </div>
            <p className="mt-1 text-xs text-[#858095]">Ambiguous or subjective phrasing</p>
          </Card>

          <Card padding="md" className="border-t-2 border-t-[#F06B75]">
            <div className="flex items-center justify-between">
              <span className="font-mono text-[11px] font-semibold uppercase tracking-wider text-[#C83E4A] dark:text-[#F58E96]">
                Missing
              </span>
              <XCircle className="h-4 w-4 text-[#F06B75]" />
            </div>
            <div className="tabular-nums mt-2 font-display text-3xl font-bold text-[#17152D] dark:text-white">
              {counts.missing}
            </div>
            <p className="mt-1 text-xs text-[#858095]">Decisions never specified by client</p>
          </Card>
        </div>

        {/* Completeness Indicator with Circular Ring */}
        <CompletenessCard completeness={analysis.completeness} />

        {/* Split-View Original Request Comparison */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Left Panel: Original Client Request with Evidence Highlighting */}
          <div className="lg:col-span-5">
            <Card className="lg:sticky lg:top-20">
              <div className="mb-3 flex items-center justify-between gap-2">
                <h2 className="text-sm font-semibold text-[#17152D] dark:text-white">
                  Original Client Request
                </h2>
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#858095]">
                  Click requirement to trace
                </span>
              </div>

              <EvidenceHighlighter
                originalRequest={analysis.original_request}
                selectedRequirement={selectedReq}
                selectedEvidenceOverride={highlightOverride}
                onClearOverride={() => setHighlightOverride(null)}
              />

              {selectedReq && (
                <div className="mt-4 space-y-2 rounded-xl border border-[#E8E3EE] bg-[#FAF8F4] p-3.5 text-xs dark:border-[#2C2944] dark:bg-[#11101E]">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold text-[#211E31] dark:text-[#F4F1FB]">
                      {selectedReq.item}
                    </span>
                    <Badge tone={selectedReq.status}>{selectedReq.status}</Badge>
                  </div>
                  <p className="leading-relaxed text-[#858095] dark:text-[#9E99B5]">
                    {selectedReq.explanation}
                  </p>
                  {relatedQuestion && (
                    <div className="rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 p-2.5 text-[#6D28D9] dark:text-[#C4B5FD]">
                      <strong>Related question:</strong> {relatedQuestion.question}
                    </div>
                  )}
                </div>
              )}
            </Card>
          </div>

          {/* Right Panel: Tabbed Analysis Modules */}
          <div className="space-y-4 lg:col-span-7">
            <div className="no-scrollbar flex gap-1.5 overflow-x-auto rounded-card border border-[#E8E3EE] bg-white p-1.5 shadow-card dark:border-[#2C2944] dark:bg-[#1C1A2D]">
              {tabs.map((tab) => (
                <button
                  key={tab.key}
                  type="button"
                  onClick={() => setActiveTab(tab.key)}
                  className={`inline-flex shrink-0 items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-medium transition-all ${
                    activeTab === tab.key
                      ? 'bg-[#17152D] text-white shadow-sm dark:bg-[#8B5CF6]'
                      : 'text-[#858095] hover:bg-[#FAF8F4] hover:text-[#211E31] dark:text-[#9E99B5] dark:hover:bg-[#25223B]'
                  }`}
                >
                  <span>{tab.label}</span>
                  <span
                    className={`tabular-nums rounded-full px-1.5 py-0.5 font-mono text-[10px] ${
                      activeTab === tab.key
                        ? 'bg-white/20 text-white'
                        : 'bg-[#F4F0E8] text-[#5C576F] dark:bg-[#11101E] dark:text-[#B9B3CE]'
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              ))}
            </div>

            {activeTab === 'requirements' && (
              <div className="space-y-3">
                <div className="flex flex-wrap gap-2">
                  {(
                    [
                      { key: 'all', count: analysis.requirements.length },
                      { key: 'confirmed', count: counts.confirmed },
                      { key: 'unclear', count: counts.unclear },
                      { key: 'missing', count: counts.missingReqs },
                    ] as const
                  ).map((f) => (
                    <button
                      key={f.key}
                      type="button"
                      onClick={() => setStatusFilter(f.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium capitalize transition-colors ${
                        statusFilter === f.key
                          ? 'border-[#8B5CF6] bg-[#8B5CF6]/12 text-[#6D28D9] dark:text-[#C4B5FD]'
                          : 'border-[#E8E3EE] bg-white text-[#858095] hover:border-[#D4CBE0] dark:border-[#2C2944] dark:bg-[#1C1A2D]'
                      }`}
                    >
                      <span>{f.key}</span>
                      <span className="tabular-nums font-mono text-[11px] opacity-75">
                        ({f.count})
                      </span>
                    </button>
                  ))}
                </div>

                {filteredRequirements.length === 0 ? (
                  <Card>
                    <p className="text-sm text-[#858095]">
                      No requirements in the <span className="font-medium">{statusFilter}</span>{' '}
                      category for this request.
                    </p>
                  </Card>
                ) : (
                  filteredRequirements.map((req) => (
                    <RequirementCard
                      key={req.id}
                      requirement={req}
                      selected={selectedReq?.id === req.id}
                      onSelect={() => {
                        setHighlightOverride(null);
                        setSelectedReq(req);
                      }}
                    />
                  ))
                )}
              </div>
            )}

            {activeTab === 'vague' && (
              <VagueTermsPanel
                terms={analysis.vague_terms}
                onHighlightEvidence={(ev) => setHighlightOverride(ev)}
              />
            )}

            {activeTab === 'missing' && (
              <MissingInfoPanel items={analysis.missing_information} />
            )}

            {activeTab === 'questions' && (
              <QuestionsPanel
                questions={analysis.clarification_questions}
                onChange={handleQuestionsChange}
              />
            )}

            {activeTab === 'deliverables' && (
              <DeliverablesChecklist
                items={analysis.deliverables}
                onChange={handleDeliverablesChange}
              />
            )}

            {activeTab === 'risks' && <RisksPanel risks={analysis.risks} />}
          </div>
        </div>
      </div>
    </AppShell>
  );
};
