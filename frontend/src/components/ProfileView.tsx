import { useState } from 'react';
import {
  ArrowUpRight,
  Check,
  CheckCircle2,
  Copy,
  Eye,
  Globe,
  Lock,
  ShieldCheck,
} from 'lucide-react';
import { ALL_SKILLS } from '../data/mockData';
import { PRClaim, UserProfile } from '../types';
import { LiveDot, SkillChip, StatusBadge, ToggleSwitch } from './ui/Primitives';
import { PersonAvatar } from './ui/TechIcon';

interface ProfileViewProps {
  profile: UserProfile;
  claims: PRClaim[];
  onUpdateProfile: (next: UserProfile) => void;
  onToggleClaimPortfolio: (claimId: string, show: boolean) => void;
  onPreviewPortfolio: () => void;
  onNotifyToast: (msg: string) => void;
}

export function ProfileView({
  profile,
  claims,
  onUpdateProfile,
  onToggleClaimPortfolio,
  onPreviewPortfolio,
  onNotifyToast,
}: ProfileViewProps) {
  const [copied, setCopied] = useState(false);

  const verifiedClaims = claims.filter((c) => c.status === 'Verified');
  const visibleClaims = verifiedClaims.filter((c) => c.showOnPortfolio);
  const visibleProjects = profile.completedProjectsOnPortfolio.filter(
    (p) => p.showOnPortfolio
  );
  const publicUrl = `https://beforegrad.dev/u/${profile.username}`;

  const handleCopy = () => {
    navigator.clipboard?.writeText(publicUrl).catch(() => {});
    setCopied(true);
    onNotifyToast('Copied public portfolio link');
    setTimeout(() => setCopied(false), 1800);
  };

  const toggleSkill = (skill: string) => {
    const exists = profile.skills.includes(skill);
    onUpdateProfile({
      ...profile,
      skills: exists
        ? profile.skills.filter((s) => s !== skill)
        : [...profile.skills, skill],
    });
  };

  const setVisibility = (key: keyof UserProfile['visibility'], val: boolean) => {
    onUpdateProfile({
      ...profile,
      visibility: { ...profile.visibility, [key]: val },
    });
  };

  return (
    <div className="mx-auto max-w-[1360px] space-y-4 px-4 py-5 lg:px-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-[22px] font-bold tracking-[-0.03em]">
            Profile & Privacy Portfolio Builder
          </h1>
          <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12.5px]">
            Toggle any section on the left and watch the public recruiter dossier update in real time on the right.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleCopy}
            style={{
              borderColor: 'var(--u-rule-strong)',
              backgroundColor: 'var(--u-surface)',
            }}
            className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold"
          >
            {copied ? (
              <Check className="h-3.5 w-3.5 text-[#10E896]" />
            ) : (
              <Copy className="h-3.5 w-3.5" />
            )}
            {copied ? 'Copied URL' : 'Copy Public URL'}
          </button>
          <button
            type="button"
            onClick={onPreviewPortfolio}
            style={{
              backgroundColor: 'var(--u-primary)',
              color: 'var(--u-primary-fg)',
            }}
            className="inline-flex items-center gap-1.5 rounded-lg px-4 py-1.5 text-[12px] font-semibold"
          >
            <Eye className="h-3.5 w-3.5" />
            Full-page dossier
          </button>
        </div>
      </div>

      {/* Master Privacy Airlock Banner */}
      <div
        style={{
          borderColor: profile.isPublic ? 'var(--u-emerald)' : 'var(--u-amber)',
        }}
        className="precision-panel flex flex-col justify-between gap-3 rounded-xl p-4 sm:flex-row sm:items-center"
      >
        <div className="flex items-center gap-3.5">
          <span
            style={{
              backgroundColor: profile.isPublic
                ? 'var(--u-emerald-soft)'
                : 'var(--u-amber-soft)',
              borderColor: 'var(--u-rule)',
            }}
            className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border"
          >
            {profile.isPublic ? (
              <Globe className="h-4.5 w-4.5 text-[#10E896]" />
            ) : (
              <Lock className="h-4.5 w-4.5 text-[#F59E0B]" />
            )}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="font-display text-[15px] font-bold">
                {profile.isPublic
                  ? 'Your Portfolio is PUBLIC'
                  : 'Your Portfolio is PRIVATE'}
              </span>
              <StatusBadge
                label={profile.isPublic ? `/u/${profile.username}` : 'Default Airlock'}
                tone={profile.isPublic ? 'emerald' : 'amber'}
                dot
                pulse={profile.isPublic}
              />
            </div>
            <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12px]">
              {profile.isPublic
                ? `Visitors at ${publicUrl} see only the sections you opted in below.`
                : 'Every new account starts private. Visitors see zero personal data until you switch public access ON.'}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 self-end sm:self-auto">
          <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11.5px] font-semibold">
            {profile.isPublic ? 'Public ON' : 'Public OFF'}
          </span>
          <ToggleSwitch
            checked={profile.isPublic}
            onChange={(next) => {
              onUpdateProfile({ ...profile, isPublic: next });
              onNotifyToast(next ? 'Portfolio is now public' : 'Portfolio set to private');
            }}
            label="Toggle public portfolio visibility"
          />
        </div>
      </div>

      {/* Split Editor + Live Visitor Preview */}
      <div className="grid items-start gap-4 lg:grid-cols-12">
        <div className="space-y-4 lg:col-span-7">
          <section className="precision-panel rounded-xl p-5">
            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="flex items-center justify-between border-b pb-3.5"
            >
              <div className="flex items-center gap-3">
                <PersonAvatar name={profile.name} size={36} />
                <h2 className="font-display text-[15px] font-bold">Header & Education</h2>
              </div>
              <div className="flex items-center gap-2">
                <span style={{ color: 'var(--u-muted)' }} className="text-[11.5px]">
                  Show education
                </span>
                <ToggleSwitch
                  checked={profile.visibility.education}
                  onChange={(v) => setVisibility('education', v)}
                  label="Show education"
                />
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block text-[11.5px] font-medium">Display name</label>
                <input
                  value={profile.name}
                  onChange={(e) => onUpdateProfile({ ...profile, name: e.target.value })}
                  style={{
                    borderColor: 'var(--u-rule-strong)',
                    backgroundColor: 'var(--u-surface-2)',
                  }}
                  className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-[13px] focus:border-[var(--u-emerald)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium">Public handle</label>
                <input
                  value={profile.username}
                  onChange={(e) =>
                    onUpdateProfile({
                      ...profile,
                      username: e.target.value.toLowerCase().replace(/[^a-z0-9-_]/g, ''),
                    })
                  }
                  style={{
                    borderColor: 'var(--u-rule-strong)',
                    backgroundColor: 'var(--u-surface-2)',
                  }}
                  className="mt-1 w-full rounded-lg border px-2.5 py-1.5 font-mono text-[12.5px] focus:border-[var(--u-emerald)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium">College / University</label>
                <input
                  value={profile.college}
                  onChange={(e) => onUpdateProfile({ ...profile, college: e.target.value })}
                  style={{
                    borderColor: 'var(--u-rule-strong)',
                    backgroundColor: 'var(--u-surface-2)',
                  }}
                  className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-[13px] focus:border-[var(--u-emerald)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[11.5px] font-medium">Graduation year</label>
                <input
                  value={profile.graduationYear}
                  onChange={(e) =>
                    onUpdateProfile({ ...profile, graduationYear: e.target.value })
                  }
                  style={{
                    borderColor: 'var(--u-rule-strong)',
                    backgroundColor: 'var(--u-surface-2)',
                  }}
                  className="mt-1 w-full rounded-lg border px-2.5 py-1.5 font-mono text-[13px] focus:border-[var(--u-emerald)] focus:outline-none"
                />
              </div>
              <div className="sm:col-span-2">
                <div className="flex items-center justify-between">
                  <label className="block text-[11.5px] font-medium">Bio</label>
                  <label style={{ color: 'var(--u-muted)' }} className="flex items-center gap-2 text-[11.5px]">
                    Show bio
                    <ToggleSwitch
                      checked={profile.visibility.bio}
                      onChange={(v) => setVisibility('bio', v)}
                      label="Show bio"
                    />
                  </label>
                </div>
                <textarea
                  rows={2}
                  value={profile.bio}
                  onChange={(e) => onUpdateProfile({ ...profile, bio: e.target.value })}
                  style={{
                    borderColor: 'var(--u-rule-strong)',
                    backgroundColor: 'var(--u-surface-2)',
                  }}
                  className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-[12.5px] focus:border-[var(--u-emerald)] focus:outline-none"
                />
              </div>
            </div>
          </section>

          <section className="precision-panel rounded-xl p-5">
            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="flex items-center justify-between border-b pb-3.5"
            >
              <h2 className="font-display text-[15px] font-bold">Skills & Public Links</h2>
              <div className="flex items-center gap-3">
                <label style={{ color: 'var(--u-muted)' }} className="flex items-center gap-1.5 text-[11.5px]">
                  Skills
                  <ToggleSwitch
                    checked={profile.visibility.skills}
                    onChange={(v) => setVisibility('skills', v)}
                    label="Show skills"
                  />
                </label>
                <label style={{ color: 'var(--u-muted)' }} className="flex items-center gap-1.5 text-[11.5px]">
                  Links
                  <ToggleSwitch
                    checked={profile.visibility.links}
                    onChange={(v) => setVisibility('links', v)}
                    label="Show public links"
                  />
                </label>
              </div>
            </div>
            <div className="mt-3.5 flex flex-wrap gap-1.5">
              {ALL_SKILLS.map((skill) => (
                <SkillChip
                  key={skill}
                  label={skill}
                  size="xs"
                  active={profile.skills.includes(skill)}
                  onClick={() => toggleSkill(skill)}
                />
              ))}
            </div>
            <div className="mt-3.5 grid gap-2.5 sm:grid-cols-3">
              <input
                value={profile.githubUrl}
                onChange={(e) => onUpdateProfile({ ...profile, githubUrl: e.target.value })}
                placeholder="GitHub URL"
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="w-full rounded-lg border px-2.5 py-1.5 font-mono text-[11.5px]"
              />
              <input
                value={profile.linkedinUrl}
                onChange={(e) => onUpdateProfile({ ...profile, linkedinUrl: e.target.value })}
                placeholder="LinkedIn URL"
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="w-full rounded-lg border px-2.5 py-1.5 font-mono text-[11.5px]"
              />
              <input
                value={profile.websiteUrl}
                onChange={(e) => onUpdateProfile({ ...profile, websiteUrl: e.target.value })}
                placeholder="Website URL"
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="w-full rounded-lg border px-2.5 py-1.5 font-mono text-[11.5px]"
              />
            </div>
          </section>

          <section className="precision-panel rounded-xl p-5">
            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="flex items-center justify-between border-b pb-3.5"
            >
              <h2 className="font-display text-[15px] font-bold">
                Verified PRs & Completed Projects
              </h2>
              <div className="flex items-center gap-3">
                <label style={{ color: 'var(--u-muted)' }} className="flex items-center gap-1.5 text-[11.5px]">
                  PRs
                  <ToggleSwitch
                    checked={profile.visibility.contributions}
                    onChange={(v) => setVisibility('contributions', v)}
                    label="Show PRs"
                  />
                </label>
                <label style={{ color: 'var(--u-muted)' }} className="flex items-center gap-1.5 text-[11.5px]">
                  Projects
                  <ToggleSwitch
                    checked={profile.visibility.projects}
                    onChange={(v) => setVisibility('projects', v)}
                    label="Show projects"
                  />
                </label>
              </div>
            </div>

            <div style={{ borderColor: 'var(--u-rule)' }} className="mt-2 divide-y">
              {verifiedClaims.map((claim) => (
                <label
                  key={claim.id}
                  style={{ borderColor: 'var(--u-rule)' }}
                  className="flex cursor-pointer items-start justify-between gap-3 py-3"
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={claim.showOnPortfolio}
                      onChange={(e) => onToggleClaimPortfolio(claim.id, e.target.checked)}
                      className="mt-0.5 h-4 w-4 accent-[#10E896]"
                    />
                    <div>
                      <div className="text-[13px] font-semibold">
                        {claim.title}{' '}
                        <span style={{ color: 'var(--u-emerald)' }} className="font-mono text-[11px]">
                          ({claim.repoSlug} #{claim.prNumber})
                        </span>
                      </div>
                      <div style={{ color: 'var(--u-muted)' }} className="text-[12px]">
                        {claim.portfolioSummary}
                      </div>
                    </div>
                  </div>
                  <StatusBadge label="Verified" tone="emerald" />
                </label>
              ))}

              {profile.completedProjectsOnPortfolio.map((proj) => (
                <label
                  key={proj.id}
                  style={{ borderColor: 'var(--u-rule)' }}
                  className="flex cursor-pointer items-start justify-between gap-3 py-3"
                >
                  <div className="flex items-start gap-2.5">
                    <input
                      type="checkbox"
                      checked={proj.showOnPortfolio}
                      onChange={(e) =>
                        onUpdateProfile({
                          ...profile,
                          completedProjectsOnPortfolio:
                            profile.completedProjectsOnPortfolio.map((p) =>
                              p.id === proj.id
                                ? { ...p, showOnPortfolio: e.target.checked }
                                : p
                            ),
                        })
                      }
                      className="mt-0.5 h-4 w-4 accent-[#10E896]"
                    />
                    <div>
                      <div className="text-[13px] font-semibold">
                        {proj.title}{' '}
                        <span style={{ color: 'var(--u-muted)' }} className="text-[12px]">
                          · {proj.role}
                        </span>
                      </div>
                      <div style={{ color: 'var(--u-muted)' }} className="text-[12px]">
                        {proj.outcome}
                      </div>
                    </div>
                  </div>
                  <StatusBadge label="Team project" tone="blue" />
                </label>
              ))}
            </div>
          </section>

          <div
            style={{ color: 'var(--u-muted)' }}
            className="precision-subpanel flex items-center gap-2.5 rounded-xl px-4 py-3 text-[12px]"
          >
            <ShieldCheck style={{ color: 'var(--u-emerald)' }} className="h-4 w-4 shrink-0" />
            <span>
              Guaranteed Private: Role applications, private team contact links, bookmarks, and moderation records never appear on your public portfolio.
            </span>
          </div>
        </div>

        {/* Right Sticky Real-Time Visitor Preview */}
        <div className="lg:sticky lg:top-26 lg:col-span-5">
          <div className="precision-panel overflow-hidden rounded-xl">
            <div
              style={{
                backgroundColor: 'var(--u-surface-2)',
                borderColor: 'var(--u-rule)',
              }}
              className="flex items-center justify-between border-b px-4 py-3"
            >
              <div className="flex items-center gap-2 text-[11.5px] font-medium">
                <LiveDot
                  color={profile.isPublic ? 'var(--u-emerald)' : 'var(--u-amber)'}
                  size={6}
                />
                <span className="font-mono">beforegrad.dev/u/{profile.username}</span>
              </div>
              <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[10.5px]">
                LIVE PREVIEW
              </span>
            </div>

            {!profile.isPublic ? (
              <div className="px-6 py-16 text-center">
                <div
                  style={{
                    backgroundColor: 'var(--u-surface-2)',
                    borderColor: 'var(--u-rule)',
                  }}
                  className="mx-auto flex h-11 w-11 items-center justify-center rounded-full border"
                >
                  <Lock className="h-4.5 w-4.5 text-[#F59E0B]" />
                </div>
                <div className="font-display mt-3 text-[15px] font-bold">
                  This student portfolio is private.
                </div>
                <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[12.5px]">
                  Zero data exposed. Flip public access ON to preview your shareable dossier.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    onUpdateProfile({ ...profile, isPublic: true });
                    onNotifyToast('Portfolio is now public');
                  }}
                  style={{
                    backgroundColor: 'var(--u-primary)',
                    color: 'var(--u-primary-fg)',
                  }}
                  className="mt-4 rounded-lg px-4 py-2 text-[12px] font-semibold"
                >
                  Turn Public ON
                </button>
              </div>
            ) : (
              <div className="space-y-4 p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <PersonAvatar name={profile.name} size={44} />
                    <div>
                      <div className="font-display text-[17px] font-bold">
                        {profile.name}
                      </div>
                      {profile.visibility.education && (
                        <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[11.5px]">
                          {profile.college} · Class of {profile.graduationYear}
                        </div>
                      )}
                    </div>
                  </div>
                  {profile.visibility.links && (
                    <span
                      style={{ borderColor: 'var(--u-rule)' }}
                      className="inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 font-mono text-[11px]"
                    >
                      GitHub <ArrowUpRight className="h-3 w-3" />
                    </span>
                  )}
                </div>

                {profile.visibility.bio && (
                  <p style={{ color: 'var(--u-ink-2)' }} className="text-[12.5px] leading-relaxed">
                    {profile.bio}
                  </p>
                )}

                {profile.visibility.skills && (
                  <div className="flex flex-wrap gap-1.5">
                    {profile.skills.map((s) => (
                      <SkillChip key={s} label={s} size="xs" />
                    ))}
                  </div>
                )}

                {profile.visibility.contributions && visibleClaims.length > 0 && (
                  <div style={{ borderColor: 'var(--u-rule)' }} className="border-t pt-3.5">
                    <div className="mb-2 flex items-center justify-between font-mono text-[10.5px] font-semibold uppercase">
                      <span style={{ color: 'var(--u-muted)' }}>Verified Merges</span>
                      <span className="inline-flex items-center gap-1 text-[#10E896]">
                        <CheckCircle2 className="h-3 w-3" />
                        {visibleClaims.length} verified
                      </span>
                    </div>
                    <div className="space-y-2">
                      {visibleClaims.map((c) => (
                        <div key={c.id} className="precision-subpanel rounded-lg p-3">
                          <div className="flex items-center justify-between font-mono text-[11px]">
                            <span style={{ color: 'var(--u-emerald)' }}>
                              {c.repoSlug} #{c.prNumber}
                            </span>
                            <span className="text-[#10E896]">Merged ✓</span>
                          </div>
                          <div className="mt-1 text-[13px] font-semibold">{c.title}</div>
                          <div style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[11.5px]">
                            {c.portfolioSummary}
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {profile.visibility.projects && visibleProjects.length > 0 && (
                  <div style={{ borderColor: 'var(--u-rule)' }} className="border-t pt-3.5">
                    <div
                      style={{ color: 'var(--u-muted)' }}
                      className="mb-2 font-mono text-[10.5px] font-semibold uppercase"
                    >
                      Team Projects
                    </div>
                    {visibleProjects.map((p) => (
                      <div key={p.id} className="precision-subpanel rounded-lg p-3">
                        <div className="text-[13px] font-semibold">
                          {p.title} ·{' '}
                          <span style={{ color: 'var(--u-accent)' }}>{p.role}</span>
                        </div>
                        <div style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[11.5px]">
                          {p.outcome}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
