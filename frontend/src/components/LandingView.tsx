import React, { useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Compass,
  FolderGit2,
  GitMerge,
  GitPullRequest,
  Lock,
  Moon,
  ShieldCheck,
  SlidersHorizontal,
  Sun,
  Terminal,
  UserCheck,
  Users,
  X,
} from 'lucide-react';
import { ALL_SKILLS } from '../data/mockData';
import { AppRoute, UserProfile, UserRole } from '../types';
import { SplineAreaChart, TimeSeriesPoint } from './ui/Charts';
import {
  BrandLogo,
  LiveDot,
  MetricsStrip,
  SiteFooter,
  SkillChip,
  StatusBadge,
} from './ui/Primitives';
import { PersonAvatar, TechIcon } from './ui/TechIcon';

interface LandingViewProps {
  profile: UserProfile;
  dark: boolean;
  onToggleDark: () => void;
  onEnterApp: (route: AppRoute, asRole?: UserRole) => void;
  onCompleteOnboarding: (updates: {
    githubHandle: string;
    college: string;
    graduationYear: string;
    skills: string[];
  }) => void;
}

const HERO_SERIES: TimeSeriesPoint[] = [
  { label: 'Mon', primary: 14, secondary: 6 },
  { label: 'Tue', primary: 22, secondary: 10 },
  { label: 'Wed', primary: 19, secondary: 12 },
  { label: 'Thu', primary: 29, secondary: 17 },
  { label: 'Fri', primary: 25, secondary: 15 },
  { label: 'Sat', primary: 18, secondary: 11 },
  { label: 'Sun', primary: 27, secondary: 18 },
];

const SHOWCASE_STACK = [
  'React',
  'TypeScript',
  'Python',
  'PostgreSQL',
  'FastAPI',
  'Next.js',
  'Playwright',
  'Figma',
  'pytest',
  'Tailwind',
  'Node.js',
];

export function LandingView({
  profile,
  dark,
  onToggleDark,
  onEnterApp,
  onCompleteOnboarding,
}: LandingViewProps) {
  const [showcaseTab, setShowcaseTab] = useState<'isolation' | 'privacy' | 'verify'>(
    'isolation'
  );
  const [onboardingOpen, setOnboardingOpen] = useState(false);
  const [authProvider, setAuthProvider] = useState<'GitHub' | 'Google'>('GitHub');

  const [ghHandle, setGhHandle] = useState(profile.githubHandle);
  const [college, setCollege] = useState(profile.college);
  const [gradYear, setGradYear] = useState(profile.graduationYear);
  const [selectedSkills, setSelectedSkills] = useState<string[]>(profile.skills);

  const openOnboarding = (provider: 'GitHub' | 'Google') => {
    setAuthProvider(provider);
    setOnboardingOpen(true);
  };

  const toggleSkill = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const submitOnboarding = (e: React.FormEvent) => {
    e.preventDefault();
    onCompleteOnboarding({
      githubHandle: ghHandle.trim() || 'mirarao',
      college: college.trim() || 'IIIT Delhi',
      graduationYear: gradYear.trim() || '2027',
      skills: selectedSkills.length > 0 ? selectedSkills : ['TypeScript', 'React'],
    });
    setOnboardingOpen(false);
    onEnterApp('contribute');
  };

  return (
    <div
      style={{ backgroundColor: 'var(--u-bg)', color: 'var(--u-ink)' }}
      className="flex min-h-screen flex-col"
    >
      {/* Precision Header */}
      <header
        style={{
          backgroundColor: 'var(--u-surface)',
          borderColor: 'var(--u-rule)',
        }}
        className="sticky top-0 z-30 border-b backdrop-blur-md"
      >
        <div className="mx-auto flex h-13 max-w-[1360px] items-center justify-between px-5 lg:px-8">
          <div className="flex items-center gap-8">
            <div className="flex items-center gap-2.5">
              <BrandLogo size={24} />
              <span className="font-display text-[15.5px] font-bold tracking-[-0.03em]">
                BeforeGrad
              </span>
              <span
                style={{
                  backgroundColor: 'var(--u-emerald-soft)',
                  color: 'var(--u-emerald)',
                }}
                className="hidden rounded-full px-2 py-0.5 font-mono text-[10px] font-semibold sm:inline-block"
              >
                STUDENT EDITION
              </span>
            </div>

            <nav
              style={{ color: 'var(--u-muted)' }}
              className="hidden items-center gap-5 text-[12.5px] font-medium lg:flex"
            >
              <button
                type="button"
                onClick={() => onEnterApp('contribute')}
                className="transition-colors hover:text-[var(--u-ink)]"
              >
                Contribute
              </button>
              <button
                type="button"
                onClick={() => onEnterApp('collaborate')}
                className="transition-colors hover:text-[var(--u-ink)]"
              >
                Collaborate
              </button>
              <button
                type="button"
                onClick={() => onEnterApp('my-work')}
                className="transition-colors hover:text-[var(--u-ink)]"
              >
                PR Verification
              </button>
              <button
                type="button"
                onClick={() => onEnterApp('portfolio')}
                className="transition-colors hover:text-[var(--u-ink)]"
              >
                Public Portfolio
              </button>
              <button
                type="button"
                onClick={() => onEnterApp('admin', 'admin')}
                className="transition-colors hover:text-[var(--u-ink)]"
              >
                Admin Console
              </button>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleDark}
              aria-label="Toggle theme"
              style={{
                borderColor: 'var(--u-rule)',
                backgroundColor: 'var(--u-surface-2)',
                color: 'var(--u-muted)',
              }}
              className="flex h-8 w-8 items-center justify-center rounded-lg border transition-colors hover:text-[var(--u-ink)]"
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => openOnboarding('GitHub')}
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor: 'var(--u-surface-2)',
                color: 'var(--u-ink)',
              }}
              className="hidden rounded-lg border px-3.5 py-1.5 text-[12.5px] font-medium transition-opacity hover:opacity-85 sm:inline-flex"
            >
              Onboarding
            </button>
            <button
              type="button"
              onClick={() => onEnterApp('contribute')}
              style={{
                backgroundColor: 'var(--u-primary)',
                color: 'var(--u-primary-fg)',
              }}
              className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-[12.5px] font-semibold transition-opacity hover:opacity-90"
            >
              Launch Workspace
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Split Architectural Hero */}
      <section className="architect-grid relative overflow-hidden border-b border-[var(--u-rule)]">
        <div className="mx-auto grid max-w-[1360px] items-center gap-10 px-5 py-14 lg:grid-cols-12 lg:px-8 lg:py-20">
          {/* Left Hero Copy + OAuth CTAs */}
          <div className="lg:col-span-6">
            <div
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor: 'var(--u-surface)',
              }}
              className="inline-flex items-center gap-2 rounded-full border px-3 py-1 font-mono text-[11px]"
            >
              <LiveDot color="var(--u-emerald)" size={6} />
              <span style={{ color: 'var(--u-ink-2)' }}>
                REAL GITHUB PR PROOF · ZERO RESUME FLUFF
              </span>
            </div>

            <h1 className="font-display mt-5 text-[40px] leading-[1.03] font-bold tracking-[-0.04em] sm:text-[56px]">
              Build real projects{' '}
              <span style={{ color: 'var(--u-emerald)' }}>before you graduate.</span>
            </h1>

            <p
              style={{ color: 'var(--u-muted)' }}
              className="mt-5 max-w-xl text-[15.5px] leading-[1.65]"
            >
              One student account to discover skill-scoped open-source issues, form cross-functional college project teams with strict contact privacy, verify merged GitHub pull requests, and publish a recruiter-ready portfolio.
            </p>

            {/* Primary OAuth Entry + Workspace Jump */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <button
                type="button"
                onClick={() => openOnboarding('GitHub')}
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="inline-flex items-center gap-2.5 rounded-xl px-5 py-2.5 text-[13.5px] font-semibold transition-transform hover:-translate-y-0.5"
              >
                <TechIcon name="GitHub" size={16} />
                Continue with GitHub
              </button>

              <button
                type="button"
                onClick={() => openOnboarding('Google')}
                style={{
                  backgroundColor: 'var(--u-surface)',
                  borderColor: 'var(--u-rule-strong)',
                  color: 'var(--u-ink)',
                }}
                className="inline-flex items-center gap-2.5 rounded-xl border px-5 py-2.5 text-[13.5px] font-semibold transition-colors hover:border-[var(--u-emerald)]"
              >
                <TechIcon name="Google" size={15} />
                Continue with Google
              </button>

              <button
                type="button"
                onClick={() => onEnterApp('contribute')}
                style={{ color: 'var(--u-emerald)' }}
                className="inline-flex items-center gap-1.5 px-2 py-2 font-mono text-[12.5px] font-semibold hover:underline"
              >
                Explore live demo
                <ArrowUpRight className="h-3.5 w-3.5" />
              </button>
            </div>

            {/* Verified Tech Symbols Strip */}
            <div className="mt-9">
              <div
                style={{ color: 'var(--u-faint)' }}
                className="mb-2.5 font-mono text-[10.5px] font-semibold tracking-[0.08em] uppercase"
              >
                Curated Issues & Student Stacks
              </div>
              <div className="flex flex-wrap items-center gap-2">
                {SHOWCASE_STACK.map((tech) => (
                  <SkillChip key={tech} label={tech} size="xs" />
                ))}
              </div>
            </div>
          </div>

          {/* Right: Industrial Monolith Artwork + Live Verified Portfolio Dossier */}
          <div className="lg:col-span-6">
            <div className="precision-panel relative overflow-hidden rounded-2xl p-4 sm:p-5">
              {/* Top Monolith Hardware Banner */}
              <div className="relative h-48 overflow-hidden rounded-xl border border-[var(--u-rule)] sm:h-56">
                <img
                  src="/assets/images/hero-monolith.jpg"
                  alt="BeforeGrad verification architecture prism"
                  className="h-full w-full object-cover object-center"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#06080D] via-[#06080D]/30 to-transparent" />
                <div className="absolute top-3 left-3 flex items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-black/60 px-2.5 py-1 font-mono text-[10.5px] text-white backdrop-blur-md">
                    <TechIcon name="LangGraph" size={12} />
                    LangGraph Verification Active
                  </span>
                </div>
                <div className="absolute right-3 bottom-3 left-3 flex items-end justify-between gap-3">
                  <div>
                    <div className="font-mono text-[10px] tracking-[0.08em] text-[#10E896] uppercase">
                      LIVE PUBLIC DOSSIER · /u/mirarao
                    </div>
                    <div className="font-display text-[17px] font-bold text-white">
                      Verified Student Proof Card
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onEnterApp('portfolio')}
                    className="inline-flex items-center gap-1 rounded-lg border border-white/20 bg-black/60 px-2.5 py-1 font-mono text-[11px] text-white backdrop-blur-md transition-colors hover:border-[#10E896]"
                  >
                    Open /u/mirarao
                    <ArrowUpRight className="h-3 w-3" />
                  </button>
                </div>
              </div>

              {/* Embedded Verified Student Card */}
              <div
                style={{
                  backgroundColor: 'var(--u-surface-2)',
                  borderColor: 'var(--u-rule)',
                }}
                className="mt-4 rounded-xl border p-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PersonAvatar name="Mira Rao" size={44} />
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-display text-[15px] font-bold">
                          Mira Rao
                        </span>
                        <StatusBadge label="3 Verified Merges" tone="emerald" dot />
                      </div>
                      <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11.5px]">
                        IIIT Delhi · Class of 2027 · @mirarao
                      </div>
                    </div>
                  </div>
                  <div className="flex gap-1.5">
                    <SkillChip label="TypeScript" size="xs" />
                    <SkillChip label="React" size="xs" />
                    <SkillChip label="Python" size="xs" />
                  </div>
                </div>

                <div
                  style={{
                    backgroundColor: 'var(--u-surface)',
                    borderColor: 'var(--u-rule)',
                  }}
                  className="mt-3.5 flex flex-wrap items-center justify-between gap-3 rounded-lg border px-3.5 py-2.5"
                >
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <GitMerge className="h-3.5 w-3.5 text-[#10E896]" />
                      <span className="text-[13px] font-semibold">
                        Keyboard navigation for calendars
                      </span>
                    </div>
                    <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12px]">
                      Added arrow key support to date picker & month boundary tests.
                    </p>
                  </div>
                  <span
                    style={{ color: 'var(--u-emerald)' }}
                    className="shrink-0 font-mono text-[11px] font-semibold"
                  >
                    daykit/ui #218 ✓
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Complete 6-Module Interactive Functionality Matrix (Impressing the Client!) */}
      <section className="mx-auto w-full max-w-[1360px] px-5 py-14 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <div
              style={{ color: 'var(--u-emerald)' }}
              className="font-mono text-[11px] font-semibold tracking-[0.08em] uppercase"
            >
              PLATFORM ARCHITECTURE · 9 INTEGRATED SCREENS
            </div>
            <h2 className="font-display mt-1 text-[26px] font-bold tracking-[-0.03em] sm:text-[32px]">
              Explore every capability in one live workspace
            </h2>
          </div>
          <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[12px]">
            Click any module to inspect live data & workflows
          </span>
        </div>

        <div className="mt-7 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Contribute: Issues vs Repos',
              desc: 'Strict tag isolation filters Issues by task-specific skills while Repositories show full tech stacks, stars, and guidelines.',
              route: 'contribute' as AppRoute,
              role: 'student' as UserRole,
              icon: Compass,
              badge: '24 Open Tasks',
              tone: 'emerald' as const,
            },
            {
              step: '02',
              title: 'Collaborate & Contact Airlock',
              desc: 'Post ideas, build dynamic role rows, accept/decline applicants, and control per-team opt-in contact sharing.',
              route: 'collaborate' as AppRoute,
              role: 'student' as UserRole,
              icon: Users,
              badge: 'Privacy-First',
              tone: 'blue' as const,
            },
            {
              step: '03',
              title: 'My Work & PR Verification',
              desc: 'Paste any GitHub PR link to verify authorship & merge status via LangGraph, manage separate bookmarks, and track alerts.',
              route: 'my-work' as AppRoute,
              role: 'student' as UserRole,
              icon: GitPullRequest,
              badge: 'GitHub API Graph',
              tone: 'emerald' as const,
            },
            {
              step: '04',
              title: 'Profile & Privacy Architect',
              desc: 'Portfolios start private. Toggle individual sections (education, skills, links, PRs, projects) with instant live preview.',
              route: 'profile' as AppRoute,
              role: 'student' as UserRole,
              icon: SlidersHorizontal,
              badge: 'Zero-Leakage',
              tone: 'amber' as const,
            },
            {
              step: '05',
              title: 'Public Recruiter Dossier',
              desc: 'Distraction-free /u/:username resume page showing only verified merges and opted-in project outcomes—or a private lock state.',
              route: 'portfolio' as AppRoute,
              role: 'student' as UserRole,
              icon: FolderGit2,
              badge: '/u/mirarao',
              tone: 'blue' as const,
            },
            {
              step: '06',
              title: 'Admin & CSV Bulk Console',
              desc: 'Review user-suggested repos, edit AI tags, catch duplicates, stage & validate CSV imports, and audit disputed PR claims.',
              route: 'admin' as AppRoute,
              role: 'admin' as UserRole,
              icon: ShieldCheck,
              badge: 'Moderator View',
              tone: 'rose' as const,
            },
          ].map((mod) => {
            const Icon = mod.icon;
            return (
              <button
                key={mod.step}
                type="button"
                onClick={() => onEnterApp(mod.route, mod.role)}
                className="precision-panel group flex flex-col justify-between rounded-xl p-5 text-left transition-all hover:-translate-y-0.5 hover:border-[var(--u-emerald)]"
              >
                <div>
                  <div className="flex items-center justify-between">
                    <span
                      style={{ color: 'var(--u-faint)' }}
                      className="font-mono text-[11px] font-semibold"
                    >
                      MODULE {mod.step}
                    </span>
                    <StatusBadge label={mod.badge} tone={mod.tone} />
                  </div>
                  <div className="mt-3.5 flex items-center gap-2.5">
                    <span
                      style={{
                        backgroundColor: 'var(--u-surface-2)',
                        borderColor: 'var(--u-rule)',
                        color: 'var(--u-emerald)',
                      }}
                      className="flex h-9 w-9 items-center justify-center rounded-lg border"
                    >
                      <Icon className="h-4.5 w-4.5" />
                    </span>
                    <h3 className="font-display text-[16px] font-bold tracking-[-0.02em]">
                      {mod.title}
                    </h3>
                  </div>
                  <p
                    style={{ color: 'var(--u-muted)' }}
                    className="mt-3 text-[13px] leading-relaxed"
                  >
                    {mod.desc}
                  </p>
                </div>

                <div
                  style={{ color: 'var(--u-emerald)' }}
                  className="mt-4 inline-flex items-center gap-1.5 font-mono text-[11.5px] font-semibold"
                >
                  <span>Open module</span>
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </section>

      {/* Interactive Deep-Dive Showcase Panel */}
      <section className="mx-auto w-full max-w-[1360px] px-5 pb-16 lg:px-8">
        <div className="precision-panel overflow-hidden rounded-2xl">
          <div
            style={{
              backgroundColor: 'var(--u-surface-2)',
              borderColor: 'var(--u-rule)',
            }}
            className="flex flex-wrap items-center justify-between gap-3 border-b px-5 py-3.5"
          >
            <div className="flex items-center gap-2.5">
              <Terminal className="h-4 w-4 text-[#10E896]" />
              <span className="font-mono text-[12px] font-semibold">
                beforegrad.engine · Interactive Architecture Proof
              </span>
            </div>

            <div className="flex flex-wrap gap-1">
              {[
                { id: 'isolation', label: '01 · Repo vs Issue Tag Isolation' },
                { id: 'privacy', label: '02 · Team Contact Airlock' },
                { id: 'verify', label: '03 · PR Merge Telemetry' },
              ].map((t) => (
                <button
                  key={t.id}
                  type="button"
                  onClick={() =>
                    setShowcaseTab(t.id as 'isolation' | 'privacy' | 'verify')
                  }
                  style={
                    showcaseTab === t.id
                      ? {
                          backgroundColor: 'var(--u-primary)',
                          color: 'var(--u-primary-fg)',
                        }
                      : { color: 'var(--u-muted)' }
                  }
                  className="rounded-lg px-3 py-1 font-mono text-[11.5px] font-semibold transition-colors"
                >
                  {t.label}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-5 p-6">
            <MetricsStrip
              items={[
                { label: 'Curated Issues', value: 24, sub: 'skill-isolated', tone: 'blue' },
                { label: 'Student Squads', value: 6, sub: 'opt-in contacts', tone: 'emerald' },
                { label: 'Verified Merges', value: 142, sub: '100% author match', tone: 'emerald', pulse: true },
                { label: 'Avg Review SLA', value: '18h', sub: 'active maintainers' },
              ]}
            />

            {showcaseTab === 'isolation' && (
              <div className="grid gap-4 lg:grid-cols-2">
                <div className="precision-subpanel rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-semibold">
                      Repository: daykit/ui
                    </span>
                    <StatusBadge label="Full Repo Tech Stack" tone="blue" />
                  </div>
                  <p style={{ color: 'var(--u-muted)' }} className="mt-2 text-[13px]">
                    Uses React + CSS for UI primitives and Python + PostgreSQL for its backend benchmark suite. Filtering <strong>Repositories</strong> by <code>Python</code> finds this repo.
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {['React', 'TypeScript', 'CSS', 'Python', 'PostgreSQL'].map((s) => (
                      <SkillChip key={s} label={s} size="xs" />
                    ))}
                  </div>
                </div>

                <div className="precision-subpanel rounded-xl p-5">
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[12px] font-semibold">
                      Issue #246 · Date picker focus trap
                    </span>
                    <StatusBadge label="Strict Issue Skills" tone="emerald" />
                  </div>
                  <p style={{ color: 'var(--u-muted)' }} className="mt-2 text-[13px]">
                    Requires only <code>React</code> + <code>CSS</code>. Filtering <strong>Issues</strong> by <code>Python</code> strictly hides this task so beginners never hit mismatched stacks.
                  </p>
                  <div className="mt-3.5 flex flex-wrap gap-1.5">
                    {['React', 'CSS'].map((s) => (
                      <SkillChip key={s} label={s} size="xs" active />
                    ))}
                  </div>
                </div>
              </div>
            )}

            {showcaseTab === 'privacy' && (
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { name: 'Mira Rao', role: 'Frontend Lead', shared: false, contact: 'Hidden until Mira opts in' },
                  { name: 'Ari Shah', role: 'Maintainer & Backend', shared: true, contact: 'Discord: arishah#2048' },
                  { name: 'Nina Das', role: 'Product Designer', shared: true, contact: 'nina.das@iiitd.ac.in' },
                ].map((m) => (
                  <div key={m.name} className="precision-subpanel rounded-xl p-4">
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <PersonAvatar name={m.name} size={32} />
                        <div>
                          <div className="text-[13.5px] font-semibold">{m.name}</div>
                          <div style={{ color: 'var(--u-muted)' }} className="text-[11.5px]">
                            {m.role}
                          </div>
                        </div>
                      </div>
                      <StatusBadge
                        label={m.shared ? 'Opted In' : 'Locked'}
                        tone={m.shared ? 'emerald' : 'neutral'}
                      />
                    </div>
                    <div
                      style={{
                        backgroundColor: 'var(--u-surface)',
                        borderColor: 'var(--u-rule)',
                        color: m.shared ? 'var(--u-emerald)' : 'var(--u-faint)',
                      }}
                      className="mt-3 rounded-lg border px-3 py-2 font-mono text-[11.5px]"
                    >
                      {m.contact}
                    </div>
                  </div>
                ))}
              </div>
            )}

            {showcaseTab === 'verify' && (
              <div className="grid items-center gap-5 lg:grid-cols-12">
                <div className="precision-subpanel rounded-xl p-4 lg:col-span-7">
                  <div className="mb-3 flex items-center justify-between">
                    <span className="text-[13px] font-semibold">
                      Weekly Claimed Issues vs Verified Merges
                    </span>
                    <div className="flex items-center gap-3 font-mono text-[11px]">
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#3B82F6]" />
                        Claimed
                      </span>
                      <span className="flex items-center gap-1.5">
                        <span className="h-2 w-2 rounded-full bg-[#10E896]" />
                        Merged PRs
                      </span>
                    </div>
                  </div>
                  <SplineAreaChart
                    data={HERO_SERIES}
                    primaryLabel="Issues Claimed"
                    secondaryLabel="Verified Merges"
                    height={165}
                  />
                </div>
                <div className="space-y-2.5 lg:col-span-5">
                  {[
                    { label: 'GitHub OAuth Author Check', detail: 'Confirms commit & PR author == @mirarao', ok: true },
                    { label: 'Upstream Merge Verification', detail: 'Only merged PRs into main/master pass', ok: true },
                    { label: 'AI 1-Line Portfolio Summary', detail: 'Drafts crisp resume bullet editable by student', ok: true },
                  ].map((item) => (
                    <div key={item.label} className="precision-subpanel flex items-start gap-3 rounded-xl p-3.5">
                      <UserCheck className="mt-0.5 h-4 w-4 shrink-0 text-[#10E896]" />
                      <div>
                        <div className="text-[13px] font-semibold">{item.label}</div>
                        <div style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12px]">
                          {item.detail}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </section>

      <SiteFooter />

      {/* First-Time Onboarding Modal */}
      {onboardingOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="fixed inset-0 bg-black/65 backdrop-blur-[3px]"
            onClick={() => setOnboardingOpen(false)}
          />
          <form
            onSubmit={submitOnboarding}
            style={{
              backgroundColor: 'var(--u-surface)',
              borderColor: 'var(--u-rule-strong)',
              color: 'var(--u-ink)',
            }}
            className="animate-modal-in relative z-10 w-full max-w-lg rounded-2xl border p-6 shadow-2xl"
          >
            <div className="flex items-start justify-between">
              <div>
                <StatusBadge label={`Authenticated via ${authProvider}`} tone="emerald" dot />
                <h2 className="font-display mt-2.5 text-[20px] font-bold tracking-[-0.02em]">
                  Initialize your BeforeGrad profile
                </h2>
                <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[13px]">
                  Link your GitHub handle so BeforeGrad can verify merged pull requests.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setOnboardingOpen(false)}
                className="rounded-md p-1 opacity-60 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-5 space-y-4">
              <div>
                <label className="block text-[12px] font-semibold">GitHub Username</label>
                <div
                  style={{ borderColor: 'var(--u-rule-strong)', backgroundColor: 'var(--u-surface-2)' }}
                  className="mt-1.5 flex items-center gap-2 rounded-lg border px-3 py-2"
                >
                  <TechIcon name="GitHub" size={14} />
                  <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[12.5px]">
                    github.com/
                  </span>
                  <input
                    value={ghHandle}
                    onChange={(e) => setGhHandle(e.target.value)}
                    className="w-full bg-transparent font-mono text-[13px] focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[12px] font-semibold">College / University</label>
                  <input
                    value={college}
                    onChange={(e) => setCollege(e.target.value)}
                    style={{ borderColor: 'var(--u-rule-strong)', backgroundColor: 'var(--u-surface-2)' }}
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 text-[13px] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-[12px] font-semibold">Graduation Year</label>
                  <input
                    value={gradYear}
                    onChange={(e) => setGradYear(e.target.value)}
                    style={{ borderColor: 'var(--u-rule-strong)', backgroundColor: 'var(--u-surface-2)' }}
                    className="mt-1.5 w-full rounded-lg border px-3 py-2 font-mono text-[13px] focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[12px] font-semibold">Starter Skills</label>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {ALL_SKILLS.slice(0, 12).map((skill) => (
                    <SkillChip
                      key={skill}
                      label={skill}
                      active={selectedSkills.includes(skill)}
                      onClick={() => toggleSkill(skill)}
                    />
                  ))}
                </div>
              </div>
            </div>

            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="mt-6 flex items-center justify-between border-t pt-4"
            >
              <span
                style={{ color: 'var(--u-muted)' }}
                className="flex items-center gap-1.5 text-[12px]"
              >
                <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />
                Portfolio starts Private by default
              </span>
              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[13px] font-semibold"
              >
                Enter workspace
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
