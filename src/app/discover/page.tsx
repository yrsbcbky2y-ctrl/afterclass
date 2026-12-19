'use client';

import React, { Suspense, useMemo, useState } from 'react';
import { useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { MapPin, RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import { useAfterClass } from '@/components/AfterClassProvider';
import { PlaceCard } from '@/components/PlaceCard';
import { DataNotice } from '@/components/Footer';
import type { Place } from '@/lib/types';

export type FilterKey =
  | 'Under ₹100'
  | '₹100–₹250'
  | '₹250–₹500'
  | 'Cafés'
  | 'Street food'
  | 'Restaurants'
  | 'Desserts'
  | 'Study-friendly'
  | 'Outdoor hangouts'
  | 'Group-friendly';

const BUDGET_FILTERS: FilterKey[] = ['Under ₹100', '₹100–₹250', '₹250–₹500'];
const CATEGORY_FILTERS: FilterKey[] = [
  'Cafés',
  'Street food',
  'Restaurants',
  'Desserts',
];
const VIBE_FILTERS: FilterKey[] = [
  'Study-friendly',
  'Outdoor hangouts',
  'Group-friendly',
];

export function matchesPlaceFilter(place: Place, filter: FilterKey): boolean {
  switch (filter) {
    case 'Under ₹100':
      return place.approxSpendValue <= 100;
    case '₹100–₹250':
      return place.approxSpendValue > 100 && place.approxSpendValue <= 250;
    case '₹250–₹500':
      return place.approxSpendValue > 250 && place.approxSpendValue <= 500;
    case 'Cafés':
    case 'Street food':
    case 'Restaurants':
    case 'Desserts':
      return place.category === filter;
    case 'Study-friendly':
    case 'Outdoor hangouts':
    case 'Group-friendly':
      return (
        place.vibes.includes(filter) ||
        (filter === 'Outdoor hangouts' && place.category === 'Outdoor hangouts')
      );
    default:
      return true;
  }
}

function DiscoverContent() {
  const searchParams = useSearchParams();
  const { places } = useAfterClass();

  const allFilters: FilterKey[] = [
    ...BUDGET_FILTERS,
    ...CATEGORY_FILTERS,
    ...VIBE_FILTERS,
  ];
  const initialQ = searchParams.get('q') ?? '';
  const initialBudget = searchParams.get('budget');
  const matchedPreset = initialQ
    ? allFilters.find((f) => f.toLowerCase() === initialQ.toLowerCase())
    : undefined;

  const [query, setQuery] = useState(matchedPreset ? '' : initialQ);
  const [activeFilters, setActiveFilters] = useState<FilterKey[]>(() => {
    if (initialBudget === 'under_100') return ['Under ₹100'];
    if (matchedPreset) return [matchedPreset];
    return [];
  });
  const [sortBy, setSortBy] = useState<'popular' | 'walk' | 'budget'>('popular');

  function toggleFilter(key: FilterKey) {
    setActiveFilters((prev) =>
      prev.includes(key) ? prev.filter((item) => item !== key) : [...prev, key]
    );
  }

  const filteredPlaces = useMemo(() => {
    const activeBudgets = activeFilters.filter((f) =>
      BUDGET_FILTERS.includes(f)
    );
    const activeCats = activeFilters.filter((f) =>
      CATEGORY_FILTERS.includes(f)
    );
    const activeVibes = activeFilters.filter((f) => VIBE_FILTERS.includes(f));

    const list = places.filter((place) => {
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = [
          place.name,
          place.category,
          place.locationArea,
          place.shortTagline,
          place.description,
          ...place.highlights,
          ...place.vibes,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }

      if (
        activeBudgets.length > 0 &&
        !activeBudgets.some((b) => matchesPlaceFilter(place, b))
      ) {
        return false;
      }

      if (
        activeCats.length > 0 &&
        !activeCats.some((c) => matchesPlaceFilter(place, c))
      ) {
        return false;
      }

      if (
        activeVibes.length > 0 &&
        !activeVibes.every((v) => matchesPlaceFilter(place, v))
      ) {
        return false;
      }

      return true;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'walk') return a.walkMinutes - b.walkMinutes;
      if (sortBy === 'budget') return a.approxSpendValue - b.approxSpendValue;
      return b.reviewCount - a.reviewCount;
    });
  }, [places, query, activeFilters, sortBy]);

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-3 py-1 text-xs font-bold text-[#172033]">
            <MapPin className="h-3.5 w-3.5" />
            Churchgate · Around Jai Hind College
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#172033] sm:text-4xl">
            Discover cafés, food & hangouts
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#5B6476]">
            Filter by student budget, food category, or vibe to plan your next
            break between lectures.
          </p>
        </div>

        <Link
          href="/map"
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#172033]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#172033] shadow-2xs transition hover:border-[#315EFB] hover:text-[#315EFB]"
        >
          <MapPin className="h-4 w-4 text-[#315EFB]" />
          <span>Switch to Map View</span>
        </Link>
      </div>

      {/* Search & Filter Panel */}
      <div className="rounded-3xl border border-[#172033]/10 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="flex flex-1 items-center gap-3 rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-4 py-3">
            <Search className="h-5 w-5 text-[#315EFB]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search venue name, street food, Wi-Fi, Marine Drive..."
              className="w-full bg-transparent text-sm font-medium text-[#172033] placeholder:text-[#5B6476] focus:outline-none"
            />
          </div>

          <div className="flex items-center gap-2">
            <SlidersHorizontal className="h-4 w-4 text-[#5B6476]" />
            <select
              aria-label="Sort venues"
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as 'popular' | 'walk' | 'budget')
              }
              className="rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-4 py-3 text-sm font-semibold text-[#172033] focus:outline-none"
            >
              <option value="popular">Most popular</option>
              <option value="walk">Closest to Jai Hind</option>
              <option value="budget">Lowest spend first</option>
            </select>
          </div>
        </div>

        {/* Filter Chips */}
        <div className="mt-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="mr-1 text-xs font-bold uppercase tracking-wider text-[#5B6476]">
              Budget:
            </span>
            {BUDGET_FILTERS.map((key) => {
              const active = activeFilters.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleFilter(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#172033] text-white'
                      : 'bg-[#F7F6F2] text-[#172033] hover:bg-[#D8F36A]/60'
                  }`}
                >
                  {key}
                </button>
              );
            })}

            <span className="ml-2 mr-1 text-xs font-bold uppercase tracking-wider text-[#5B6476]">
              Category:
            </span>
            {CATEGORY_FILTERS.map((key) => {
              const active = activeFilters.includes(key);
              return (
                <button
                  key={key}
                  type="button"
                  onClick={() => toggleFilter(key)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                    active
                      ? 'bg-[#315EFB] text-white'
                      : 'bg-[#F7F6F2] text-[#172033] hover:bg-[#315EFB]/15'
                  }`}
                >
                  {key}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <span className="mr-1 text-xs font-bold uppercase tracking-wider text-[#5B6476]">
                Vibe:
              </span>
              {VIBE_FILTERS.map((key) => {
                const active = activeFilters.includes(key);
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => toggleFilter(key)}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#D8F36A] text-[#172033] ring-1 ring-[#172033]/20'
                        : 'bg-[#F7F6F2] text-[#172033] hover:bg-[#D8F36A]/50'
                    }`}
                  >
                    {key}
                  </button>
                );
              })}
            </div>

            {(activeFilters.length > 0 || query.trim()) && (
              <button
                type="button"
                onClick={() => {
                  setActiveFilters([]);
                  setQuery('');
                }}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#315EFB] hover:underline"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Clear filters
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Results Count */}
      <div className="flex items-center justify-between text-sm text-[#5B6476]">
        <p>
          Showing{' '}
          <span className="font-bold text-[#172033]">
            {filteredPlaces.length}
          </span>{' '}
          {filteredPlaces.length === 1 ? 'place' : 'places'} in Churchgate
        </p>
      </div>

      {/* Grid */}
      {filteredPlaces.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {filteredPlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      ) : (
        <div className="rounded-3xl border border-[#172033]/10 bg-white p-12 text-center">
          <p className="font-display text-lg font-bold text-[#172033]">
            No places matched those filters
          </p>
          <p className="mt-1 text-sm text-[#5B6476]">
            Try clearing a vibe or budget filter to explore all Churchgate spots.
          </p>
          <button
            type="button"
            onClick={() => {
              setActiveFilters([]);
              setQuery('');
            }}
            className="mt-4 rounded-full bg-[#172033] px-5 py-2.5 text-xs font-semibold text-white"
          >
            Reset all filters
          </button>
        </div>
      )}

      <DataNotice compact />
    </div>
  );
}

export default function DiscoverPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-12 text-sm text-[#5B6476]">
          Loading Churchgate places...
        </div>
      }
    >
      <DiscoverContent />
    </Suspense>
  );
}
