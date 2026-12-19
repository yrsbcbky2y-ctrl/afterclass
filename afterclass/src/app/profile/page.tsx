'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  Bookmark,
  CalendarClock,
  Check,
  Eye,
  EyeOff,
  Lock,
  Plus,
  ShieldCheck,
  UserCheck,
  Users,
} from 'lucide-react';
import { useAfterClass } from '@/components/AfterClassProvider';
import { PlaceCard } from '@/components/PlaceCard';
import { PlanCard } from '@/components/PlanCard';
import {
  AVAILABLE_HOBBIES,
  AVAILABLE_INTERESTS,
  AVAILABLE_SOCIETIES,
} from '@/lib/seed';

export default function ProfilePage() {
  const {
    currentUser,
    places,
    plans,
    peers,
    blockedPeers,
    reportsCount,
    updateProfile,
    connectionAction,
    unblockUser,
    openCreatePlanModal,
  } = useAfterClass();

  const [displayName, setDisplayName] = useState(currentUser.displayName);
  const [college, setCollege] = useState(currentUser.college);
  const [academicYear, setAcademicYear] = useState(currentUser.academicYear);
  const [bio, setBio] = useState(currentUser.bio);
  const [interests, setInterests] = useState<string[]>(currentUser.interests);
  const [hobbies, setHobbies] = useState<string[]>(currentUser.hobbies);
  const [societies, setSocieties] = useState<string[]>(currentUser.societies);
  const [saving, setSaving] = useState(false);

  const savedPlaces = places.filter((p) =>
    currentUser.savedPlaceIds.includes(p.id)
  );
  const myPlans = plans.filter(
    (p) =>
      p.attendeeIds.includes(currentUser.id) || p.hostId === currentUser.id
  );
  const connectedPeers = peers.filter(
    (p) => p.connectionStatus === 'connected'
  );
  const pendingPeers = peers.filter(
    (p) =>
      p.connectionStatus === 'pending_incoming' ||
      p.connectionStatus === 'pending_outgoing'
  );

  function toggleItem(list: string[], setList: (next: string[]) => void, item: string) {
    setList(
      list.includes(item) ? list.filter((i) => i !== item) : [...list, item]
    );
  }

  async function handleSaveProfile(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    await updateProfile({
      displayName,
      college,
      academicYear,
      bio,
      interests,
      hobbies,
      societies,
    });
    setSaving(false);
  }

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Profile Summary */}
      <section className="rounded-[2rem] border border-[#172033]/10 bg-white p-6 shadow-xs sm:p-8">
        <div className="flex flex-col justify-between gap-6 md:flex-row md:items-center">
          <div className="flex items-center gap-4">
            <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-3xl bg-[#172033] font-display text-xl font-bold text-[#D8F36A]">
              {currentUser.initials}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h1 className="font-display text-2xl font-bold text-[#172033] sm:text-3xl">
                  {currentUser.displayName}
                </h1>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#315EFB]/10 px-3 py-1 text-xs font-bold text-[#315EFB]">
                  <ShieldCheck className="h-3.5 w-3.5" />
                  {currentUser.verificationBadge}
                </span>
              </div>
              <p className="mt-1 text-sm text-[#5B6476]">
                {currentUser.college} · {currentUser.academicYear}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs font-bold sm:gap-3">
            <div className="rounded-2xl bg-[#F7F6F2] px-3 py-2.5 text-[#172033] sm:px-4">
              <span className="block text-lg text-[#315EFB]">
                {savedPlaces.length}
              </span>
              Saved places
            </div>
            <div className="rounded-2xl bg-[#F7F6F2] px-3 py-2.5 text-[#172033] sm:px-4">
              <span className="block text-lg text-[#315EFB]">
                {connectedPeers.length}
              </span>
              Connections
            </div>
            <div className="rounded-2xl bg-[#F7F6F2] px-3 py-2.5 text-[#172033] sm:px-4">
              <span className="block text-lg text-[#315EFB]">
                {myPlans.length}
              </span>
              Active plans
            </div>
          </div>
        </div>
      </section>

      {/* Edit Profile & Privacy Controls */}
      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Edit Profile Form */}
        <form
          onSubmit={handleSaveProfile}
          className="space-y-6 rounded-3xl border border-[#172033]/10 bg-white p-6 shadow-xs lg:col-span-7"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-xl font-bold text-[#172033]">
              Edit profile & interests
            </h2>
            <span className="text-xs font-medium text-[#5B6476]">
              Never displays email or schedule
            </span>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-[#172033]">
                Display name
              </label>
              <input
                type="text"
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-[#172033]">
                College
              </label>
              <input
                type="text"
                value={college}
                onChange={(e) => setCollege(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              />
            </div>
            <div className="sm:col-span-1">
              <label className="block text-xs font-bold text-[#172033]">
                Academic year
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                className="mt-1.5 w-full rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-3.5 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Short introduction
            </label>
            <textarea
              rows={3}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="mt-1.5 w-full rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:border-[#315EFB] focus:bg-white focus:outline-none"
            />
          </div>

          {/* Interests Picker */}
          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Interests ({interests.length} selected)
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {AVAILABLE_INTERESTS.map((item) => {
                const active = interests.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(interests, setInterests, item)}
                    className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#315EFB] text-white'
                        : 'bg-[#F7F6F2] text-[#172033] hover:bg-[#D8F36A]/60'
                    }`}
                  >
                    {active && <Check className="h-3 w-3" />}
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Hobbies Picker */}
          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Hobbies
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {AVAILABLE_HOBBIES.map((item) => {
                const active = hobbies.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(hobbies, setHobbies, item)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#D8F36A] text-[#172033]'
                        : 'bg-[#F7F6F2] text-[#5B6476] hover:text-[#172033]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Societies Picker */}
          <div>
            <label className="block text-xs font-bold text-[#172033]">
              Campus societies
            </label>
            <div className="mt-2 flex flex-wrap gap-2">
              {AVAILABLE_SOCIETIES.map((item) => {
                const active = societies.includes(item);
                return (
                  <button
                    key={item}
                    type="button"
                    onClick={() => toggleItem(societies, setSocieties, item)}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                      active
                        ? 'bg-[#172033] text-white'
                        : 'bg-[#F7F6F2] text-[#5B6476] hover:text-[#172033]'
                    }`}
                  >
                    {item}
                  </button>
                );
              })}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#172033] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#315EFB] disabled:opacity-60"
          >
            {saving ? 'Saving changes...' : 'Save Profile'}
          </button>
        </form>

        {/* Privacy & Safety Panel */}
        <div className="space-y-6 lg:col-span-5">
          <div className="rounded-3xl border border-[#172033]/10 bg-white p-6 shadow-xs">
            <div className="flex items-center gap-2.5">
              <Lock className="h-5 w-5 text-[#315EFB]" />
              <h2 className="font-display text-xl font-bold text-[#172033]">
                Privacy & Safety Controls
              </h2>
            </div>

            <div className="mt-5 space-y-4">
              {/* Opt-in Discovery Toggle */}
              <div className="flex items-start justify-between gap-4 rounded-2xl bg-[#F7F6F2] p-4">
                <div className="flex items-start gap-2.5">
                  {currentUser.privacy.isDiscoverable ? (
                    <Eye className="mt-0.5 h-4 w-4 text-[#315EFB]" />
                  ) : (
                    <EyeOff className="mt-0.5 h-4 w-4 text-[#172033]" />
                  )}
                  <div>
                    <p className="text-sm font-bold text-[#172033]">
                      Opt-in campus discovery
                    </p>
                    <p className="text-xs text-[#5B6476]">
                      Private by default. Toggle on so verified peers can find
                      you by shared interests.
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={currentUser.privacy.isDiscoverable}
                  onClick={() =>
                    updateProfile({
                      privacy: {
                        ...currentUser.privacy,
                        isDiscoverable: !currentUser.privacy.isDiscoverable,
                      },
                    })
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    currentUser.privacy.isDiscoverable
                      ? 'bg-[#315EFB]'
                      : 'bg-[#172033]/25'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-xs transition ${
                      currentUser.privacy.isDiscoverable ? 'left-6' : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Mutual connections toggle */}
              <div className="flex items-start justify-between gap-4 rounded-2xl bg-[#F7F6F2] p-4">
                <div>
                  <p className="text-sm font-bold text-[#172033]">
                    Show mutual connections
                  </p>
                  <p className="text-xs text-[#5B6476]">
                    Helps verified students see shared campus friends.
                  </p>
                </div>
                <button
                  type="button"
                  role="switch"
                  aria-checked={currentUser.privacy.showMutualConnections}
                  onClick={() =>
                    updateProfile({
                      privacy: {
                        ...currentUser.privacy,
                        showMutualConnections:
                          !currentUser.privacy.showMutualConnections,
                      },
                    })
                  }
                  className={`relative h-7 w-12 shrink-0 rounded-full transition ${
                    currentUser.privacy.showMutualConnections
                      ? 'bg-[#315EFB]'
                      : 'bg-[#172033]/25'
                  }`}
                >
                  <span
                    className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow-xs transition ${
                      currentUser.privacy.showMutualConnections
                        ? 'left-6'
                        : 'left-1'
                    }`}
                  />
                </button>
              </div>

              {/* Verification assurance */}
              <div className="rounded-2xl border border-[#315EFB]/20 bg-[#315EFB]/5 p-4 text-xs text-[#172033]">
                <p className="flex items-center gap-1.5 font-bold text-[#315EFB]">
                  <ShieldCheck className="h-4 w-4" />
                  College Verification Active (Zero Email Exposure)
                </p>
                <p className="mt-1 text-[#5B6476]">
                  Your Jai Hind College verification token proves campus
                  membership without ever storing or showing your email address,
                  phone number, or class timetable.
                </p>
              </div>
            </div>
          </div>

          {/* Blocked Users & Moderation */}
          <div className="rounded-3xl border border-[#172033]/10 bg-white p-6 shadow-xs">
            <h3 className="font-display text-base font-bold text-[#172033]">
              Safety & Blocked Accounts
            </h3>
            <p className="mt-1 text-xs text-[#5B6476]">
              Safety reports submitted this session: {reportsCount}
            </p>
            {blockedPeers.length === 0 ? (
              <p className="mt-3 rounded-2xl bg-[#F7F6F2] p-3.5 text-xs text-[#5B6476]">
                No blocked accounts. You can block or report any profile from the
                People tab.
              </p>
            ) : (
              <div className="mt-3 space-y-2">
                {blockedPeers.map((bp) => (
                  <div
                    key={bp.id}
                    className="flex items-center justify-between rounded-2xl bg-[#F7F6F2] px-4 py-2.5 text-xs"
                  >
                    <div>
                      <p className="font-bold text-[#172033]">
                        {bp.displayName}
                      </p>
                      <p className="text-[#5B6476]">{bp.college}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => unblockUser(bp.id)}
                      className="rounded-full border border-[#172033]/15 bg-white px-3 py-1 font-semibold text-[#172033] hover:bg-[#D8F36A]"
                    >
                      Unblock
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* CONNECTIONS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#172033]">
            <Users className="h-5 w-5 text-[#315EFB]" />
            Connections & Requests
          </h2>
          <Link
            href="/people"
            className="text-sm font-semibold text-[#315EFB] hover:underline"
          >
            Find more peers →
          </Link>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {connectedPeers.map((peer) => (
            <div
              key={peer.id}
              className="flex items-center justify-between rounded-3xl border border-[#172033]/10 bg-white p-4"
            >
              <div className="flex items-center gap-3">
                <span
                  className="flex h-11 w-11 items-center justify-center rounded-2xl text-xs font-bold text-white"
                  style={{ backgroundColor: peer.avatarTone }}
                >
                  {peer.initials}
                </span>
                <div>
                  <p className="font-display text-sm font-bold text-[#172033]">
                    {peer.displayName}
                  </p>
                  <p className="text-xs text-[#5B6476]">
                    {peer.college} · {peer.academicYear}
                  </p>
                </div>
              </div>
              <Link
                href="/people"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#D8F36A] px-3.5 py-1.5 text-xs font-bold text-[#172033]"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Connected
              </Link>
            </div>
          ))}

          {pendingPeers.map((peer) => (
            <div
              key={peer.id}
              className="flex items-center justify-between rounded-3xl border border-[#315EFB]/20 bg-white p-4"
            >
              <div>
                <p className="font-display text-sm font-bold text-[#172033]">
                  {peer.displayName}
                </p>
                <p className="text-xs text-[#5B6476]">
                  {peer.connectionStatus === 'pending_incoming'
                    ? 'Incoming connection request'
                    : 'Request sent'}
                </p>
              </div>
              {peer.connectionStatus === 'pending_incoming' ? (
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => connectionAction(peer.id, 'accept')}
                    className="rounded-full bg-[#315EFB] px-3.5 py-1.5 text-xs font-semibold text-white"
                  >
                    Accept
                  </button>
                  <button
                    type="button"
                    onClick={() => connectionAction(peer.id, 'decline')}
                    className="rounded-full border border-[#172033]/15 px-3 py-1.5 text-xs font-semibold text-[#5B6476]"
                  >
                    Decline
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => connectionAction(peer.id, 'cancel')}
                  className="rounded-full border border-[#172033]/15 px-3 py-1.5 text-xs font-semibold text-[#5B6476]"
                >
                  Withdraw
                </button>
              )}
            </div>
          ))}
        </div>
      </section>

      {/* SAVED PLACES */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#172033]">
            <Bookmark className="h-5 w-5 text-[#315EFB]" />
            Saved places ({savedPlaces.length})
          </h2>
          <Link
            href="/discover"
            className="text-sm font-semibold text-[#315EFB] hover:underline"
          >
            Discover more →
          </Link>
        </div>

        {savedPlaces.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {savedPlaces.map((place) => (
              <PlaceCard key={place.id} place={place} compact />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#172033]/10 bg-white p-8 text-center text-sm text-[#5B6476]">
            You haven&apos;t saved any Churchgate spots yet. Tap the bookmark
            icon on any café or hangout!
          </div>
        )}
      </section>

      {/* MY PLANS */}
      <section className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="flex items-center gap-2 font-display text-2xl font-bold text-[#172033]">
            <CalendarClock className="h-5 w-5 text-[#315EFB]" />
            My plans ({myPlans.length})
          </h2>
          <button
            type="button"
            onClick={() => openCreatePlanModal()}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB] px-4 py-2 text-xs font-semibold text-white"
          >
            <Plus className="h-3.5 w-3.5" />
            New Plan
          </button>
        </div>

        {myPlans.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
            {myPlans.map((plan) => (
              <PlanCard key={plan.id} plan={plan} />
            ))}
          </div>
        ) : (
          <div className="rounded-3xl border border-[#172033]/10 bg-white p-8 text-center text-sm text-[#5B6476]">
            You haven&apos;t joined or hosted any group plans yet. Browse Plans
            or create one!
          </div>
        )}
      </section>
    </div>
  );
}
