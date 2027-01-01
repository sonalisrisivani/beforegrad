import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  Bell,
  Bookmark,
  Check,
  CheckCircle2,
  Edit3,
  FolderGit2,
  GitMerge,
  GitPullRequest,
  Loader2,
  ShieldCheck,
  XCircle,
} from 'lucide-react';
import {
  AppRoute,
  CollabProject,
  IssueItem,
  NotificationItem,
  PRClaim,
  RepositoryItem,
  UserProfile,
} from '../types';
import { ActivityHeatmap, SplineAreaChart, TimeSeriesPoint } from './ui/Charts';
import { MetricsStrip, SkillChip, StatusBadge } from './ui/Primitives';
import { TechIcon } from './ui/TechIcon';

interface MyWorkViewProps {
  profile: UserProfile;
  claims: PRClaim[];
  prefillPrUrl?: string;
  initialSubTab?: 'verification' | 'bookmarks' | 'teams' | 'alerts';
  onSubmitPrClaim: (url: string) => Promise<void>;
  onUpdatePrSummary: (claimId: string, summary: string) => void;
  bookmarkedIssues: IssueItem[];
  bookmarkedRepos: RepositoryItem[];
  onRemoveBookmarkIssue: (id: string) => void;
  onRemoveBookmarkRepo: (id: string) => void;
  onOpenIssueFromBookmark: (issue: IssueItem) => void;
  projects: CollabProject[];
  onOpenProject: (project: CollabProject) => void;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onNavigate: (route: AppRoute) => void;
}

const PR_TREND_DATA: TimeSeriesPoint[] = [
  { label: 'Jul', primary: 1, secondary: 0 },
  { label: 'Aug', primary: 2, secondary: 1 },
  { label: 'Sep', primary: 2, secondary: 2 },
  { label: 'Oct', primary: 3, secondary: 2 },
  { label: 'Nov', primary: 3, secondary: 3 },
  { label: 'Dec', primary: 5, secondary: 4 },
];

const HEATMAP_CELLS = Array.from({ length: 84 }, (_, idx) => {
  const pattern = [0, 1, 0, 2, 1, 0, 3, 1, 2, 0, 1, 2, 3, 1];
  const dayOffset = 83 - idx;
  const date = new Date(2027, 0, 2 - dayOffset);
  return {
    date: date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' }),
    count: pattern[idx % pattern.length],
  };
});

export function MyWorkView({
  profile,
  claims,
  prefillPrUrl,
  initialSubTab,
  onSubmitPrClaim,
  onUpdatePrSummary,
  bookmarkedIssues,
  bookmarkedRepos,
  onRemoveBookmarkIssue,
  onRemoveBookmarkRepo,
  onOpenIssueFromBookmark,
  projects,
  onOpenProject,
  notifications,
  onMarkAllRead,
  onNavigate,
}: MyWorkViewProps) {
  const [subTab, setSubTab] = useState<'verification' | 'bookmarks' | 'teams' | 'alerts'>(
    initialSubTab ?? 'verification'
  );
  const [prInput, setPrInput] = useState(prefillPrUrl ?? '');
  const [prError, setPrError] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [verifyStage, setVerifyStage] = useState(0);
  const [editingClaimId, setEditingClaimId] = useState<string | null>(null);
  const [draftSummary, setDraftSummary] = useState('');

  useEffect(() => {
    if (initialSubTab) {
      setSubTab(initialSubTab);
    }
  }, [initialSubTab]);

  useEffect(() => {
    if (prefillPrUrl) {
      setPrInput(prefillPrUrl);
      setSubTab('verification');
    }
  }, [prefillPrUrl]);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const verifiedCount = claims.filter((c) => c.status === 'Verified').length;
  const pendingCount = claims.filter((c) => c.status === 'Pending').length;
  const myOwnedProjects = projects.filter((p) => p.ownerId === profile.id);
  const myMemberProjects = projects.filter(
    (p) => p.ownerId !== profile.id && p.members.some((m) => m.id === profile.id)
  );
  const myApplications = projects.flatMap((p) =>
    p.applicants
      .filter((a) => a.handle === `@${profile.username}`)
      .map((a) => ({ project: p, application: a }))
  );

  const handleSubmitPr = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = prInput.trim();
    if (!/^https:\/\/github\.com\/[^/]+\/[^/]+\/pull\/\d+/.test(trimmed)) {
      setPrError(
        'Invalid GitHub PR link. Expected format: https://github.com/owner/repo/pull/123'
      );
      return;
    }
    setPrError('');
    setVerifying(true);
    setVerifyStage(1);
    const t1 = setTimeout(() => setVerifyStage(2), 200);
    const t2 = setTimeout(() => setVerifyStage(3), 420);
    await onSubmitPrClaim(trimmed);
    clearTimeout(t1);
    clearTimeout(t2);
    setVerifyStage(0);
    setVerifying(false);
    setPrInput('');
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-4 px-4 py-5 lg:px-7">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="font-display text-[22px] font-bold tracking-[-0.03em]">
            My Work
          </h1>
          <StatusBadge label={`@${profile.githubHandle}`} tone="emerald" dot />
        </div>
        <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12.5px]">
          Submit GitHub pull requests for LangGraph verification, manage bookmarks, and monitor team invites.
        </p>
      </div>

      <MetricsStrip
        items={[
          { label: 'Verified PRs', value: verifiedCount, sub: 'merged on GitHub', tone: 'emerald' },
          {
            label: 'Pending Merge',
            value: pendingCount,
            sub: 'awaiting maintainer',
            tone: 'blue',
            pulse: pendingCount > 0,
          },
          {
            label: 'Saved Items',
            value: bookmarkedIssues.length + bookmarkedRepos.length,
            sub: `${bookmarkedIssues.length} issues · ${bookmarkedRepos.length} repos`,
          },
          {
            label: 'Active Teams',
            value: myOwnedProjects.length + myMemberProjects.length,
            sub: `${myOwnedProjects.length} owned · ${myMemberProjects.length} joined`,
          },
        ]}
      />

      {/* Telemetry Velocity + Contribution Heatmap */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="precision-panel rounded-xl p-4 lg:col-span-6">
          <div className="mb-1 flex items-center justify-between">
            <span className="text-[13px] font-semibold">
              6-Month PR Submission & Merge Velocity
            </span>
            <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
              @{profile.githubHandle}
            </span>
          </div>
          <SplineAreaChart
            data={PR_TREND_DATA}
            primaryLabel="Submitted"
            secondaryLabel="Merged"
            height={142}
          />
        </div>

        <div className="precision-panel flex flex-col justify-between rounded-xl p-4 lg:col-span-6">
          <ActivityHeatmap cells={HEATMAP_CELLS} />

          <div style={{ borderColor: 'var(--u-rule)' }} className="mt-3 border-t pt-3">
            <div
              style={{ color: 'var(--u-muted)' }}
              className="mb-2 flex items-center justify-between font-mono text-[10.5px] font-semibold uppercase"
            >
              <span>LangGraph PR Verification Pipeline</span>
              <TechIcon name="LangGraph" size={12} />
            </div>
            <div className="grid grid-cols-3 gap-2 text-[11.5px]">
              {[
                { label: '1. Author Match', status: `@${profile.githubHandle}` },
                { label: '2. Upstream Merge', status: `${verifiedCount} merged` },
                { label: '3. Portfolio Proof', status: 'Ready to publish' },
              ].map((step) => (
                <div key={step.label} className="precision-subpanel rounded-lg px-2.5 py-2">
                  <div className="flex items-center gap-1.5 font-semibold">
                    <ShieldCheck className="h-3.5 w-3.5 shrink-0 text-[#10E896]" />
                    <span className="truncate">{step.label}</span>
                  </div>
                  <div
                    style={{ color: 'var(--u-muted)' }}
                    className="mt-0.5 truncate font-mono text-[10.5px]"
                  >
                    {step.status}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Sub-Tabs */}
      <div style={{ borderColor: 'var(--u-rule)' }} className="flex flex-wrap gap-1 border-b">
        {[
          { id: 'verification', label: 'PR Verification', count: claims.length },
          {
            id: 'bookmarks',
            label: 'Bookmarks',
            count: bookmarkedIssues.length + bookmarkedRepos.length,
          },
          {
            id: 'teams',
            label: 'Teams & Applications',
            count: myOwnedProjects.length + myMemberProjects.length + myApplications.length,
          },
          {
            id: 'alerts',
            label: 'Notifications',
            count: unreadCount > 0 ? unreadCount : undefined,
          },
        ].map((t) => {
          const active = subTab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setSubTab(t.id as typeof subTab)}
              style={{
                borderColor: active ? 'var(--u-emerald)' : 'transparent',
                color: active ? 'var(--u-ink)' : 'var(--u-muted)',
              }}
              className="border-b-2 px-3.5 py-2.5 text-[13px] font-semibold transition-colors"
            >
              {t.label}
              {t.count !== undefined && (
                <span
                  style={{
                    backgroundColor: active ? 'var(--u-emerald-soft)' : 'var(--u-surface-2)',
                    color: active ? 'var(--u-emerald)' : 'var(--u-ink-2)',
                  }}
                  className="ml-1.5 tabular-nums rounded-full px-2 py-0.5 font-mono text-[10.5px]"
                >
                  {t.count}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {subTab === 'verification' && (
        <div className="space-y-4">
          <div className="precision-panel rounded-xl p-5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-[14px] font-semibold">
                <GitPullRequest style={{ color: 'var(--u-emerald)' }} className="h-4 w-4" />
                Submit a GitHub Pull Request for Verification
              </div>
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span style={{ color: 'var(--u-muted)' }}>Quick-test:</span>
                <button
                  type="button"
                  onClick={() => {
                    setPrError('');
                    setPrInput('https://github.com/orbit/docs/pull/88');
                  }}
                  style={{
                    backgroundColor: 'var(--u-surface-2)',
                    borderColor: 'var(--u-rule)',
                  }}
                  className="rounded-md border px-2 py-0.5 font-mono hover:border-[var(--u-emerald)]"
                >
                  #88 (merged)
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setPrError('');
                    setPrInput('https://github.com/daykit/ui/pull/261');
                  }}
                  style={{
                    backgroundColor: 'var(--u-surface-2)',
                    borderColor: 'var(--u-rule)',
                  }}
                  className="rounded-md border px-2 py-0.5 font-mono hover:border-[var(--u-amber)]"
                >
                  #261 (pending)
                </button>
                <button
                  type="button"
                  onClick={() => setPrInput('https://example.com/not-a-pr')}
                  style={{
                    backgroundColor: 'var(--u-surface-2)',
                    borderColor: 'var(--u-rule)',
                  }}
                  className="rounded-md border px-2 py-0.5 font-mono hover:border-[var(--u-rose)]"
                >
                  invalid link
                </button>
              </div>
            </div>

            <form onSubmit={handleSubmitPr} className="mt-3.5 flex flex-col gap-2.5 sm:flex-row">
              <div
                style={{
                  backgroundColor: 'var(--u-surface-2)',
                  borderColor: 'var(--u-rule-strong)',
                }}
                className="flex flex-1 items-center gap-2 rounded-lg border px-3 py-2"
              >
                <TechIcon name="GitHub" size={14} />
                <input
                  value={prInput}
                  onChange={(e) => setPrInput(e.target.value)}
                  placeholder="https://github.com/owner/repo/pull/123"
                  className="w-full bg-transparent font-mono text-[12.5px] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                disabled={verifying}
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="inline-flex items-center justify-center gap-2 rounded-lg px-5 py-2 text-[12.5px] font-semibold disabled:opacity-60"
              >
                {verifying ? (
                  <>
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                    Checking GitHub...
                  </>
                ) : (
                  'Verify Contribution'
                )}
              </button>
            </form>

            {verifying && (
              <div className="precision-subpanel mt-3 grid gap-2 rounded-lg p-3 sm:grid-cols-3">
                {[
                  { id: 1, label: 'Fetching GitHub PR metadata' },
                  { id: 2, label: `Verifying commit author == @${profile.githubHandle}` },
                  { id: 3, label: 'Confirming upstream merge & drafting summary' },
                ].map((st) => (
                  <div key={st.id} className="flex items-center gap-2 font-mono text-[11px]">
                    {verifyStage > st.id ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#10E896]" />
                    ) : verifyStage === st.id ? (
                      <Loader2 className="h-3.5 w-3.5 animate-spin text-[#3B82F6]" />
                    ) : (
                      <span className="h-3.5 w-3.5 rounded-full border border-[var(--u-rule-strong)]" />
                    )}
                    <span
                      style={{
                        color: verifyStage >= st.id ? 'var(--u-ink)' : 'var(--u-faint)',
                      }}
                    >
                      {st.label}
                    </span>
                  </div>
                ))}
              </div>
            )}

            {prError && (
              <p className="mt-2.5 flex items-center gap-1.5 text-[12px] font-medium text-[#f43f5e]">
                <XCircle className="h-3.5 w-3.5 shrink-0" />
                {prError}
              </p>
            )}
          </div>

          <div className="precision-panel divide-y overflow-hidden rounded-xl" style={{ borderColor: 'var(--u-rule)' }}>
            {claims.map((claim) => {
              const isEditing = editingClaimId === claim.id;
              return (
                <div key={claim.id} style={{ borderColor: 'var(--u-rule)' }} className="p-5">
                  <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-start">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <a
                          href={claim.prUrl}
                          target="_blank"
                          rel="noreferrer"
                          style={{ color: 'var(--u-emerald)' }}
                          className="inline-flex items-center gap-1 font-mono text-[12px] font-semibold hover:underline"
                        >
                          {claim.repoSlug} #{claim.prNumber}
                          <ArrowUpRight className="h-3 w-3" />
                        </a>
                        <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[11px]">
                          {claim.submittedAt}
                        </span>
                        <span className="font-mono text-[11px]">
                          <span className="text-[#10E896]">+{claim.additions}</span>{' '}
                          <span className="text-[#f43f5e]">-{claim.deletions}</span>
                        </span>
                      </div>
                      <h3 className="font-display mt-1 text-[15.5px] font-bold">{claim.title}</h3>
                    </div>

                    <StatusBadge
                      label={claim.status === 'Verified' ? 'Verified ✓' : claim.status}
                      tone={
                        claim.status === 'Verified'
                          ? 'emerald'
                          : claim.status === 'Pending'
                            ? 'amber'
                            : 'rose'
                      }
                      dot
                      pulse={claim.status === 'Pending'}
                    />
                  </div>

                  <div className="mt-2.5 flex flex-wrap items-center gap-4 text-[12px]">
                    <span className="inline-flex items-center gap-1.5">
                      {claim.authorMatches ? (
                        <CheckCircle2 className="h-3.5 w-3.5 text-[#10E896]" />
                      ) : (
                        <XCircle className="h-3.5 w-3.5 text-[#f43f5e]" />
                      )}
                      Author matches @{profile.githubHandle}
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      {claim.mergedOnGitHub ? (
                        <GitMerge className="h-3.5 w-3.5 text-[#10E896]" />
                      ) : (
                        <Loader2 className="h-3.5 w-3.5 text-[#f59e0b]" />
                      )}
                      {claim.mergedOnGitHub ? 'Merged into main' : 'Not merged yet'}
                    </span>
                    <span style={{ color: 'var(--u-muted)' }}>{claim.feedback}</span>
                  </div>

                  {claim.status === 'Verified' && (
                    <div className="precision-subpanel mt-3.5 rounded-xl p-3">
                      <div className="flex items-center justify-between">
                        <span
                          style={{ color: 'var(--u-muted)' }}
                          className="font-mono text-[10.5px] font-semibold tracking-[0.05em] uppercase"
                        >
                          What I Built · Portfolio Summary
                        </span>
                        {!isEditing && (
                          <button
                            type="button"
                            onClick={() => {
                              setEditingClaimId(claim.id);
                              setDraftSummary(claim.portfolioSummary);
                            }}
                            style={{ color: 'var(--u-emerald)' }}
                            className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold hover:underline"
                          >
                            <Edit3 className="h-3 w-3" />
                            Edit
                          </button>
                        )}
                      </div>

                      {isEditing ? (
                        <div className="mt-2 flex flex-col gap-2 sm:flex-row">
                          <input
                            value={draftSummary}
                            onChange={(e) => setDraftSummary(e.target.value)}
                            style={{
                              backgroundColor: 'var(--u-surface)',
                              borderColor: 'var(--u-rule-strong)',
                            }}
                            className="flex-1 rounded-lg border px-2.5 py-1.5 text-[12.5px] focus:outline-none"
                          />
                          <div className="flex gap-1.5">
                            <button
                              type="button"
                              onClick={() => {
                                onUpdatePrSummary(claim.id, draftSummary.trim());
                                setEditingClaimId(null);
                              }}
                              style={{
                                backgroundColor: 'var(--u-primary)',
                                color: 'var(--u-primary-fg)',
                              }}
                              className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[11.5px] font-semibold"
                            >
                              <Check className="h-3 w-3" />
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingClaimId(null)}
                              className="rounded-lg px-2.5 py-1.5 text-[11.5px] opacity-70"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <p className="mt-1 text-[13px]">{claim.portfolioSummary}</p>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {subTab === 'bookmarks' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="precision-panel rounded-xl">
            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="flex items-center justify-between border-b px-4 py-3"
            >
              <div className="flex items-center gap-2 text-[13.5px] font-semibold">
                <Bookmark style={{ color: 'var(--u-emerald)' }} className="h-4 w-4" />
                Saved Issues ({bookmarkedIssues.length})
              </div>
              <button
                type="button"
                onClick={() => onNavigate('contribute')}
                style={{ color: 'var(--u-emerald)' }}
                className="font-mono text-[11.5px] font-semibold hover:underline"
              >
                Browse more →
              </button>
            </div>
            {bookmarkedIssues.length === 0 ? (
              <div style={{ color: 'var(--u-muted)' }} className="px-5 py-10 text-center text-[12.5px]">
                No saved issues yet.
              </div>
            ) : (
              <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y">
                {bookmarkedIssues.map((issue) => (
                  <div
                    key={issue.id}
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="flex items-start justify-between gap-3 p-4"
                  >
                    <div>
                      <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
                        {issue.repoSlug} #{issue.number} · {issue.difficulty}
                      </div>
                      <button
                        type="button"
                        onClick={() => onOpenIssueFromBookmark(issue)}
                        className="mt-0.5 text-left text-[13.5px] font-semibold hover:text-[var(--u-emerald)]"
                      >
                        {issue.title}
                      </button>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {issue.skills.map((s) => (
                          <SkillChip key={s} label={s} size="xs" />
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmarkIssue(issue.id)}
                      className="shrink-0 rounded-md px-2 py-1 text-[11.5px] text-[#f43f5e] opacity-80 hover:opacity-100"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="precision-panel rounded-xl">
            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="flex items-center gap-2 border-b px-4 py-3 text-[13.5px] font-semibold"
            >
              <FolderGit2 style={{ color: 'var(--u-accent)' }} className="h-4 w-4" />
              Saved Repositories ({bookmarkedRepos.length})
            </div>
            {bookmarkedRepos.length === 0 ? (
              <div style={{ color: 'var(--u-muted)' }} className="px-5 py-10 text-center text-[12.5px]">
                No saved repositories yet.
              </div>
            ) : (
              <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y">
                {bookmarkedRepos.map((repo) => (
                  <div
                    key={repo.id}
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="flex items-start justify-between gap-3 p-4"
                  >
                    <div>
                      <a
                        href={repo.url}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[12.5px] font-semibold hover:text-[var(--u-emerald)]"
                      >
                        {repo.slug}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                      <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12px]">
                        {repo.description}
                      </p>
                      <div className="mt-2 flex flex-wrap gap-1">
                        {repo.techStack.map((t) => (
                          <SkillChip key={t} label={t} size="xs" />
                        ))}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => onRemoveBookmarkRepo(repo.id)}
                      className="shrink-0 rounded-md px-2 py-1 text-[11.5px] text-[#f43f5e] opacity-80 hover:opacity-100"
                    >
                      Remove
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'teams' && (
        <div className="grid gap-4 lg:grid-cols-2">
          <div className="precision-panel rounded-xl">
            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="border-b px-4 py-3 text-[13.5px] font-semibold"
            >
              Your Projects & Teams
            </div>
            <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y">
              {[...myOwnedProjects, ...myMemberProjects].map((proj) => {
                const isOwner = proj.ownerId === profile.id;
                const pending = proj.applicants.filter((a) => a.status === 'Pending').length;
                return (
                  <div
                    key={proj.id}
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="flex items-center justify-between gap-3 p-4"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-[14px] font-semibold">{proj.title}</span>
                        <StatusBadge
                          label={isOwner ? 'Owner' : 'Member'}
                          tone={isOwner ? 'blue' : 'emerald'}
                        />
                        {isOwner && pending > 0 && (
                          <StatusBadge label={`${pending} pending`} tone="amber" />
                        )}
                      </div>
                      <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12px]">
                        {proj.pitch}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onOpenProject(proj)}
                      style={{ borderColor: 'var(--u-rule-strong)' }}
                      className="inline-flex shrink-0 items-center gap-1 rounded-lg border px-3 py-1.5 text-[12px] font-semibold hover:border-[var(--u-emerald)]"
                    >
                      Open
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="precision-panel rounded-xl">
            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="border-b px-4 py-3 text-[13.5px] font-semibold"
            >
              Outgoing Applications ({myApplications.length})
            </div>
            {myApplications.length === 0 ? (
              <div style={{ color: 'var(--u-muted)' }} className="px-5 py-10 text-center text-[12.5px]">
                No outgoing applications yet. Apply to a team on Collaborate.
              </div>
            ) : (
              <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y">
                {myApplications.map(({ project, application }) => (
                  <div key={application.id} style={{ borderColor: 'var(--u-rule)' }} className="p-4">
                    <div className="flex items-center justify-between">
                      <span className="text-[13.5px] font-semibold">
                        {project.title} · {application.roleTitle}
                      </span>
                      <StatusBadge
                        label={application.status}
                        tone={
                          application.status === 'Accepted'
                            ? 'emerald'
                            : application.status === 'Declined'
                              ? 'rose'
                              : 'amber'
                        }
                      />
                    </div>
                    <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[12px]">
                      {application.message}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {subTab === 'alerts' && (
        <div className="precision-panel rounded-xl">
          <div
            style={{ borderColor: 'var(--u-rule)' }}
            className="flex items-center justify-between border-b px-4 py-3"
          >
            <div className="flex items-center gap-2 text-[13.5px] font-semibold">
              <Bell style={{ color: 'var(--u-emerald)' }} className="h-4 w-4" />
              Notifications
            </div>
            <button
              type="button"
              onClick={onMarkAllRead}
              style={{ color: 'var(--u-emerald)' }}
              className="font-mono text-[11.5px] font-semibold hover:underline"
            >
              Mark all read
            </button>
          </div>
          <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y">
            {notifications.map((n) => (
              <div
                key={n.id}
                style={{ borderColor: 'var(--u-rule)' }}
                className="flex items-start justify-between gap-4 px-4 py-3.5"
              >
                <div className="flex items-start gap-3">
                  <span
                    className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${
                      n.read ? 'bg-white/15' : 'bg-[#10E896]'
                    }`}
                  />
                  <div>
                    <div className="text-[13px] font-semibold">{n.title}</div>
                    <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12px]">
                      {n.body}
                    </p>
                  </div>
                </div>
                <div className="flex shrink-0 items-center gap-3">
                  <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[11px]">
                    {n.timestamp}
                  </span>
                  <button
                    type="button"
                    onClick={() => onNavigate(n.targetRoute)}
                    style={{ borderColor: 'var(--u-rule-strong)' }}
                    className="rounded-lg border px-2.5 py-1 text-[11.5px] font-semibold hover:border-[var(--u-emerald)]"
                  >
                    Open
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
