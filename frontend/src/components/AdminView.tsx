import { useState } from 'react';
import {
  AlertTriangle,
  Check,
  FileSpreadsheet,
  Flag,
  ShieldCheck,
  Tag,
  Upload,
  X,
} from 'lucide-react';
import { ALL_SKILLS, SAMPLE_CSV_ROWS } from '../data/mockData';
import { CsvImportRow, ModerationReport, PendingSubmission } from '../types';
import { PipelineFunnel } from './ui/Charts';
import { MetricsStrip, SkillChip, StatusBadge } from './ui/Primitives';

interface AdminViewProps {
  submissions: PendingSubmission[];
  reports: ModerationReport[];
  onApproveSubmission: (id: string, finalTags: string[]) => void;
  onRejectSubmission: (id: string, reason: 'duplicate' | 'rejected') => void;
  onImportCsvRows: (rows: CsvImportRow[]) => void;
  onResolveReport: (id: string) => void;
}

export function AdminView({
  submissions,
  reports,
  onApproveSubmission,
  onRejectSubmission,
  onImportCsvRows,
  onResolveReport,
}: AdminViewProps) {
  const [subTab, setSubTab] = useState<'queue' | 'csv' | 'reports'>('queue');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTags, setEditingTags] = useState<string[]>([]);
  const [csvStaging, setCsvStaging] = useState<CsvImportRow[]>([]);
  const [csvImported, setCsvImported] = useState(false);

  const openReportsCount = reports.filter((r) => r.status === 'Open').length;

  const startEditTags = (sub: PendingSubmission) => {
    setEditingId(sub.id);
    setEditingTags(sub.suggestedTags);
  };

  const toggleEditTag = (tag: string) => {
    setEditingTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleLoadSampleCsv = () => {
    setCsvStaging(SAMPLE_CSV_ROWS);
    setCsvImported(false);
  };

  const handleFileUpload = (file: File | undefined) => {
    if (!file) return;
    setCsvStaging(SAMPLE_CSV_ROWS);
    setCsvImported(false);
  };

  const validCsvRows = csvStaging.filter((r) => r.validation === 'valid');

  return (
    <div className="mx-auto max-w-[1360px] space-y-4 px-4 py-5 lg:px-7">
      <div>
        <div
          style={{ color: 'var(--u-amber)' }}
          className="inline-flex items-center gap-1.5 font-mono text-[11px] font-semibold tracking-[0.08em] uppercase"
        >
          <ShieldCheck className="h-3.5 w-3.5" />
          Moderator Console
        </div>
        <h1 className="font-display mt-0.5 text-[22px] font-bold tracking-[-0.03em]">
          Moderation & Catalog Operations
        </h1>
        <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12.5px]">
          Review suggested repos/issues, validate CSV cohort imports, deduplicate entries, and audit PR verification disputes.
        </p>
      </div>

      <MetricsStrip
        items={[
          {
            label: 'Pending Queue',
            value: submissions.length,
            sub: 'awaiting review',
            tone: 'blue',
            pulse: submissions.length > 0,
          },
          {
            label: 'Duplicate Alerts',
            value: submissions.filter((s) => s.duplicateWarning).length,
            sub: 'flagged automatically',
          },
          {
            label: 'CSV Staged Rows',
            value: csvStaging.length,
            sub: `${validCsvRows.length} valid`,
          },
          {
            label: 'Open Reports',
            value: openReportsCount,
            sub: 'audits & flags',
            tone: 'emerald',
          },
        ]}
      />

      {/* Visual Moderation Funnel */}
      <div className="precision-panel rounded-xl p-4">
        <div
          style={{ color: 'var(--u-muted)' }}
          className="mb-2.5 font-mono text-[10.5px] font-semibold uppercase"
        >
          Catalog Ingestion & Quality Pipeline
        </div>
        <PipelineFunnel
          steps={[
            { label: 'Submitted', count: 64, pct: 100, color: '#3B82F6' },
            { label: 'Open Check', count: 58, pct: 91, color: '#60A5FA' },
            { label: 'Deduplicated', count: 51, pct: 80, color: '#10E896' },
            { label: 'Published', count: 47, pct: 73, color: '#059669' },
          ]}
        />
      </div>

      <div style={{ borderColor: 'var(--u-rule)' }} className="flex flex-wrap gap-1 border-b">
        {[
          { id: 'queue', label: 'Pending Submissions', count: submissions.length },
          { id: 'csv', label: 'CSV Bulk Import', count: csvStaging.length || undefined },
          { id: 'reports', label: 'Reports & PR Audits', count: openReportsCount },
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
              className="border-b-2 px-3.5 py-2.5 text-[13px] font-semibold"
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

      {subTab === 'queue' && (
        <div className="space-y-3">
          {submissions.length === 0 ? (
            <div className="precision-panel rounded-xl px-6 py-12 text-center">
              <p className="text-[14px] font-semibold">Moderation queue is clear.</p>
              <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[12.5px]">
                Click "Suggest Issue" in the header to test community submission moderation.
              </p>
            </div>
          ) : (
            submissions.map((sub) => {
              const isEditing = editingId === sub.id;
              const tagsToUse = isEditing ? editingTags : sub.suggestedTags;
              return (
                <div key={sub.id} className="precision-panel rounded-xl p-5">
                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      style={{ color: 'var(--u-emerald)' }}
                      className="font-mono text-[11.5px] font-semibold"
                    >
                      {sub.repoSlug}
                    </span>
                    <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11px]">
                      Submitted by {sub.submittedBy} · {sub.submittedAt}
                    </span>
                    <StatusBadge
                      label={sub.issueState === 'open' ? 'Open issue' : 'Closed'}
                      tone={sub.issueState === 'open' ? 'emerald' : 'rose'}
                    />
                    {sub.duplicateWarning && (
                      <StatusBadge label="Possible duplicate" tone="amber" dot />
                    )}
                  </div>
                  <h3 className="font-display mt-1.5 text-[15.5px] font-bold">{sub.issueTitle}</h3>
                  <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12.5px]">
                    {sub.summary}
                  </p>
                  {sub.duplicateWarning && (
                    <div
                      style={{
                        backgroundColor: 'var(--u-amber-soft)',
                        color: 'var(--u-amber)',
                      }}
                      className="mt-2.5 inline-flex items-center gap-1.5 rounded-lg px-3 py-1 text-[11.5px]"
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {sub.duplicateWarning}
                    </div>
                  )}

                  <div
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="mt-3.5 flex flex-wrap items-center gap-2 border-t pt-3.5"
                  >
                    <span
                      style={{ color: 'var(--u-muted)' }}
                      className="inline-flex items-center gap-1 font-mono text-[11px] font-semibold"
                    >
                      <Tag className="h-3.5 w-3.5" />
                      AI Suggested Tags:
                    </span>
                    {isEditing ? (
                      <div className="flex flex-wrap gap-1.5">
                        {ALL_SKILLS.slice(0, 10).map((s) => (
                          <SkillChip
                            key={s}
                            label={s}
                            size="xs"
                            active={editingTags.includes(s)}
                            onClick={() => toggleEditTag(s)}
                          />
                        ))}
                        <button
                          type="button"
                          onClick={() => setEditingId(null)}
                          style={{ color: 'var(--u-emerald)' }}
                          className="ml-1 font-mono text-[11.5px] font-semibold hover:underline"
                        >
                          Done
                        </button>
                      </div>
                    ) : (
                      <>
                        {tagsToUse.map((t) => (
                          <SkillChip key={t} label={t} size="xs" />
                        ))}
                        <button
                          type="button"
                          onClick={() => startEditTags(sub)}
                          style={{ color: 'var(--u-emerald)' }}
                          className="font-mono text-[11.5px] font-semibold hover:underline"
                        >
                          Edit tags
                        </button>
                      </>
                    )}
                  </div>

                  <div className="mt-3.5 flex flex-wrap items-center gap-2">
                    <button
                      type="button"
                      onClick={() => {
                        onApproveSubmission(sub.id, tagsToUse);
                        setEditingId(null);
                      }}
                      style={{
                        backgroundColor: 'var(--u-primary)',
                        color: 'var(--u-primary-fg)',
                      }}
                      className="inline-flex items-center gap-1.5 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold"
                    >
                      <Check className="h-3.5 w-3.5" />
                      Approve & publish
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectSubmission(sub.id, 'duplicate')}
                      style={{ borderColor: 'var(--u-rule-strong)' }}
                      className="rounded-lg border px-3 py-1.5 text-[12px] font-medium"
                    >
                      Mark duplicate
                    </button>
                    <button
                      type="button"
                      onClick={() => onRejectSubmission(sub.id, 'rejected')}
                      className="inline-flex items-center gap-1 rounded-lg px-3 py-1.5 text-[12px] font-medium text-[#f43f5e]"
                    >
                      <X className="h-3.5 w-3.5" />
                      Reject
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      )}

      {subTab === 'csv' && (
        <div className="space-y-4">
          <div
            style={{ borderColor: 'var(--u-rule-strong)' }}
            className="precision-panel flex flex-col items-center justify-between gap-4 rounded-xl border border-dashed p-5 sm:flex-row"
          >
            <div className="flex items-start gap-3">
              <FileSpreadsheet style={{ color: 'var(--u-emerald)' }} className="mt-0.5 h-5 w-5" />
              <div>
                <h2 className="text-[14.5px] font-semibold">
                  Stage a CSV issue catalog import
                </h2>
                <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12px]">
                  Duplicates and closed GitHub issues are flagged automatically before publication.
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <label
                style={{ borderColor: 'var(--u-rule-strong)' }}
                className="inline-flex cursor-pointer items-center gap-1.5 rounded-lg border px-3 py-1.5 text-[12px] font-semibold"
              >
                <Upload className="h-3.5 w-3.5" />
                Upload .csv
                <input
                  type="file"
                  accept=".csv"
                  className="hidden"
                  onChange={(e) => handleFileUpload(e.target.files?.[0])}
                />
              </label>
              <button
                type="button"
                onClick={handleLoadSampleCsv}
                style={{
                  backgroundColor: 'var(--u-primary)',
                  color: 'var(--u-primary-fg)',
                }}
                className="rounded-lg px-3.5 py-1.5 text-[12px] font-semibold"
              >
                Load sample cohort CSV
              </button>
            </div>
          </div>

          {csvStaging.length > 0 && (
            <div className="precision-panel overflow-hidden rounded-xl">
              <div
                style={{
                  backgroundColor: 'var(--u-surface-2)',
                  borderColor: 'var(--u-rule)',
                }}
                className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-3"
              >
                <div className="text-[12.5px] font-semibold">
                  Staging Preview ({validCsvRows.length} valid ·{' '}
                  {csvStaging.length - validCsvRows.length} excluded)
                </div>
                <button
                  type="button"
                  disabled={csvImported || validCsvRows.length === 0}
                  onClick={() => {
                    onImportCsvRows(validCsvRows);
                    setCsvImported(true);
                  }}
                  style={{
                    backgroundColor: 'var(--u-primary)',
                    color: 'var(--u-primary-fg)',
                  }}
                  className="rounded-lg px-3.5 py-1.5 text-[12px] font-semibold disabled:opacity-50"
                >
                  {csvImported
                    ? 'Imported to Contribute ✓'
                    : `Import ${validCsvRows.length} valid rows`}
                </button>
              </div>
              <div style={{ borderColor: 'var(--u-rule)' }} className="divide-y">
                {csvStaging.map((row) => (
                  <div
                    key={row.id}
                    style={{ borderColor: 'var(--u-rule)' }}
                    className="flex flex-col justify-between gap-2 px-4 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11.5px]">
                          {row.repoSlug} #{row.issueNumber}
                        </span>
                        <StatusBadge
                          label={
                            row.validation === 'valid'
                              ? 'Valid'
                              : row.validation === 'duplicate'
                                ? 'Duplicate'
                                : 'Closed on GitHub'
                          }
                          tone={
                            row.validation === 'valid'
                              ? 'emerald'
                              : row.validation === 'duplicate'
                                ? 'amber'
                                : 'rose'
                          }
                        />
                      </div>
                      <div className="mt-0.5 text-[13.5px] font-semibold">{row.issueTitle}</div>
                      <div style={{ color: 'var(--u-muted)' }} className="text-[12px]">
                        {row.detail}
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {row.skills.map((s) => (
                        <SkillChip key={s} label={s} size="xs" />
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {subTab === 'reports' && (
        <div
          className="precision-panel divide-y overflow-hidden rounded-xl"
          style={{ borderColor: 'var(--u-rule)' }}
        >
          {reports.map((rep) => (
            <div
              key={rep.id}
              style={{ borderColor: 'var(--u-rule)' }}
              className="flex flex-col justify-between gap-4 p-5 sm:flex-row sm:items-center"
            >
              <div>
                <div className="flex items-center gap-2">
                  <Flag className="h-3.5 w-3.5 text-[#F59E0B]" />
                  <span style={{ color: 'var(--u-muted)' }} className="font-mono text-[11.5px] font-semibold">
                    {rep.type} · Reported by {rep.reporter} · {rep.createdAt}
                  </span>
                  <StatusBadge
                    label={rep.status}
                    tone={rep.status === 'Open' ? 'amber' : 'emerald'}
                  />
                </div>
                <div className="font-display mt-1.5 text-[15px] font-bold">{rep.subject}</div>
                <p style={{ color: 'var(--u-muted)' }} className="mt-0.5 text-[12.5px]">
                  {rep.reason}
                </p>
              </div>
              {rep.status === 'Open' && (
                <button
                  type="button"
                  onClick={() => onResolveReport(rep.id)}
                  style={{
                    backgroundColor: 'var(--u-primary)',
                    color: 'var(--u-primary-fg)',
                  }}
                  className="shrink-0 rounded-lg px-3.5 py-1.5 text-[12px] font-semibold"
                >
                  Mark resolved
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
