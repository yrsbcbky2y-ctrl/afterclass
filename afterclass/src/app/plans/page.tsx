'use client';

import React, { useMemo, useState } from 'react';
import { CalendarClock, Plus, Search, ShieldCheck } from 'lucide-react';
import { useAfterClass } from '@/components/AfterClassProvider';
import { PlanCard } from '@/components/PlanCard';
import { DataNotice } from '@/components/Footer';
import type { PlanCategory } from '@/lib/types';

const PLAN_CATEGORIES: ('All' | PlanCategory)[] = [
  'All',
  'Coffee after lectures',
  'Group study',
  'Sports sessions',
  'Society meetups',
  'Group outings',
];

export default function PlansPage() {
  const { plans, currentUser, openCreatePlanModal } = useAfterClass();
  const [selectedCategory, setSelectedCategory] = useState<
    'All' | PlanCategory
  >('All');
  const [query, setQuery] = useState('');
  const [onlyJoined, setOnlyJoined] = useState(false);

  const filteredPlans = useMemo(() => {
    return plans.filter((plan) => {
      if (
        onlyJoined &&
        !plan.attendeeIds.includes(currentUser.id) &&
        plan.hostId !== currentUser.id
      ) {
        return false;
      }
      if (selectedCategory !== 'All' && plan.category !== selectedCategory) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = [
          plan.title,
          plan.venueName,
          plan.venueArea,
          plan.description,
          plan.hostName,
          plan.category,
          ...plan.tags,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [plans, onlyJoined, currentUser.id, selectedCategory, query]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-3 py-1 text-xs font-bold text-[#172033]">
            <CalendarClock className="h-3.5 w-3.5" />
            Public Campus Meetups · Churchgate
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#172033] sm:text-4xl">
            Plans happening after class
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#5B6476]">
            Join a coffee catch-up, Pomodoro study table, Oval Maidan cricket
            session, or start your own public plan in 30 seconds.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openCreatePlanModal()}
          className="inline-flex items-center gap-2 self-start rounded-full bg-[#315EFB] px-6 py-3 text-sm font-semibold text-white shadow-md shadow-[#315EFB]/20 transition hover:bg-[#234CE0]"
        >
          <Plus className="h-4 w-4" />
          <span>Create a Plan</span>
        </button>
      </div>

      {/* Safety Notice */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#172033]/10 bg-white px-4 py-3 text-xs text-[#5B6476]">
        <span className="inline-flex items-center gap-2 font-semibold text-[#172033]">
          <ShieldCheck className="h-4 w-4 text-[#315EFB]" />
          Public-venue rule: All AfterClass plans meet at public cafés, campuses,
          or open Churchgate landmarks.
        </span>
        <button
          type="button"
          onClick={() => setOnlyJoined((v) => !v)}
          className={`rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
            onlyJoined
              ? 'bg-[#172033] text-white'
              : 'bg-[#F7F6F2] text-[#172033] hover:bg-[#D8F36A]'
          }`}
        >
          {onlyJoined ? 'Showing My RSVPs ✓' : 'My RSVPs Only'}
        </button>
      </div>

      {/* Search & Category Tabs */}
      <div className="space-y-4 rounded-3xl border border-[#172033]/10 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3 rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-4 py-2.5">
          <Search className="h-4 w-4 text-[#315EFB]" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search plans by café, cricket, Pomodoro, E-Cell..."
            className="w-full bg-transparent text-sm text-[#172033] placeholder:text-[#5B6476] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          {PLAN_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
                selectedCategory === cat
                  ? 'bg-[#172033] text-white'
                  : 'bg-[#F7F6F2] text-[#172033] hover:bg-[#D8F36A]/60'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Plans Grid */}
      {filteredPlans.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPlans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-[#172033]/10 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-[#172033]">
            No plans match that filter yet
          </p>
          <p className="mt-1 text-sm text-[#5B6476]">
            Have two free hours after lectures? Start the first plan!
          </p>
          <button
            type="button"
            onClick={() => openCreatePlanModal()}
            className="mt-4 rounded-full bg-[#315EFB] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Create a Plan
          </button>
        </div>
      )}

      <DataNotice compact />
    </div>
  );
}
