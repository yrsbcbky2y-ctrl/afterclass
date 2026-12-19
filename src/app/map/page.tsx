'use client';

import React, { useMemo, useState } from 'react';
import {
  Bookmark,
  CalendarPlus,
  Compass,
  List,
  Map as MapIcon,
  MapPin,
  Minus,
  Navigation,
  Plus,
  Star,
} from 'lucide-react';
import { useAfterClass } from '@/components/AfterClassProvider';
import { PlaceCard } from '@/components/PlaceCard';
import { DataNotice } from '@/components/Footer';
import {
  type FilterKey,
  matchesPlaceFilter,
} from '@/app/discover/page';

const MAP_FILTERS: FilterKey[] = [
  'Under ₹100',
  '₹100–₹250',
  '₹250–₹500',
  'Cafés',
  'Street food',
  'Restaurants',
  'Desserts',
  'Study-friendly',
  'Outdoor hangouts',
];

export default function MapPage() {
  const {
    places,
    currentUser,
    toggleSavePlace,
    openPlaceModal,
    openCreatePlanModal,
  } = useAfterClass();

  const [viewMode, setViewMode] = useState<'map' | 'list'>('map');
  const [selectedFilter, setSelectedFilter] = useState<FilterKey | 'All'>('All');
  const [selectedPlaceId, setSelectedPlaceId] = useState<string>(
    places[0]?.id ?? 'place-coffee-island'
  );
  const [zoom, setZoom] = useState<number>(1);
  const [seedOnly, setSeedOnly] = useState<boolean>(false);

  const visiblePlaces = useMemo(() => {
    return places.filter((p) => {
      if (seedOnly && !p.isSeedLocation) return false;
      if (selectedFilter !== 'All' && !matchesPlaceFilter(p, selectedFilter)) {
        return false;
      }
      return true;
    });
  }, [places, seedOnly, selectedFilter]);

  const activePlace =
    visiblePlaces.find((p) => p.id === selectedPlaceId) ??
    visiblePlaces[0] ??
    null;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header + Map/List Toggle */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB]/10 px-3 py-1 text-xs font-bold text-[#315EFB]">
            <Navigation className="h-3.5 w-3.5" />
            Centred at Jai Hind College · A Road, Churchgate
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#172033] sm:text-4xl">
            Explore Churchgate Map
          </h1>
          <p className="mt-1 text-sm text-[#5B6476]">
            Tap any pin to check walking time from Jai Hind College, budget, and
            student notes.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => setSeedOnly((v) => !v)}
            className={`rounded-full border px-4 py-2 text-xs font-semibold transition ${
              seedOnly
                ? 'border-[#172033] bg-[#172033] text-white'
                : 'border-[#172033]/15 bg-white text-[#172033]'
            }`}
          >
            {seedOnly ? '9 Core Spots Only' : 'Showing All Spots'}
          </button>

          <div
            role="group"
            aria-label="Map or list view switch"
            className="inline-flex rounded-full border border-[#172033]/12 bg-white p-1 shadow-2xs"
          >
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                viewMode === 'map'
                  ? 'bg-[#172033] text-white'
                  : 'text-[#5B6476] hover:text-[#172033]'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              <span>Map</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition ${
                viewMode === 'list'
                  ? 'bg-[#172033] text-white'
                  : 'text-[#5B6476] hover:text-[#172033]'
              }`}
            >
              <List className="h-3.5 w-3.5" />
              <span>List ({visiblePlaces.length})</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        <button
          type="button"
          onClick={() => setSelectedFilter('All')}
          className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
            selectedFilter === 'All'
              ? 'bg-[#172033] text-white'
              : 'bg-white text-[#172033] border border-[#172033]/10 hover:bg-[#D8F36A]/60'
          }`}
        >
          All ({places.length})
        </button>
        {MAP_FILTERS.map((f) => (
          <button
            key={f}
            type="button"
            onClick={() => setSelectedFilter(f)}
            className={`shrink-0 rounded-full px-4 py-2 text-xs font-semibold transition ${
              selectedFilter === f
                ? 'bg-[#315EFB] text-white'
                : 'bg-white text-[#172033] border border-[#172033]/10 hover:bg-[#315EFB]/10'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      {/* MAP VIEW */}
      {viewMode === 'map' ? (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
          {/* Interactive Churchgate Vector Canvas */}
          <div className="relative overflow-hidden rounded-[2rem] border border-[#172033]/12 bg-[#EAE7DD] shadow-lg lg:col-span-8">
            {/* Map Controls */}
            <div className="absolute right-4 top-4 z-20 flex flex-col gap-2">
              <button
                type="button"
                aria-label="Zoom in map"
                onClick={() => setZoom((z) => Math.min(1.45, +(z + 0.15).toFixed(2)))}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#172033] shadow-md hover:bg-[#F7F6F2]"
              >
                <Plus className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Zoom out map"
                onClick={() => setZoom((z) => Math.max(0.9, +(z - 0.15).toFixed(2)))}
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-white text-[#172033] shadow-md hover:bg-[#F7F6F2]"
              >
                <Minus className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Recenter on Jai Hind College"
                onClick={() => setZoom(1)}
                title="Recenter on Jai Hind College"
                className="flex h-10 w-10 items-center justify-center rounded-2xl bg-[#172033] text-[#D8F36A] shadow-md hover:bg-[#315EFB] hover:text-white"
              >
                <Compass className="h-4 w-4" />
              </button>
            </div>

            {/* Map Legend Badge */}
            <div className="absolute left-4 top-4 z-20 flex flex-wrap items-center gap-2 rounded-2xl bg-white/95 px-3.5 py-2 text-xs font-semibold text-[#172033] shadow-md backdrop-blur-xs">
              <span className="flex h-3 w-3 rounded-full bg-[#315EFB] ring-4 ring-[#D8F36A]" />
              <span>Jai Hind College</span>
              <span className="text-[#5B6476]">·</span>
              <span className="text-[#5B6476]">
                {visiblePlaces.length} spots shown
              </span>
            </div>

            {/* Scalable Cartography Container */}
            <div className="relative h-[460px] w-full overflow-hidden sm:h-[540px]">
              <div
                className="relative h-full w-full origin-center transition-transform duration-300"
                style={{ transform: `scale(${zoom})` }}
              >
                {/* Churchgate Architectural Geography SVG */}
                <svg
                  viewBox="0 0 1000 620"
                  className="h-full w-full select-none"
                  preserveAspectRatio="xMidYMid slice"
                >
                  {/* Background Urban Blocks */}
                  <rect width="1000" height="620" fill="#ECE9DF" />

                  {/* Arabian Sea on West */}
                  <path
                    d="M 0 0 L 145 0 Q 125 220 140 420 Q 150 530 165 620 L 0 620 Z"
                    fill="#BBD4F8"
                  />
                  {/* Sea subtle waves */}
                  <path
                    d="M 30 130 Q 65 120 95 130 T 120 130"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.45"
                    strokeWidth="2.5"
                  />
                  <path
                    d="M 20 350 Q 55 340 90 350 T 125 350"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeOpacity="0.45"
                    strokeWidth="2.5"
                  />
                  <text
                    x="68"
                    y="270"
                    textAnchor="middle"
                    fill="#172033"
                    fillOpacity="0.55"
                    fontSize="13"
                    fontWeight="700"
                    letterSpacing="2"
                    transform="rotate(-86 68 270)"
                  >
                    ARABIAN SEA
                  </text>

                  {/* Marine Drive Promenade */}
                  <path
                    d="M 145 0 Q 125 220 140 420 Q 150 530 165 620"
                    fill="none"
                    stroke="#FFFFFF"
                    strokeWidth="18"
                  />
                  <path
                    d="M 145 0 Q 125 220 140 420 Q 150 530 165 620"
                    fill="none"
                    stroke="#D8F36A"
                    strokeOpacity="0.7"
                    strokeWidth="3"
                    strokeDasharray="8 6"
                  />

                  {/* Oval Maidan Green Lawn */}
                  <rect
                    x="775"
                    y="155"
                    width="140"
                    height="330"
                    rx="28"
                    fill="#CDE4B2"
                    stroke="#A6CA7E"
                    strokeWidth="2"
                  />
                  <text
                    x="845"
                    y="322"
                    textAnchor="middle"
                    fill="#2D4A1D"
                    fontSize="13"
                    fontWeight="700"
                  >
                    OVAL MAIDAN
                  </text>

                  {/* Grid Roads */}
                  {/* A Road (Jai Hind / HR) */}
                  <line
                    x1="145"
                    y1="315"
                    x2="775"
                    y2="315"
                    stroke="#FFFFFF"
                    strokeWidth="14"
                  />
                  {/* Veer Nariman Road */}
                  <line
                    x1="145"
                    y1="420"
                    x2="960"
                    y2="420"
                    stroke="#FFFFFF"
                    strokeWidth="16"
                  />
                  {/* B Road / Back Bay */}
                  <line
                    x1="140"
                    y1="210"
                    x2="775"
                    y2="210"
                    stroke="#FFFFFF"
                    strokeWidth="10"
                  />
                  {/* J. Tata Road */}
                  <line
                    x1="600"
                    y1="40"
                    x2="600"
                    y2="580"
                    stroke="#FFFFFF"
                    strokeWidth="12"
                  />
                  {/* Maharshi Karve Rd */}
                  <line
                    x1="755"
                    y1="30"
                    x2="755"
                    y2="590"
                    stroke="#FFFFFF"
                    strokeWidth="14"
                  />

                  {/* Churchgate Railway Station Block */}
                  <rect
                    x="635"
                    y="335"
                    width="95"
                    height="60"
                    rx="12"
                    fill="#172033"
                    fillOpacity="0.12"
                  />
                  <text
                    x="682"
                    y="369"
                    textAnchor="middle"
                    fill="#172033"
                    fillOpacity="0.7"
                    fontSize="11"
                    fontWeight="700"
                  >
                    CHURCHGATE STN
                  </text>

                  {/* Street Labels */}
                  <text
                    x="375"
                    y="302"
                    fill="#5B6476"
                    fontSize="11"
                    fontWeight="700"
                  >
                    A ROAD
                  </text>
                  <text
                    x="415"
                    y="406"
                    fill="#5B6476"
                    fontSize="11"
                    fontWeight="700"
                  >
                    VEER NARIMAN RD
                  </text>

                  {/* Walking Radii around Jai Hind College (320, 322) */}
                  <circle
                    cx="320"
                    cy="322"
                    r="115"
                    fill="#315EFB"
                    fillOpacity="0.06"
                    stroke="#315EFB"
                    strokeOpacity="0.3"
                    strokeDasharray="6 6"
                    strokeWidth="1.5"
                  />
                  <circle
                    cx="320"
                    cy="322"
                    r="230"
                    fill="none"
                    stroke="#172033"
                    strokeOpacity="0.16"
                    strokeDasharray="6 6"
                    strokeWidth="1.5"
                  />
                  <text
                    x="320"
                    y="198"
                    textAnchor="middle"
                    fill="#315EFB"
                    fontSize="10"
                    fontWeight="700"
                  >
                    3 MIN WALK
                  </text>
                  <text
                    x="320"
                    y="84"
                    textAnchor="middle"
                    fill="#5B6476"
                    fontSize="10"
                    fontWeight="700"
                  >
                    6 MIN WALK
                  </text>
                </svg>

                {/* Jai Hind College Anchor Pin */}
                <div
                  style={{ left: '30%', top: '49%' }}
                  className="pointer-events-none absolute -translate-x-1/2 -translate-y-1/2 z-10"
                >
                  <div className="flex flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-2xl border-2 border-[#D8F36A] bg-[#172033] text-xs font-bold text-white shadow-xl">
                      JH
                    </div>
                    <span className="mt-1 whitespace-nowrap rounded-full bg-[#172033] px-2.5 py-0.5 text-[10px] font-bold text-[#D8F36A] shadow-sm">
                      Jai Hind College
                    </span>
                  </div>
                </div>

                {/* Seed & Venue Location Pins */}
                {visiblePlaces.map((place) => {
                  const isSelected = activePlace?.id === place.id;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => setSelectedPlaceId(place.id)}
                      style={{
                        left: `${place.coordinates.mapX}%`,
                        top: `${place.coordinates.mapY}%`,
                      }}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 transition-all ${
                        isSelected ? 'z-20 scale-110' : 'z-10 hover:scale-105'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold shadow-md transition ${
                          isSelected
                            ? 'border-[#172033] bg-[#315EFB] text-white ring-4 ring-[#D8F36A]'
                            : 'border-[#172033]/15 bg-white/95 text-[#172033] hover:border-[#315EFB]'
                        }`}
                      >
                        <MapPin
                          className={`h-3 w-3 shrink-0 ${
                            isSelected ? 'text-[#D8F36A]' : 'text-[#315EFB]'
                          }`}
                        />
                        <span className="whitespace-nowrap">{place.name}</span>
                        <span
                          className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                            isSelected
                              ? 'bg-[#D8F36A] text-[#172033]'
                              : 'bg-[#F7F6F2] text-[#5B6476]'
                          }`}
                        >
                          {place.approxSpendValue === 0
                            ? 'Free'
                            : place.approxSpendLabel}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Selected Place Panel + Quick Pin Rail */}
          <div className="flex flex-col gap-4 lg:col-span-4">
            {activePlace ? (
              <div className="overflow-hidden rounded-3xl border border-[#172033]/10 bg-white shadow-sm">
                <div className="relative h-44 w-full">
                  <img
                    src={activePlace.image}
                    alt={activePlace.name}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute left-3 top-3 flex gap-1.5">
                    <span className="rounded-full bg-white/95 px-3 py-1 text-xs font-bold text-[#172033]">
                      {activePlace.category}
                    </span>
                    <span className="rounded-full bg-[#D8F36A] px-2.5 py-1 text-xs font-bold text-[#172033]">
                      {activePlace.approxSpendLabel}
                    </span>
                  </div>
                </div>

                <div className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#172033]">
                        {activePlace.name}
                      </h2>
                      <p className="text-xs font-medium text-[#5B6476]">
                        {activePlace.locationArea} · {activePlace.walkMinutes} min
                        walk
                      </p>
                    </div>
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#F7F6F2] px-2.5 py-1 text-xs font-bold text-[#172033]">
                      <Star className="h-3.5 w-3.5 fill-[#315EFB] text-[#315EFB]" />
                      {activePlace.rating.toFixed(1)}
                    </span>
                  </div>

                  <p className="mt-3 text-sm text-[#5B6476]">
                    {activePlace.description}
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {activePlace.highlights.map((h) => (
                      <span
                        key={h}
                        className="rounded-full bg-[#F7F6F2] px-2.5 py-1 text-[11px] font-semibold text-[#172033]"
                      >
                        {h}
                      </span>
                    ))}
                  </div>

                  <div className="mt-5 flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => openPlaceModal(activePlace.id)}
                      className="flex-1 rounded-full bg-[#172033] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#315EFB]"
                    >
                      View details
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        openCreatePlanModal({
                          id: activePlace.id,
                          name: activePlace.name,
                          area: activePlace.locationArea,
                        })
                      }
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#234CE0]"
                    >
                      <CalendarPlus className="h-3.5 w-3.5" />
                      Plan here
                    </button>
                    <button
                      type="button"
                      aria-label="Save place"
                      onClick={() => toggleSavePlace(activePlace.id)}
                      className={`rounded-full border p-2.5 transition ${
                        currentUser.savedPlaceIds.includes(activePlace.id)
                          ? 'border-[#315EFB] bg-[#315EFB]/10 text-[#315EFB]'
                          : 'border-[#172033]/15 text-[#172033]'
                      }`}
                    >
                      <Bookmark
                        className={`h-4 w-4 ${
                          currentUser.savedPlaceIds.includes(activePlace.id)
                            ? 'fill-current'
                            : ''
                        }`}
                      />
                    </button>
                  </div>
                </div>
              </div>
            ) : (
              <div className="rounded-3xl border border-[#172033]/10 bg-white p-6 text-center text-sm text-[#5B6476]">
                No venues match that filter on the map.
              </div>
            )}

            {/* Quick Location Jump List */}
            <div className="rounded-3xl border border-[#172033]/10 bg-white p-4">
              <p className="px-2 text-xs font-bold uppercase tracking-wider text-[#5B6476]">
                Churchgate spots ({visiblePlaces.length})
              </p>
              <div className="mt-2 max-h-56 space-y-1 overflow-y-auto pr-1">
                {visiblePlaces.map((place) => {
                  const selected = activePlace?.id === place.id;
                  return (
                    <button
                      key={place.id}
                      type="button"
                      onClick={() => setSelectedPlaceId(place.id)}
                      className={`flex w-full items-center justify-between rounded-2xl px-3 py-2 text-left text-xs transition ${
                        selected
                          ? 'bg-[#172033] text-white'
                          : 'text-[#172033] hover:bg-[#F7F6F2]'
                      }`}
                    >
                      <span className="font-semibold">{place.name}</span>
                      <span
                        className={`text-[11px] ${
                          selected ? 'text-[#D8F36A]' : 'text-[#5B6476]'
                        }`}
                      >
                        {place.walkMinutes}m · {place.approxSpendLabel}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      ) : (
        /* LIST VIEW */
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
          {visiblePlaces.map((place) => (
            <PlaceCard key={place.id} place={place} />
          ))}
        </div>
      )}

      <DataNotice compact />
    </div>
  );
}
