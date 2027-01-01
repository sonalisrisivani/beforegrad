import { useEffect, useState } from 'react';
import { AdminView } from './components/AdminView';
import { AppShell } from './components/AppShell';
import { CollaborateView } from './components/CollaborateView';
import { CommandPalette } from './components/CommandPalette';
import { ContributeView } from './components/ContributeView';
import { CreateProjectView } from './components/CreateProjectView';
import { LandingView } from './components/LandingView';
import { MyWorkView } from './components/MyWorkView';
import { PortfolioView } from './components/PortfolioView';
import { ProfileView } from './components/ProfileView';
import { SuggestModal } from './components/SuggestModal';
import {
  INITIAL_CLAIMS,
  INITIAL_ISSUES,
  INITIAL_NOTIFICATIONS,
  INITIAL_PROJECTS,
  INITIAL_PROFILE,
  INITIAL_REPOSITORIES,
  INITIAL_REPORTS,
  INITIAL_SUBMISSIONS,
} from './data/mockData';
import {
  AppRoute,
  CollabProject,
  CsvImportRow,
  Difficulty,
  IssueItem,
  ModerationReport,
  NotificationItem,
  PRClaim,
  PendingSubmission,
  ProjectStatus,
  RepositoryItem,
  UserProfile,
  UserRole,
} from './types';

export function App() {
  const [route, setRoute] = useState<AppRoute>('landing');
  const [role, setRole] = useState<UserRole>('student');
  const [dark, setDark] = useState(true);
  const [skeletonMode, setSkeletonMode] = useState(false);

  const [issues, setIssues] = useState<IssueItem[]>(INITIAL_ISSUES);
  const [repos] = useState<RepositoryItem[]>(INITIAL_REPOSITORIES);
  const [projects, setProjects] = useState<CollabProject[]>(INITIAL_PROJECTS);
  const [claims, setClaims] = useState<PRClaim[]>(INITIAL_CLAIMS);
  const [notifications, setNotifications] = useState<NotificationItem[]>(
    INITIAL_NOTIFICATIONS
  );
  const [profile, setProfile] = useState<UserProfile>(INITIAL_PROFILE);
  const [submissions, setSubmissions] = useState<PendingSubmission[]>(
    INITIAL_SUBMISSIONS
  );
  const [reports, setReports] = useState<ModerationReport[]>(INITIAL_REPORTS);

  const [bookmarkedIssueIds, setBookmarkedIssueIds] = useState<string[]>([
    'issue-246',
    'issue-82',
  ]);
  const [bookmarkedRepoIds, setBookmarkedRepoIds] = useState<string[]>(['repo-daykit']);

  const [selectedIssue, setSelectedIssue] = useState<IssueItem | null>(null);
  const [selectedProject, setSelectedProject] = useState<CollabProject | null>(null);
  const [prefillPrUrl, setPrefillPrUrl] = useState<string | undefined>(undefined);
  const [myWorkTab, setMyWorkTab] = useState<'verification' | 'bookmarks' | 'teams' | 'alerts'>('verification');

  const [commandOpen, setCommandOpen] = useState(false);
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', dark);
  }, [dark]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((current) => (current === msg ? null : current));
    }, 2600);
  };

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setCommandOpen((prev) => !prev);
        return;
      }
      const target = e.target as HTMLElement | null;
      const isTyping =
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.tagName === 'SELECT' ||
          target.isContentEditable);
      if (!isTyping && e.key === '/' && !e.metaKey && !e.ctrlKey && !e.altKey) {
        e.preventDefault();
        setCommandOpen(true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  const handleRoleChange = (nextRole: UserRole) => {
    setRole(nextRole);
    if (nextRole === 'admin') {
      setRoute('admin');
    } else if (route === 'admin') {
      setRoute('contribute');
    }
  };

  const handleEnterFromLanding = (targetRoute: AppRoute, targetRole?: UserRole) => {
    if (targetRole) {
      setRole(targetRole);
    }
    setRoute(targetRoute);
  };

  const handleToggleBookmarkIssue = (id: string) => {
    setBookmarkedIssueIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed issue bookmark' : 'Saved issue to My Work');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleToggleBookmarkRepo = (id: string) => {
    setBookmarkedRepoIds((prev) => {
      const exists = prev.includes(id);
      showToast(exists ? 'Removed repository bookmark' : 'Saved repository to My Work');
      return exists ? prev.filter((x) => x !== id) : [...prev, id];
    });
  };

  const handleApplyForRole = (
    projectId: string,
    roleId: string,
    message: string,
    portfolioUrl: string
  ) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const targetRole = proj.roles.find((r) => r.id === roleId);
        return {
          ...proj,
          applicants: [
            ...proj.applicants,
            {
              id: `app-${Date.now()}`,
              name: profile.name,
              handle: `@${profile.username}`,
              college: profile.college,
              roleId,
              roleTitle: targetRole?.title ?? 'Contributor',
              message,
              portfolioUrl,
              appliedAt: 'Just now',
              status: 'Pending',
            },
          ],
        };
      })
    );
    showToast('Application sent to project owner');
  };

  const handleDecideApplicant = (
    projectId: string,
    applicantId: string,
    decision: 'Accepted' | 'Declined'
  ) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        const applicant = proj.applicants.find((a) => a.id === applicantId);
        const nextApplicants = proj.applicants.map((a) =>
          a.id === applicantId ? { ...a, status: decision } : a
        );
        if (decision === 'Accepted' && applicant) {
          const alreadyMember = proj.members.some((m) => m.handle === applicant.handle);
          return {
            ...proj,
            applicants: nextApplicants,
            roles: proj.roles.map((r) =>
              r.id === applicant.roleId
                ? { ...r, spotsFilled: Math.min(r.spotsNeeded, r.spotsFilled + 1) }
                : r
            ),
            members: alreadyMember
              ? proj.members
              : [
                  ...proj.members,
                  {
                    id: `mem-${Date.now()}`,
                    name: applicant.name,
                    handle: applicant.handle,
                    college: applicant.college,
                    roleTitle: applicant.roleTitle,
                    shareContact: false,
                  },
                ],
          };
        }
        return { ...proj, applicants: nextApplicants };
      })
    );
    showToast(
      decision === 'Accepted' ? 'Teammate accepted into project' : 'Application declined'
    );
  };

  const handleRemoveMember = (projectId: string, memberId: string) => {
    setProjects((prev) =>
      prev.map((proj) =>
        proj.id === projectId
          ? { ...proj, members: proj.members.filter((m) => m.id !== memberId) }
          : proj
      )
    );
    showToast('Member removed from team');
  };

  const handleUpdateProjectStatus = (projectId: string, status: ProjectStatus) => {
    setProjects((prev) =>
      prev.map((proj) => (proj.id === projectId ? { ...proj, status } : proj))
    );
    showToast(`Project marked ${status}`);
  };

  const handleToggleShareContact = (
    projectId: string,
    share: boolean,
    contactLine: string
  ) => {
    setProjects((prev) =>
      prev.map((proj) => {
        if (proj.id !== projectId) return proj;
        return {
          ...proj,
          members: proj.members.map((m) =>
            m.id === profile.id ? { ...m, shareContact: share, contactLine } : m
          ),
        };
      })
    );
    showToast(
      share
        ? 'Contact link shared with accepted teammates'
        : 'Contact sharing revoked for this team'
    );
  };

  const handlePublishProject = (newProj: CollabProject) => {
    setProjects((prev) => [newProj, ...prev]);
    setRoute('collaborate');
    setSelectedProject(newProj);
    showToast(`Published "${newProj.title}" to Collaborate`);
  };

  const handleSubmitPrClaim = async (url: string) => {
    await new Promise((r) => setTimeout(r, 750));
    const match = url.match(/github\.com\/([^/]+\/[^/]+)\/pull\/(\d+)/);
    const repoSlug = match?.[1] ?? 'orbit/docs';
    const prNumber = Number(match?.[2] ?? 88);
    const isPendingDemo = prNumber === 261;

    const newClaim: PRClaim = {
      id: `claim-${Date.now()}`,
      prUrl: url,
      repoSlug,
      prNumber,
      title: isPendingDemo
        ? 'Add responsive focus ring tokens to calendar sheet'
        : 'Improve clipboard feedback and ARIA status region on code blocks',
      submittedAt: 'Just now',
      status: isPendingDemo ? 'Pending' : 'Verified',
      feedback: isPendingDemo
        ? `Author @${profile.githubHandle} confirmed, waiting for maintainer merge on GitHub.`
        : `Author @${profile.githubHandle} confirmed via GitHub API and PR #${prNumber} merged into main.`,
      authorMatches: true,
      mergedOnGitHub: !isPendingDemo,
      additions: isPendingDemo ? 42 : 78,
      deletions: isPendingDemo ? 8 : 14,
      portfolioSummary: isPendingDemo
        ? ''
        : 'Added accessible copy-confirmation status announcements to documentation code blocks.',
      showOnPortfolio: !isPendingDemo,
    };

    setClaims((prev) => [newClaim, ...prev]);
    setNotifications((prev) => [
      {
        id: `notif-${Date.now()}`,
        category: 'pr',
        title: isPendingDemo
          ? `PR #${prNumber} awaiting merge`
          : `PR #${prNumber} verified`,
        body: newClaim.feedback,
        timestamp: 'Just now',
        read: false,
        targetRoute: 'my-work',
      },
      ...prev,
    ]);
    showToast(
      isPendingDemo
        ? 'PR recorded as Pending until merged on GitHub'
        : 'PR verified and ready for your portfolio'
    );
  };

  const handleSuggestSubmit = (payload: {
    repoUrl: string;
    issueUrl: string;
    difficulty: Difficulty;
    note: string;
  }) => {
    const slugMatch = payload.repoUrl.match(/github\.com\/([^/]+\/[^/]+)/);
    const repoSlug = slugMatch?.[1] ?? 'daykit/ui';
    const numMatch = payload.issueUrl.match(/issues\/(\d+)/);
    const issueNum = numMatch?.[1] ?? '271';

    const newSub: PendingSubmission = {
      id: `sub-${Date.now()}`,
      repoUrl: payload.repoUrl,
      issueUrl: payload.issueUrl,
      repoSlug,
      issueTitle: `Community submission #${issueNum} in ${repoSlug}`,
      summary:
        payload.note ||
        'User-suggested open-source issue awaiting maintainer tag confirmation.',
      submittedBy: profile.name,
      submittedAt: 'Just now',
      suggestedDifficulty: payload.difficulty,
      suggestedTags: ['TypeScript', 'React'],
      issueState: 'open',
      note: payload.note,
    };

    setSubmissions((prev) => [newSub, ...prev]);
    showToast('Submission added to Admin review queue');
  };

  const handleApproveSubmission = (id: string, finalTags: string[]) => {
    const target = submissions.find((s) => s.id === id);
    if (!target) return;
    const numMatch = target.issueUrl.match(/issues\/(\d+)/);
    const num = Number(numMatch?.[1] ?? Math.floor(100 + Math.random() * 200));

    const newIssue: IssueItem = {
      id: `issue-pub-${Date.now()}`,
      repoId: 'repo-daykit',
      repoSlug: target.repoSlug,
      number: num,
      title: target.issueTitle,
      summary: target.summary,
      fullDescription: target.summary,
      difficulty: target.suggestedDifficulty,
      skills: finalTags.length > 0 ? finalTags : ['TypeScript'],
      reviewerName: target.submittedBy,
      reviewerHandle: '@maintainer',
      reviewerSla: 'Usually reviews within 24h',
      createdAt: 'Just now',
      estimatedHours: '2–3 hrs',
      githubUrl: target.issueUrl,
      whereToStart: {
        files: ['src/index.ts', 'tests/issue.spec.ts'],
        steps: [
          'Reproduce the issue locally using the repo README setup.',
          'Implement the scoped fix matching the tagged skills.',
          'Add a regression test and open a PR referencing #' + num + '.',
        ],
      },
    };

    setIssues((prev) => [newIssue, ...prev]);
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    showToast(`Published ${target.repoSlug} #${num} to Contribute`);
  };

  const handleRejectSubmission = (id: string, reason: 'duplicate' | 'rejected') => {
    setSubmissions((prev) => prev.filter((s) => s.id !== id));
    showToast(reason === 'duplicate' ? 'Marked as duplicate' : 'Submission rejected');
  };

  const handleImportCsvRows = (rows: CsvImportRow[]) => {
    const imported: IssueItem[] = rows.map((row, idx) => ({
      id: `csv-pub-${Date.now()}-${idx}`,
      repoId: 'repo-orbit-docs',
      repoSlug: row.repoSlug,
      number: row.issueNumber,
      title: row.issueTitle,
      summary: row.detail,
      fullDescription: row.detail,
      difficulty: row.difficulty,
      skills: row.skills,
      reviewerName: 'Cohort Maintainer',
      reviewerHandle: '@maintainer',
      reviewerSla: 'Usually reviews within 24h',
      createdAt: 'Imported just now',
      estimatedHours: '2–3 hrs',
      githubUrl: `https://github.com/${row.repoSlug}/issues/${row.issueNumber}`,
      whereToStart: {
        files: ['src/main.ts'],
        steps: [
          'Read CONTRIBUTING.md and run local test suite.',
          'Implement fix and verify edge cases.',
          'Open pull request on GitHub.',
        ],
      },
    }));
    setIssues((prev) => [...imported, ...prev]);
    showToast(`Imported ${imported.length} issues to Contribute`);
  };

  const handleResolveReport = (id: string) => {
    setReports((prev) =>
      prev.map((r) => (r.id === id ? { ...r, status: 'Resolved' } : r))
    );
    showToast('Report marked resolved');
  };

  const bookmarkedIssues = issues.filter((i) => bookmarkedIssueIds.includes(i.id));
  const bookmarkedRepos = repos.filter((r) => bookmarkedRepoIds.includes(r.id));

  if (route === 'landing') {
    return (
      <>
        <LandingView
          profile={profile}
          dark={dark}
          onToggleDark={() => setDark((d) => !d)}
          onEnterApp={handleEnterFromLanding}
          onCompleteOnboarding={(updates) => {
            setProfile((prev) => ({
              ...prev,
              githubHandle: updates.githubHandle,
              college: updates.college,
              graduationYear: updates.graduationYear,
              skills: updates.skills,
            }));
            showToast('Workspace personalized for @' + updates.githubHandle);
          }}
        />
        {toast && (
          <div
            style={{
              backgroundColor: 'var(--u-surface-3)',
              borderColor: 'var(--u-emerald)',
              color: 'var(--u-ink)',
            }}
            className="fixed right-5 bottom-5 z-50 rounded-xl border px-4 py-2.5 text-[13px] font-medium shadow-2xl"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  if (route === 'portfolio') {
    return (
      <>
        <PortfolioView
          profile={profile}
          claims={claims}
          isInternalPreview
          onBackToEditor={() => setRoute('profile')}
          onTogglePublicForPreview={() =>
            setProfile((prev) => ({ ...prev, isPublic: !prev.isPublic }))
          }
        />
        {toast && (
          <div
            style={{
              backgroundColor: 'var(--u-surface-3)',
              borderColor: 'var(--u-emerald)',
              color: 'var(--u-ink)',
            }}
            className="fixed right-5 bottom-5 z-50 rounded-xl border px-4 py-2.5 text-[13px] font-medium shadow-2xl"
          >
            {toast}
          </div>
        )}
      </>
    );
  }

  return (
    <>
      <AppShell
        route={route}
        onNavigate={setRoute}
        onOpenMyWorkTab={(tab) => {
          setMyWorkTab(tab);
          setRoute('my-work');
        }}
        role={role}
        onRoleChange={handleRoleChange}
        dark={dark}
        onToggleDark={() => setDark((d) => !d)}
        skeletonMode={skeletonMode}
        onToggleSkeletonMode={() => setSkeletonMode((s) => !s)}
        profile={profile}
        notifications={notifications}
        onMarkAllRead={() =>
          setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
        }
        onOpenSuggestModal={() => setSuggestOpen(true)}
        onOpenCommandPalette={() => setCommandOpen(true)}
        pinnedIssues={bookmarkedIssues}
        activeProjects={projects}
        onSelectIssue={setSelectedIssue}
        onSelectProject={setSelectedProject}
        openIssuesCount={issues.filter((i) => !i.isClosed).length}
        recruitingCount={projects.filter((p) => p.status === 'Recruiting').length}
        pendingAdminCount={submissions.length}
      >
        {route === 'contribute' && (
          <ContributeView
            issues={issues}
            repos={repos}
            userSkills={profile.skills}
            bookmarkedIssueIds={bookmarkedIssueIds}
            bookmarkedRepoIds={bookmarkedRepoIds}
            onToggleBookmarkIssue={handleToggleBookmarkIssue}
            onToggleBookmarkRepo={handleToggleBookmarkRepo}
            selectedIssue={selectedIssue}
            onSelectIssue={setSelectedIssue}
            onOpenSuggestModal={() => setSuggestOpen(true)}
            onGoSubmitPr={(url) => {
              setPrefillPrUrl(url);
              setRoute('my-work');
            }}
            skeletonMode={skeletonMode}
          />
        )}

        {route === 'collaborate' && (
          <CollaborateView
            projects={projects}
            profile={profile}
            selectedProject={selectedProject}
            onSelectProject={setSelectedProject}
            onCreateProjectClick={() => setRoute('create-project')}
            onApplyForRole={handleApplyForRole}
            onDecideApplicant={handleDecideApplicant}
            onRemoveMember={handleRemoveMember}
            onUpdateProjectStatus={handleUpdateProjectStatus}
            onToggleShareContact={handleToggleShareContact}
          />
        )}

        {route === 'create-project' && (
          <CreateProjectView
            profile={profile}
            onBack={() => setRoute('collaborate')}
            onPublish={handlePublishProject}
          />
        )}

        {route === 'my-work' && (
          <MyWorkView
            profile={profile}
            claims={claims}
            prefillPrUrl={prefillPrUrl}
            initialSubTab={myWorkTab}
            onSubmitPrClaim={handleSubmitPrClaim}
            onUpdatePrSummary={(claimId, summary) => {
              setClaims((prev) =>
                prev.map((c) =>
                  c.id === claimId ? { ...c, portfolioSummary: summary } : c
                )
              );
              showToast('Updated portfolio summary');
            }}
            bookmarkedIssues={bookmarkedIssues}
            bookmarkedRepos={bookmarkedRepos}
            onRemoveBookmarkIssue={handleToggleBookmarkIssue}
            onRemoveBookmarkRepo={handleToggleBookmarkRepo}
            onOpenIssueFromBookmark={(issue) => {
              setSelectedIssue(issue);
              setRoute('contribute');
            }}
            projects={projects}
            onOpenProject={(proj) => {
              setSelectedProject(proj);
              setRoute('collaborate');
            }}
            notifications={notifications}
            onMarkAllRead={() =>
              setNotifications((prev) => prev.map((n) => ({ ...n, read: true })))
            }
            onNavigate={setRoute}
          />
        )}

        {route === 'profile' && (
          <ProfileView
            profile={profile}
            claims={claims}
            onUpdateProfile={setProfile}
            onToggleClaimPortfolio={(claimId, show) => {
              setClaims((prev) =>
                prev.map((c) =>
                  c.id === claimId ? { ...c, showOnPortfolio: show } : c
                )
              );
            }}
            onPreviewPortfolio={() => setRoute('portfolio')}
            onNotifyToast={showToast}
          />
        )}

        {route === 'admin' && (
          <AdminView
            submissions={submissions}
            reports={reports}
            onApproveSubmission={handleApproveSubmission}
            onRejectSubmission={handleRejectSubmission}
            onImportCsvRows={handleImportCsvRows}
            onResolveReport={handleResolveReport}
          />
        )}
      </AppShell>

      <CommandPalette
        open={commandOpen}
        onClose={() => setCommandOpen(false)}
        role={role}
        issues={issues}
        repos={repos}
        projects={projects}
        onNavigate={setRoute}
        onSelectIssue={setSelectedIssue}
        onSelectProject={setSelectedProject}
        onOpenSuggest={() => setSuggestOpen(true)}
      />

      <SuggestModal
        open={suggestOpen}
        onClose={() => setSuggestOpen(false)}
        onSubmit={handleSuggestSubmit}
      />

      {toast && (
        <div
          style={{
            backgroundColor: 'var(--u-surface-3)',
            borderColor: 'var(--u-emerald)',
            color: 'var(--u-ink)',
          }}
          className="fixed right-5 bottom-5 z-50 rounded-xl border px-4 py-2.5 text-[13px] font-medium shadow-2xl"
        >
          {toast}
        </div>
      )}
    </>
  );
}

export default App;
