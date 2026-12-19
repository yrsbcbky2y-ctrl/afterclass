'use client';

import React from 'react';
import {
  Calendar,
  Check,
  Clock,
  Flag,
  MapPin,
  ShieldCheck,
  Users,
} from 'lucide-react';
import type { Plan } from '@/lib/types';
import { useAfterClass } from './AfterClassProvider';

export function PlanCard({ plan }: { plan: Plan }) {
  const { currentUser, togglePlanRsvp, openPlaceModal, openReportModal } =
    useAfterClass();
  const isJoined = plan.attendeeIds.includes(currentUser.id);
  const spotsLeft = Math.max(0, plan.maxGroupSize - plan.attendeeIds.length);
  const isFull = spotsLeft === 0 && !isJoined;
  const fillPct = Math.min(
    100,
    Math.round((plan.attendeeIds.length / plan.maxGroupSize) * 100)
  );

  return (
    <article className="flex flex-col justify-between rounded-3xl border border-[#172033]/8 bg-white p-5 shadow-[0_10px_30px_-14px_rgba(23,32,51,0.12)] transition-all hover:-translate-y-0.5 hover:shadow-[0_18px_40px_-14px_rgba(23,32,51,0.16)]">
      <div>
        {/* Category & Safety Tag */}
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="rounded-full bg-[#315EFB]/10 px-3 py-1 text-xs font-bold text-[#315EFB]">
            {plan.category}
          </span>
          <div className="flex items-center gap-1.5">
            {plan.isSampleDemo && (
              <span className="rounded-full bg-[#F7F6F2] px-2.5 py-1 text-[11px] font-semibold text-[#5B6476]">
                Sample plan
              </span>
            )}
            <button
              type="button"
              onClick={() =>
                openReportModal({
                  targetType: 'plan',
                  targetId: plan.id,
                  targetLabel: plan.title,
                })
              }
              aria-label={`Report ${plan.title}`}
              className="rounded-full p-1.5 text-[#5B6476] transition hover:bg-[#F7F6F2] hover:text-[#172033]"
            >
              <Flag className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {/* Title */}
        <h3 className="mt-3 font-display text-lg font-bold leading-snug text-[#172033]">
          {plan.title}
        </h3>

        {/* Venue & Time */}
        <div className="mt-3 space-y-1.5 text-xs text-[#5B6476]">
          <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
            <MapPin className="h-4 w-4 shrink-0 text-[#315EFB]" />
            {plan.venueId ? (
              <button
                type="button"
                onClick={() => openPlaceModal(plan.venueId!)}
                className="font-semibold text-[#172033] underline decoration-[#315EFB]/40 underline-offset-2 hover:text-[#315EFB]"
              >
                {plan.venueName}
              </button>
            ) : (
              <span className="font-semibold text-[#172033]">
                {plan.venueName}
              </span>
            )}
            <span className="text-[#5B6476]">· {plan.venueArea}</span>
            <span className="shrink-0 whitespace-nowrap rounded-full bg-[#D8F36A]/75 px-2 py-0.5 text-[10px] font-bold text-[#172033]">
              Public venue
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span className="inline-flex items-center gap-1.5 font-medium text-[#172033]">
              <Calendar className="h-3.5 w-3.5 text-[#5B6476]" />
              {plan.dateLabel}
            </span>
            <span className="inline-flex items-center gap-1.5 font-medium text-[#172033]">
              <Clock className="h-3.5 w-3.5 text-[#5B6476]" />
              {plan.timeWindow}
            </span>
          </div>
        </div>

        {/* Description */}
        <p className="mt-3 text-sm leading-relaxed text-[#5B6476]">
          {plan.description}
        </p>

        {/* Tags */}
        {plan.tags.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {plan.tags.map((tag) => (
              <span
                key={tag}
                className="rounded-full bg-[#F7F6F2] px-2.5 py-1 text-[11px] font-semibold text-[#172033]/80"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Host & Group Size & RSVP */}
      <div className="mt-5 border-t border-[#172033]/8 pt-4">
        <div className="flex items-center justify-between text-xs">
          <div className="flex items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#172033] text-[11px] font-bold text-white">
              {plan.hostName
                .split(' ')
                .slice(0, 2)
                .map((s) => s[0])
                .join('')}
            </span>
            <div>
              <p className="flex items-center gap-1 font-semibold text-[#172033]">
                <span>Hosted by {plan.hostName}</span>
                {plan.hostVerified && (
                  <ShieldCheck className="h-3.5 w-3.5 text-[#315EFB]" />
                )}
              </p>
              <p className="text-[11px] text-[#5B6476]">{plan.hostCollege}</p>
            </div>
          </div>

          <div className="text-right">
            <span className="inline-flex items-center gap-1 font-bold text-[#172033]">
              <Users className="h-3.5 w-3.5 text-[#315EFB]" />
              {plan.attendeeIds.length}/{plan.maxGroupSize}
            </span>
            <p className="text-[11px] text-[#5B6476]">
              {spotsLeft > 0 ? `${spotsLeft} spots left` : 'Group full'}
            </p>
          </div>
        </div>

        {/* Capacity bar */}
        <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-[#F7F6F2]">
          <div
            className="h-full rounded-full bg-[#315EFB] transition-all duration-300"
            style={{ width: `${fillPct}%` }}
          />
        </div>

        <button
          type="button"
          disabled={isFull}
          onClick={() => togglePlanRsvp(plan.id)}
          className={`mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
            isJoined
              ? 'bg-[#D8F36A] text-[#172033] hover:bg-[#cde95a]'
              : isFull
              ? 'cursor-not-allowed bg-[#F7F6F2] text-[#5B6476]'
              : 'bg-[#172033] text-white hover:bg-[#315EFB]'
          }`}
        >
          {isJoined ? (
            <>
              <Check className="h-4 w-4" />
              <span>Going · Tap to leave</span>
            </>
          ) : isFull ? (
            <span>Group Full</span>
          ) : (
            <span>RSVP to join plan</span>
          )}
        </button>
      </div>
    </article>
  );
}
