'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Compass,
  Flame,
  MapPin,
  Search,
  Sparkles,
  Users,
  Wallet,
} from 'lucide-react';
import { useAfterClass } from '@/components/AfterClassProvider';
import { PlaceCard } from '@/components/PlaceCard';
import { PlanCard } from '@/components/PlanCard';
import { DataNotice } from '@/components/Footer';

export default function HomePage() {
  const router = useRouter();
  const { places, plans, events, currentUser, toggleEventRsvp } =
    useAfterClass();
  const [searchQuery, setSearchQuery] = useState('');

  const trendingPlaces = places.filter((p) => p.isTrending).slice(0, 3);
  const budgetPlaces = places.filter((p) => p.isBudgetFriendly).slice(0, 4);
  const popularHangouts = places.filter((p) => p.isPopularHangout).slice(0, 3);
  const recommendedPlans = plans.filter((p) => p.isRecommended).slice(0, 3);

  function handleSearchSubmit(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/discover?q=${encodeURIComponent(q)}` : '/discover');
  }

  return (
    <div className="space-y-16 pb-10">
      {/* HERO SECTION */}
      <section className="relative overflow-hidden border-b border-[#172033]/10 bg-white">
        <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-10 px-4 py-10 sm:px-6 sm:py-14 lg:grid-cols-12 lg:px-8 lg:py-16">
          {/* Left Copy & Search */}
          <div className="lg:col-span-6">
            <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-[#172033]/10 bg-[#F7F6F2] px-3.5 py-1.5 text-xs font-semibold text-[#172033]">
              <span className="h-2 w-2 rounded-full bg-[#315EFB]" />
              <span>Launching at Jai Hind College, Churchgate</span>
              <span className="rounded-full bg-[#D8F36A] px-2 py-0.5 text-[10px] font-bold">
                Mumbai
              </span>
            </div>

            <p className="mt-4 text-xs font-bold uppercase tracking-[0.18em] text-[#315EFB]">
              Your campus. Your people. Your next plan.
            </p>

            <h1 className="mt-2.5 font-display text-4xl font-bold tracking-tight text-[#172033] sm:text-5xl lg:text-[3.4rem] lg:leading-[1.06]">
              Your next college plan starts here.
            </h1>

            <p className="mt-4 max-w-xl text-base leading-relaxed text-[#5B6476] sm:text-lg">
              Find your favourite cafés, discover new hangouts and meet people
              from your campus.
            </p>

            {/* Prominent Search Bar */}
            <form
              onSubmit={handleSearchSubmit}
              className="mt-7 flex flex-col gap-2 rounded-3xl border border-[#172033]/15 bg-[#F7F6F2] p-2 shadow-sm sm:flex-row sm:items-center sm:rounded-full"
            >
              <div className="flex flex-1 items-center gap-3 px-3.5 py-2">
                <Search className="h-5 w-5 shrink-0 text-[#315EFB]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search cafés, Raju Sandwich, study spots, Marine Drive..."
                  className="w-full bg-transparent text-sm font-medium text-[#172033] placeholder:text-[#5B6476] focus:outline-none"
                />
              </div>
              <button
                type="submit"
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[#172033] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315EFB]"
              >
                <span>Search</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            {/* Quick Vibe Prompts */}
            <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
              <span className="font-semibold text-[#5B6476]">
                2 free hours? Try:
              </span>
              {['Under ₹100', 'Study-friendly', 'Cafés', 'Marine Drive'].map(
                (chip) => (
                  <Link
                    key={chip}
                    href={`/discover?q=${encodeURIComponent(chip)}`}
                    className="rounded-full bg-[#F7F6F2] px-3 py-1 font-semibold text-[#172033] transition hover:bg-[#D8F36A]"
                  >
                    {chip}
                  </Link>
                )
              )}
            </div>

            {/* Primary CTA Buttons */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/map"
                className="inline-flex items-center gap-2 rounded-full bg-[#315EFB] px-6 py-3.5 text-sm font-semibold text-white shadow-md shadow-[#315EFB]/20 transition hover:bg-[#234CE0]"
              >
                <MapPin className="h-4 w-4" />
                <span>Explore Churchgate</span>
              </Link>
              <Link
                href="/people"
                className="inline-flex items-center gap-2 rounded-full border border-[#172033]/15 bg-white px-6 py-3.5 text-sm font-semibold text-[#172033] transition hover:border-[#172033] hover:bg-[#F7F6F2]"
              >
                <Users className="h-4 w-4 text-[#315EFB]" />
                <span>Find your campus crowd</span>
              </Link>
            </div>
          </div>

          {/* Right Editorial Photography */}
          <div className="relative lg:col-span-6">
            <div className="relative overflow-hidden rounded-[2rem] border border-[#172033]/10 bg-[#172033] shadow-2xl">
              <img
                src="/images/hero-churchgate.jpg"
                alt="Students hanging out at a sunlit Churchgate café after lectures"
                className="aspect-[16/11] w-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-[#172033]/75 via-transparent to-transparent" />

              {/* Bottom overlay card */}
              <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-white/15 bg-[#172033]/85 p-4 text-white backdrop-blur-md">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-2.5 py-0.5 text-[11px] font-bold text-[#172033]">
                    Right after 1 PM lecture
                  </span>
                  <p className="mt-1.5 font-display text-base font-bold">
                    9 Churchgate spots within 6 min walk
                  </p>
                  <p className="text-xs text-white/75">
                    Coffee Island · Raju Sandwich · Marine Drive · Oval Maidan
                  </p>
                </div>
                <Link
                  href="/plans"
                  className="inline-flex items-center gap-1.5 rounded-full bg-white px-4 py-2 text-xs font-bold text-[#172033] transition hover:bg-[#D8F36A]"
                >
                  <span>See {plans.length} active plans</span>
                  <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </div>
            </div>
          </div>
        </div>

        {/* Data Provenance Strip */}
        <div className="mx-auto max-w-7xl px-4 pb-6 sm:px-6 lg:px-8">
          <DataNotice />
        </div>
      </section>

      {/* TRENDING PLACES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-3 py-1 text-xs font-bold text-[#172033]">
              <Flame className="h-3.5 w-3.5" />
              Trending near A Road
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#172033] sm:text-3xl">
              Trending places around Jai Hind
            </h2>
          </div>
          <Link
            href="/discover"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315EFB] hover:underline"
          >
            <span>Explore all {places.length} places</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {trendingPlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* BUDGET-FRIENDLY FOOD */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-[#172033]/10 bg-[#172033] p-6 text-white sm:p-8 lg:p-10">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-3 py-1 text-xs font-bold text-[#172033]">
                <Wallet className="h-3.5 w-3.5" />
                Student wallet friendly
              </span>
              <h2 className="mt-2.5 font-display text-2xl font-bold sm:text-3xl">
                Budget-friendly food & zero-spend hangouts
              </h2>
              <p className="mt-1 text-sm text-white/75">
                Under ₹100 staples and free Churchgate spots when you just want
                a quick bite or sunset breeze.
              </p>
            </div>
            <Link
              href="/discover?budget=under_100"
              className="inline-flex items-center gap-1.5 rounded-full bg-white px-5 py-2.5 text-xs font-bold text-[#172033] transition hover:bg-[#D8F36A]"
            >
              <span>Filter Under ₹100</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="mt-7 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {budgetPlaces.map((place) => (
              <div
                key={place.id}
                className="overflow-hidden rounded-3xl bg-white text-[#172033]"
              >
                <PlaceCard place={place} compact />
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* POPULAR STUDENT HANGOUTS */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB]/10 px-3 py-1 text-xs font-bold text-[#315EFB]">
              <Compass className="h-3.5 w-3.5" />
              After-lecture staples
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#172033] sm:text-3xl">
              Popular student hangouts
            </h2>
          </div>
          <Link
            href="/map"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315EFB] hover:underline"
          >
            <span>Open Churchgate Map</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {popularHangouts.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      </section>

      {/* EVENTS HAPPENING SOON */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-3 py-1 text-xs font-bold text-[#172033]">
              <Sparkles className="h-3.5 w-3.5" />
              Campus & Societies (Sample Events)
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#172033] sm:text-3xl">
              Events happening soon
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#5B6476]">
            Demo society calendar · Instant RSVP
          </span>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
          {events.map((event) => {
            const isGoing = currentUser.rsvpedEventIds.includes(event.id);
            return (
              <article
                key={event.id}
                className="flex flex-col overflow-hidden rounded-3xl border border-[#172033]/8 bg-white shadow-[0_10px_30px_-14px_rgba(23,32,51,0.12)]"
              >
                <div className="relative aspect-[16/9] overflow-hidden">
                  <img
                    src={event.image}
                    alt={event.title}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3.5 top-3.5 flex gap-2">
                    <span className="rounded-full bg-[#172033]/85 px-3 py-1 text-xs font-semibold text-white backdrop-blur-xs">
                      {event.society}
                    </span>
                    <span className="rounded-full bg-[#D8F36A] px-2.5 py-1 text-xs font-bold text-[#172033]">
                      {event.dateLabel}
                    </span>
                  </div>
                </div>

                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-center justify-between text-xs text-[#5B6476]">
                    <span className="font-semibold text-[#315EFB]">
                      {event.college}
                    </span>
                    <span>Sample event</span>
                  </div>
                  <h3 className="mt-1.5 font-display text-lg font-bold text-[#172033]">
                    {event.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-[#5B6476]">
                    {event.description}
                  </p>

                  <div className="mt-4 space-y-1 text-xs text-[#5B6476]">
                    <p className="flex items-center gap-1.5 font-medium text-[#172033]">
                      <MapPin className="h-3.5 w-3.5 text-[#315EFB]" />
                      {event.venue}
                    </p>
                    <p className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5" />
                      {event.timeWindow}
                    </p>
                  </div>

                  <div className="mt-auto flex items-center justify-between gap-3 pt-5">
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#172033]">
                      <Calendar className="h-3.5 w-3.5 text-[#315EFB]" />
                      {event.attendeeCount} students interested
                    </span>
                    <button
                      type="button"
                      onClick={() => toggleEventRsvp(event.id)}
                      className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                        isGoing
                          ? 'bg-[#D8F36A] text-[#172033]'
                          : 'bg-[#172033] text-white hover:bg-[#315EFB]'
                      }`}
                    >
                      {isGoing ? (
                        <>
                          <Check className="h-3.5 w-3.5" />
                          <span>Going</span>
                        </>
                      ) : (
                        <span>RSVP</span>
                      )}
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* RECOMMENDED GROUP ACTIVITIES */}
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB]/10 px-3 py-1 text-xs font-bold text-[#315EFB]">
              <Users className="h-3.5 w-3.5" />
              Public student meetups
            </span>
            <h2 className="mt-2 font-display text-2xl font-bold text-[#172033] sm:text-3xl">
              Recommended group activities
            </h2>
          </div>
          <Link
            href="/plans"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#315EFB] hover:underline"
          >
            <span>Browse all plans</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {recommendedPlans.map((plan) => (
            <PlanCard key={plan.id} plan={plan} />
          ))}
        </div>
      </section>
    </div>
  );
}
