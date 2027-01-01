import React, { useEffect, useMemo, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Compass,
  FolderGit2,
  Home,
  PlusCircle,
  Search,
  ShieldCheck,
  UserCircle2,
  Users,
} from 'lucide-react';
import { AppRoute, CollabProject, IssueItem, RepositoryItem, UserRole } from '../types';

interface CommandPaletteProps {
  open: boolean;
  onClose: () => void;
  role: UserRole;
  issues: IssueItem[];
  repos: RepositoryItem[];
  projects: CollabProject[];
  onNavigate: (route: AppRoute) => void;
  onSelectIssue: (issue: IssueItem) => void;
  onSelectProject: (project: CollabProject) => void;
  onOpenSuggest: () => void;
}

export function CommandPalette({
  open,
  onClose,
  role,
  issues,
  repos,
  projects,
  onNavigate,
  onSelectIssue,
  onSelectProject,
  onOpenSuggest,
}: CommandPaletteProps) {
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (open) setQuery('');
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const q = query.trim().toLowerCase();

  const navActions = useMemo(() => {
    const items: {
      label: string;
      hint: string;
      icon: React.ComponentType<{ className?: string }>;
      run: () => void;
    }[] = [
      { label: 'Overview & Product Landing', hint: 'Home', icon: Home, run: () => onNavigate('landing') },
      { label: 'Contribute (Issues & Repositories)', hint: 'Workspace', icon: Compass, run: () => onNavigate('contribute') },
      { label: 'Collaborate (Student Teams)', hint: 'Workspace', icon: Users, run: () => onNavigate('collaborate') },
      { label: 'Post a New Project Idea', hint: 'Create', icon: PlusCircle, run: () => onNavigate('create-project') },
      { label: 'My Work & PR Verification', hint: 'Verify', icon: Briefcase, run: () => onNavigate('my-work') },
      { label: 'Profile & Privacy Builder', hint: 'Settings', icon: UserCircle2, run: () => onNavigate('profile') },
      { label: 'Public Recruiter Portfolio (/u/mirarao)', hint: 'Public', icon: FolderGit2, run: () => onNavigate('portfolio') },
      { label: 'Suggest an Open-Source Issue or Repo', hint: 'Modal', icon: PlusCircle, run: onOpenSuggest },
    ];
    if (role === 'admin') {
      items.push({
        label: 'Admin & Moderation Console',
        hint: 'Admin',
        icon: ShieldCheck,
        run: () => onNavigate('admin'),
      });
    }
    if (!q) return items;
    return items.filter((item) => item.label.toLowerCase().includes(q));
  }, [q, role, onNavigate, onOpenSuggest]);

  const matchedIssues = useMemo(() => {
    if (!q) return issues.slice(0, 3);
    return issues
      .filter(
        (i) =>
          i.title.toLowerCase().includes(q) ||
          i.repoSlug.toLowerCase().includes(q) ||
          i.skills.some((s) => s.toLowerCase().includes(q))
      )
      .slice(0, 4);
  }, [q, issues]);

  const matchedProjects = useMemo(() => {
    if (!q) return projects.slice(0, 2);
    return projects
      .filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.pitch.toLowerCase().includes(q)
      )
      .slice(0, 3);
  }, [q, projects]);

  const matchedRepos = useMemo(() => {
    if (!q) return [];
    return repos
      .filter(
        (r) =>
          r.slug.toLowerCase().includes(q) ||
          r.techStack.some((t) => t.toLowerCase().includes(q))
      )
      .slice(0, 3);
  }, [q, repos]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-start justify-center px-4 pt-[12vh]">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-[3px]" onClick={onClose} />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          backgroundColor: 'var(--u-surface)',
          borderColor: 'var(--u-rule-strong)',
          color: 'var(--u-ink)',
        }}
        className="animate-modal-in relative z-10 w-full max-w-xl overflow-hidden rounded-2xl border shadow-2xl"
      >
        <div
          style={{ borderColor: 'var(--u-rule)' }}
          className="flex items-center gap-3 border-b px-4 py-3.5"
        >
          <Search style={{ color: 'var(--u-emerald)' }} className="h-4 w-4" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Jump to page, search issues, skills, repos, or teams..."
            className="w-full bg-transparent text-[14px] placeholder:opacity-50 focus:outline-none"
          />
          <kbd
            style={{
              backgroundColor: 'var(--u-surface-2)',
              borderColor: 'var(--u-rule)',
              color: 'var(--u-muted)',
            }}
            className="rounded border px-1.5 py-0.5 font-mono text-[10.5px]"
          >
            ESC
          </kbd>
        </div>

        <div className="max-h-[60vh] overflow-y-auto p-2">
          {navActions.length > 0 && (
            <div className="mb-2">
              <div
                style={{ color: 'var(--u-faint)' }}
                className="px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase"
              >
                Navigation & Actions
              </div>
              {navActions.map((act) => {
                const Icon = act.icon;
                return (
                  <button
                    key={act.label}
                    type="button"
                    onClick={() => {
                      act.run();
                      onClose();
                    }}
                    className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-white/[0.05]"
                  >
                    <span className="flex items-center gap-2.5">
                      <Icon className="h-4 w-4 opacity-70" />
                      {act.label}
                    </span>
                    <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[11px]">
                      {act.hint}
                    </span>
                  </button>
                );
              })}
            </div>
          )}

          {matchedIssues.length > 0 && (
            <div className="mb-2">
              <div
                style={{ color: 'var(--u-faint)' }}
                className="px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase"
              >
                Issues
              </div>
              {matchedIssues.map((issue) => (
                <button
                  key={issue.id}
                  type="button"
                  onClick={() => {
                    onNavigate('contribute');
                    onSelectIssue(issue);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[0.05]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium">{issue.title}</div>
                    <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
                      {issue.repoSlug} #{issue.number} · {issue.skills.join(', ')}
                    </div>
                  </div>
                  <ArrowRight className="h-3.5 w-3.5 shrink-0 opacity-50" />
                </button>
              ))}
            </div>
          )}

          {matchedProjects.length > 0 && (
            <div className="mb-2">
              <div
                style={{ color: 'var(--u-faint)' }}
                className="px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase"
              >
                Student Teams
              </div>
              {matchedProjects.map((proj) => (
                <button
                  key={proj.id}
                  type="button"
                  onClick={() => {
                    onNavigate('collaborate');
                    onSelectProject(proj);
                    onClose();
                  }}
                  className="flex w-full items-center justify-between gap-3 rounded-lg px-2.5 py-2 text-left transition-colors hover:bg-white/[0.05]"
                >
                  <div className="min-w-0">
                    <div className="truncate text-[13px] font-medium">{proj.title}</div>
                    <div style={{ color: 'var(--u-muted)' }} className="truncate text-[11.5px]">
                      {proj.pitch}
                    </div>
                  </div>
                  <span style={{ color: 'var(--u-emerald)' }} className="shrink-0 font-mono text-[11px] font-medium">
                    {proj.status}
                  </span>
                </button>
              ))}
            </div>
          )}

          {matchedRepos.length > 0 && (
            <div>
              <div
                style={{ color: 'var(--u-faint)' }}
                className="px-2.5 py-1 font-mono text-[10.5px] font-semibold tracking-[0.06em] uppercase"
              >
                Repositories
              </div>
              {matchedRepos.map((r) => (
                <button
                  key={r.id}
                  type="button"
                  onClick={() => {
                    onNavigate('contribute');
                    onClose();
                  }}
                  className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[13px] transition-colors hover:bg-white/[0.05]"
                >
                  <span className="font-mono font-medium">{r.slug}</span>
                  <span style={{ color: 'var(--u-muted)' }} className="text-[11.5px]">
                    {r.techStack.join(' · ')}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
