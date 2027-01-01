import { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Bookmark,
  Check,
  ChevronDown,
  ChevronUp,
  Clock,
  FileCode2,
  Filter,
  FolderGit2,
  GitFork,
  Plus,
  Search,
  Sparkles,
  Star,
  Terminal,
} from 'lucide-react';
import { ALL_SKILLS } from '../data/mockData';
import { Difficulty, IssueItem, RepositoryItem } from '../types';
import {
  DonutBreakdown,
  PipelineFunnel,
  SplineAreaChart,
  TimeSeriesPoint,
} from './ui/Charts';
import {
  LiveDot,
  MetricsStrip,
  SkillChip,
  SlideDrawer,
  StatusBadge,
  ToggleSwitch,
} from './ui/Primitives';
import { PersonAvatar, TechIcon } from './ui/TechIcon';

interface ContributeViewProps {
  issues: IssueItem[];
  repos: RepositoryItem[];
  userSkills: string[];
  bookmarkedIssueIds: string[];
  bookmarkedRepoIds: string[];
  onToggleBookmarkIssue: (id: string) => void;
  onToggleBookmarkRepo: (id: string) => void;
  selectedIssue: IssueItem | null;
  onSelectIssue: (issue: IssueItem | null) => void;
  onOpenSuggestModal: () => void;
  onGoSubmitPr: (prefillUrl?: string) => void;
  skeletonMode?: boolean;
}

const DIFFICULTY_TONE: Record<Difficulty, 'emerald' | 'amber' | 'rose'> = {
  Beginner: 'emerald',
  Intermediate: 'amber',
  Hard: 'rose',
};

const SERIES_BY_RANGE: Record<'7D' | '30D' | '90D', TimeSeriesPoint[]> = {
  '7D': [
    { label: 'Mon', primary: 14, secondary: 6 },
    { label: 'Tue', primary: 19, secondary: 9 },
    { label: 'Wed', primary: 17, secondary: 11 },
    { label: 'Thu', primary: 26, secondary: 15 },
    { label: 'Fri', primary: 23, secondary: 14 },
    { label: 'Sat', primary: 18, secondary: 10 },
    { label: 'Sun', primary: 24, secondary: 16 },
  ],
  '30D': [
    { label: 'W1', primary: 38, secondary: 18 },
    { label: 'W2', primary: 46, secondary: 24 },
    { label: 'W3', primary: 52, secondary: 29 },
    { label: 'W4', primary: 64, secondary: 37 },
  ],
  '90D': [
    { label: 'Oct', primary: 110, secondary: 48 },
    { label: 'Nov', primary: 148, secondary: 72 },
    { label: 'Dec', primary: 186, secondary: 96 },
  ],
};

export function ContributeView({
  issues,
  repos,
  userSkills,
  bookmarkedIssueIds,
  bookmarkedRepoIds,
  onToggleBookmarkIssue,
  onToggleBookmarkRepo,
  selectedIssue,
  onSelectIssue,
  onOpenSuggestModal,
  onGoSubmitPr,
  skeletonMode = false,
}: ContributeViewProps) {
  const [tab, setTab] = useState<'issues' | 'repositories'>('issues');
  const [range, setRange] = useState<'7D' | '30D' | '90D'>('7D');
  const [showCharts, setShowCharts] = useState(false);
  const [matchBannerOpen, setMatchBannerOpen] = useState(true);
  const [search, setSearch] = useState('');
  const [selectedSkills, setSelectedSkills] = useState<string[]>([]);
  const [difficulty, setDifficulty] = useState<Difficulty | 'All'>('All');
  const [bookmarksOnly, setBookmarksOnly] = useState(false);
  const [skillsExpanded, setSkillsExpanded] = useState(false);
  const [selectedRepo, setSelectedRepo] = useState<RepositoryItem | null>(null);
  const [mobileDrawerOpen, setMobileDrawerOpen] = useState(false);

  const toggleSkillFilter = (skill: string) => {
    setSelectedSkills((prev) =>
      prev.includes(skill) ? prev.filter((s) => s !== skill) : [...prev, skill]
    );
  };

  const clearFilters = () => {
    setSearch('');
    setSelectedSkills([]);
    setDifficulty('All');
    setBookmarksOnly(false);
  };

  // Strict PRD separation: Issues filter strictly by issue.skills
  const filteredIssues = useMemo(() => {
    const q = search.trim().toLowerCase();
    return issues.filter((issue) => {
      if (issue.isClosed) return false;
      if (bookmarksOnly && !bookmarkedIssueIds.includes(issue.id)) return false;
      if (difficulty !== 'All' && issue.difficulty !== difficulty) return false;
      if (
        selectedSkills.length > 0 &&
        !selectedSkills.some((s) => issue.skills.includes(s))
      ) {
        return false;
      }
      if (q) {
        const hay = `${issue.title} ${issue.summary} ${issue.repoSlug} ${issue.skills.join(' ')} ${issue.reviewerName}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [issues, search, selectedSkills, difficulty, bookmarksOnly, bookmarkedIssueIds]);

  // Repositories filter strictly by repo.techStack
  const filteredRepos = useMemo(() => {
    const q = search.trim().toLowerCase();
    return repos.filter((repo) => {
      if (bookmarksOnly && !bookmarkedRepoIds.includes(repo.id)) return false;
      if (
        selectedSkills.length > 0 &&
        !selectedSkills.some((s) => repo.techStack.includes(s))
      ) {
        return false;
      }
      if (q) {
        const hay = `${repo.name} ${repo.slug} ${repo.description} ${repo.techStack.join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [repos, search, selectedSkills, bookmarksOnly, bookmarkedRepoIds]);

  const topMatches = useMemo(() => {
    return issues
      .filter((i) => !i.isClosed)
      .map((i) => {
        const overlap = i.skills.filter((s) => userSkills.includes(s));
        const pct = Math.min(
          99,
          Math.round((overlap.length / Math.max(1, i.skills.length)) * 100)
        );
        return { issue: i, overlap, pct };
      })
      .filter((m) => m.overlap.length > 0)
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 3);
  }, [issues, userSkills]);

  // Detect PRD Tag Isolation examples (repos matching selectedSkills whose issues don't all match)
  const isolatedRepoExamples = useMemo(() => {
    if (selectedSkills.length === 0) return [];
    return repos.filter(
      (r) =>
        selectedSkills.some((s) => r.techStack.includes(s)) &&
        issues.some(
          (i) =>
            i.repoId === r.id &&
            !i.isClosed &&
            !selectedSkills.some((s) => i.skills.includes(s))
        )
    );
  }, [repos, issues, selectedSkills]);

  const activeIssue =
    selectedIssue && filteredIssues.some((i) => i.id === selectedIssue.id)
      ? selectedIssue
      : filteredIssues[0] ?? null;

  const difficultyCounts = useMemo(() => {
    const open = issues.filter((i) => !i.isClosed);
    return [
      {
        label: 'Beginner',
        value: open.filter((i) => i.difficulty === 'Beginner').length,
        color: '#10E896',
      },
      {
        label: 'Intermediate',
        value: open.filter((i) => i.difficulty === 'Intermediate').length,
        color: '#3B82F6',
      },
      {
        label: 'Hard',
        value: open.filter((i) => i.difficulty === 'Hard').length,
        color: '#F59E0B',
      },
    ];
  }, [issues]);

  const skillCounts = useMemo(() => {
    const map = new Map<string, number>();
    const source =
      tab === 'issues'
        ? issues.filter((i) => !i.isClosed).flatMap((i) => i.skills)
        : repos.flatMap((r) => r.techStack);
    for (const s of source) {
      map.set(s, (map.get(s) ?? 0) + 1);
    }
    const entries = Array.from(map.entries())
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const max = entries[0]?.[1] ?? 1;
    return entries.map(([name, count]) => ({
      name,
      count,
      pct: Math.round((count / max) * 100),
    }));
  }, [issues, repos, tab]);

  const activeFiltersCount =
    (search ? 1 : 0) +
    selectedSkills.length +
    (tab === 'issues' && difficulty !== 'All' ? 1 : 0) +
    (bookmarksOnly ? 1 : 0);

  return (
    <div className="mx-auto max-w-[1360px] space-y-4 px-4 py-5 lg:px-7">
      {/* Header */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-[22px] font-bold tracking-[-0.03em]">
              Contribute
            </h1>
            <StatusBadge label="Live GitHub Index" tone="emerald" dot pulse />
          </div>
          <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12.5px]">
            Discover skill-isolated issues with exact starter files, or switch to Repositories for full project stacks.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowCharts((p) => !p)}
            style={{
              borderColor: showCharts ? 'var(--u-accent)' : 'var(--u-rule-strong)',
              backgroundColor: showCharts ? 'var(--u-accent-soft)' : 'var(--u-surface)',
              color: showCharts ? 'var(--u-accent)' : 'var(--u-ink)',
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold transition-colors"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            {showCharts ? 'Hide Telemetry' : 'Activity Telemetry'}
          </button>
          <button
            type="button"
            onClick={onOpenSuggestModal}
            style={{
              backgroundColor: 'var(--u-primary)',
              color: 'var(--u-primary-fg)',
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold hover:opacity-90"
          >
            <Plus className="h-3.5 w-3.5" />
            Suggest Issue / Repo
          </button>
        </div>
      </div>

      {/* Unified KPI Metrics Strip */}
      <MetricsStrip
        items={[
          {
            label: 'Open Issues',
            value: issues.filter((i) => !i.isClosed).length,
            sub: `${filteredIssues.length} matching`,
            tone: 'blue',
            pulse: true,
          },
          {
            label: 'Curated Repos',
            value: repos.length,
            sub: `${filteredRepos.length} matching`,
          },
          {
            label: 'Skill Matches',
            value: issues.filter(
              (i) => !i.isClosed && i.skills.some((s) => userSkills.includes(s))
            ).length,
            sub: userSkills.slice(0, 3).join(', '),
            tone: 'emerald',
          },
          {
            label: 'Saved Bookmarks',
            value: bookmarkedIssueIds.length + bookmarkedRepoIds.length,
            sub: `${bookmarkedIssueIds.length} issues · ${bookmarkedRepoIds.length} repos`,
          },
        ]}
      />

      {/* Collapsible Telemetry Insights */}
      {showCharts && (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="precision-panel rounded-xl p-4 lg:col-span-7">
            <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
              <div>
                <div className="text-[13px] font-semibold">
                  Contributor Activity & Merge Flow
                </div>
                <div style={{ color: 'var(--u-muted)' }} className="text-[11.5px]">
                  Hover points to inspect daily claimed issues vs verified merges
                </div>
              </div>
              <div
                style={{
                  backgroundColor: 'var(--u-surface-2)',
                  borderColor: 'var(--u-rule)',
                }}
                className="inline-flex rounded-lg border p-0.5"
              >
                {(['7D', '30D', '90D'] as const).map((r) => (
                  <button
                    key={r}
                    type="button"
                    onClick={() => setRange(r)}
                    style={
                      range === r
                        ? {
                            backgroundColor: 'var(--u-primary)',
                            color: 'var(--u-primary-fg)',
                          }
                        : { color: 'var(--u-muted)' }
                    }
                    className="rounded-md px-2 py-0.5 font-mono text-[11px] font-semibold"
                  >
                    {r}
                  </button>
                ))}
              </div>
            </div>

            <SplineAreaChart
              data={SERIES_BY_RANGE[range]}
              primaryLabel="Issues Claimed"
              secondaryLabel="PRs Merged"
              height={158}
            />
          </div>

          <div className="precision-panel flex flex-col justify-between rounded-xl p-4 lg:col-span-5">
            <div className="mb-2 flex items-center justify-between">
              <div>
                <div className="text-[13px] font-semibold">
                  Difficulty Breakdown
                </div>
                <div style={{ color: 'var(--u-muted)' }} className="text-[11.5px]">
                  Click a ring segment to filter tasks
                </div>
              </div>
              {difficulty !== 'All' && (
                <button
                  type="button"
                  onClick={() => setDifficulty('All')}
                  style={{ color: 'var(--u-emerald)' }}
                  className="font-mono text-[11px] font-semibold hover:underline"
                >
                  Clear ({difficulty})
                </button>
              )}
            </div>

            <DonutBreakdown
              slices={difficultyCounts}
              centerValue={issues.filter((i) => !i.isClosed).length}
              centerLabel="Open tasks"
              activeLabel={difficulty === 'All' ? null : difficulty}
              onSliceClick={(lbl) => {
                setTab('issues');
                setDifficulty((prev) =>
                  prev === lbl ? 'All' : (lbl as Difficulty)
                );
              }}
            />

            <div style={{ borderColor: 'var(--u-rule)' }} className="mt-3 border-t pt-3">
              <PipelineFunnel
                steps={[
                  { label: 'Scoped', count: 142, pct: 100, color: '#3B82F6' },
                  { label: 'Guides', count: 105, pct: 74, color: '#60A5FA' },
                  { label: 'PRs', count: 65, pct: 46, color: '#10E896' },
                  { label: 'Merged', count: 54, pct: 38, color: '#059669' },
                ]}
              />
            </div>
          </div>
        </div>
      )}

      {/* LangGraph AI Skill Match Banner */}
      <div className="precision-panel overflow-hidden rounded-xl">
        <div
          style={{ backgroundColor: 'var(--u-surface-2)' }}
          className="flex flex-wrap items-center justify-between gap-3 px-4 py-2.5"
        >
          <div className="flex items-center gap-2.5">
            <span
              style={{
                backgroundColor: 'var(--u-emerald-soft)',
                borderColor: 'rgba(16, 232, 150, 0.25)',
              }}
              className="flex h-7 w-7 items-center justify-center rounded-lg border"
            >
              <TechIcon name="LangGraph" size={14} />
            </span>
            <div>
              <div className="flex items-center gap-2 text-[12.5px] font-semibold">
                <span>AI Skill Match Helper</span>
                <span
                  style={{ color: 'var(--u-emerald)' }}
                  className="font-mono text-[10.5px]"
                >
                  LangGraph Ranker
                </span>
              </div>
              <div style={{ color: 'var(--u-muted)' }} className="text-[11.5px]">
                Top open-source tasks calibrated to your stack ({userSkills.join(', ')})
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => {
                setTab('issues');
                setSelectedSkills(userSkills);
              }}
              style={{
                backgroundColor: 'var(--u-emerald-soft)',
                color: 'var(--u-emerald)',
                borderColor: 'rgba(16, 232, 150, 0.28)',
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 font-mono text-[11px] font-semibold transition-opacity hover:opacity-85"
            >
              <Sparkles className="h-3 w-3" />
              Filter to my stack
            </button>
            <button
              type="button"
              onClick={() => setMatchBannerOpen((p) => !p)}
              style={{ color: 'var(--u-muted)' }}
              className="rounded-md p-1 hover:text-[var(--u-ink)]"
              aria-label="Toggle AI match suggestions"
            >
              {matchBannerOpen ? (
                <ChevronUp className="h-4 w-4" />
              ) : (
                <ChevronDown className="h-4 w-4" />
              )}
            </button>
          </div>
        </div>

        {matchBannerOpen && (
          <div
            style={{ borderColor: 'var(--u-rule)' }}
            className="grid gap-2.5 border-t p-3 md:grid-cols-3"
          >
            {topMatches.map(({ issue, overlap, pct }) => (
              <button
                key={issue.id}
                type="button"
                onClick={() => {
                  setTab('issues');
                  onSelectIssue(issue);
                  setMobileDrawerOpen(true);
                }}
                style={{
                  backgroundColor: 'var(--u-surface-2)',
                  borderColor: 'var(--u-rule)',
                }}
                className="flex flex-col justify-between rounded-lg border p-3 text-left transition-all hover:border-[var(--u-emerald)]"
              >
                <div className="flex items-center justify-between gap-2">
                  <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
                    {issue.repoSlug} #{issue.number}
                  </span>
                  <span
                    style={{
                      backgroundColor: 'var(--u-emerald-soft)',
                      color: 'var(--u-emerald)',
                    }}
                    className="rounded-full px-2 py-0.5 font-mono text-[10.5px] font-semibold"
                  >
                    {pct}% match
                  </span>
                </div>
                <div className="mt-1.5 line-clamp-1 text-[13px] font-semibold">
                  {issue.title}
                </div>
                <div className="mt-2 flex items-center justify-between gap-2">
                  <div className="flex flex-wrap gap-1">
                    {overlap.map((s) => (
                      <SkillChip key={s} label={s} size="xs" active />
                    ))}
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-60" />
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Skill Proportion Strip */}
      <div className="precision-panel rounded-xl p-3.5">
        <div className="mb-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <span className="text-[12px] font-semibold">
              {tab === 'issues'
                ? 'Issue-Level Skill Distribution'
                : 'Full Repository Stack Distribution'}
            </span>
            <StatusBadge
              label={tab === 'issues' ? 'Isolated to Task' : 'Full Repo Stack'}
              tone={tab === 'issues' ? 'emerald' : 'blue'}
            />
          </div>
          {isolatedRepoExamples.length > 0 && tab === 'issues' && (
            <span
              style={{ color: 'var(--u-emerald)' }}
              className="font-mono text-[11px]"
            >
              Strict Isolation: {isolatedRepoExamples.map((r) => r.slug).join(', ')} unrelated tasks hidden
            </span>
          )}
        </div>

        <div className="grid gap-2 sm:grid-cols-3 lg:grid-cols-6">
          {skillCounts.map((s) => {
            const active = selectedSkills.includes(s.name);
            return (
              <button
                key={s.name}
                type="button"
                onClick={() => toggleSkillFilter(s.name)}
                style={{
                  borderColor: active ? 'var(--u-emerald)' : 'var(--u-rule)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="relative overflow-hidden rounded-lg border px-2.5 py-2 text-left transition-all hover:border-[var(--u-rule-strong)]"
              >
                <div
                  style={{
                    width: `${s.pct}%`,
                    backgroundColor: active
                      ? 'var(--u-emerald-soft)'
                      : 'var(--u-surface-3)',
                  }}
                  className="absolute inset-y-0 left-0 transition-all duration-300"
                />
                <div className="relative flex items-center justify-between gap-2">
                  <span className="flex items-center gap-1.5 truncate font-mono text-[11.5px] font-medium">
                    <TechIcon name={s.name} size={13} />
                    {s.name}
                  </span>
                  <span className="tabular-nums font-mono text-[11.5px] font-semibold">
                    {s.count}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Segmented Switcher + Search + Filters */}
      <div className="flex flex-col justify-between gap-2.5 md:flex-row md:items-center">
        <div
          style={{
            backgroundColor: 'var(--u-surface)',
            borderColor: 'var(--u-rule)',
          }}
          className="inline-flex self-start rounded-xl border p-1"
        >
          <button
            type="button"
            onClick={() => setTab('issues')}
            style={
              tab === 'issues'
                ? {
                    backgroundColor: 'var(--u-primary)',
                    color: 'var(--u-primary-fg)',
                  }
                : { color: 'var(--u-muted)' }
            }
            className="rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors"
          >
            Issues{' '}
            <span className="ml-1 tabular-nums font-mono opacity-80">
              {filteredIssues.length}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setTab('repositories')}
            style={
              tab === 'repositories'
                ? {
                    backgroundColor: 'var(--u-primary)',
                    color: 'var(--u-primary-fg)',
                  }
                : { color: 'var(--u-muted)' }
            }
            className="rounded-lg px-3.5 py-1.5 text-[12.5px] font-semibold transition-colors"
          >
            Repositories{' '}
            <span className="ml-1 tabular-nums font-mono opacity-80">
              {filteredRepos.length}
            </span>
          </button>
        </div>

        <div className="flex flex-1 flex-wrap items-center justify-end gap-2">
          <div className="relative min-w-[220px] flex-1 md:max-w-sm">
            <Search
              style={{ color: 'var(--u-faint)' }}
              className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder={
                tab === 'issues'
                  ? 'Search issues, repo, reviewer...'
                  : 'Search repositories or tech stack...'
              }
              style={{
                backgroundColor: 'var(--u-surface)',
                borderColor: 'var(--u-rule)',
              }}
              className="w-full rounded-lg border py-1.5 pr-3 pl-8 text-[12.5px] focus:border-[var(--u-emerald)] focus:outline-none"
            />
          </div>

          {tab === 'issues' && (
            <select
              aria-label="Filter by difficulty"
              value={difficulty}
              onChange={(e) => setDifficulty(e.target.value as Difficulty | 'All')}
              style={{
                backgroundColor: 'var(--u-surface)',
                borderColor: 'var(--u-rule)',
              }}
              className="rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium focus:outline-none"
            >
              <option value="All">All difficulties</option>
              <option value="Beginner">Beginner</option>
              <option value="Intermediate">Intermediate</option>
              <option value="Hard">Hard</option>
            </select>
          )}

          <button
            type="button"
            onClick={() => setSkillsExpanded((p) => !p)}
            style={
              selectedSkills.length > 0 || skillsExpanded
                ? {
                    backgroundColor: 'var(--u-emerald-soft)',
                    color: 'var(--u-emerald)',
                    borderColor: 'var(--u-emerald)',
                  }
                : {
                    backgroundColor: 'var(--u-surface)',
                    borderColor: 'var(--u-rule)',
                  }
            }
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12.5px] font-medium"
          >
            <Filter className="h-3.5 w-3.5" />
            Skills{selectedSkills.length > 0 ? ` (${selectedSkills.length})` : ''}
          </button>

          <div
            style={{
              backgroundColor: 'var(--u-surface)',
              borderColor: 'var(--u-rule)',
            }}
            className="flex items-center gap-2 rounded-lg border px-2.5 py-1"
          >
            <ToggleSwitch
              checked={bookmarksOnly}
              onChange={setBookmarksOnly}
              label="Bookmarked only"
            />
            <span className="text-[12px] font-medium">Saved only</span>
          </div>

          {activeFiltersCount > 0 && (
            <button
              type="button"
              onClick={clearFilters}
              style={{ color: 'var(--u-emerald)' }}
              className="px-1 font-mono text-[11.5px] font-semibold hover:underline"
            >
              Reset ({activeFiltersCount})
            </button>
          )}
        </div>
      </div>

      {(skillsExpanded || selectedSkills.length > 0) && (
        <div className="precision-panel flex flex-wrap items-center gap-1.5 rounded-xl p-3">
          {ALL_SKILLS.map((skill) => (
            <SkillChip
              key={skill}
              label={skill}
              size="xs"
              active={selectedSkills.includes(skill)}
              onClick={() => toggleSkillFilter(skill)}
            />
          ))}
        </div>
      )}

      {/* Skeleton Loading Preview Mode */}
      {skeletonMode ? (
        <div className="grid gap-4 lg:grid-cols-12">
          <div className="precision-panel space-y-3 rounded-xl p-4 lg:col-span-7">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                style={{ borderColor: 'var(--u-rule)' }}
                className="space-y-2.5 rounded-lg border p-3.5"
              >
                <div className="flex items-center gap-2">
                  <div className="skeleton-shimmer h-3.5 w-28 rounded" />
                  <div className="skeleton-shimmer h-4 w-16 rounded-full" />
                </div>
                <div className="skeleton-shimmer h-4 w-3/4 rounded" />
                <div className="skeleton-shimmer h-3 w-full rounded" />
                <div className="flex gap-2">
                  <div className="skeleton-shimmer h-5 w-16 rounded" />
                  <div className="skeleton-shimmer h-5 w-14 rounded" />
                </div>
              </div>
            ))}
          </div>
          <div className="precision-panel hidden space-y-4 rounded-xl p-5 lg:col-span-5 lg:block">
            <div className="skeleton-shimmer h-4 w-36 rounded" />
            <div className="skeleton-shimmer h-6 w-4/5 rounded" />
            <div className="skeleton-shimmer h-20 w-full rounded-lg" />
            <div className="skeleton-shimmer h-32 w-full rounded-lg" />
          </div>
        </div>
      ) : tab === 'issues' ? (
        <div className="grid items-start gap-4 lg:grid-cols-12">
          {/* Left: Issue List */}
          <div className="precision-panel overflow-hidden rounded-xl lg:col-span-7">
            <div
              style={{
                backgroundColor: 'var(--u-surface-2)',
                borderColor: 'var(--u-rule)',
                color: 'var(--u-muted)',
              }}
              className="flex items-center justify-between border-b px-4 py-2.5 font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase"
            >
              <span>Curated Open-Source Tasks ({filteredIssues.length})</span>
              <span>Select row to inspect guide</span>
            </div>

            {filteredIssues.length === 0 ? (
              <div className="px-6 py-14 text-center">
                <p className="text-[14px] font-semibold">
                  No issues match your current filters.
                </p>
                <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[12.5px]">
                  {isolatedRepoExamples.length > 0
                    ? `Note: ${isolatedRepoExamples.map((r) => r.slug).join(', ')} matched in Repositories, but none of its open issues strictly require ${selectedSkills.join(', ')}.`
                    : 'Try switching to Repositories to search full project stacks, or reset filters.'}
                </p>
                <div className="mt-4 flex justify-center gap-2">
                  {isolatedRepoExamples.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTab('repositories')}
                      style={{
                        borderColor: 'var(--u-rule-strong)',
                        backgroundColor: 'var(--u-surface-2)',
                      }}
                      className="rounded-lg border px-3.5 py-1.5 text-[12px] font-semibold"
                    >
                      View Repositories ({filteredRepos.length})
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={clearFilters}
                    style={{
                      backgroundColor: 'var(--u-primary)',
                      color: 'var(--u-primary-fg)',
                    }}
                    className="rounded-lg px-4 py-1.5 text-[12px] font-semibold"
                  >
                    Clear filters
                  </button>
                </div>
              </div>
            ) : (
              <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y">
                {filteredIssues.map((issue) => {
                  const isSaved = bookmarkedIssueIds.includes(issue.id);
                  const isSelected = activeIssue?.id === issue.id;
                  return (
                    <div
                      key={issue.id}
                      onClick={() => {
                        onSelectIssue(issue);
                        setMobileDrawerOpen(true);
                      }}
                      style={{
                        borderColor: 'var(--u-rule)',
                        backgroundColor: isSelected
                          ? 'var(--u-emerald-soft)'
                          : 'transparent',
                      }}
                      className="group cursor-pointer px-4 py-3.5 transition-colors hover:bg-white/[0.03]"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              style={{ color: 'var(--u-muted)' }}
                              className="font-mono text-[11.5px] font-medium"
                            >
                              {issue.repoSlug} #{issue.number}
                            </span>
                            <StatusBadge
                              label={issue.difficulty}
                              tone={DIFFICULTY_TONE[issue.difficulty]}
                              dot
                            />
                            <span
                              style={{ color: 'var(--u-faint)' }}
                              className="font-mono text-[11px]"
                            >
                              {issue.estimatedHours}
                            </span>
                          </div>

                          <h3 className="mt-1.5 text-[14.5px] font-semibold tracking-[-0.01em] group-hover:text-[var(--u-emerald)]">
                            {issue.title}
                          </h3>
                          <p
                            style={{ color: 'var(--u-muted)' }}
                            className="mt-0.5 line-clamp-1 text-[12.5px]"
                          >
                            {issue.summary}
                          </p>

                          <div className="mt-2.5 flex flex-wrap items-center justify-between gap-2">
                            <div className="flex flex-wrap gap-1.5">
                              {issue.skills.map((skill) => (
                                <SkillChip key={skill} label={skill} size="xs" />
                              ))}
                            </div>
                            <div className="flex items-center gap-1.5">
                              <PersonAvatar name={issue.reviewerName} size={20} />
                              <span
                                style={{ color: 'var(--u-muted)' }}
                                className="text-[11px]"
                              >
                                {issue.reviewerName}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div
                          className="flex shrink-0 items-center gap-1.5"
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            aria-label={isSaved ? 'Remove issue bookmark' : 'Bookmark issue'}
                            onClick={() => onToggleBookmarkIssue(issue.id)}
                            style={
                              isSaved
                                ? {
                                    backgroundColor: 'var(--u-primary)',
                                    color: 'var(--u-primary-fg)',
                                  }
                                : {
                                    color: 'var(--u-muted)',
                                    borderColor: 'var(--u-rule)',
                                  }
                            }
                            className="rounded-lg border p-1.5 transition-colors hover:border-[var(--u-rule-strong)]"
                          >
                            <Bookmark
                              className="h-3.5 w-3.5"
                              fill={isSaved ? 'currentColor' : 'none'}
                            />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Right: Inline Where-to-Start Inspector (Desktop) */}
          <div className="hidden lg:sticky lg:top-26 lg:col-span-5 lg:block">
            {activeIssue ? (
              <div className="precision-panel overflow-hidden rounded-xl">
                <div
                  style={{
                    backgroundColor: 'var(--u-surface-2)',
                    borderColor: 'var(--u-rule)',
                  }}
                  className="flex items-center justify-between border-b px-4 py-3"
                >
                  <div className="flex items-center gap-2">
                    <LiveDot color="var(--u-emerald)" size={6} />
                    <span className="font-mono text-[12px] font-semibold">
                      {activeIssue.repoSlug} #{activeIssue.number}
                    </span>
                  </div>
                  <StatusBadge label={activeIssue.reviewerSla} tone="emerald" />
                </div>

                <div className="space-y-4 p-5">
                  <div>
                    <h2 className="font-display text-[17px] font-bold tracking-[-0.02em]">
                      {activeIssue.title}
                    </h2>
                    <p
                      style={{ color: 'var(--u-ink-2)' }}
                      className="mt-1.5 text-[12.5px] leading-relaxed"
                    >
                      {activeIssue.fullDescription}
                    </p>
                  </div>

                  {/* Maintainer Card */}
                  <div
                    style={{
                      backgroundColor: 'var(--u-surface-2)',
                      borderColor: 'var(--u-rule)',
                    }}
                    className="flex items-center justify-between rounded-lg border px-3 py-2.5"
                  >
                    <div className="flex items-center gap-2.5">
                      <PersonAvatar name={activeIssue.reviewerName} size={30} />
                      <div>
                        <div className="text-[12.5px] font-semibold">
                          {activeIssue.reviewerName}
                        </div>
                        <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
                          {activeIssue.reviewerHandle} · Maintainer
                        </div>
                      </div>
                    </div>
                    <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[11px]">
                      ~{activeIssue.estimatedHours}
                    </span>
                  </div>

                  {/* LangGraph Where-to-Start Box */}
                  <div
                    style={{
                      backgroundColor: 'var(--u-surface-2)',
                      borderColor: 'var(--u-rule)',
                    }}
                    className="rounded-xl border p-4"
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.06em] uppercase">
                        <Terminal style={{ color: 'var(--u-emerald)' }} className="h-3.5 w-3.5" />
                        Where to Start · File Map
                      </div>
                      <TechIcon name="LangGraph" size={13} />
                    </div>
                    <div className="mt-2.5 space-y-1.5">
                      {activeIssue.whereToStart.files.map((f) => (
                        <div
                          key={f}
                          style={{
                            backgroundColor: 'var(--u-surface)',
                            borderColor: 'var(--u-rule)',
                          }}
                          className="flex items-center gap-2 rounded-lg border px-2.5 py-1.5 font-mono text-[11px]"
                        >
                          <FileCode2
                            style={{ color: 'var(--u-accent)' }}
                            className="h-3.5 w-3.5 shrink-0"
                          />
                          <span className="truncate">{f}</span>
                        </div>
                      ))}
                    </div>

                    <ol className="mt-3.5 space-y-2">
                      {activeIssue.whereToStart.steps.map((step, idx) => (
                        <li
                          key={step}
                          style={{ color: 'var(--u-ink-2)' }}
                          className="flex items-start gap-2.5 text-[12px] leading-snug"
                        >
                          <span
                            style={{
                              backgroundColor: 'var(--u-primary)',
                              color: 'var(--u-primary-fg)',
                            }}
                            className="mt-0.5 flex h-4.5 w-4.5 shrink-0 items-center justify-center rounded-full font-mono text-[10px] font-bold"
                          >
                            {idx + 1}
                          </span>
                          <span>{step}</span>
                        </li>
                      ))}
                    </ol>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() =>
                        onGoSubmitPr(
                          activeIssue.githubUrl.replace('/issues/', '/pull/')
                        )
                      }
                      style={{ color: 'var(--u-emerald)' }}
                      className="font-mono text-[11.5px] font-semibold hover:underline"
                    >
                      Already fixed it? Verify PR →
                    </button>
                    <a
                      href={activeIssue.githubUrl}
                      target="_blank"
                      rel="noreferrer"
                      style={{
                        backgroundColor: 'var(--u-primary)',
                        color: 'var(--u-primary-fg)',
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold hover:opacity-90"
                    >
                      <TechIcon name="GitHub" size={13} />
                      Open on GitHub
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                </div>
              </div>
            ) : (
              <div
                style={{ color: 'var(--u-muted)' }}
                className="precision-panel rounded-xl p-8 text-center text-[12.5px]"
              >
                Select an issue on the left to inspect its file guide.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {filteredRepos.length === 0 ? (
            <div className="precision-panel col-span-full rounded-xl px-6 py-14 text-center">
              <p className="text-[14px] font-semibold">
                No repositories match these filters.
              </p>
              <button
                type="button"
                onClick={clearFilters}
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="mt-4 rounded-lg px-4 py-1.5 text-[12px] font-semibold"
              >
                Reset filters
              </button>
            </div>
          ) : (
            filteredRepos.map((repo) => {
              const isSaved = bookmarkedRepoIds.includes(repo.id);
              const repoIssuesCount = issues.filter(
                (i) => i.repoId === repo.id && !i.isClosed
              ).length;
              return (
                <div
                  key={repo.id}
                  className="precision-panel flex flex-col justify-between rounded-xl p-5 transition-all hover:border-[var(--u-emerald)]"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        <span
                          style={{
                            backgroundColor: 'var(--u-surface-2)',
                            borderColor: 'var(--u-rule)',
                          }}
                          className="flex h-9 w-9 items-center justify-center rounded-lg border"
                        >
                          <FolderGit2 className="h-4.5 w-4.5 text-[#10E896]" />
                        </span>
                        <div>
                          <h3 className="font-display text-[15px] font-bold">
                            {repo.name}
                          </h3>
                          <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
                            {repo.slug} · {repo.license}
                          </div>
                        </div>
                      </div>
                      <button
                        type="button"
                        aria-label={
                          isSaved ? 'Remove repository bookmark' : 'Bookmark repository'
                        }
                        onClick={() => onToggleBookmarkRepo(repo.id)}
                        style={
                          isSaved
                            ? {
                                backgroundColor: 'var(--u-primary)',
                                color: 'var(--u-primary-fg)',
                              }
                            : {
                                color: 'var(--u-muted)',
                                borderColor: 'var(--u-rule)',
                              }
                        }
                        className="rounded-lg border p-1.5"
                      >
                        <Bookmark
                          className="h-3.5 w-3.5"
                          fill={isSaved ? 'currentColor' : 'none'}
                        />
                      </button>
                    </div>

                    <p
                      style={{ color: 'var(--u-muted)' }}
                      className="mt-3 text-[12.5px] leading-relaxed"
                    >
                      {repo.description}
                    </p>

                    <div className="mt-3.5 flex flex-wrap gap-1.5">
                      {repo.techStack.map((tech) => (
                        <SkillChip key={tech} label={tech} size="xs" />
                      ))}
                    </div>
                  </div>

                  <div
                    style={{ borderColor: 'var(--u-rule)', color: 'var(--u-muted)' }}
                    className="mt-4 flex items-center justify-between border-t pt-3.5 text-[11.5px]"
                  >
                    <div className="flex items-center gap-3 tabular-nums font-mono">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3.5 w-3.5 text-[#F59E0B]" />
                        {repo.stars.toLocaleString()}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <GitFork className="h-3.5 w-3.5" />
                        {repoIssuesCount} open
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setSelectedRepo(repo)}
                      style={{ color: 'var(--u-emerald)' }}
                      className="inline-flex items-center gap-1 font-mono text-[11.5px] font-semibold hover:underline"
                    >
                      See issues ({repoIssuesCount})
                      <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Mobile Slide-Over Issue Guide Drawer */}
      <div className="lg:hidden">
        <SlideDrawer
          open={mobileDrawerOpen && Boolean(selectedIssue)}
          onClose={() => {
            setMobileDrawerOpen(false);
            onSelectIssue(null);
          }}
          subtitle={
            selectedIssue
              ? `${selectedIssue.repoSlug} · Issue #${selectedIssue.number}`
              : undefined
          }
          title={selectedIssue?.title ?? ''}
          footer={
            selectedIssue && (
              <div className="flex flex-wrap items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const url = selectedIssue.githubUrl.replace('/issues/', '/pull/');
                    setMobileDrawerOpen(false);
                    onSelectIssue(null);
                    onGoSubmitPr(url);
                  }}
                  style={{ color: 'var(--u-emerald)' }}
                  className="font-mono text-[12px] font-semibold hover:underline"
                >
                  Verify PR →
                </button>
                <a
                  href={selectedIssue.githubUrl}
                  target="_blank"
                  rel="noreferrer"
                  style={{
                    backgroundColor: 'var(--u-primary)',
                    color: 'var(--u-primary-fg)',
                  }}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold"
                >
                  GitHub
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            )
          }
        >
          {selectedIssue && (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2">
                <StatusBadge
                  label={selectedIssue.difficulty}
                  tone={DIFFICULTY_TONE[selectedIssue.difficulty]}
                  dot
                />
                <span
                  style={{ color: 'var(--u-muted)' }}
                  className="ml-auto inline-flex items-center gap-1 font-mono text-[11.5px]"
                >
                  <Clock className="h-3.5 w-3.5" />
                  {selectedIssue.estimatedHours}
                </span>
              </div>
              <p style={{ color: 'var(--u-ink-2)' }} className="text-[13px] leading-relaxed">
                {selectedIssue.fullDescription}
              </p>
              <div className="space-y-1.5">
                {selectedIssue.whereToStart.files.map((f) => (
                  <div
                    key={f}
                    style={{
                      backgroundColor: 'var(--u-surface-2)',
                      borderColor: 'var(--u-rule)',
                    }}
                    className="rounded-lg border px-2.5 py-1.5 font-mono text-[11px]"
                  >
                    {f}
                  </div>
                ))}
              </div>
            </div>
          )}
        </SlideDrawer>
      </div>

      {/* Repository Inspector Drawer */}
      <SlideDrawer
        open={Boolean(selectedRepo)}
        onClose={() => setSelectedRepo(null)}
        subtitle={selectedRepo ? `${selectedRepo.slug} · ${selectedRepo.license}` : undefined}
        title={selectedRepo?.name ?? ''}
        footer={
          selectedRepo && (
            <div className="flex items-center justify-between">
              <a
                href={selectedRepo.guidelinesUrl}
                target="_blank"
                rel="noreferrer"
                className="font-mono text-[12px] font-medium hover:underline"
              >
                CONTRIBUTING.md ↗
              </a>
              <a
                href={selectedRepo.url}
                target="_blank"
                rel="noreferrer"
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-[12.5px] font-semibold"
              >
                Open repository
                <ArrowUpRight className="h-3.5 w-3.5" />
              </a>
            </div>
          )
        }
      >
        {selectedRepo && (
          <div className="space-y-4">
            <p style={{ color: 'var(--u-ink-2)' }} className="text-[13px] leading-relaxed">
              {selectedRepo.description}
            </p>
            <div>
              <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px] font-semibold uppercase">
                Full Tech Stack
              </div>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {selectedRepo.techStack.map((tech) => (
                  <SkillChip key={tech} label={tech} size="xs" />
                ))}
              </div>
            </div>
            <div className="precision-subpanel rounded-xl p-3.5">
              <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px] font-semibold uppercase">
                Contribution Guidelines
              </div>
              <p className="mt-1 text-[12.5px]">{selectedRepo.guidelinesSummary}</p>
            </div>
            <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y rounded-xl border">
              {issues
                .filter((i) => i.repoId === selectedRepo.id && !i.isClosed)
                .map((issue) => (
                  <button
                    key={issue.id}
                    type="button"
                    onClick={() => {
                      setSelectedRepo(null);
                      setTab('issues');
                      onSelectIssue(issue);
                      setMobileDrawerOpen(true);
                    }}
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="flex w-full items-center justify-between gap-3 px-3.5 py-2.5 text-left hover:bg-white/[0.03]"
                  >
                    <div className="min-w-0">
                      <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
                        #{issue.number} · {issue.difficulty}
                      </span>
                      <div className="truncate text-[13px] font-medium">{issue.title}</div>
                    </div>
                    <Check className="h-4 w-4 shrink-0 opacity-40" />
                  </button>
                ))}
            </div>
          </div>
        )}
      </SlideDrawer>
    </div>
  );
}
