import { ArrowLeft, ArrowUpRight, CheckCircle2, Globe, Lock } from 'lucide-react';
import { PRClaim, UserProfile } from '../types';
import { BrandLogo, SiteFooter, SkillChip, StatusBadge } from './ui/Primitives';
import { PersonAvatar, TechIcon } from './ui/TechIcon';

interface PortfolioViewProps {
  profile: UserProfile;
  claims: PRClaim[];
  isInternalPreview: boolean;
  onBackToEditor: () => void;
  onTogglePublicForPreview: () => void;
}

export function PortfolioView({
  profile,
  claims,
  isInternalPreview,
  onBackToEditor,
  onTogglePublicForPreview,
}: PortfolioViewProps) {
  const visibleClaims = claims.filter(
    (c) => c.status === 'Verified' && c.showOnPortfolio
  );
  const visibleProjects = profile.completedProjectsOnPortfolio.filter(
    (p) => p.showOnPortfolio
  );

  return (
    <div
      style={{ backgroundColor: 'var(--u-bg)', color: 'var(--u-ink)' }}
      className="flex min-h-screen flex-col"
    >
      {isInternalPreview && (
        <div
          style={{
            backgroundColor: 'var(--u-surface-2)',
            borderColor: 'var(--u-rule-strong)',
          }}
          className="border-b px-5 py-2.5"
        >
          <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-2 text-[12.5px]">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-[#10E896]" />
              <span style={{ color: 'var(--u-muted)' }}>
                Recruiter Dossier Preview:{' '}
                <code style={{ color: 'var(--u-ink)' }} className="font-mono">
                  beforegrad.dev/u/{profile.username}
                </code>
              </span>
            </div>
            <div className="flex items-center gap-2.5">
              <button
                type="button"
                onClick={onTogglePublicForPreview}
                style={{
                  backgroundColor: 'var(--u-surface)',
                  borderColor: 'var(--u-rule-strong)',
                }}
                className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1 text-[12px] font-semibold"
              >
                {profile.isPublic ? (
                  <Globe className="h-3.5 w-3.5 text-[#10E896]" />
                ) : (
                  <Lock className="h-3.5 w-3.5 text-[#F59E0B]" />
                )}
                {profile.isPublic ? 'State: Public (Switch Private)' : 'State: Private (Switch Public)'}
              </button>
              <button
                type="button"
                onClick={onBackToEditor}
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="inline-flex items-center gap-1 rounded-lg px-3 py-1 text-[12px] font-semibold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Back to Profile
              </button>
            </div>
          </div>
        </div>
      )}

      <header style={{ borderColor: 'var(--u-rule)' }} className="border-b">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-2">
            <BrandLogo size={22} />
            <span className="font-display text-[14.5px] font-bold tracking-[-0.02em]">
              BeforeGrad
            </span>
          </div>
          <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[12px]">
            /u/{profile.username}
          </span>
        </div>
      </header>

      {!profile.isPublic ? (
        <main className="mx-auto max-w-md flex-1 px-6 py-24 text-center">
          <div
            style={{
              backgroundColor: 'var(--u-surface-2)',
              borderColor: 'var(--u-rule-strong)',
            }}
            className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl border"
          >
            <Lock className="h-6 w-6 text-[#F59E0B]" />
          </div>
          <h1 className="font-display mt-5 text-[22px] font-bold tracking-[-0.02em]">
            This student portfolio is private.
          </h1>
          <p style={{ color: 'var(--u-muted)' }} className="mt-2 text-[13.5px] leading-relaxed">
            Zero personal details, applications, or team records are exposed while the owner keeps public access turned off.
          </p>
          {isInternalPreview && (
            <button
              type="button"
              onClick={onTogglePublicForPreview}
              style={{
                backgroundColor: 'var(--u-primary)',
                color: 'var(--u-primary-fg)',
              }}
              className="mt-6 rounded-lg px-5 py-2 text-[13px] font-semibold"
            >
              Turn public access ON to inspect dossier
            </button>
          )}
        </main>
      ) : (
        <main className="mx-auto w-full max-w-4xl flex-1 px-6 py-10">
          {/* Precision Architectural Header Card */}
          <div className="precision-panel overflow-hidden rounded-2xl">
            <div className="relative h-28 overflow-hidden border-b border-[var(--u-rule)]">
              <img
                src="/assets/images/hero-prism.jpg"
                alt=""
                className="h-full w-full object-cover object-center opacity-55"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[var(--u-surface)] via-[var(--u-surface)]/40 to-transparent" />
              <div className="absolute top-3 right-4">
                <StatusBadge label="Verified Student Portfolio" tone="emerald" dot />
              </div>
            </div>

            <div className="px-6 pb-6">
              <div className="-mt-9 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
                <div className="flex items-end gap-4">
                  <PersonAvatar
                    name={profile.name}
                    size={72}
                    className="ring-4 ring-[var(--u-surface)]"
                  />
                  <div className="pb-1">
                    <h1 className="font-display text-[26px] font-bold tracking-[-0.03em]">
                      {profile.name}
                    </h1>
                    {profile.visibility.education && (
                      <div style={{ color: 'var(--u-muted)' }} className="font-mono text-[12.5px]">
                        {profile.college} · Class of {profile.graduationYear}
                      </div>
                    )}
                  </div>
                </div>

                {profile.visibility.links && (
                  <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-semibold">
                    {profile.githubUrl && (
                      <a
                        href={profile.githubUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          borderColor: 'var(--u-rule-strong)',
                          backgroundColor: 'var(--u-surface-2)',
                        }}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 hover:border-[var(--u-emerald)]"
                      >
                        <TechIcon name="GitHub" size={13} />
                        GitHub <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    )}
                    {profile.linkedinUrl && (
                      <a
                        href={profile.linkedinUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          borderColor: 'var(--u-rule-strong)',
                          backgroundColor: 'var(--u-surface-2)',
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 hover:border-[var(--u-emerald)]"
                      >
                        LinkedIn <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    )}
                    {profile.websiteUrl && (
                      <a
                        href={profile.websiteUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{
                          borderColor: 'var(--u-rule-strong)',
                          backgroundColor: 'var(--u-surface-2)',
                        }}
                        className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 hover:border-[var(--u-emerald)]"
                      >
                        Website <ArrowUpRight className="h-3.5 w-3.5 opacity-60" />
                      </a>
                    )}
                  </div>
                )}
              </div>

              {profile.visibility.bio && (
                <p
                  style={{ color: 'var(--u-ink-2)' }}
                  className="mt-5 max-w-2xl text-[14.5px] leading-[1.65]"
                >
                  {profile.bio}
                </p>
              )}

              {profile.visibility.skills && profile.skills.length > 0 && (
                <div className="mt-4 flex flex-wrap gap-1.5">
                  {profile.skills.map((s) => (
                    <SkillChip key={s} label={s} />
                  ))}
                </div>
              )}
            </div>
          </div>

          {profile.visibility.contributions && (
            <section className="mt-8">
              <div className="flex items-center justify-between">
                <h2
                  style={{ color: 'var(--u-muted)' }}
                  className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase"
                >
                  Verified Open-Source Contributions
                </h2>
                <span className="inline-flex items-center gap-1.5 font-mono text-[11.5px] text-[#10E896]">
                  <CheckCircle2 className="h-3.5 w-3.5" />
                  GitHub authorship & upstream merge verified
                </span>
              </div>

              <div className="mt-3.5 space-y-3">
                {visibleClaims.map((claim) => (
                  <div key={claim.id} className="precision-panel rounded-xl p-5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2.5">
                        <StatusBadge label="Verified Merged PR ✓" tone="emerald" />
                        <span className="font-mono text-[11.5px]">
                          <span className="text-[#10E896]">+{claim.additions}</span>{' '}
                          <span className="text-[#f43f5e]">-{claim.deletions}</span>
                        </span>
                      </div>
                      <a
                        href={claim.prUrl}
                        target="_blank"
                        rel="noreferrer"
                        style={{ color: 'var(--u-emerald)' }}
                        className="inline-flex items-center gap-1 font-mono text-[12px] font-semibold hover:underline"
                      >
                        {claim.repoSlug} #{claim.prNumber}
                        <ArrowUpRight className="h-3.5 w-3.5" />
                      </a>
                    </div>
                    <h3 className="font-display mt-2.5 text-[16px] font-bold">{claim.title}</h3>
                    <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[13.5px]">
                      {claim.portfolioSummary}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {profile.visibility.projects && visibleProjects.length > 0 && (
            <section className="mt-8">
              <h2
                style={{ color: 'var(--u-muted)' }}
                className="font-mono text-[11.5px] font-semibold tracking-[0.06em] uppercase"
              >
                Team Projects
              </h2>
              <div className="mt-3.5 grid gap-4 sm:grid-cols-2">
                {visibleProjects.map((proj) => (
                  <div key={proj.id} className="precision-panel rounded-xl p-5">
                    <div className="flex items-center justify-between">
                      <h3 className="font-display text-[16px] font-bold">{proj.title}</h3>
                      <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11.5px]">
                        Team of {proj.teamSize}
                      </span>
                    </div>
                    <div style={{ color: 'var(--u-emerald)' }} className="mt-0.5 font-mono text-[12px] font-semibold">
                      {proj.role}
                    </div>
                    <p style={{ color: 'var(--u-muted)' }} className="mt-2 text-[13px]">
                      {proj.outcome}
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {proj.skills.map((s) => (
                        <SkillChip key={s} label={s} size="xs" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </main>
      )}
      <SiteFooter />
    </div>
  );
}
