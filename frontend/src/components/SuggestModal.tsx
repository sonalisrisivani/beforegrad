import React, { useState } from 'react';
import { CheckCircle2, X } from 'lucide-react';
import { Difficulty } from '../types';
import { TechIcon } from './ui/TechIcon';

interface SuggestModalProps {
  open: boolean;
  onClose: () => void;
  onSubmit: (payload: {
    repoUrl: string;
    issueUrl: string;
    difficulty: Difficulty;
    note: string;
  }) => void;
}

export function SuggestModal({ open, onClose, onSubmit }: SuggestModalProps) {
  const [repoUrl, setRepoUrl] = useState('https://github.com/daykit/ui');
  const [issueUrl, setIssueUrl] = useState('');
  const [difficulty, setDifficulty] = useState<Difficulty>('Beginner');
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!repoUrl.trim() || !issueUrl.trim()) return;
    onSubmit({
      repoUrl: repoUrl.trim(),
      issueUrl: issueUrl.trim(),
      difficulty,
      note: note.trim(),
    });
    setSubmitted(true);
  };

  const resetAndClose = () => {
    setSubmitted(false);
    setIssueUrl('');
    setNote('');
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="fixed inset-0 bg-black/65 backdrop-blur-[3px]" onClick={resetAndClose} />
      <div
        role="dialog"
        aria-modal="true"
        style={{
          backgroundColor: 'var(--u-surface)',
          borderColor: 'var(--u-rule-strong)',
          color: 'var(--u-ink)',
        }}
        className="animate-modal-in relative z-10 w-full max-w-lg rounded-2xl border p-6 shadow-2xl"
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2">
              <TechIcon name="GitHub" size={16} />
              <h2 className="font-display text-[18px] font-bold tracking-[-0.02em]">
                Suggest a repository or issue
              </h2>
            </div>
            <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[13px]">
              Submit a public GitHub issue for moderator review and AI tagging before publication.
            </p>
          </div>
          <button
            type="button"
            onClick={resetAndClose}
            className="rounded-md p-1 opacity-60 hover:opacity-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {submitted ? (
          <div
            style={{
              backgroundColor: 'var(--u-emerald-soft)',
              borderColor: 'rgba(16, 232, 150, 0.25)',
            }}
            className="mt-6 rounded-xl border p-5 text-center"
          >
            <CheckCircle2 className="mx-auto h-7 w-7 text-[#10E896]" />
            <h3 className="font-display mt-2.5 text-[15px] font-bold">
              Submitted to moderation queue
            </h3>
            <p style={{ color: 'var(--u-muted)' }} className="mt-1 text-[13px]">
              Thanks! Moderators will review and tag this before it goes live. Switch to Admin mode in the header to approve it immediately.
            </p>
            <button
              type="button"
              onClick={resetAndClose}
              style={{
                backgroundColor: 'var(--u-primary)',
                color: 'var(--u-primary-fg)',
              }}
              className="mt-4 rounded-lg px-4 py-2 text-[13px] font-semibold"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-5 space-y-4">
            <div>
              <label className="block text-[12px] font-semibold">
                GitHub Repository URL
              </label>
              <input
                required
                type="url"
                value={repoUrl}
                onChange={(e) => setRepoUrl(e.target.value)}
                placeholder="https://github.com/owner/repo"
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="mt-1 w-full rounded-lg border px-3 py-2 font-mono text-[13px] focus:border-[var(--u-emerald)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold">
                GitHub Issue URL
              </label>
              <input
                required
                type="url"
                value={issueUrl}
                onChange={(e) => setIssueUrl(e.target.value)}
                placeholder="https://github.com/daykit/ui/issues/271"
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="mt-1 w-full rounded-lg border px-3 py-2 font-mono text-[13px] focus:border-[var(--u-emerald)] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-[12px] font-semibold">
                Suggested Difficulty
              </label>
              <select
                value={difficulty}
                onChange={(e) => setDifficulty(e.target.value as Difficulty)}
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-[13px]"
              >
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Hard">Hard</option>
              </select>
            </div>

            <div>
              <label className="block text-[12px] font-semibold">
                Note <span style={{ color: 'var(--u-faint)' }}>(optional)</span>
              </label>
              <textarea
                rows={2}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Clear repro steps, scoped to one component..."
                style={{
                  borderColor: 'var(--u-rule-strong)',
                  backgroundColor: 'var(--u-surface-2)',
                }}
                className="mt-1 w-full rounded-lg border px-3 py-2 text-[13px] focus:border-[var(--u-emerald)] focus:outline-none"
              />
            </div>

            <div
              style={{ borderColor: 'var(--u-rule)' }}
              className="flex justify-end gap-2 border-t pt-4"
            >
              <button
                type="button"
                onClick={resetAndClose}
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
                Submit for review
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}
