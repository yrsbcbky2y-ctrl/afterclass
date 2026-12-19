'use client';

import React, { useState } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import type { PlanCategory } from '@/lib/types';
import { useAfterClass } from './AfterClassProvider';

const CATEGORIES: PlanCategory[] = [
  'Coffee after lectures',
  'Group study',
  'Sports sessions',
  'Society meetups',
  'Group outings',
];

export function CreatePlanModal({
  prefillVenue,
  onClose,
}: {
  prefillVenue: { id?: string; name: string; area: string } | null;
  onClose: () => void;
}) {
  const { places, createPlan } = useAfterClass();
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<PlanCategory>(
    'Coffee after lectures'
  );
  const [selectedVenueId, setSelectedVenueId] = useState<string>(
    prefillVenue?.id ?? places[0]?.id ?? ''
  );
  const [customVenueName, setCustomVenueName] = useState(
    prefillVenue?.name ?? ''
  );
  const [dateLabel, setDateLabel] = useState('Today');
  const [timeWindow, setTimeWindow] = useState('2:30 PM – 4:00 PM');
  const [maxGroupSize, setMaxGroupSize] = useState(6);
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const selectedPlace = places.find((p) => p.id === selectedVenueId);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const venueName =
      selectedVenueId === 'custom'
        ? customVenueName.trim()
        : selectedPlace?.name ?? customVenueName.trim();
    const venueArea =
      selectedVenueId === 'custom'
        ? 'Churchgate Public Spot'
        : selectedPlace?.locationArea ?? 'Churchgate';

    if (!title.trim() || !venueName || !description.trim()) return;

    setSubmitting(true);
    const created = await createPlan({
      title: title.trim(),
      category,
      venueId: selectedVenueId !== 'custom' ? selectedPlace?.id : undefined,
      venueName,
      venueArea,
      dateLabel,
      timeWindow,
      maxGroupSize,
      description: description.trim(),
      tags: [category.split(' ')[0], 'Public meetup'],
    });
    setSubmitting(false);
    if (created) onClose();
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#172033]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label="Create a new campus plan"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-t-3xl bg-white p-6 shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-start justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-3 py-1 text-xs font-bold text-[#172033]">
              <ShieldCheck className="h-3.5 w-3.5" />
              Public Campus Plan
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#172033]">
              Start a group plan
            </h2>
            <p className="mt-1 text-xs text-[#5B6476]">
              All AfterClass meetups must be hosted at public cafés, campuses, or
              open Churchgate landmarks.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="rounded-full bg-[#F7F6F2] p-2 text-[#172033] hover:bg-[#172033]/10"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="mt-5 space-y-4">
          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Activity title
            </label>
            <input
              type="text"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Cold brew & BMM assignment sprint"
              className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#172033]">
                Category
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as PlanCategory)}
                className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#172033]">
                Group size (2–20)
              </label>
              <input
                type="number"
                min={2}
                max={20}
                value={maxGroupSize}
                onChange={(e) => setMaxGroupSize(Number(e.target.value))}
                className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Public meeting venue
            </label>
            <select
              value={selectedVenueId}
              onChange={(e) => setSelectedVenueId(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
            >
              {places.map((p) => (
                <option key={p.id} value={p.id}>
                  {p.name} — {p.locationArea}
                </option>
              ))}
              <option value="custom">Other public Churchgate spot...</option>
            </select>
            {selectedVenueId === 'custom' && (
              <input
                type="text"
                required
                value={customVenueName}
                onChange={(e) => setCustomVenueName(e.target.value)}
                placeholder="Enter public café, library, or park name"
                className="mt-2 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              />
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-bold text-[#172033]">
                Date
              </label>
              <input
                type="text"
                required
                value={dateLabel}
                onChange={(e) => setDateLabel(e.target.value)}
                placeholder="Today / Sat, Dec 19"
                className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#172033]">
                Time window
              </label>
              <input
                type="text"
                required
                value={timeWindow}
                onChange={(e) => setTimeWindow(e.target.value)}
                placeholder="2:30 PM – 4:00 PM"
                className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#172033]">
              What should people expect?
            </label>
            <textarea
              required
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Share the vibe, what to bring, and who this is great for..."
              className="mt-1.5 w-full rounded-2xl border border-[#172033]/15 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full rounded-full bg-[#315EFB] px-6 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234CE0] disabled:opacity-60"
          >
            {submitting ? 'Publishing plan...' : 'Publish Plan'}
          </button>
        </form>
      </div>
    </div>
  );
}
