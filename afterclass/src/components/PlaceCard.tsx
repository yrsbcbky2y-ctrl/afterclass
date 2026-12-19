'use client';

import React from 'react';
import { Bookmark, MapPin, Star, ArrowUpRight } from 'lucide-react';
import type { Place } from '@/lib/types';
import { useAfterClass } from './AfterClassProvider';

export function PlaceCard({
  place,
  compact = false,
}: {
  place: Place;
  compact?: boolean;
}) {
  const { currentUser, toggleSavePlace, openPlaceModal } = useAfterClass();
  const isSaved = currentUser.savedPlaceIds.includes(place.id);
  const topReview = place.reviews[0];

  return (
    <article className="group flex flex-col overflow-hidden rounded-3xl border border-[#172033]/8 bg-white shadow-[0_10px_30px_-14px_rgba(23,32,51,0.12)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-14px_rgba(23,32,51,0.18)]">
      {/* Venue Photo */}
      <div
        className={`relative overflow-hidden bg-[#172033]/5 ${
          compact ? 'aspect-[16/10]' : 'aspect-[4/3]'
        }`}
      >
        <img
          src={place.image}
          alt={place.name}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#172033]/55 via-transparent to-transparent" />

        {/* Top badges */}
        <div className="absolute left-3.5 right-3.5 top-3.5 flex items-start justify-between gap-2">
          <div className="flex flex-wrap gap-1.5">
            <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#172033] shadow-xs backdrop-blur-sm">
              {place.category}
            </span>
            <span className="rounded-full bg-[#D8F36A] px-2.5 py-1 text-xs font-bold text-[#172033] shadow-xs">
              {place.approxSpendLabel}
            </span>
          </div>

          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleSavePlace(place.id);
            }}
            aria-label={isSaved ? `Unsave ${place.name}` : `Save ${place.name}`}
            className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full transition ${
              isSaved
                ? 'bg-[#315EFB] text-white shadow-md'
                : 'bg-white/90 text-[#172033] hover:bg-white'
            }`}
          >
            <Bookmark className={`h-4 w-4 ${isSaved ? 'fill-current' : ''}`} />
          </button>
        </div>

        {/* Bottom image caption */}
        <div className="absolute bottom-3 left-3.5 right-3.5 flex items-center justify-between text-xs font-medium text-white">
          <span className="inline-flex items-center gap-1 rounded-full bg-[#172033]/75 px-2.5 py-1 backdrop-blur-xs">
            <MapPin className="h-3.5 w-3.5 text-[#D8F36A]" />
            {place.walkMinutes} min walk · Jai Hind
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-white/95 px-2.5 py-1 font-bold text-[#172033]">
            <Star className="h-3.5 w-3.5 fill-[#315EFB] text-[#315EFB]" />
            {place.rating.toFixed(1)}
          </span>
        </div>
      </div>

      {/* Card Body */}
      <div className="flex flex-1 flex-col p-5">
        <div className="flex items-start justify-between gap-3">
          <div>
            <h3 className="font-display text-lg font-bold leading-snug text-[#172033]">
              {place.name}
            </h3>
            <p className="mt-0.5 text-xs font-medium text-[#5B6476]">
              {place.locationArea}
            </p>
          </div>
          <span className="shrink-0 rounded-full border border-[#172033]/10 bg-[#F7F6F2] px-2.5 py-1 text-[11px] font-semibold text-[#5B6476]">
            {place.provenance.isSampleDemoReviews ? 'Demo reviews' : 'Verified'}
          </span>
        </div>

        <p className="mt-2.5 text-sm leading-relaxed text-[#5B6476]">
          {place.shortTagline}
        </p>

        {/* Vibe Pills */}
        <div className="mt-3 flex flex-wrap gap-1.5">
          {place.highlights.slice(0, 3).map((tag) => (
            <span
              key={tag}
              className="rounded-full bg-[#F7F6F2] px-2.5 py-1 text-[11px] font-semibold text-[#172033]/80"
            >
              {tag}
            </span>
          ))}
        </div>

        {/* Student Review Snippet */}
        {topReview && !compact && (
          <div className="mt-4 rounded-2xl bg-[#F7F6F2] p-3 text-xs text-[#172033]/85">
            <p className="line-clamp-2 italic">“{topReview.text}”</p>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-[#5B6476]">
              <span className="font-semibold text-[#172033]">
                {topReview.authorName} · {topReview.authorCollege}
              </span>
              <span>Sample review</span>
            </div>
          </div>
        )}

        {/* Card Footer Actions */}
        <div className="mt-auto flex items-center gap-2.5 pt-4">
          <button
            type="button"
            onClick={() => openPlaceModal(place.id)}
            className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#172033] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#315EFB]"
          >
            <span>View details</span>
            <ArrowUpRight className="h-3.5 w-3.5" />
          </button>
          <button
            type="button"
            onClick={() => toggleSavePlace(place.id)}
            className={`inline-flex items-center justify-center rounded-full border px-4 py-2.5 text-xs font-semibold transition ${
              isSaved
                ? 'border-[#315EFB] bg-[#315EFB]/10 text-[#315EFB]'
                : 'border-[#172033]/15 bg-white text-[#172033] hover:bg-[#F7F6F2]'
            }`}
          >
            {isSaved ? 'Saved' : 'Save'}
          </button>
        </div>
      </div>
    </article>
  );
}
