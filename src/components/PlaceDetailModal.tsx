'use client';

import React from 'react';
import {
  Bookmark,
  CalendarPlus,
  Clock,
  Flag,
  MapPin,
  Sparkles,
  Star,
  X,
} from 'lucide-react';
import type { Place } from '@/lib/types';
import { useAfterClass } from './AfterClassProvider';

export function PlaceDetailModal({
  place,
  onClose,
}: {
  place: Place;
  onClose: () => void;
}) {
  const {
    currentUser,
    plans,
    toggleSavePlace,
    openCreatePlanModal,
    openReportModal,
  } = useAfterClass();
  const isSaved = currentUser.savedPlaceIds.includes(place.id);
  const activePlansHere = plans.filter((p) => p.venueId === place.id);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-[#172033]/60 p-0 backdrop-blur-xs sm:items-center sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-label={place.name}
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header image */}
        <div className="relative h-60 w-full sm:h-72">
          <img
            src={place.image}
            alt={place.name}
            className="h-full w-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#172033]/80 via-[#172033]/15 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            aria-label="Close venue details"
            className="absolute right-4 top-4 flex h-10 w-10 items-center justify-center rounded-full bg-white/95 text-[#172033] shadow-md transition hover:bg-white"
          >
            <X className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-5 right-5 flex flex-wrap items-end justify-between gap-3 text-white">
            <div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-[#D8F36A] px-3 py-1 text-xs font-bold text-[#172033]">
                  {place.category}
                </span>
                <span className="rounded-full bg-white/20 px-3 py-1 text-xs font-semibold backdrop-blur-md">
                  Approx. {place.approxSpendLabel}
                </span>
              </div>
              <h2 className="font-display text-2xl font-bold sm:text-3xl">
                {place.name}
              </h2>
              <p className="mt-1 flex items-center gap-1.5 text-sm text-white/90">
                <MapPin className="h-4 w-4 text-[#D8F36A]" />
                {place.locationArea} · {place.walkMinutes} min walk from Jai Hind
              </p>
            </div>

            <div className="flex items-center gap-1.5 rounded-2xl bg-white px-3.5 py-2 text-[#172033] shadow-md">
              <Star className="h-4 w-4 fill-[#315EFB] text-[#315EFB]" />
              <span className="text-sm font-bold">{place.rating.toFixed(1)}</span>
              <span className="text-xs text-[#5B6476]">
                ({place.reviewCount})
              </span>
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="space-y-6 p-6">
          {/* Provenance notice */}
          <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#172033]/10 bg-[#F7F6F2] px-4 py-2.5 text-xs text-[#5B6476]">
            <span className="inline-flex items-center gap-1.5 font-semibold text-[#172033]">
              <Sparkles className="h-3.5 w-3.5 text-[#315EFB]" />
              {place.provenance.placeLabel}
            </span>
            <span>{place.provenance.reviewsLabel} (Sample Demo Data)</span>
          </div>

          <div>
            <p className="text-sm leading-relaxed text-[#172033]/85">
              {place.description}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {place.highlights.map((h) => (
                <span
                  key={h}
                  className="rounded-full border border-[#172033]/10 bg-[#F7F6F2] px-3 py-1 text-xs font-semibold text-[#172033]"
                >
                  {h}
                </span>
              ))}
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB]/10 px-3 py-1 text-xs font-semibold text-[#315EFB]">
                <Clock className="h-3.5 w-3.5" />
                Best after class: {place.bestTimeAfterClass}
              </span>
            </div>
          </div>

          {/* Active Plans at this Venue */}
          {activePlansHere.length > 0 && (
            <div className="rounded-2xl border border-[#315EFB]/20 bg-[#315EFB]/5 p-4">
              <h3 className="font-display text-sm font-bold text-[#172033]">
                Plans happening here ({activePlansHere.length})
              </h3>
              <div className="mt-2.5 space-y-2">
                {activePlansHere.map((plan) => (
                  <div
                    key={plan.id}
                    className="flex items-center justify-between rounded-xl bg-white px-3.5 py-2.5 text-xs shadow-2xs"
                  >
                    <div>
                      <p className="font-semibold text-[#172033]">{plan.title}</p>
                      <p className="text-[#5B6476]">
                        {plan.dateLabel} · {plan.timeWindow} · Host: {plan.hostName}
                      </p>
                    </div>
                    <span className="rounded-full bg-[#D8F36A] px-2.5 py-1 font-bold text-[#172033]">
                      {plan.attendeeIds.length}/{plan.maxGroupSize}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Student Reviews */}
          <div>
            <div className="flex items-center justify-between">
              <h3 className="font-display text-base font-bold text-[#172033]">
                Student notes & reviews
              </h3>
              <span className="text-[11px] font-semibold uppercase tracking-wider text-[#5B6476]">
                Sample Demo Reviews
              </span>
            </div>
            <div className="mt-3 space-y-3">
              {place.reviews.map((rev) => (
                <div
                  key={rev.id}
                  className="rounded-2xl border border-[#172033]/8 bg-[#F7F6F2] p-4"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div>
                      <span className="text-sm font-bold text-[#172033]">
                        {rev.authorName}
                      </span>
                      <span className="ml-2 text-xs text-[#5B6476]">
                        {rev.authorCollege}
                      </span>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-semibold text-[#315EFB]">
                      {rev.helpfulTag}
                    </span>
                  </div>
                  <p className="mt-2 text-sm text-[#172033]/85">“{rev.text}”</p>
                  <p className="mt-1.5 text-[11px] text-[#5B6476]">
                    {rev.createdAt} · Sample student review
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Action Bar */}
          <div className="flex flex-wrap items-center gap-3 border-t border-[#172033]/10 pt-4">
            <button
              type="button"
              onClick={() => {
                onClose();
                openCreatePlanModal({
                  id: place.id,
                  name: place.name,
                  area: place.locationArea,
                });
              }}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-[#315EFB] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#234CE0]"
            >
              <CalendarPlus className="h-4 w-4" />
              <span>Start a plan here</span>
            </button>

            <button
              type="button"
              onClick={() => toggleSavePlace(place.id)}
              className={`inline-flex items-center justify-center gap-2 rounded-full border px-5 py-3 text-sm font-semibold transition ${
                isSaved
                  ? 'border-[#315EFB] bg-[#315EFB]/10 text-[#315EFB]'
                  : 'border-[#172033]/15 bg-white text-[#172033] hover:bg-[#F7F6F2]'
              }`}
            >
              <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
              <span>{isSaved ? 'Saved' : 'Save place'}</span>
            </button>

            <button
              type="button"
              onClick={() =>
                openReportModal({
                  targetType: 'place',
                  targetId: place.id,
                  targetLabel: place.name,
                })
              }
              title="Report inaccurate listing"
              className="inline-flex items-center justify-center rounded-full border border-[#172033]/12 p-3 text-[#5B6476] transition hover:bg-[#F7F6F2] hover:text-[#172033]"
            >
              <Flag className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
