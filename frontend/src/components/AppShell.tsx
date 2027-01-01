import React, { useState } from 'react';
import {
  ArrowUpRight,
  Bell,
  Bookmark,
  ChevronDown,
  CircleDot,
  Code2,
  FolderGit2,
  GitPullRequest,
  Lock,
  Menu,
  Moon,
  PanelLeft,
  PanelLeftClose,
  Pin,
  Plus,
  Search,
  Settings,
  ShieldCheck,
  Sparkles,
  Sun,
  Users,
  X,
} from 'lucide-react';
import {
  AppRoute,
  CollabProject,
  IssueItem,
  NotificationItem,
  UserProfile,
  UserRole,
} from '../types';
import { BrandLogo, LiveDot, SiteFooter, StatusBadge } from './ui/Primitives';
import { PersonAvatar, TechIcon } from './ui/TechIcon';

interface AppShellProps {
  route: AppRoute;
  onNavigate: (route: AppRoute) => void;
  onOpenMyWorkTab: (tab: 'verification' | 'bookmarks' | 'teams' | 'alerts') => void;
  role: UserRole;
  onRoleChange: (role: UserRole) => void;
  dark: boolean;
  onToggleDark: () => void;
  skeletonMode: boolean;
  onToggleSkeletonMode: () => void;
  profile: UserProfile;
  notifications: NotificationItem[];
  onMarkAllRead: () => void;
  onOpenSuggestModal: () => void;
  onOpenCommandPalette: () => void;
  pinnedIssues: IssueItem[];
  activeProjects: CollabProject[];
  onSelectIssue: (issue: IssueItem) => void;
  onSelectProject: (project: CollabProject) => void;
  openIssuesCount: number;
  recruitingCount: number;
  pendingAdminCount: number;
  children: React.ReactNode;
}

const ROUTE_LABELS: Record<AppRoute, string> = {
  landing: 'overview',
  contribute: 'contribute',
  collaborate: 'collaborate',
  'create-project': 'collaborate / new',
  'my-work': 'my-work',
  profile: 'security-privacy',
  portfolio: 'u/mirarao',
  admin: 'moderation',
};

export function AppShell({
  route,
  onNavigate,
  onOpenMyWorkTab,
  role,
  onRoleChange,
  dark,
  onToggleDark,
  skeletonMode,
  onToggleSkeletonMode,
  profile,
  notifications,
  onMarkAllRead,
  onOpenSuggestModal,
  onOpenCommandPalette,
  pinnedIssues,
  activeProjects,
  onSelectIssue,
  onSelectProject,
  openIssuesCount,
  recruitingCount,
  pendingAdminCount,
  children,
}: AppShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [sidebarPinned, setSidebarPinned] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [createOpen, setCreateOpen] = useState(false);
  const [contextMenuOpen, setContextMenuOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const navItems: {
    id: AppRoute;
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    count?: number;
  }[] = [
    { id: 'landing', label: 'Overview', icon: Code2 },
    { id: 'contribute', label: 'Contribute', icon: CircleDot, count: openIssuesCount },
    { id: 'collaborate', label: 'Collaborate', icon: Users, count: recruitingCount },
    {
      id: 'my-work',
      label: 'My Work',
      icon: GitPullRequest,
      count: unreadCount > 0 ? unreadCount : undefined,
    },
    { id: 'profile', label: 'Privacy & Profile', icon: ShieldCheck },
  ];

  if (role === 'admin') {
    navItems.push({
      id: 'admin',
      label: 'Moderation',
      icon: Settings,
      count: pendingAdminCount > 0 ? pendingAdminCount : undefined,
    });
  }

  const handleNavClick = (target: AppRoute) => {
    onNavigate(target);
    if (!sidebarPinned) setSidebarOpen(false);
  };

  const renderSidebarBody = (isDocked: boolean) => (
    <div className="flex h-full flex-col justify-between">
      <div className="space-y-5 overflow-y-auto px-3 py-4">
        {/* Sidebar Brand Header */}
        <div className="flex items-center justify-between px-1.5">
          <div className="flex items-center gap-2">
            <BrandLogo size={22} />
            <span className="font-display text-[14.5px] font-bold tracking-[-0.02em]">
              BeforeGrad
            </span>
          </div>
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => {
                if (isDocked) {
                  setSidebarPinned(false);
                  setSidebarOpen(false);
                } else {
                  setSidebarPinned(true);
                  setSidebarOpen(false);
                }
              }}
              title={isDocked ? 'Undock sidebar' : 'Pin sidebar on desktop'}
              style={{
                borderColor: 'var(--u-rule)',
                color: isDocked ? 'var(--u-emerald)' : 'var(--u-muted)',
              }}
              className="hidden rounded-md border p-1 transition-colors hover:text-[var(--u-ink)] lg:inline-flex"
            >
              {isDocked ? (
                <PanelLeftClose className="h-3.5 w-3.5" />
              ) : (
                <Pin className="h-3.5 w-3.5" />
              )}
            </button>
            {!isDocked && (
              <button
                type="button"
                onClick={() => setSidebarOpen(false)}
                style={{ color: 'var(--u-muted)' }}
                className="rounded-md p-1 hover:text-[var(--u-ink)]"
                aria-label="Close sidebar"
              >
                <X className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Workspace Modules */}
        <div>
          <div
            style={{ color: 'var(--u-faint)' }}
            className="mb-1.5 px-2 font-mono text-[10px] font-semibold tracking-[0.08em] uppercase"
          >
            Workspace
          </div>
          <div className="space-y-0.5">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                route === item.id ||
                (item.id === 'collaborate' && route === 'create-project');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  style={{
                    backgroundColor: active ? 'var(--u-surface-2)' : 'transparent',
                    color: active ? 'var(--u-ink)' : 'var(--u-muted)',
                    borderColor: active ? 'var(--u-rule-strong)' : 'transparent',
                  }}
                  className="flex w-full items-center justify-between rounded-lg border px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors hover:bg-white/[0.04] hover:text-[var(--u-ink)]"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon
                      className={`h-4 w-4 ${active ? 'text-[var(--u-emerald)]' : 'opacity-75'}`}
                    />
                    {item.label}
                  </span>
                  {item.count !== undefined && (
                    <span
                      style={{
                        backgroundColor: active
                          ? 'var(--u-emerald-soft)'
                          : 'var(--u-surface-3)',
                        color: active ? 'var(--u-emerald)' : 'var(--u-muted)',
                      }}
                      className="tabular-nums rounded-full px-1.5 py-0.5 font-mono text-[10px]"
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleNavClick('portfolio')}
              style={{ color: 'var(--u-muted)' }}
              className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium transition-colors hover:bg-white/[0.04] hover:text-[var(--u-emerald)]"
            >
              <span className="flex items-center gap-2.5">
                <FolderGit2 className="h-4 w-4 opacity-75" />
                Public Portfolio
              </span>
              <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
            </button>
          </div>
        </div>

        {/* Saved Bookmarks Quick Jump */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span
              style={{ color: 'var(--u-faint)' }}
              className="font-mono text-[10px] font-semibold tracking-[0.08em] uppercase"
            >
              Saved Issues
            </span>
            <button
              type="button"
              onClick={() => {
                onOpenMyWorkTab('bookmarks');
                if (!isDocked) setSidebarOpen(false);
              }}
              style={{ color: 'var(--u-emerald)' }}
              className="font-mono text-[10px] hover:underline"
            >
              All
            </button>
          </div>
          <div className="space-y-1">
            {pinnedIssues.slice(0, 3).map((issue) => (
              <button
                key={issue.id}
                type="button"
                onClick={() => {
                  onSelectIssue(issue);
                  onNavigate('contribute');
                  if (!isDocked) setSidebarOpen(false);
                }}
                className="flex w-full items-start gap-2 rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-white/[0.04]"
              >
                <CircleDot className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#10E896]" />
                <div className="min-w-0">
                  <div className="truncate text-[12px] font-medium">{issue.title}</div>
                  <div style={{ color: 'var(--u-faint)' }} className="font-mono text-[10px]">
                    {issue.repoSlug} #{issue.number}
                  </div>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Active Teams */}
        <div>
          <div className="mb-1.5 flex items-center justify-between px-2">
            <span
              style={{ color: 'var(--u-faint)' }}
              className="font-mono text-[10px] font-semibold tracking-[0.08em] uppercase"
            >
              Your Squads
            </span>
            <button
              type="button"
              onClick={() => handleNavClick('create-project')}
              style={{ color: 'var(--u-emerald)' }}
              className="font-mono text-[10px] hover:underline"
            >
              + New
            </button>
          </div>
          <div className="space-y-1">
            {activeProjects.slice(0, 3).map((proj) => (
              <button
                key={proj.id}
                type="button"
                onClick={() => {
                  onSelectProject(proj);
                  onNavigate('collaborate');
                  if (!isDocked) setSidebarOpen(false);
                }}
                className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-left transition-colors hover:bg-white/[0.04]"
              >
                <span className="truncate text-[12px] font-medium">{proj.title}</span>
                <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[10px]">
                  {proj.members.length}/{proj.targetSize}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Quick Actions & State Controls */}
        <div
          style={{
            backgroundColor: 'var(--u-surface-2)',
            borderColor: 'var(--u-rule)',
          }}
          className="space-y-2.5 rounded-xl border p-3"
        >
          <div
            style={{ color: 'var(--u-faint)' }}
            className="font-mono text-[10px] font-semibold tracking-[0.08em] uppercase"
          >
            Role & Preview Controls
          </div>
          <div
            style={{
              backgroundColor: 'var(--u-surface)',
              borderColor: 'var(--u-rule)',
            }}
            className="grid grid-cols-2 rounded-lg border p-0.5"
          >
            {(
              [
                { id: 'student', label: 'Student' },
                { id: 'admin', label: 'Admin' },
              ] as { id: UserRole; label: string }[]
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => onRoleChange(opt.id)}
                style={
                  role === opt.id
                    ? {
                        backgroundColor: 'var(--u-primary)',
                        color: 'var(--u-primary-fg)',
                      }
                    : { color: 'var(--u-muted)' }
                }
                className="rounded-md py-1 text-[11px] font-semibold"
              >
                {opt.label}
              </button>
            ))}
          </div>

          <button
            type="button"
            onClick={() => {
              onToggleSkeletonMode();
              if (route !== 'contribute') handleNavClick('contribute');
            }}
            style={{
              borderColor: skeletonMode ? 'var(--u-accent)' : 'var(--u-rule)',
              color: skeletonMode ? 'var(--u-accent)' : 'var(--u-muted)',
            }}
            className="flex w-full items-center justify-between rounded-lg border px-2.5 py-1.5 font-mono text-[11px]"
          >
            <span className="flex items-center gap-1.5">
              <Sparkles className="h-3 w-3" />
              Skeleton State
            </span>
            <span>{skeletonMode ? 'ON' : 'OFF'}</span>
          </button>
        </div>
      </div>

      {/* Sidebar Bottom Identity */}
      <div
        style={{ borderColor: 'var(--u-rule)' }}
        className="border-t px-3.5 py-3"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex min-w-0 items-center gap-2.5">
            <PersonAvatar name={profile.name} size={28} />
            <div className="min-w-0">
              <div className="truncate text-[12px] font-semibold">{profile.name}</div>
              <div style={{ color: 'var(--u-faint)' }} className="truncate font-mono text-[10.5px]">
                @{profile.githubHandle}
              </div>
            </div>
          </div>
          <span
            style={{
              color: profile.isPublic ? 'var(--u-emerald)' : 'var(--u-amber)',
            }}
            title={profile.isPublic ? 'Public portfolio' : 'Private portfolio'}
          >
            <Lock className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </div>
  );

  return (
    <div
      style={{ backgroundColor: 'var(--u-bg)', color: 'var(--u-ink)' }}
      className="flex min-h-screen flex-col"
    >
      {/* GitHub-Inspired 2-Tier Global Header */}
      <header
        style={{
          backgroundColor: 'var(--u-surface)',
          borderColor: 'var(--u-rule)',
        }}
        className="sticky top-0 z-30 w-full border-b"
      >
        {/* Row 1: GitHub-Style Global Command & Identity Bar */}
        <div className="flex h-13 items-center justify-between gap-3 px-3.5 lg:px-5">
          {/* Left: Hamburger Sidebar Trigger + Logo + Breadcrumb Context */}
          <div className="flex min-w-0 items-center gap-2.5">
            <button
              type="button"
              onClick={() => {
                if (sidebarPinned) {
                  setSidebarPinned(false);
                } else {
                  setSidebarOpen((p) => !p);
                }
              }}
              aria-label="Toggle optional navigation sidebar"
              title="Toggle sidebar"
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor:
                  sidebarOpen || sidebarPinned
                    ? 'var(--u-surface-3)'
                    : 'var(--u-surface-2)',
                color: 'var(--u-ink-2)',
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border transition-colors hover:border-[var(--u-emerald)] hover:text-[var(--u-ink)]"
            >
              {sidebarPinned ? (
                <PanelLeft className="h-4 w-4 text-[var(--u-emerald)]" />
              ) : (
                <Menu className="h-4 w-4" />
              )}
            </button>

            <button
              type="button"
              onClick={() => handleNavClick('landing')}
              className="shrink-0 transition-opacity hover:opacity-85"
              title="BeforeGrad Overview"
            >
              <BrandLogo size={26} />
            </button>

            {/* Breadcrumb Path: mirarao / beforegrad / module */}
            <div className="relative flex min-w-0 items-center gap-1.5 text-[13.5px]">
              <button
                type="button"
                onClick={() => handleNavClick('profile')}
                style={{ color: 'var(--u-muted)' }}
                className="hidden truncate rounded px-1 py-0.5 font-medium transition-colors hover:bg-white/[0.05] hover:text-[var(--u-ink)] sm:inline"
              >
                {profile.username}
              </button>
              <span style={{ color: 'var(--u-faint)' }} className="hidden sm:inline">
                /
              </span>
              <button
                type="button"
                onClick={() => setContextMenuOpen((p) => !p)}
                className="inline-flex items-center gap-1 truncate rounded px-1.5 py-0.5 font-semibold tracking-[-0.01em] transition-colors hover:bg-white/[0.05]"
              >
                <span>beforegrad</span>
                <span
                  style={{ color: 'var(--u-faint)' }}
                  className="hidden font-mono text-[12px] font-normal md:inline"
                >
                  · {ROUTE_LABELS[route]}
                </span>
                <ChevronDown className="h-3.5 w-3.5 opacity-60" />
              </button>

              {contextMenuOpen && (
                <div
                  style={{
                    backgroundColor: 'var(--u-surface)',
                    borderColor: 'var(--u-rule-strong)',
                  }}
                  className="animate-modal-in absolute top-full left-0 z-50 mt-2 w-60 rounded-xl border p-1.5 shadow-2xl"
                >
                  <div
                    style={{ color: 'var(--u-faint)' }}
                    className="px-2.5 py-1 font-mono text-[10px] font-semibold uppercase"
                  >
                    Switch Workspace Mode
                  </div>
                  {(
                    [
                      { id: 'student', label: 'Student Contributor', sub: 'Issues, teams, PRs' },
                      { id: 'admin', label: 'Admin / Moderator', sub: 'Queue, CSV, audits' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => {
                        onRoleChange(opt.id);
                        setContextMenuOpen(false);
                      }}
                      style={{
                        backgroundColor:
                          role === opt.id ? 'var(--u-surface-2)' : 'transparent',
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left hover:bg-white/[0.04]"
                    >
                      <div>
                        <div className="text-[12.5px] font-semibold">{opt.label}</div>
                        <div style={{ color: 'var(--u-muted)' }} className="text-[11px]">
                          {opt.sub}
                        </div>
                      </div>
                      {role === opt.id && (
                        <span className="h-2 w-2 rounded-full bg-[#10E896]" />
                      )}
                    </button>
                  ))}
                  <div
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="mt-1 border-t pt-1"
                  >
                    <button
                      type="button"
                      onClick={() => {
                        setContextMenuOpen(false);
                        setSidebarPinned((p) => !p);
                      }}
                      className="flex w-full items-center justify-between rounded-lg px-2.5 py-1.5 text-[12px] hover:bg-white/[0.04]"
                    >
                      <span>{sidebarPinned ? 'Unpin left sidebar' : 'Pin left sidebar'}</span>
                      <Pin className="h-3.5 w-3.5 opacity-60" />
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Right: GitHub-Style Search Box + Grouped Square Action Controls */}
          <div className="flex items-center gap-1.5">
            {/* GitHub "Type / to search" Command Trigger */}
            <button
              type="button"
              onClick={onOpenCommandPalette}
              style={{
                backgroundColor: 'var(--u-bg)',
                borderColor: 'var(--u-rule-strong)',
                color: 'var(--u-muted)',
              }}
              className="hidden h-8 w-52 items-center justify-between rounded-md border px-2.5 text-[12px] transition-colors hover:border-[var(--u-emerald)] lg:inline-flex xl:w-64"
            >
              <span className="flex items-center gap-2 truncate">
                <Search className="h-3.5 w-3.5 opacity-70" />
                <span>
                  Type{' '}
                  <kbd
                    style={{
                      borderColor: 'var(--u-rule-strong)',
                      backgroundColor: 'var(--u-surface-2)',
                    }}
                    className="rounded border px-1 py-0.2 font-mono text-[10.5px]"
                  >
                    /
                  </kbd>{' '}
                  to search
                </span>
              </span>
              <kbd className="font-mono text-[10px] opacity-55">⌘K</kbd>
            </button>

            {/* Mobile Search Button */}
            <button
              type="button"
              onClick={onOpenCommandPalette}
              aria-label="Search"
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor: 'var(--u-surface-2)',
                color: 'var(--u-muted)',
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md border lg:hidden"
            >
              <Search className="h-3.5 w-3.5" />
            </button>

            {/* Role / LangGraph Split Control (like GitHub Copilot button) */}
            <div
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor: 'var(--u-surface-2)',
              }}
              className="hidden h-8 items-center overflow-hidden rounded-md border sm:inline-flex"
            >
              <button
                type="button"
                onClick={() => onRoleChange(role === 'admin' ? 'student' : 'admin')}
                title="Switch between Student and Admin mode"
                className="flex h-full items-center gap-1.5 px-2.5 text-[11.5px] font-medium transition-colors hover:bg-white/[0.05]"
              >
                <TechIcon name="LangGraph" size={13} />
                <span className="font-mono">
                  {role === 'admin' ? 'Admin' : 'Student'}
                </span>
              </button>
              <button
                type="button"
                onClick={() => {
                  onToggleSkeletonMode();
                  if (route !== 'contribute') handleNavClick('contribute');
                }}
                title="Toggle Skeleton loading preview"
                style={{
                  borderColor: 'var(--u-rule)',
                  color: skeletonMode ? 'var(--u-emerald)' : 'var(--u-muted)',
                }}
                className="flex h-full items-center border-l px-1.5 transition-colors hover:bg-white/[0.05]"
              >
                <Sparkles className="h-3 w-3" />
              </button>
            </div>

            <div
              style={{ backgroundColor: 'var(--u-rule)' }}
              className="mx-0.5 hidden h-5 w-px sm:block"
            />

            {/* + Create Dropdown (like GitHub + ▾) */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setCreateOpen((p) => !p)}
                aria-label="Create or suggest"
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                  color: 'var(--u-ink-2)',
                }}
                className="inline-flex h-8 items-center gap-1 rounded-md border px-2 transition-colors hover:border-[var(--u-emerald)]"
              >
                <Plus className="h-3.5 w-3.5" />
                <ChevronDown className="h-3 w-3 opacity-65" />
              </button>

              {createOpen && (
                <div
                  style={{
                    backgroundColor: 'var(--u-surface)',
                    borderColor: 'var(--u-rule-strong)',
                  }}
                  className="animate-modal-in absolute right-0 z-50 mt-2 w-56 rounded-xl border p-1.5 shadow-2xl"
                >
                  <button
                    type="button"
                    onClick={() => {
                      setCreateOpen(false);
                      onOpenSuggestModal();
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium hover:bg-white/[0.05]"
                  >
                    <CircleDot className="h-3.5 w-3.5 text-[#10E896]" />
                    Suggest Issue / Repo
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateOpen(false);
                      handleNavClick('create-project');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium hover:bg-white/[0.05]"
                  >
                    <Users className="h-3.5 w-3.5 text-[#3B82F6]" />
                    Post a Project Idea
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setCreateOpen(false);
                      onOpenMyWorkTab('verification');
                    }}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[12.5px] font-medium hover:bg-white/[0.05]"
                  >
                    <GitPullRequest className="h-3.5 w-3.5 text-[#10E896]" />
                    Verify GitHub PR
                  </button>
                </div>
              )}
            </div>

            {/* GitHub-style Square Utility Buttons: Issues · PRs · Bookmarks · Inbox */}
            <button
              type="button"
              onClick={() => handleNavClick('contribute')}
              title="Open Issues (Contribute)"
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor:
                  route === 'contribute' ? 'var(--u-surface-3)' : 'var(--u-surface-2)',
                color:
                  route === 'contribute' ? 'var(--u-emerald)' : 'var(--u-ink-2)',
              }}
              className="hidden h-8 w-8 items-center justify-center rounded-md border transition-colors hover:border-[var(--u-emerald)] md:flex"
            >
              <CircleDot className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onOpenMyWorkTab('verification')}
              title="PR Verification (My Work)"
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor:
                  route === 'my-work' ? 'var(--u-surface-3)' : 'var(--u-surface-2)',
                color: route === 'my-work' ? 'var(--u-emerald)' : 'var(--u-ink-2)',
              }}
              className="hidden h-8 w-8 items-center justify-center rounded-md border transition-colors hover:border-[var(--u-emerald)] md:flex"
            >
              <GitPullRequest className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => onOpenMyWorkTab('bookmarks')}
              title="Saved Bookmarks"
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor: 'var(--u-surface-2)',
                color: 'var(--u-ink-2)',
              }}
              className="hidden h-8 w-8 items-center justify-center rounded-md border transition-colors hover:border-[var(--u-emerald)] sm:flex"
            >
              <Bookmark className="h-3.5 w-3.5" />
            </button>

            {/* Notifications Inbox */}
            <div className="relative">
              <button
                type="button"
                onClick={() => setNotifOpen((p) => !p)}
                aria-label="Notifications"
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                  color: 'var(--u-ink-2)',
                }}
                className="relative flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:border-[var(--u-emerald)]"
              >
                <Bell className="h-3.5 w-3.5" />
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1">
                    <LiveDot color="var(--u-emerald)" size={6} />
                  </span>
                )}
              </button>

              {notifOpen && (
                <div
                  style={{
                    backgroundColor: 'var(--u-surface)',
                    borderColor: 'var(--u-rule-strong)',
                  }}
                  className="animate-modal-in absolute right-0 z-50 mt-2 w-84 rounded-xl border shadow-2xl"
                >
                  <div
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="flex items-center justify-between border-b px-4 py-2.5"
                  >
                    <span className="text-[12.5px] font-semibold">
                      Notifications ({unreadCount})
                    </span>
                    <button
                      type="button"
                      onClick={onMarkAllRead}
                      style={{ color: 'var(--u-emerald)' }}
                      className="text-[11.5px] font-medium hover:underline"
                    >
                      Mark all read
                    </button>
                  </div>
                  <div
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="max-h-72 divide-y overflow-y-auto"
                  >
                    {notifications.map((item) => (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setNotifOpen(false);
                          handleNavClick(item.targetRoute);
                        }}
                        style={{ borderColor: 'var(--u-rule)' }}
                        className="flex w-full items-start gap-2.5 px-4 py-3 text-left transition-colors hover:bg-white/[0.03]"
                      >
                        <span
                          className={`mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full ${
                            item.read ? 'bg-transparent' : 'bg-[#10E896]'
                          }`}
                        />
                        <div className="min-w-0 flex-1">
                          <div className="flex items-center justify-between gap-2">
                            <span className="truncate text-[12.5px] font-medium">
                              {item.title}
                            </span>
                            <span
                              style={{ color: 'var(--u-faint)' }}
                              className="shrink-0 font-mono text-[10.5px]"
                            >
                              {item.timestamp}
                            </span>
                          </div>
                          <p
                            style={{ color: 'var(--u-muted)' }}
                            className="mt-0.5 line-clamp-2 text-[12px]"
                          >
                            {item.body}
                          </p>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Theme Switch */}
            <button
              type="button"
              onClick={onToggleDark}
              aria-label="Toggle color theme"
              style={{
                borderColor: 'var(--u-rule-strong)',
                backgroundColor: 'var(--u-surface-2)',
                color: 'var(--u-muted)',
              }}
              className="flex h-8 w-8 items-center justify-center rounded-md border transition-colors hover:border-[var(--u-emerald)] hover:text-[var(--u-ink)]"
            >
              {dark ? <Sun className="h-3.5 w-3.5" /> : <Moon className="h-3.5 w-3.5" />}
            </button>

            {/* User Avatar -> Profile */}
            <button
              type="button"
              onClick={() => handleNavClick('profile')}
              title={`${profile.name} (@${profile.githubHandle})`}
              className="ml-0.5 rounded-full transition-transform hover:scale-105"
            >
              <PersonAvatar name={profile.name} size={30} />
            </button>
          </div>
        </div>

        {/* Row 2: GitHub-Style Icon + Underline Tab Bar */}
        <div className="flex items-center justify-between overflow-x-auto px-3.5 lg:px-5">
          <nav className="flex items-center gap-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              const active =
                route === item.id ||
                (item.id === 'collaborate' && route === 'create-project');
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  style={{
                    color: active ? 'var(--u-ink)' : 'var(--u-muted)',
                    borderColor: active ? 'var(--u-emerald)' : 'transparent',
                  }}
                  className={`relative inline-flex shrink-0 items-center gap-2 border-b-2 px-3 py-2.5 text-[12.5px] transition-colors hover:text-[var(--u-ink)] ${
                    active ? 'font-semibold' : 'font-medium'
                  }`}
                >
                  <Icon
                    className={`h-3.5 w-3.5 ${
                      active ? 'text-[var(--u-emerald)]' : 'opacity-70'
                    }`}
                  />
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span
                      style={{
                        backgroundColor: active
                          ? 'var(--u-emerald-soft)'
                          : 'var(--u-surface-2)',
                        color: active ? 'var(--u-emerald)' : 'var(--u-muted)',
                      }}
                      className="tabular-nums rounded-full px-1.5 py-0.5 font-mono text-[10.5px] leading-none"
                    >
                      {item.count}
                    </span>
                  )}
                </button>
              );
            })}

            <button
              type="button"
              onClick={() => handleNavClick('portfolio')}
              style={{ color: 'var(--u-muted)' }}
              className="inline-flex shrink-0 items-center gap-1.5 border-b-2 border-transparent px-3 py-2.5 text-[12.5px] font-medium transition-colors hover:text-[var(--u-emerald)]"
            >
              <FolderGit2 className="h-3.5 w-3.5 opacity-70" />
              <span>Public Portfolio</span>
              <ArrowUpRight className="h-3 w-3 opacity-60" />
            </button>
          </nav>

          <div className="hidden items-center gap-2.5 pb-1 font-mono text-[11px] xl:flex">
            <StatusBadge
              label={profile.isPublic ? 'Portfolio: Public' : 'Portfolio: Private'}
              tone={profile.isPublic ? 'emerald' : 'amber'}
              dot
            />
          </div>
        </div>
      </header>

      {/* Optional Slide-Over Drawer Sidebar (GitHub ≡ Menu) */}
      {sidebarOpen && !sidebarPinned && (
        <div className="fixed inset-0 z-50 flex">
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-[2px]"
            onClick={() => setSidebarOpen(false)}
          />
          <aside
            style={{
              backgroundColor: 'var(--u-surface)',
              borderColor: 'var(--u-rule-strong)',
            }}
            className="animate-modal-in relative z-10 h-full w-72 border-r shadow-2xl"
          >
            {renderSidebarBody(false)}
          </aside>
        </div>
      )}

      {/* Workspace Body (Optional Docked Left Sidebar + Main Content) */}
      <div className="flex flex-1">
        {sidebarPinned && (
          <aside
            style={{
              backgroundColor: 'var(--u-surface)',
              borderColor: 'var(--u-rule)',
            }}
            className="hidden w-64 shrink-0 border-r lg:sticky lg:top-[94px] lg:block lg:h-[calc(100vh-94px)]"
          >
            {renderSidebarBody(true)}
          </aside>
        )}

        <div className="flex min-w-0 flex-1 flex-col">
          <main className="animate-fade-up flex-1">{children}</main>
          <SiteFooter />
        </div>
      </div>
    </div>
  );
}
