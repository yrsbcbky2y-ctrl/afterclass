'use client';

import React, { useMemo, useState } from 'react';
import Link from 'next/link';
import {
  Ban,
  Check,
  Eye,
  EyeOff,
  Flag,
  Lock,
  MessageSquare,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import { useAfterClass } from '@/components/AfterClassProvider';
import { DataNotice } from '@/components/Footer';
import { AVAILABLE_INTERESTS } from '@/lib/seed';
import type { PublicPeerView } from '@/lib/types';

export default function PeoplePage() {
  const {
    currentUser,
    peers,
    messages,
    connectionAction,
    sendMessage,
    updateProfile,
    blockUser,
    openReportModal,
  } = useAfterClass();

  const [query, setQuery] = useState('');
  const [selectedInterest, setSelectedInterest] = useState<string>('All');
  const [selectedCollege, setSelectedCollege] = useState<string>('All');
  const [selectedYear, setSelectedYear] = useState<string>('All');
  const [chatPeerId, setChatPeerId] = useState<string | null>(null);
  const [draftMsg, setDraftMsg] = useState('');

  const incomingRequests = peers.filter(
    (p) => p.connectionStatus === 'pending_incoming'
  );
  const connectedPeers = peers.filter(
    (p) => p.connectionStatus === 'connected'
  );

  const filteredPeers = useMemo(() => {
    return peers.filter((peer) => {
      if (selectedCollege !== 'All' && peer.college !== selectedCollege) {
        return false;
      }
      if (selectedYear !== 'All' && !peer.academicYear.startsWith(selectedYear)) {
        return false;
      }
      if (selectedInterest === 'Shared with me') {
        const hasOverlap = peer.interests.some((i) =>
          currentUser.interests.includes(i)
        );
        if (!hasOverlap) return false;
      } else if (
        selectedInterest !== 'All' &&
        !peer.interests.includes(selectedInterest)
      ) {
        return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const hay = [
          peer.displayName,
          peer.college,
          peer.academicYear,
          peer.bio,
          ...peer.interests,
          ...peer.hobbies,
          ...peer.societies,
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    peers,
    selectedCollege,
    selectedYear,
    selectedInterest,
    query,
    currentUser.interests,
  ]);

  const activeChatPeer: PublicPeerView | null =
    peers.find(
      (p) => p.id === chatPeerId && p.connectionStatus === 'connected'
    ) ?? null;

  const activeMessages = activeChatPeer
    ? messages.filter(
        (m) =>
          (m.senderId === currentUser.id &&
            m.recipientId === activeChatPeer.id) ||
          (m.senderId === activeChatPeer.id &&
            m.recipientId === currentUser.id)
      )
    : [];

  async function handleSendMessage(e: React.FormEvent) {
    e.preventDefault();
    if (!activeChatPeer || !draftMsg.trim()) return;
    const ok = await sendMessage(activeChatPeer.id, draftMsg.trim());
    if (ok) setDraftMsg('');
  }

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#315EFB]/10 px-3 py-1 text-xs font-bold text-[#315EFB]">
            <ShieldCheck className="h-3.5 w-3.5" />
            Verified Campus Community · Interest & Study Discovery
          </span>
          <h1 className="mt-2 font-display text-3xl font-bold text-[#172033] sm:text-4xl">
            Find your campus crowd
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#5B6476]">
            Connect with verified students around Jai Hind & Churchgate through
            shared interests, clubs, and hobbies. No emails, no live locations,
            and no dating—strictly campus community.
          </p>
        </div>

        <Link
          href="/profile"
          className="inline-flex items-center gap-2 self-start rounded-full border border-[#172033]/15 bg-white px-5 py-2.5 text-sm font-semibold text-[#172033] transition hover:border-[#315EFB]"
        >
          <span>Edit My Profile</span>
        </Link>
      </div>

      {/* Privacy Default & Opt-In Banner */}
      <div
        className={`rounded-3xl border p-5 sm:p-6 ${
          currentUser.privacy.isDiscoverable
            ? 'border-[#315EFB]/25 bg-white'
            : 'border-[#172033]/15 bg-[#172033] text-white'
        }`}
      >
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
          <div className="flex items-start gap-3.5">
            <div
              className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl ${
                currentUser.privacy.isDiscoverable
                  ? 'bg-[#D8F36A] text-[#172033]'
                  : 'bg-white/10 text-[#D8F36A]'
              }`}
            >
              {currentUser.privacy.isDiscoverable ? (
                <Eye className="h-5 w-5" />
              ) : (
                <EyeOff className="h-5 w-5" />
              )}
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="font-display text-base font-bold">
                  {currentUser.privacy.isDiscoverable
                    ? 'You are opted in to campus discovery'
                    : 'Your profile is private by default'}
                </h2>
                <span
                  className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold ${
                    currentUser.privacy.isDiscoverable
                      ? 'bg-[#315EFB]/10 text-[#315EFB]'
                      : 'bg-[#D8F36A] text-[#172033]'
                  }`}
                >
                  {currentUser.verificationBadge}
                </span>
              </div>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  currentUser.privacy.isDiscoverable
                    ? 'text-[#5B6476]'
                    : 'text-white/75'
                }`}
              >
                {currentUser.privacy.isDiscoverable
                  ? 'Verified peers can see your display name, college, year, interests, societies, and bio—never your email or personal schedule. Messaging only opens after mutual acceptance.'
                  : 'On AfterClass, student profiles are hidden by default. You can browse opt-in campus peers below or opt in whenever you want to appear in discovery.'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              updateProfile({
                privacy: {
                  ...currentUser.privacy,
                  isDiscoverable: !currentUser.privacy.isDiscoverable,
                },
              })
            }
            className={`shrink-0 rounded-full px-5 py-2.5 text-xs font-bold transition ${
              currentUser.privacy.isDiscoverable
                ? 'border border-[#172033]/15 bg-[#F7F6F2] text-[#172033] hover:bg-[#172033] hover:text-white'
                : 'bg-[#D8F36A] text-[#172033] hover:bg-white'
            }`}
          >
            {currentUser.privacy.isDiscoverable
              ? 'Switch back to Private'
              : 'Opt in to Discovery'}
          </button>
        </div>
      </div>

      {/* Incoming Connection Requests & Quick Messages Bar */}
      {(incomingRequests.length > 0 || connectedPeers.length > 0) && (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          {incomingRequests.length > 0 && (
            <div className="rounded-3xl border border-[#315EFB]/25 bg-white p-5">
              <p className="text-xs font-bold uppercase tracking-wider text-[#315EFB]">
                Pending Connection Requests ({incomingRequests.length})
              </p>
              <div className="mt-3 space-y-2.5">
                {incomingRequests.map((peer) => (
                  <div
                    key={peer.id}
                    className="flex flex-wrap items-center justify-between gap-3 rounded-2xl bg-[#F7F6F2] p-3"
                  >
                    <div>
                      <p className="text-sm font-bold text-[#172033]">
                        {peer.displayName}
                      </p>
                      <p className="text-xs text-[#5B6476]">
                        {peer.college} · {peer.academicYear}
                        {peer.mutualConnectionCount > 0 &&
                          ` · ${peer.mutualConnectionCount} mutual`}
                      </p>
                    </div>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => connectionAction(peer.id, 'accept')}
                        className="inline-flex items-center gap-1 rounded-full bg-[#315EFB] px-3.5 py-1.5 text-xs font-semibold text-white"
                      >
                        <Check className="h-3.5 w-3.5" />
                        Accept
                      </button>
                      <button
                        type="button"
                        onClick={() => connectionAction(peer.id, 'decline')}
                        className="rounded-full border border-[#172033]/15 bg-white px-3 py-1.5 text-xs font-semibold text-[#5B6476]"
                      >
                        Decline
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {connectedPeers.length > 0 && (
            <div className="rounded-3xl border border-[#172033]/10 bg-white p-5">
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold uppercase tracking-wider text-[#172033]">
                  Mutual Connections ({connectedPeers.length})
                </p>
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#315EFB]">
                  <MessageSquare className="h-3.5 w-3.5" />
                  Messaging unlocked
                </span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                {connectedPeers.map((peer) => (
                  <button
                    key={peer.id}
                    type="button"
                    onClick={() => setChatPeerId(peer.id)}
                    className="inline-flex items-center gap-2 rounded-full border border-[#172033]/12 bg-[#F7F6F2] py-1.5 pl-2 pr-3.5 text-xs font-semibold text-[#172033] transition hover:border-[#315EFB] hover:bg-white"
                  >
                    <span
                      className="flex h-6 w-6 items-center justify-center rounded-full text-[10px] font-bold text-white"
                      style={{ backgroundColor: peer.avatarTone }}
                    >
                      {peer.initials}
                    </span>
                    <span>{peer.displayName}</span>
                    <MessageSquare className="h-3.5 w-3.5 text-[#315EFB]" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Search & Filters */}
      <div className="rounded-3xl border border-[#172033]/10 bg-white p-5 shadow-xs">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-12">
          <div className="flex items-center gap-3 rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-4 py-2.5 md:col-span-6">
            <Search className="h-4 w-4 text-[#315EFB]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search by interest, society (E-Cell, Lit), hobby, or name..."
              className="w-full bg-transparent text-sm text-[#172033] placeholder:text-[#5B6476] focus:outline-none"
            />
          </div>

          <select
            aria-label="Filter by college"
            value={selectedCollege}
            onChange={(e) => setSelectedCollege(e.target.value)}
            className="rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-3.5 py-2.5 text-xs font-semibold text-[#172033] md:col-span-3"
          >
            <option value="All">All nearby colleges</option>
            <option value="Jai Hind College">Jai Hind College</option>
            <option value="HR College">HR College</option>
            <option value="KC College">KC College</option>
          </select>

          <select
            aria-label="Filter by academic year"
            value={selectedYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="rounded-2xl border border-[#172033]/12 bg-[#F7F6F2] px-3.5 py-2.5 text-xs font-semibold text-[#172033] md:col-span-3"
          >
            <option value="All">All years (FY / SY / TY)</option>
            <option value="FY">FY (First Year)</option>
            <option value="SY">SY (Second Year)</option>
            <option value="TY">TY (Third Year)</option>
          </select>
        </div>

        {/* Interest Pills */}
        <div className="mt-4 flex items-center gap-2 overflow-x-auto pb-1">
          {['All', 'Shared with me', ...AVAILABLE_INTERESTS].map((interest) => (
            <button
              key={interest}
              type="button"
              onClick={() => setSelectedInterest(interest)}
              className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-semibold transition ${
                selectedInterest === interest
                  ? 'bg-[#172033] text-white'
                  : interest === 'Shared with me'
                  ? 'bg-[#D8F36A] text-[#172033]'
                  : 'bg-[#F7F6F2] text-[#172033] hover:bg-[#315EFB]/15'
              }`}
            >
              {interest}
            </button>
          ))}
        </div>
      </div>

      {/* Peers Grid */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
        {filteredPeers.map((peer) => {
          const sharedInterests = peer.interests.filter((i) =>
            currentUser.interests.includes(i)
          );

          return (
            <article
              key={peer.id}
              className="flex flex-col justify-between rounded-3xl border border-[#172033]/8 bg-white p-5 shadow-[0_10px_30px_-14px_rgba(23,32,51,0.12)]"
            >
              <div>
                {/* Top row: Avatar, Name, Safety menu */}
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3">
                    <div
                      className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-bold text-white"
                      style={{ backgroundColor: peer.avatarTone }}
                    >
                      {peer.initials}
                    </div>
                    <div>
                      <div className="flex items-center gap-1.5">
                        <h3 className="font-display text-base font-bold text-[#172033]">
                          {peer.displayName}
                        </h3>
                        {peer.isCampusVerified && (
                          <ShieldCheck
                            className="h-4 w-4 text-[#315EFB]"
                            aria-label="Campus verified"
                          />
                        )}
                      </div>
                      <p className="text-xs font-medium text-[#5B6476]">
                        {peer.college} · {peer.academicYear}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      title={`Report ${peer.displayName}`}
                      aria-label={`Report ${peer.displayName}`}
                      onClick={() =>
                        openReportModal({
                          targetType: 'person',
                          targetId: peer.id,
                          targetLabel: peer.displayName,
                        })
                      }
                      className="rounded-full p-1.5 text-[#5B6476] hover:bg-[#F7F6F2] hover:text-[#172033]"
                    >
                      <Flag className="h-3.5 w-3.5" />
                    </button>
                    <button
                      type="button"
                      title={`Block ${peer.displayName}`}
                      aria-label={`Block ${peer.displayName}`}
                      onClick={() => blockUser(peer.id, peer.displayName)}
                      className="rounded-full p-1.5 text-[#5B6476] hover:bg-red-50 hover:text-red-600"
                    >
                      <Ban className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>

                {/* Verification & Sample Badges */}
                <div className="mt-3 flex flex-wrap items-center gap-1.5">
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#315EFB]/10 px-2.5 py-0.5 text-[11px] font-semibold text-[#315EFB]">
                    <ShieldCheck className="h-3 w-3" />
                    {peer.verificationBadge}
                  </span>
                  {peer.isSampleDemo && (
                    <span className="rounded-full bg-[#F7F6F2] px-2.5 py-0.5 text-[11px] font-semibold text-[#5B6476]">
                      Sample profile
                    </span>
                  )}
                </div>

                {/* Mutual connections */}
                {peer.mutualConnectionCount > 0 && (
                  <p className="mt-2.5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#172033]">
                    <Users className="h-3.5 w-3.5 text-[#315EFB]" />
                    {peer.mutualConnectionCount} mutual{' '}
                    {peer.mutualConnectionCount === 1
                      ? 'connection'
                      : 'connections'}
                    <span className="font-normal text-[#5B6476]">
                      ({peer.mutualConnectionNames.slice(0, 2).join(', ')})
                    </span>
                  </p>
                )}

                {/* Bio */}
                <p className="mt-3 text-sm leading-relaxed text-[#5B6476]">
                  {peer.bio}
                </p>

                {/* Societies */}
                {peer.societies.length > 0 && (
                  <div className="mt-3">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#5B6476]">
                      Societies
                    </p>
                    <p className="mt-0.5 text-xs font-semibold text-[#172033]">
                      {peer.societies.join(' · ')}
                    </p>
                  </div>
                )}

                {/* Interests & Hobbies */}
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {peer.interests.map((interest) => {
                    const isShared = sharedInterests.includes(interest);
                    return (
                      <span
                        key={interest}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          isShared
                            ? 'bg-[#D8F36A] text-[#172033]'
                            : 'bg-[#F7F6F2] text-[#172033]/80'
                        }`}
                      >
                        {isShared ? `★ ${interest}` : interest}
                      </span>
                    );
                  })}
                  {peer.hobbies.slice(0, 2).map((hobby) => (
                    <span
                      key={hobby}
                      className="rounded-full border border-[#172033]/10 px-2.5 py-1 text-[11px] font-medium text-[#5B6476]"
                    >
                      {hobby}
                    </span>
                  ))}
                </div>
              </div>

              {/* Action Footer */}
              <div className="mt-5 border-t border-[#172033]/8 pt-4">
                {peer.connectionStatus === 'connected' ? (
                  <div className="flex gap-2">
                    <span className="inline-flex items-center gap-1 rounded-full bg-[#D8F36A]/60 px-3.5 py-2 text-xs font-bold text-[#172033]">
                      <UserCheck className="h-3.5 w-3.5" />
                      Connected
                    </span>
                    <button
                      type="button"
                      onClick={() => setChatPeerId(peer.id)}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#315EFB] px-4 py-2 text-xs font-semibold text-white transition hover:bg-[#234CE0]"
                    >
                      <MessageSquare className="h-3.5 w-3.5" />
                      Message
                    </button>
                  </div>
                ) : peer.connectionStatus === 'pending_outgoing' ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5B6476]">
                      <Lock className="h-3.5 w-3.5" />
                      Request sent · Chat unlocks on accept
                    </span>
                    <button
                      type="button"
                      onClick={() => connectionAction(peer.id, 'cancel')}
                      className="rounded-full border border-[#172033]/15 px-3 py-1.5 text-xs font-semibold text-[#172033] hover:bg-[#F7F6F2]"
                    >
                      Withdraw
                    </button>
                  </div>
                ) : peer.connectionStatus === 'pending_incoming' ? (
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => connectionAction(peer.id, 'accept')}
                      className="flex-1 rounded-full bg-[#315EFB] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Accept Request
                    </button>
                    <button
                      type="button"
                      onClick={() => connectionAction(peer.id, 'decline')}
                      className="rounded-full border border-[#172033]/15 px-4 py-2 text-xs font-semibold text-[#5B6476]"
                    >
                      Decline
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => connectionAction(peer.id, 'request')}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full bg-[#172033] px-4 py-2.5 text-xs font-semibold text-white transition hover:bg-[#315EFB]"
                    >
                      <UserPlus className="h-3.5 w-3.5" />
                      <span>Send connection request</span>
                    </button>
                    <span
                      title="Messaging unlocks after mutual connection acceptance"
                      className="inline-flex items-center justify-center rounded-full border border-[#172033]/12 p-2.5 text-[#5B6476]"
                    >
                      <Lock className="h-3.5 w-3.5" />
                    </span>
                  </div>
                )}
              </div>
            </article>
          );
        })}
      </div>

      {/* Mutual-Connection Only Chat Modal */}
      {activeChatPeer && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-[#172033]/55 p-0 backdrop-blur-xs sm:items-center sm:p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Chat with ${activeChatPeer.displayName}`}
          onClick={() => setChatPeerId(null)}
        >
          <div
            className="flex h-[75vh] w-full max-w-md flex-col overflow-hidden rounded-t-3xl bg-white shadow-2xl sm:rounded-3xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between border-b border-[#172033]/10 bg-[#172033] px-5 py-4 text-white">
              <div className="flex items-center gap-3">
                <span
                  className="flex h-9 w-9 items-center justify-center rounded-full text-xs font-bold text-white ring-2 ring-[#D8F36A]"
                  style={{ backgroundColor: activeChatPeer.avatarTone }}
                >
                  {activeChatPeer.initials}
                </span>
                <div>
                  <p className="font-display text-sm font-bold">
                    {activeChatPeer.displayName}
                  </p>
                  <p className="text-[11px] text-[#D8F36A]">
                    Mutual connection · {activeChatPeer.college}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setChatPeerId(null)}
                aria-label="Close chat"
                className="rounded-full bg-white/10 p-1.5 text-white hover:bg-white/20"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2 border-b border-[#172033]/8 bg-[#F7F6F2] px-4 py-2 text-[11px] text-[#5B6476]">
              <Sparkles className="h-3.5 w-3.5 text-[#315EFB]" />
              <span>
                Coordinate public campus plans safely. Private contact info is
                never shared automatically.
              </span>
            </div>

            <div className="flex-1 space-y-3 overflow-y-auto p-4">
              {activeMessages.length === 0 ? (
                <p className="py-10 text-center text-xs text-[#5B6476]">
                  You are mutually connected! Say hello or coordinate a coffee
                  or study session.
                </p>
              ) : (
                activeMessages.map((msg) => {
                  const isMine = msg.senderId === currentUser.id;
                  return (
                    <div
                      key={msg.id}
                      className={`flex flex-col ${
                        isMine ? 'items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`max-w-[82%] rounded-2xl px-4 py-2.5 text-sm ${
                          isMine
                            ? 'bg-[#315EFB] text-white'
                            : 'bg-[#F7F6F2] text-[#172033]'
                        }`}
                      >
                        {msg.body}
                      </div>
                      <span className="mt-1 px-1 text-[10px] text-[#5B6476]">
                        {msg.createdAt}
                      </span>
                    </div>
                  );
                })
              )}
            </div>

            <form
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 border-t border-[#172033]/10 p-3"
            >
              <input
                type="text"
                value={draftMsg}
                onChange={(e) => setDraftMsg(e.target.value)}
                placeholder={`Message ${activeChatPeer.displayName.split(' ')[0]}...`}
                className="flex-1 rounded-full bg-[#F7F6F2] px-4 py-2.5 text-sm text-[#172033] focus:outline-none"
              />
              <button
                type="submit"
                aria-label="Send message"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-[#172033] text-white hover:bg-[#315EFB]"
              >
                <Send className="h-4 w-4" />
              </button>
            </form>
          </div>
        </div>
      )}

      <DataNotice compact />
    </div>
  );
}
