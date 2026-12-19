'use client';

import React, { useState } from 'react';
import { ShieldAlert, X } from 'lucide-react';
import { type ReportTarget, useAfterClass } from './AfterClassProvider';

const REASONS = [
  'Spam or commercial promotion',
  'Harassment or unwelcome behaviour',
  'Romantic / dating solicitation (not allowed)',
  'Private or unsafe meeting location',
  'Impersonation or inaccurate campus info',
];

export function ReportModal({
  target,
  onClose,
}: {
  target: ReportTarget;
  onClose: () => void;
}) {
  const { submitReport } = useAfterClass();
  const [reason, setReason] = useState(REASONS[0]);
  const [details, setDetails] = useState('');
  const [alsoBlock, setAlsoBlock] = useState(target.targetType === 'person');
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);
    await submitReport({
      ...target,
      reason,
      details,
      alsoBlock,
    });
    setSubmitting(false);
    onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#172033]/60 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-label="Report to Campus Moderation"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-amber-100 text-amber-800">
              <ShieldAlert className="h-5 w-5" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-[#172033]">
                Report & Safety Review
              </h2>
              <p className="text-xs text-[#5B6476]">
                Reporting: {target.targetLabel}
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close report dialog"
            className="rounded-full bg-[#F7F6F2] p-2 text-[#172033]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Reason
            </label>
            <select
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
            >
              {REASONS.map((r) => (
                <option key={r} value={r}>
                  {r}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Additional context (optional)
            </label>
            <textarea
              rows={3}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder="Share anything that helps our student safety moderators review this quickly..."
              className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
            />
          </div>

          {target.targetType === 'person' && (
            <label className="flex items-center gap-2.5 rounded-2xl bg-[#F7F6F2] px-4 py-3 text-xs font-semibold text-[#172033]">
              <input
                type="checkbox"
                checked={alsoBlock}
                onChange={(e) => setAlsoBlock(e.target.checked)}
                className="h-4 w-4 accent-[#315EFB]"
              />
              Also block this person and hide their profile immediately
            </label>
          )}

          <div className="flex gap-2.5 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 rounded-full border border-[#172033]/15 px-4 py-2.5 text-sm font-semibold text-[#172033]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="flex-1 rounded-full bg-[#172033] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#315EFB] disabled:opacity-60"
            >
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
