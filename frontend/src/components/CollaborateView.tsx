import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  Check,
  Lock,
  Plus,
  Search,
  Shield,
  UserCheck,
  UserMinus,
  X,
} from 'lucide-react';
import { ALL_SKILLS } from '../data/mockData';
import { CollabProject, ProjectStatus, RoleCategory, UserProfile } from '../types';
import { AvatarStack, DonutBreakdown } from './ui/Charts';
import {
  MetricsStrip,
  SkillChip,
  SlideDrawer,
  StatusBadge,
  ToggleSwitch,
} from './ui/Primitives';
import { PersonAvatar } from './ui/TechIcon';

interface CollaborateViewProps {
  projects: CollabProject[];
  profile: UserProfile;
  selectedProject: CollabProject | null;
  onSelectProject: (project: CollabProject | null) => void;
  onCreateProjectClick: () => void;
  onApplyForRole: (
    projectId: string,
    roleId: string,
    message: string,
    portfolioUrl: string
  ) => void;
  onDecideApplicant: (
    projectId: string,
    applicantId: string,
    decision: 'Accepted' | 'Declined'
  ) => void;
  onRemoveMember: (projectId: string, memberId: string) => void;
  onUpdateProjectStatus: (projectId: string, status: ProjectStatus) => void;
  onToggleShareContact: (projectId: string, share: boolean, contactLine: string) => void;
}

const ROLE_CATEGORIES: (RoleCategory | 'All')[] = [
  'All',
  'Development',
  'Design',
  'Testing',
  'Marketing',
  'Content Creation',
];

const STATUS_TONE: Record<ProjectStatus, 'emerald' | 'neutral' | 'blue'> = {
  Recruiting: 'emerald',
  Closed: 'neutral',
  Completed: 'blue',
};

const CAT_COLORS: Record<RoleCategory, string> = {
  Development: '#3B82F6',
  Design: '#A855F7',
  Testing: '#10E896',
  Marketing: '#F59E0B',
  'Content Creation': '#06B6D4',
};

export function CollaborateView({
  projects,
  profile,
  selectedProject,
  onSelectProject,
  onCreateProjectClick,
  onApplyForRole,
  onDecideApplicant,
  onRemoveMember,
  onUpdateProjectStatus,
  onToggleShareContact,
}: CollaborateViewProps) {
  const [search, setSearch] = useState('');
  const [roleCategory, setRoleCategory] = useState<RoleCategory | 'All'>('All');
  const [skillFilter, setSkillFilter] = useState<string>('All');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'All'>('All');

  const [applyingRoleId, setApplyingRoleId] = useState<string | null>(null);
  const [applyMessage, setApplyMessage] = useState('');
  const [applyLink, setApplyLink] = useState(profile.githubUrl);

  const [contactInput, setContactInput] = useState(
    `Discord: ${profile.username}#0412 · ${profile.githubUrl}`
  );

  const filteredProjects = useMemo(() => {
    const q = search.trim().toLowerCase();
    return projects.filter((proj) => {
      if (statusFilter !== 'All' && proj.status !== statusFilter) return false;
      if (
        roleCategory !== 'All' &&
        !proj.roles.some((r) => r.category === roleCategory)
      ) {
        return false;
      }
      if (
        skillFilter !== 'All' &&
        !proj.roles.some((r) => r.skills.includes(skillFilter))
      ) {
        return false;
      }
      if (q) {
        const hay = `${proj.title} ${proj.pitch} ${proj.ownerName} ${proj.roles
          .map((r) => `${r.title} ${r.skills.join(' ')}`)
          .join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [projects, search, roleCategory, skillFilter, statusFilter]);

  const roleBreakdown = useMemo(() => {
    const cats: RoleCategory[] = [
      'Development',
      'Design',
      'Testing',
      'Marketing',
      'Content Creation',
    ];
    return cats
      .map((cat) => ({
        label: cat,
        value: projects.reduce(
          (acc, p) => acc + p.roles.filter((r) => r.category === cat).length,
          0
        ),
        color: CAT_COLORS[cat],
      }))
      .filter((c) => c.value > 0);
  }, [projects]);

  const currentProject = selectedProject
    ? projects.find((p) => p.id === selectedProject.id) ?? selectedProject
    : null;

  const isOwner = currentProject ? currentProject.ownerId === profile.id : false;
  const currentUserMember = currentProject?.members.find((m) => m.id === profile.id);

  const handleApplySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentProject || !applyingRoleId || !applyMessage.trim()) return;
    onApplyForRole(currentProject.id, applyingRoleId, applyMessage.trim(), applyLink.trim());
    setApplyingRoleId(null);
    setApplyMessage('');
  };

  const openSeatsTotal = projects
    .filter((p) => p.status === 'Recruiting')
    .reduce(
      (sum, p) =>
        sum + p.roles.reduce((rs, r) => rs + Math.max(0, r.spotsNeeded - r.spotsFilled), 0),
      0
    );

  return (
    <div className="mx-auto max-w-[1360px] space-y-4 px-4 py-5 lg:px-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="font-display text-[22px] font-bold tracking-[-0.03em]">
              Collaborate
            </h1>
            <StatusBadge label="Opt-in Contact Airlock" tone="blue" dot />
          </div>
          <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12.5px]">
            Join student-led teams across development, design, testing, marketing, and content creation.
          </p>
        </div>
        <button
          type="button"
          onClick={onCreateProjectClick}
          style={{
            backgroundColor: 'var(--u-primary)',
            color: 'var(--u-primary-fg)',
          }}
          className="inline-flex items-center gap-1.5 rounded-lg px-4 py-2 text-[12.5px] font-semibold hover:opacity-90"
        >
          <Plus className="h-3.5 w-3.5" />
          Post a project idea
        </button>
      </div>

      <MetricsStrip
        items={[
          { label: 'Total Projects', value: projects.length, sub: `${filteredProjects.length} shown` },
          {
            label: 'Recruiting Squads',
            value: projects.filter((p) => p.status === 'Recruiting').length,
            sub: 'open now',
            tone: 'emerald',
            pulse: true,
          },
          { label: 'Open Role Spots', value: openSeatsTotal, sub: '5 disciplines', tone: 'blue' },
          {
            label: 'Your Teams',
            value: projects.filter((p) => p.members.some((m) => m.id === profile.id)).length,
            sub: `${projects.filter((p) => p.ownerId === profile.id).length} owned`,
          },
        ]}
      />

      {/* Interactive Discipline Mix + Capacity Telemetry */}
      <div className="grid gap-4 lg:grid-cols-12">
        <div className="precision-panel rounded-xl p-4 lg:col-span-6">
          <div className="mb-2 flex items-center justify-between">
            <div>
              <div className="text-[13px] font-semibold">Open Roles by Discipline</div>
              <div style={{ color: 'var(--u-muted)' }} className="text-[11.5px]">
                Click a segment to filter student teams
              </div>
            </div>
            {roleCategory !== 'All' && (
              <button
                type="button"
                onClick={() => setRoleCategory('All')}
                style={{ color: 'var(--u-emerald)' }}
                className="font-mono text-[11px] font-semibold hover:underline"
              >
                Clear ({roleCategory})
              </button>
            )}
          </div>
          <DonutBreakdown
            slices={roleBreakdown}
            centerValue={roleBreakdown.reduce((s, r) => s + r.value, 0)}
            centerLabel="Roles"
            activeLabel={roleCategory === 'All' ? null : roleCategory}
            onSliceClick={(lbl) =>
              setRoleCategory((prev) =>
                prev === lbl ? 'All' : (lbl as RoleCategory)
              )
            }
          />
        </div>

        <div className="precision-panel flex flex-col justify-between rounded-xl p-4 lg:col-span-6">
          <div>
            <div className="text-[13px] font-semibold">Seat Fill & Privacy Telemetry</div>
            <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[11.5px]">
              Contact links remain strictly private until accepted teammates explicitly opt in.
            </p>
          </div>
          <div className="mt-3 space-y-2.5">
            {projects.slice(0, 4).map((p) => {
              const pct = Math.round((p.members.length / p.targetSize) * 100);
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => onSelectProject(p)}
                  className="block w-full text-left transition-opacity hover:opacity-85"
                >
                  <div className="flex items-center justify-between text-[12px]">
                    <span className="font-medium">
                      {p.title}
                      {p.ownerId === profile.id && (
                        <span
                          style={{ color: 'var(--u-emerald)' }}
                          className="ml-2 font-mono text-[10.5px]"
                        >
                          [Owner]
                        </span>
                      )}
                    </span>
                    <span
                      style={{ color: 'var(--u-muted)' }}
                      className="tabular-nums font-mono text-[11px]"
                    >
                      {p.members.length}/{p.targetSize} seats ({pct}%)
                    </span>
                  </div>
                  <div
                    style={{ backgroundColor: 'var(--u-surface-3)' }}
                    className="mt-1 h-1.5 w-full overflow-hidden rounded-full"
                  >
                    <div
                      style={{
                        width: `${pct}%`,
                        backgroundColor:
                          p.status === 'Completed' ? '#10E896' : '#3B82F6',
                      }}
                      className="h-full rounded-full transition-all duration-300"
                    />
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="precision-panel flex flex-col gap-2 rounded-xl p-3 md:flex-row md:items-center">
        <div className="relative flex-1">
          <Search
            style={{ color: 'var(--u-faint)' }}
            className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2"
          />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search projects, roles, or skills..."
            style={{
              backgroundColor: 'var(--u-surface-2)',
              borderColor: 'var(--u-rule)',
            }}
            className="w-full rounded-lg border py-1.5 pr-3 pl-8 text-[12.5px] focus:border-[var(--u-emerald)] focus:outline-none"
          />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter by role category"
            value={roleCategory}
            onChange={(e) => setRoleCategory(e.target.value as RoleCategory | 'All')}
            style={{
              backgroundColor: 'var(--u-surface-2)',
              borderColor: 'var(--u-rule)',
            }}
            className="rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium focus:outline-none"
          >
            {ROLE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c === 'All' ? 'All role types' : c}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by skill"
            value={skillFilter}
            onChange={(e) => setSkillFilter(e.target.value)}
            style={{
              backgroundColor: 'var(--u-surface-2)',
              borderColor: 'var(--u-rule)',
            }}
            className="rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium focus:outline-none"
          >
            <option value="All">All skills</option>
            {ALL_SKILLS.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>

          <select
            aria-label="Filter by status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ProjectStatus | 'All')}
            style={{
              backgroundColor: 'var(--u-surface-2)',
              borderColor: 'var(--u-rule)',
            }}
            className="rounded-lg border px-2.5 py-1.5 text-[12.5px] font-medium focus:outline-none"
          >
            <option value="All">All statuses</option>
            <option value="Recruiting">Recruiting</option>
            <option value="Closed">Closed</option>
            <option value="Completed">Completed</option>
          </select>
        </div>
      </div>

      {/* Project Grid */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {filteredProjects.map((project) => {
          const ownerViewing = project.ownerId === profile.id;
          const pendingCount = project.applicants.filter((a) => a.status === 'Pending').length;
          const allProjectSkills = Array.from(
            new Set(project.roles.flatMap((r) => r.skills))
          );
          const fillRatio = Math.min(
            100,
            Math.round((project.members.length / project.targetSize) * 100)
          );

          return (
            <div
              key={project.id}
              onClick={() => onSelectProject(project)}
              className="precision-panel group flex cursor-pointer flex-col justify-between rounded-xl p-5 transition-all hover:-translate-y-0.5 hover:border-[var(--u-emerald)]"
            >
              <div>
                <div className="flex items-center justify-between gap-2">
                  <StatusBadge
                    label={project.status}
                    tone={STATUS_TONE[project.status]}
                    dot
                    pulse={project.status === 'Recruiting'}
                  />
                  {ownerViewing ? (
                    <span
                      style={{
                        backgroundColor: 'var(--u-emerald-soft)',
                        color: 'var(--u-emerald)',
                        borderColor: 'rgba(16, 232, 150, 0.25)',
                      }}
                      className="rounded-full border px-2.5 py-0.5 font-mono text-[10.5px] font-semibold"
                    >
                      Owned{pendingCount > 0 ? ` · ${pendingCount} pending` : ''}
                    </span>
                  ) : (
                    <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[11px]">
                      {project.ownerCollege}
                    </span>
                  )}
                </div>

                <h3 className="font-display mt-3 text-[16px] font-bold tracking-[-0.02em] group-hover:text-[var(--u-emerald)]">
                  {project.title}
                </h3>
                <p
                  style={{ color: 'var(--u-muted)' }}
                  className="mt-1 line-clamp-2 text-[12.5px] leading-relaxed"
                >
                  {project.pitch}
                </p>

                <div className="mt-3.5 space-y-1.5">
                  {project.roles.map((r) => (
                    <div
                      key={r.id}
                      style={{
                        backgroundColor: 'var(--u-surface-2)',
                        borderColor: 'var(--u-rule)',
                      }}
                      className="flex items-center justify-between rounded-lg border px-2.5 py-1.5 text-[11.5px]"
                    >
                      <span className="font-medium">{r.title}</span>
                      <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[10.5px]">
                        {r.category} · {Math.max(0, r.spotsNeeded - r.spotsFilled)} open
                      </span>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex flex-wrap gap-1.5">
                  {allProjectSkills.slice(0, 4).map((skill) => (
                    <SkillChip key={skill} label={skill} size="xs" />
                  ))}
                </div>
              </div>

              <div
                style={{ borderColor: 'var(--u-rule)' }}
                className="mt-4 border-t pt-3.5"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2.5">
                    <AvatarStack names={project.members.map((m) => m.name)} />
                    <span
                      style={{ color: 'var(--u-muted)' }}
                      className="tabular-nums font-mono text-[11.5px]"
                    >
                      {project.members.length}/{project.targetSize}
                    </span>
                  </div>
                  <span
                    style={{ color: 'var(--u-emerald)' }}
                    className="inline-flex items-center gap-1 font-mono text-[11.5px] font-semibold"
                  >
                    {ownerViewing ? 'Manage team' : 'View & apply'}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
                  </span>
                </div>
                <div
                  style={{ backgroundColor: 'var(--u-surface-3)' }}
                  className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full"
                >
                  <div
                    style={{ width: `${fillRatio}%`, backgroundColor: '#10E896' }}
                    className="h-full rounded-full"
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Project Detail Slide Drawer */}
      <SlideDrawer
        open={Boolean(currentProject)}
        onClose={() => {
          setApplyingRoleId(null);
          onSelectProject(null);
        }}
        subtitle={
          currentProject
            ? `Led by ${currentProject.ownerName} (${currentProject.ownerCollege}) · ${currentProject.createdAt}`
            : undefined
        }
        title={currentProject?.title ?? ''}
      >
        {currentProject && (
          <div className="space-y-5">
            <div className="flex items-center justify-between">
              <StatusBadge
                label={currentProject.status}
                tone={STATUS_TONE[currentProject.status]}
                dot
                pulse={currentProject.status === 'Recruiting'}
              />
              <span style={{ color: 'var(--u-muted)' }} className="tabular-nums font-mono text-[12px]">
                {currentProject.members.length} of {currentProject.targetSize} seats filled
              </span>
            </div>

            <div>
              <h3
                style={{ color: 'var(--u-muted)' }}
                className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase"
              >
                Project Brief
              </h3>
              <p style={{ color: 'var(--u-ink-2)' }} className="mt-1.5 text-[13px] leading-relaxed">
                {currentProject.description}
              </p>
            </div>

            <div>
              <h3
                style={{ color: 'var(--u-muted)' }}
                className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase"
              >
                Open Roles
              </h3>
              <div className="mt-2 space-y-2">
                {currentProject.roles.map((role) => {
                  const openSpots = Math.max(0, role.spotsNeeded - role.spotsFilled);
                  const alreadyApplied = currentProject.applicants.some(
                    (a) => a.roleId === role.id && a.handle === `@${profile.username}`
                  );
                  return (
                    <div
                      key={role.id}
                      style={{ borderColor: 'var(--u-rule)', backgroundColor: 'var(--u-surface-2)' }}
                      className="rounded-xl border p-3.5"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="text-[13.5px] font-semibold">{role.title}</span>
                            <span
                              style={{
                                backgroundColor: 'var(--u-surface)',
                                borderColor: 'var(--u-rule)',
                                color: 'var(--u-muted)',
                              }}
                              className="rounded border px-1.5 py-0.5 font-mono text-[10.5px]"
                            >
                              {role.category}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {role.skills.map((s) => (
                              <SkillChip key={s} label={s} size="xs" />
                            ))}
                          </div>
                        </div>

                        {!isOwner &&
                          !currentUserMember &&
                          currentProject.status === 'Recruiting' &&
                          openSpots > 0 && (
                            <button
                              type="button"
                              disabled={alreadyApplied}
                              onClick={() => setApplyingRoleId(role.id)}
                              style={
                                alreadyApplied
                                  ? {
                                      backgroundColor: 'var(--u-emerald-soft)',
                                      color: 'var(--u-emerald)',
                                    }
                                  : {
                                      backgroundColor: 'var(--u-primary)',
                                      color: 'var(--u-primary-fg)',
                                    }
                              }
                              className="shrink-0 rounded-lg px-3 py-1.5 text-[12px] font-semibold"
                            >
                              {alreadyApplied ? 'Applied ✓' : 'Apply'}
                            </button>
                          )}
                      </div>

                      {applyingRoleId === role.id && (
                        <form
                          onSubmit={handleApplySubmit}
                          style={{ borderColor: 'var(--u-rule)' }}
                          className="mt-3 space-y-2 border-t pt-3"
                        >
                          <textarea
                            required
                            rows={2}
                            value={applyMessage}
                            onChange={(e) => setApplyMessage(e.target.value)}
                            placeholder={`Why are you a strong fit for ${role.title}?`}
                            style={{
                              borderColor: 'var(--u-rule-strong)',
                              backgroundColor: 'var(--u-surface)',
                            }}
                            className="w-full rounded-lg border px-3 py-2 text-[12px] focus:outline-none"
                          />
                          <input
                            value={applyLink}
                            onChange={(e) => setApplyLink(e.target.value)}
                            placeholder="Optional GitHub / Portfolio link"
                            style={{
                              borderColor: 'var(--u-rule-strong)',
                              backgroundColor: 'var(--u-surface)',
                            }}
                            className="w-full rounded-lg border px-3 py-1.5 font-mono text-[11.5px] focus:outline-none"
                          />
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => setApplyingRoleId(null)}
                              className="rounded-lg px-3 py-1 text-[12px] opacity-70"
                            >
                              Cancel
                            </button>
                            <button
                              type="submit"
                              style={{
                                backgroundColor: 'var(--u-primary)',
                                color: 'var(--u-primary-fg)',
                              }}
                              className="rounded-lg px-3 py-1 text-[12px] font-semibold"
                            >
                              Send application
                            </button>
                          </div>
                        </form>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {currentUserMember && (
              <div className="precision-subpanel rounded-xl p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                      <Lock style={{ color: 'var(--u-emerald)' }} className="h-3.5 w-3.5" />
                      Team Contact Airlock (Opt-In)
                    </div>
                    <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[11.5px]">
                      OFF by default. Only accepted teammates who opt in see each other’s contact link.
                    </p>
                  </div>
                  <ToggleSwitch
                    checked={currentUserMember.shareContact}
                    onChange={(next) =>
                      onToggleShareContact(currentProject.id, next, contactInput)
                    }
                    label="Share my contact link with this team"
                  />
                </div>

                <input
                  value={contactInput}
                  onChange={(e) => setContactInput(e.target.value)}
                  style={{
                    backgroundColor: 'var(--u-surface)',
                    borderColor: 'var(--u-rule)',
                  }}
                  className="mt-2.5 w-full rounded-lg border px-2.5 py-1.5 font-mono text-[11px] focus:outline-none"
                />

                <div
                  style={{ borderColor: 'var(--u-rule)' }}
                  className="mt-3 space-y-2 border-t pt-3"
                >
                  {currentProject.members.map((m) => (
                    <div
                      key={m.id}
                      style={{
                        backgroundColor: 'var(--u-surface)',
                        borderColor: 'var(--u-rule)',
                      }}
                      className="flex items-center justify-between gap-3 rounded-lg border px-3 py-2"
                    >
                      <div className="flex min-w-0 items-center gap-2.5">
                        <PersonAvatar name={m.name} size={28} />
                        <div className="min-w-0">
                          <div className="text-[12.5px] font-semibold">
                            {m.name} ·{' '}
                            <span style={{ color: 'var(--u-muted)' }} className="font-normal">
                              {m.roleTitle}
                            </span>
                          </div>
                          {m.shareContact && m.contactLine ? (
                            <div
                              style={{ color: 'var(--u-emerald)' }}
                              className="truncate font-mono text-[11px]"
                            >
                              {m.contactLine}
                            </div>
                          ) : (
                            <div style={{ color: 'var(--u-faint)' }} className="font-mono text-[10.5px]">
                              Contact hidden (not opted in)
                            </div>
                          )}
                        </div>
                      </div>
                      {isOwner && !m.isOwner && (
                        <button
                          type="button"
                          onClick={() => onRemoveMember(currentProject.id, m.id)}
                          className="rounded p-1 opacity-60 hover:opacity-100"
                        >
                          <UserMinus className="h-3.5 w-3.5 text-[#f43f5e]" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {isOwner && (
              <div
                style={{ borderColor: 'var(--u-rule-strong)', backgroundColor: 'var(--u-surface-2)' }}
                className="rounded-xl border p-4"
              >
                <div
                  style={{ borderColor: 'var(--u-rule)' }}
                  className="flex flex-wrap items-center justify-between gap-2 border-b pb-3"
                >
                  <div className="flex items-center gap-1.5 text-[12.5px] font-semibold">
                    <Shield style={{ color: 'var(--u-emerald)' }} className="h-4 w-4" />
                    Owner Control Deck
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        onUpdateProjectStatus(
                          currentProject.id,
                          currentProject.status === 'Recruiting' ? 'Closed' : 'Recruiting'
                        )
                      }
                      style={{ borderColor: 'var(--u-rule-strong)', backgroundColor: 'var(--u-surface)' }}
                      className="rounded-lg border px-2.5 py-1 text-[11px] font-semibold"
                    >
                      {currentProject.status === 'Recruiting'
                        ? 'Close recruitment'
                        : 'Reopen'}
                    </button>
                    {currentProject.status !== 'Completed' && (
                      <button
                        type="button"
                        onClick={() => onUpdateProjectStatus(currentProject.id, 'Completed')}
                        style={{
                          backgroundColor: 'var(--u-primary)',
                          color: 'var(--u-primary-fg)',
                        }}
                        className="rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                      >
                        Mark complete
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-3 space-y-2.5">
                  {currentProject.applicants.map((app) => (
                    <div
                      key={app.id}
                      style={{
                        backgroundColor: 'var(--u-surface)',
                        borderColor: 'var(--u-rule)',
                      }}
                      className="rounded-lg border p-3"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2.5">
                          <PersonAvatar name={app.name} size={28} />
                          <div>
                            <div className="text-[12.5px] font-semibold">
                              {app.name}{' '}
                              <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px] font-normal">
                                {app.handle} · {app.college}
                              </span>
                            </div>
                            <div style={{ color: 'var(--u-emerald)' }} className="font-mono text-[11px] font-medium">
                              {app.roleTitle} · {app.appliedAt}
                            </div>
                          </div>
                        </div>
                        {app.status === 'Pending' ? (
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() =>
                                onDecideApplicant(currentProject.id, app.id, 'Accepted')
                              }
                              style={{
                                backgroundColor: 'var(--u-primary)',
                                color: 'var(--u-primary-fg)',
                              }}
                              className="inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                            >
                              <Check className="h-3 w-3" />
                              Accept
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                onDecideApplicant(currentProject.id, app.id, 'Declined')
                              }
                              style={{ borderColor: 'var(--u-rule-strong)' }}
                              className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-[11px] font-semibold text-[#f43f5e]"
                            >
                              <X className="h-3 w-3" />
                              Decline
                            </button>
                          </div>
                        ) : (
                          <StatusBadge
                            label={app.status}
                            tone={app.status === 'Accepted' ? 'emerald' : 'neutral'}
                          />
                        )}
                      </div>
                      <p style={{ color: 'var(--u-ink-2)' }} className="mt-2 text-[12px]">
                        {app.message}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {!currentUserMember && currentProject.members.length > 0 && (
              <div className="precision-subpanel rounded-xl px-3.5 py-3 text-[12px]" style={{ color: 'var(--u-muted)' }}>
                <UserCheck className="mr-1.5 inline h-3.5 w-3.5 text-[#10E896]" />
                {currentProject.members.length} accepted teammates. Contact links become visible only after you join and opt in.
              </div>
            )}
          </div>
        )}
      </SlideDrawer>
    </div>
  );
}
