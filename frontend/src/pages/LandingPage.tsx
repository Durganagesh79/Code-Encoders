import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  AlertTriangle,
  XCircle,
  ShieldCheck,
  FileText,
  HelpCircle,
  ListChecks,
  AlertOctagon,
  Sparkles,
  Quote,
  Menu,
  X,
  Sun,
  Moon,
  ShieldAlert,
  Layers,
} from 'lucide-react';
import { BrandLogo } from '../components/layout/BrandLogo';
import { Button } from '../components/ui/Button';
import { Badge } from '../components/ui/Badge';
import { ThemePreference } from '../types/analysis';

interface LandingPageProps {
  theme?: ThemePreference;
  onToggleTheme?: () => void;
}

const PREVIEW_SAMPLES = [
  {
    id: 'ecom',
    label: 'E-commerce Request',
    quotePrefix: '"Build a ',
    vague1: 'modern',
    quoteMid1: ' ',
    conf1: 'e-commerce website',
    quoteMid2: ' for my clothing business with ',
    conf2: 'payment integration',
    quoteMid3: ' and finish ',
    vague2: 'as soon as possible',
    quoteSuffix: '."',
    confirmed: ['E-commerce website', 'Payment integration'],
    unclear: ['Visual style ("modern")', 'Deadline ("as soon as possible")'],
    missing: ['Payment provider (Stripe/PayPal)', 'Number of pages & sitemap'],
    completeness: 46,
  },
  {
    id: 'mobile',
    label: 'Mobile App Request',
    quotePrefix: '"Create a ',
    vague1: 'beautiful',
    quoteMid1: ', ',
    vague2: 'user-friendly',
    quoteMid2: ' ',
    conf1: 'mobile application',
    quoteMid3: ' for students with ',
    conf2: 'offline support',
    quoteSuffix: '."',
    confirmed: ['Mobile application', 'Offline support'],
    unclear: ['Visual direction ("beautiful")', 'UX criteria ("user-friendly")'],
    missing: ['iOS / Android target platforms', 'Target delivery deadline'],
    completeness: 52,
  },
];

export const LandingPage: React.FC<LandingPageProps> = ({
  theme = 'light',
  onToggleTheme,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [previewIdx, setPreviewIdx] = useState(0);
  const preview = PREVIEW_SAMPLES[previewIdx];

  const isDark =
    theme === 'dark' ||
    (theme === 'system' &&
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(prefers-color-scheme: dark)').matches);

  const features = [
    {
      icon: Sparkles,
      title: 'Smart Requirement Extraction',
      description:
        'Parses unstructured client emails and messages into categorized project requirements without inventing scope.',
      accent: 'bg-[#8B5CF6]/12 text-[#8B5CF6] border-[#8B5CF6]/25',
    },
    {
      icon: Quote,
      title: 'Evidence-Based Classification',
      description:
        'Verifies every confirmed and unclear item against an exact verbatim substring of the original request.',
      accent: 'bg-[#36CFA3]/12 text-[#169C77] border-[#36CFA3]/30',
    },
    {
      icon: AlertTriangle,
      title: 'Vague Language Detection',
      description:
        'Surfaces ambiguous wording like "modern", "simple", or "ASAP" and identifies the concrete decision needed.',
      accent: 'bg-[#F5B84B]/15 text-[#B47812] border-[#F5B84B]/35',
    },
    {
      icon: Layers,
      title: 'Missing Information Detection',
      description:
        'Detects absent decisions across scope, timeline, budget, content ownership, and acceptance criteria.',
      accent: 'bg-[#F97366]/12 text-[#C94538] border-[#F97366]/30',
    },
    {
      icon: ShieldAlert,
      title: 'Scope Risk Analysis',
      description:
        'Flags estimation and schedule risks caused by unresolved decisions before engineering begins.',
      accent: 'bg-[#F06B75]/12 text-[#C83E4A] border-[#F06B75]/30',
    },
    {
      icon: HelpCircle,
      title: 'Intelligent Clarification Questions',
      description:
        'Generates prioritized, non-repetitive discovery questions ready to copy, edit, and send to clients.',
      accent: 'bg-[#8B5CF6]/12 text-[#8B5CF6] border-[#8B5CF6]/25',
    },
    {
      icon: FileText,
      title: 'Editable Project Brief',
      description:
        'Builds a 14-section structured brief where unspecified items remain explicitly marked "To be confirmed."',
      accent: 'bg-[#36CFA3]/12 text-[#169C77] border-[#36CFA3]/30',
    },
    {
      icon: ListChecks,
      title: 'Deliverables Checklist',
      description:
        'Separates agreed deliverables from pending decisions and optional recommendations for instant PDF export.',
      accent: 'bg-[#F97366]/12 text-[#C94538] border-[#F97366]/30',
    },
  ];

  const steps = [
    { step: '01', title: 'Paste a client request', desc: 'Drop in an email, chat thread, or rough RFP.' },
    { step: '02', title: 'AI extracts & verifies', desc: 'Quotes are validated verbatim against source text.' },
    { step: '03', title: 'Review gaps & risks', desc: 'Inspect confirmed, unclear, and missing decisions.' },
    { step: '04', title: 'Refine the brief', desc: 'Edit sections, deliverables, and client questions.' },
    { step: '05', title: 'Confirm & export PDF', desc: 'Send questions and finalize verified scope.' },
  ];

  return (
    <div className="min-h-screen bg-[#F4F0E8] text-[#211E31] dark:bg-[#11101E] dark:text-[#F4F1FB]">
      {/* Sticky Glass Header */}
      <header className="sticky top-0 z-40 border-b border-[#E8E3EE]/90 bg-[#F4F0E8]/85 backdrop-blur-md dark:border-[#2C2944] dark:bg-[#11101E]/85">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo to="/" />
          <nav className="hidden items-center gap-8 text-sm font-medium text-[#858095] md:flex dark:text-[#9E99B5]">
            <a href="#problem" className="transition-colors hover:text-[#211E31] dark:hover:text-white">
              Product
            </a>
            <a href="#features" className="transition-colors hover:text-[#211E31] dark:hover:text-white">
              Features
            </a>
            <a href="#how-it-works" className="transition-colors hover:text-[#211E31] dark:hover:text-white">
              How It Works
            </a>
            <a href="#trust" className="transition-colors hover:text-[#211E31] dark:hover:text-white">
              About
            </a>
          </nav>
          <div className="flex items-center gap-2">
            {onToggleTheme && (
              <button
                type="button"
                onClick={onToggleTheme}
                aria-label="Toggle theme"
                className="rounded-btn border border-[#E8E3EE] bg-white p-2 text-[#858095] transition-colors hover:text-[#211E31] dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:text-[#9E99B5] dark:hover:text-white"
              >
                {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
              </button>
            )}
            <Link
              to="/dashboard"
              className="hidden rounded-btn px-3 py-1.5 text-sm font-medium text-[#858095] transition-colors hover:bg-white/70 hover:text-[#211E31] sm:inline-block dark:text-[#9E99B5] dark:hover:bg-[#1C1A2D] dark:hover:text-white"
            >
              Dashboard
            </Link>
            <Link to="/analyze">
              <Button variant="primary" size="sm" icon={<Sparkles className="h-4 w-4" />}>
                Get Started
              </Button>
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-label="Toggle landing menu"
              className="rounded-btn p-2 text-[#858095] hover:bg-white/70 md:hidden dark:hover:bg-[#1C1A2D]"
            >
              {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          </div>
        </div>

        {mobileMenuOpen && (
          <div className="border-t border-[#E8E3EE] bg-white px-4 py-3 md:hidden dark:border-[#2C2944] dark:bg-[#1C1A2D]">
            <nav className="flex flex-col gap-1.5 text-sm font-medium text-[#858095] dark:text-[#9E99B5]">
              <a
                href="#problem"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F4F0E8] hover:text-[#211E31] dark:hover:bg-[#25223B]"
              >
                Product
              </a>
              <a
                href="#features"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F4F0E8] hover:text-[#211E31] dark:hover:bg-[#25223B]"
              >
                Features
              </a>
              <a
                href="#how-it-works"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F4F0E8] hover:text-[#211E31] dark:hover:bg-[#25223B]"
              >
                How It Works
              </a>
              <a
                href="#trust"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 hover:bg-[#F4F0E8] hover:text-[#211E31] dark:hover:bg-[#25223B]"
              >
                About
              </a>
              <Link
                to="/dashboard"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-lg px-3 py-2 text-[#8B5CF6] hover:bg-[#8B5CF6]/10"
              >
                Open Dashboard
              </Link>
            </nav>
          </div>
        )}
      </header>

      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E8E3EE] bg-editorial-dots dark:border-[#2C2944]">
        {/* Ambient lighting */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -left-24 -top-24 h-80 w-80 rounded-full bg-[#8B5CF6]/15 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 top-12 h-80 w-80 rounded-full bg-[#F97366]/12 blur-3xl"
        />

        <div className="relative mx-auto max-w-7xl px-4 pb-16 pt-14 sm:px-6 lg:px-8 lg:pb-24 lg:pt-20">
          <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12">
            <div className="lg:col-span-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/30 bg-white/90 px-3.5 py-1 text-xs font-semibold text-[#6D28D9] shadow-sm backdrop-blur dark:bg-[#1C1A2D]/90 dark:text-[#C4B5FD]">
                <ShieldCheck className="h-3.5 w-3.5 text-[#36CFA3]" />
                From Vague Requests to Verified Project Scope
              </div>

              <h1 className="mt-6 font-display text-4xl font-extrabold tracking-tight text-[#17152D] sm:text-5xl lg:text-[60px] lg:leading-[1.06] dark:text-white">
                Great Projects Start{' '}
                <span className="bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#F97366] bg-clip-text text-transparent">
                  With Clear Requirements.
                </span>
              </h1>

              <p className="mt-5 max-w-xl text-base leading-relaxed text-[#5C576F] sm:text-lg dark:text-[#B9B3CE]">
                Turn vague client requests into structured, evidence-backed project briefs with AI.
                Never invent unstated scope — verify every decision against exact source quotes.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-3.5">
                <Link to="/analyze">
                  <Button variant="gradient" size="lg" icon={<ArrowRight className="h-4 w-4" />}>
                    Analyze Your First Request
                  </Button>
                </Link>
                <a href="#features">
                  <Button variant="outline" size="lg">
                    Explore the Platform
                  </Button>
                </a>
              </div>

              <div className="mt-6 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#858095] dark:text-[#9E99B5]">
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#36CFA3]" />
                  No login required
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#36CFA3]" />
                  Exact quote verification
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="h-3.5 w-3.5 text-[#36CFA3]" />
                  14-section brief &amp; PDF
                </span>
              </div>
            </div>

            {/* Interactive Product Preview */}
            <div className="lg:col-span-6">
              <div className="rounded-[20px] border border-[#E8E3EE] bg-white/95 p-5 shadow-elevated backdrop-blur-md sm:p-6 dark:border-[#2C2944] dark:bg-[#1C1A2D]/95">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E8E3EE] pb-3.5 dark:border-[#2C2944]">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F06B75]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#F5B84B]" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#36CFA3]" />
                    <span className="ml-2 font-mono text-[11px] font-medium text-[#858095]">
                      scope-intelligence.preview
                    </span>
                  </div>

                  <div className="flex gap-1 rounded-lg bg-[#F4F0E8] p-0.5 dark:bg-[#11101E]">
                    {PREVIEW_SAMPLES.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={() => setPreviewIdx(idx)}
                        className={`rounded-md px-2.5 py-1 text-[11px] font-medium transition-colors ${
                          previewIdx === idx
                            ? 'bg-white text-[#17152D] shadow-sm dark:bg-[#25223B] dark:text-white'
                            : 'text-[#858095] hover:text-[#211E31] dark:hover:text-white'
                        }`}
                      >
                        {s.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Highlighted Request */}
                <div className="mt-4 rounded-input border border-[#E8E3EE] bg-[#FAF8F4] p-4 text-xs leading-relaxed text-[#211E31] dark:border-[#2C2944] dark:bg-[#11101E] dark:text-[#F4F1FB]">
                  <div className="mb-1.5 flex items-center justify-between font-mono text-[10px] uppercase tracking-wider text-[#858095]">
                    <span>Original Client Request</span>
                    <span className="text-[#8B5CF6]">Completeness: {preview.completeness}%</span>
                  </div>
                  {preview.quotePrefix}
                  <mark className="rounded bg-[#F5B84B]/30 px-1 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                    {preview.vague1}
                  </mark>
                  {preview.quoteMid1}
                  {preview.id === 'ecom' ? (
                    <>
                      <mark className="rounded bg-[#36CFA3]/25 px-1 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                        {preview.conf1}
                      </mark>
                      {preview.quoteMid2}
                      <mark className="rounded bg-[#36CFA3]/25 px-1 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                        {preview.conf2}
                      </mark>
                      {preview.quoteMid3}
                      <mark className="rounded bg-[#F5B84B]/30 px-1 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                        {preview.vague2}
                      </mark>
                    </>
                  ) : (
                    <>
                      <mark className="rounded bg-[#F5B84B]/30 px-1 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                        {preview.vague2}
                      </mark>
                      {preview.quoteMid2}
                      <mark className="rounded bg-[#36CFA3]/25 px-1 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                        {preview.conf1}
                      </mark>
                      {preview.quoteMid3}
                      <mark className="rounded bg-[#36CFA3]/25 px-1 font-medium text-[#211E31] dark:text-[#F4F1FB]">
                        {preview.conf2}
                      </mark>
                    </>
                  )}
                  {preview.quoteSuffix}
                </div>

                {/* Live Tri-State Cards */}
                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#36CFA3]/30 bg-[#36CFA3]/8 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-[#36CFA3]" />
                      <span className="font-semibold">{preview.confirmed.join(' · ')}</span>
                    </div>
                    <Badge tone="confirmed">Confirmed</Badge>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#F5B84B]/35 bg-[#F5B84B]/10 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <AlertTriangle className="h-4 w-4 shrink-0 text-[#F5B84B]" />
                      <span className="font-semibold">{preview.unclear.join(' · ')}</span>
                    </div>
                    <Badge tone="unclear">Unclear</Badge>
                  </div>
                  <div className="flex items-center justify-between gap-3 rounded-xl border border-[#F06B75]/35 bg-[#F06B75]/10 px-3.5 py-2.5 text-xs">
                    <div className="flex items-center gap-2">
                      <XCircle className="h-4 w-4 shrink-0 text-[#F06B75]" />
                      <span className="font-semibold">{preview.missing.join(' · ')}</span>
                    </div>
                    <Badge tone="missing">Missing</Badge>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Editorial Problem Section */}
      <section id="problem" className="border-b border-[#E8E3EE] bg-white py-16 lg:py-24 dark:border-[#2C2944] dark:bg-[#1C1A2D]">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#F97366]">
              <AlertOctagon className="h-4 w-4" />
              The Scoping Gap
            </span>
            <h2 className="mt-3 text-3xl font-bold text-[#17152D] sm:text-4xl dark:text-white">
              One vague message can create weeks of confusion.
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
            <div className="rounded-card border border-[#E8E3EE] bg-[#FAF8F4] p-7 dark:border-[#2C2944] dark:bg-[#11101E]">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#858095]">
                What the client sends
              </span>
              <blockquote className="mt-4 rounded-xl border border-[#E8E3EE] bg-white p-5 text-sm italic leading-relaxed text-[#211E31] shadow-sm dark:border-[#2C2944] dark:bg-[#1C1A2D] dark:text-[#F4F1FB]">
                &ldquo;Hey, can you build a modern, clean website for our business? It should be
                simple, fast, and have payments. Need it ASAP.&rdquo;
              </blockquote>
              <p className="mt-4 text-xs text-[#858095]">
                Zero page count. Zero payment gateway. Zero content plan. Zero real deadline.
              </p>
            </div>

            <div className="rounded-card border border-[#F06B75]/30 bg-[#F06B75]/5 p-7 dark:border-[#F06B75]/25 dark:bg-[#F06B75]/10">
              <span className="font-mono text-[11px] uppercase tracking-wider text-[#C83E4A] dark:text-[#F58E96]">
                What happens when teams guess
              </span>
              <ul className="mt-4 space-y-3 text-sm text-[#211E31] dark:text-[#F4F1FB]">
                <li className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F06B75]" />
                  <span>Unpriced pages and extra features appear mid-sprint</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F06B75]" />
                  <span>Subjective words like &ldquo;modern&rdquo; trigger endless UI revisions</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#F06B75]" />
                  <span>Launch stalls waiting on client copy, logo, and Stripe credentials</span>
                </li>
              </ul>
            </div>
          </div>

          {/* Solution Transformation */}
          <div className="mt-10 rounded-card border border-[#8B5CF6]/25 bg-gradient-to-r from-[#17152D] via-[#211B45] to-[#17152D] p-7 text-white shadow-elevated">
            <div className="grid grid-cols-1 items-center gap-6 md:grid-cols-3">
              <div className="rounded-xl border border-white/10 bg-white/5 p-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#F5B84B]">
                  01 · Input
                </span>
                <p className="mt-1 text-base font-semibold">Vague Request</p>
                <p className="mt-1 text-xs text-[#B9B3CE]">Unstructured email, chat, or brief.</p>
              </div>
              <div className="rounded-xl border border-[#8B5CF6]/40 bg-[#8B5CF6]/20 p-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#C4B5FD]">
                  02 · Intelligence
                </span>
                <p className="mt-1 text-base font-semibold">AI Analysis + Evidence Check</p>
                <p className="mt-1 text-xs text-[#E4DDFC]">
                  Extracts facts, verifies quotes, flags gaps.
                </p>
              </div>
              <div className="rounded-xl border border-[#36CFA3]/35 bg-[#36CFA3]/15 p-4">
                <span className="font-mono text-[10px] uppercase tracking-wider text-[#5BE3BC]">
                  03 · Output
                </span>
                <p className="mt-1 text-base font-semibold">Clear Project Brief</p>
                <p className="mt-1 text-xs text-[#D5F7EC]">
                  Editable 14-section scope, questions &amp; PDF.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Feature Section */}
      <section id="features" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-24">
        <div className="mx-auto max-w-2xl text-center">
          <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#8B5CF6]">
            Capabilities
          </span>
          <h2 className="mt-2 text-3xl font-bold text-[#17152D] sm:text-4xl dark:text-white">
            Built for Disciplined Software Scoping
          </h2>
          <p className="mt-3 text-sm text-[#858095] dark:text-[#9E99B5]">
            Eight integrated intelligence modules designed to eliminate guesswork before kickoff.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feat) => {
            const Icon = feat.icon;
            return (
              <div
                key={feat.title}
                className="rounded-card border border-[#E8E3EE] bg-white p-6 shadow-card transition-all duration-200 hover:-translate-y-0.5 hover:border-[#D4CBE0] hover:shadow-elevated dark:border-[#2C2944] dark:bg-[#1C1A2D]"
              >
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${feat.accent}`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-base font-semibold text-[#211E31] dark:text-white">
                  {feat.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#858095] dark:text-[#9E99B5]">
                  {feat.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* How It Works */}
      <section
        id="how-it-works"
        className="border-y border-[#E8E3EE] bg-white py-16 lg:py-24 dark:border-[#2C2944] dark:bg-[#1C1A2D]"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl text-center">
            <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[#F97366]">
              Workflow
            </span>
            <h2 className="mt-2 text-3xl font-bold text-[#17152D] sm:text-4xl dark:text-white">
              How BriefReady Works
            </h2>
          </div>

          {/* Desktop horizontal steps & Mobile vertical timeline */}
          <div className="mt-12 grid grid-cols-1 gap-6 border-l-2 border-[#8B5CF6]/30 pl-6 lg:grid-cols-5 lg:gap-4 lg:border-l-0 lg:pl-0">
            {steps.map((s) => (
              <div
                key={s.step}
                className="relative rounded-card border border-[#E8E3EE] bg-[#FAF8F4] p-5 dark:border-[#2C2944] dark:bg-[#11101E]"
              >
                <span className="inline-flex rounded-lg bg-[#8B5CF6]/12 px-2.5 py-0.5 font-mono text-xs font-semibold text-[#6D28D9] dark:text-[#C4B5FD]">
                  STEP {s.step}
                </span>
                <h3 className="mt-3 text-base font-semibold text-[#211E31] dark:text-white">
                  {s.title}
                </h3>
                <p className="mt-1.5 text-xs leading-relaxed text-[#858095] dark:text-[#9E99B5]">
                  {s.desc}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Trust Section */}
      <section id="trust" className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="rounded-[20px] border border-[#E8E3EE] bg-white p-8 shadow-card sm:p-10 dark:border-[#2C2944] dark:bg-[#1C1A2D]">
          <div className="flex flex-col items-start justify-between gap-6 md:flex-row md:items-center">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 font-mono text-xs font-semibold uppercase tracking-wider text-[#36CFA3]">
                <ShieldCheck className="h-4 w-4" />
                Evidence-First Architecture
              </div>
              <h2 className="mt-2 text-2xl font-bold text-[#17152D] sm:text-3xl dark:text-white">
                AI suggests. Evidence verifies. Humans decide.
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#858095] dark:text-[#9E99B5]">
                Every confirmed or unclear requirement is checked against exact substrings of the
                client request. Unverified quotes are automatically downgraded for review, and
                unspecified fields remain marked{' '}
                <span className="font-semibold text-[#211E31] dark:text-white">
                  To be confirmed
                </span>
                .
              </p>
            </div>
            <Link to="/analyze" className="shrink-0">
              <Button variant="secondary" size="lg">
                Try Workspace
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#17152D] via-[#221C47] to-[#17152D] py-16 text-white">
        <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
          <h2 className="text-3xl font-bold text-white sm:text-4xl">
            Build with Clarity. Deliver with Confidence.
          </h2>
          <p className="mt-3 text-sm text-[#C4B5FD] sm:text-base">
            Transform your next vague client request into an evidence-backed project brief in
            seconds.
          </p>
          <div className="mt-7 flex flex-wrap justify-center gap-3">
            <Link to="/analyze">
              <Button variant="gradient" size="lg" icon={<ArrowRight className="h-4 w-4" />}>
                Analyze a Project
              </Button>
            </Link>
            <Link to="/dashboard">
              <Button
                size="lg"
                variant="outline"
                className="border-white/25 bg-white/10 text-white hover:border-white/40 hover:bg-white/20"
              >
                Open Dashboard
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-[#E8E3EE] bg-white py-10 text-xs text-[#858095] dark:border-[#2C2944] dark:bg-[#11101E] dark:text-[#9E99B5]">
        <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 sm:flex-row sm:items-center sm:px-6 lg:px-8">
          <div>
            <BrandLogo to="/" />
            <p className="mt-2">
              From Vague Requests to Verified Project Scope.
            </p>
          </div>
          <div className="flex flex-wrap gap-6 font-medium">
            <a href="#problem" className="hover:text-[#211E31] dark:hover:text-white">
              Product
            </a>
            <a href="#features" className="hover:text-[#211E31] dark:hover:text-white">
              Features
            </a>
            <Link to="/settings" className="hover:text-[#211E31] dark:hover:text-white">
              Privacy &amp; Settings
            </Link>
            <Link to="/analyze" className="hover:text-[#211E31] dark:hover:text-white">
              Workspace
            </Link>
          </div>
          <p>&copy; {new Date().getFullYear()} BriefReady. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};
