import React, { useState } from 'react';
import { ArrowLeft, Minus, Plus, Trash2 } from 'lucide-react';
import { ALL_SKILLS } from '../data/mockData';
import { CollabProject, ProjectRole, RoleCategory, UserProfile } from '../types';
import { SkillChip, StatusBadge } from './ui/Primitives';
import { PersonAvatar } from './ui/TechIcon';

interface CreateProjectViewProps {
  profile: UserProfile;
  onBack: () => void;
  onPublish: (project: CollabProject) => void;
}

const CATEGORIES: RoleCategory[] = [
  'Development',
  'Design',
  'Testing',
  'Marketing',
  'Content Creation',
];

export function CreateProjectView({
  profile,
  onBack,
  onPublish,
}: CreateProjectViewProps) {
  const [title, setTitle] = useState('');
  const [pitch, setPitch] = useState('');
  const [description, setDescription] = useState('');
  const [targetSize, setTargetSize] = useState(4);
  const [roles, setRoles] = useState<ProjectRole[]>([
    {
      id: 'draft-role-1',
      category: 'Development',
      title: 'Backend Developer',
      skills: ['Python', 'PostgreSQL'],
      spotsNeeded: 1,
      spotsFilled: 0,
    },
    {
      id: 'draft-role-2',
      category: 'Design',
      title: 'UI Designer',
      skills: ['Figma'],
      spotsNeeded: 1,
      spotsFilled: 0,
    },
  ]);

  const addRole = () => {
    setRoles((prev) => [
      ...prev,
      {
        id: `draft-role-${Date.now()}`,
        category: 'Testing',
        title: 'QA Engineer',
        skills: ['Playwright'],
        spotsNeeded: 1,
        spotsFilled: 0,
      },
    ]);
  };

  const removeRole = (id: string) => {
    if (roles.length <= 1) return;
    setRoles((prev) => prev.filter((r) => r.id !== id));
  };

  const updateRole = (id: string, patch: Partial<ProjectRole>) => {
    setRoles((prev) => prev.map((r) => (r.id === id ? { ...r, ...patch } : r)));
  };

  const toggleRoleSkill = (roleId: string, skill: string) => {
    setRoles((prev) =>
      prev.map((r) => {
        if (r.id !== roleId) return r;
        const exists = r.skills.includes(skill);
        return {
          ...r,
          skills: exists ? r.skills.filter((s) => s !== skill) : [...r.skills, skill],
        };
      })
    );
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !pitch.trim()) return;

    const newProject: CollabProject = {
      id: `proj-${Date.now()}`,
      title: title.trim(),
      pitch: pitch.trim(),
      description: description.trim() || pitch.trim(),
      status: 'Recruiting',
      ownerId: profile.id,
      ownerName: profile.name,
      ownerHandle: `@${profile.username}`,
      ownerCollege: profile.college,
      targetSize,
      createdAt: 'Just now',
      milestones: [
        'Scope MVP & repo setup',
        'First working milestone',
        'Demo & portfolio write-up',
      ],
      roles,
      members: [
        {
          id: profile.id,
          name: profile.name,
          handle: `@${profile.username}`,
          college: profile.college,
          roleTitle: 'Project Owner',
          isOwner: true,
          shareContact: false,
        },
      ],
      applicants: [],
    };
    onPublish(newProject);
  };

  const allSkills = Array.from(new Set(roles.flatMap((r) => r.skills)));

  return (
    <div className="mx-auto max-w-[1360px] px-4 py-5 lg:px-7">
      <button
        type="button"
        onClick={onBack}
        style={{ color: 'var(--u-muted)' }}
        className="inline-flex items-center gap-1.5 font-mono text-[12px] font-medium hover:text-[var(--u-ink)]"
      >
        <ArrowLeft className="h-3.5 w-3.5" />
        Back to Collaborate
      </button>

      <div style={{ borderColor: 'var(--u-rule)' }} className="mt-3 border-b pb-5">
        <h1 className="font-display text-[24px] font-bold tracking-[-0.03em]">
          Post a project idea
        </h1>
        <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[13px]">
          Define your project scope and open roles. Contact links remain hidden until teammates explicitly opt in.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 grid gap-8 lg:grid-cols-12">
        <div className="space-y-6 lg:col-span-8">
          <div className="precision-panel space-y-4 rounded-xl p-6">
            <div
              style={{ color: 'var(--u-emerald)' }}
              className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase"
            >
              01 · Project Overview
            </div>

            <div className="grid gap-4 sm:grid-cols-3">
              <div className="sm:col-span-2">
                <label className="block text-[12.5px] font-medium">Project title</label>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. LabSync"
                  style={{
                    borderColor: 'var(--u-rule-strong)',
                    backgroundColor: 'var(--u-surface-2)',
                  }}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-[13.5px] focus:border-[var(--u-emerald)] focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-[12.5px] font-medium">Target team size</label>
                <select
                  value={targetSize}
                  onChange={(e) => setTargetSize(Number(e.target.value))}
                  style={{
                    borderColor: 'var(--u-rule-strong)',
                    backgroundColor: 'var(--u-surface-2)',
                  }}
                  className="mt-1.5 w-full rounded-lg border px-3 py-2 text-[13.5px] focus:outline-none"
                >
                  {[2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={n}>
                      {n} members
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="block text-[12.5px] font-medium">One-line pitch</label>
              <input
                required
                value={pitch}
                onChange={(e) => setPitch(e.target.value)}
                placeholder="Match students to lab equipment slots with conflict-free booking."
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="mt-1.5 w-full rounded-lg border px-3 py-2 text-[13.5px] focus:border-[var(--u-emerald)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12.5px] font-medium">
                Description & current progress
              </label>
              <textarea
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Share what already exists and what you plan to ship next."
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="mt-1.5 w-full rounded-lg border px-3 py-2 text-[13.5px] leading-relaxed focus:border-[var(--u-emerald)] focus:outline-none"
              />
            </div>
          </div>

          <div className="precision-panel space-y-4 rounded-xl p-6">
            <div className="flex items-center justify-between">
              <span
                style={{ color: 'var(--u-emerald)' }}
                className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase"
              >
                02 · Open Roles ({roles.length})
              </span>
              <button
                type="button"
                onClick={addRole}
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="inline-flex items-center gap-1 rounded-lg border px-3 py-1.5 text-[12px] font-semibold hover:border-[var(--u-emerald)]"
              >
                <Plus className="h-3.5 w-3.5" />
                Add role
              </button>
            </div>

            <div className="space-y-4">
              {roles.map((role, index) => (
                <div key={role.id} className="precision-subpanel rounded-xl p-4">
                  <div className="flex items-center justify-between pb-3">
                    <span
                      style={{ color: 'var(--u-muted)' }}
                      className="font-mono text-[11.5px] font-semibold"
                    >
                      ROLE 0{index + 1}
                    </span>
                    {roles.length > 1 && (
                      <button
                        type="button"
                        onClick={() => removeRole(role.id)}
                        className="rounded p-1 text-[#f43f5e] opacity-75 hover:opacity-100"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    )}
                  </div>

                  <div className="grid gap-3 sm:grid-cols-3">
                    <div>
                      <label className="block text-[12px] font-medium">Category</label>
                      <select
                        value={role.category}
                        onChange={(e) =>
                          updateRole(role.id, { category: e.target.value as RoleCategory })
                        }
                        style={{
                          borderColor: 'var(--u-rule-strong)',
                          backgroundColor: 'var(--u-surface)',
                        }}
                        className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-[13px]"
                      >
                        {CATEGORIES.map((c) => (
                          <option key={c} value={c}>
                            {c}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium">Role title</label>
                      <input
                        required
                        value={role.title}
                        onChange={(e) => updateRole(role.id, { title: e.target.value })}
                        style={{
                          borderColor: 'var(--u-rule-strong)',
                          backgroundColor: 'var(--u-surface)',
                        }}
                        className="mt-1 w-full rounded-lg border px-2.5 py-1.5 text-[13px]"
                      />
                    </div>
                    <div>
                      <label className="block text-[12px] font-medium">Spots</label>
                      <div
                        style={{
                          borderColor: 'var(--u-rule-strong)',
                          backgroundColor: 'var(--u-surface)',
                        }}
                        className="mt-1 flex items-center justify-between rounded-lg border px-2 py-1"
                      >
                        <button
                          type="button"
                          onClick={() =>
                            updateRole(role.id, {
                              spotsNeeded: Math.max(1, role.spotsNeeded - 1),
                            })
                          }
                          className="rounded p-1"
                        >
                          <Minus className="h-3 w-3" />
                        </button>
                        <span className="tabular-nums font-mono text-[13px] font-semibold">
                          {role.spotsNeeded}
                        </span>
                        <button
                          type="button"
                          onClick={() =>
                            updateRole(role.id, {
                              spotsNeeded: Math.min(4, role.spotsNeeded + 1),
                            })
                          }
                          className="rounded p-1"
                        >
                          <Plus className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="mt-3 flex flex-wrap gap-1.5">
                    {ALL_SKILLS.slice(0, 10).map((s) => (
                      <SkillChip
                        key={s}
                        label={s}
                        size="xs"
                        active={role.skills.includes(s)}
                        onClick={() => toggleRoleSkill(role.id, s)}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Sticky Live Card Preview */}
        <div className="lg:col-span-4">
          <div className="precision-panel sticky top-26 space-y-4 rounded-xl p-5">
            <div className="flex items-center justify-between">
              <span
                style={{ color: 'var(--u-muted)' }}
                className="font-mono text-[11px] font-semibold tracking-[0.06em] uppercase"
              >
                Live Card Preview
              </span>
              <StatusBadge label="Recruiting" tone="emerald" dot pulse />
            </div>

            <div className="precision-subpanel rounded-xl p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <PersonAvatar name={profile.name} size={24} />
                  <span style={{ color: 'var(--u-muted)' }} className="text-[12px]">
                    {profile.name}
                  </span>
                </div>
                <span style={{ color: 'var(--u-faint)' }} className="font-mono text-[11px]">
                  1/{targetSize} seats
                </span>
              </div>

              <div className="font-display mt-3 text-[16px] font-bold">
                {title.trim() || 'Untitled project'}
              </div>
              <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[12.5px]">
                {pitch.trim() || 'Your one-line project pitch appears here.'}
              </p>

              <div className="mt-3 space-y-1.5">
                {roles.map((r) => (
                  <div
                    key={r.id}
                    style={{
                      backgroundColor: 'var(--u-surface)',
                      borderColor: 'var(--u-rule)',
                    }}
                    className="flex items-center justify-between rounded-lg border px-2.5 py-1 text-[11.5px]"
                  >
                    <span className="font-medium">{r.title || 'Role'}</span>
                    <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[10.5px]">
                      {r.spotsNeeded} open
                    </span>
                  </div>
                ))}
              </div>

              <div className="mt-3 flex flex-wrap gap-1">
                {allSkills.slice(0, 5).map((s) => (
                  <SkillChip key={s} label={s} size="xs" />
                ))}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={onBack}
                style={{ borderColor: 'var(--u-rule-strong)' }}
                className="rounded-lg border px-4 py-2 text-[13px] font-medium"
              >
                Cancel
              </button>
              <button
                type="submit"
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="rounded-lg px-4 py-2 text-[13px] font-semibold"
              >
                Publish project →
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
}
