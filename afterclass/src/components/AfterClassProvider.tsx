'use client';

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from 'react';
import type {
  CampusEvent,
  CurrentUserProfile,
  DirectMessage,
  Place,
  Plan,
  PlanCategory,
  PublicPeerView,
} from '@/lib/types';
import { PlaceDetailModal } from './PlaceDetailModal';
import { CreatePlanModal } from './CreatePlanModal';
import { ReportModal } from './ReportModal';

export interface BootstrapPayload {
  currentUser: CurrentUserProfile;
  places: Place[];
  plans: Plan[];
  events: CampusEvent[];
  peers: PublicPeerView[];
  messages: DirectMessage[];
  reportsCount: number;
  blockedPeers: { id: string; displayName: string; college: string }[];
}

export interface ReportTarget {
  targetType: 'person' | 'plan' | 'place';
  targetId: string;
  targetLabel: string;
}

interface AfterClassContextValue extends BootstrapPayload {
  toastMessage: string | null;
  showToast: (msg: string) => void;
  toggleSavePlace: (placeId: string) => Promise<void>;
  toggleEventRsvp: (eventId: string) => Promise<void>;
  togglePlanRsvp: (planId: string) => Promise<void>;
  createPlan: (input: {
    title: string;
    category: PlanCategory;
    venueId?: string;
    venueName: string;
    venueArea: string;
    dateLabel: string;
    timeWindow: string;
    maxGroupSize: number;
    description: string;
    tags?: string[];
  }) => Promise<Plan | null>;
  connectionAction: (
    peerId: string,
    action: 'request' | 'accept' | 'decline' | 'cancel'
  ) => Promise<void>;
  sendMessage: (peerId: string, body: string) => Promise<boolean>;
  updateProfile: (
    patch: Partial<
      Pick<
        CurrentUserProfile,
        | 'displayName'
        | 'college'
        | 'academicYear'
        | 'interests'
        | 'hobbies'
        | 'societies'
        | 'bio'
        | 'privacy'
      >
    >
  ) => Promise<void>;
  blockUser: (peerId: string, displayName?: string) => Promise<void>;
  unblockUser: (peerId: string) => Promise<void>;
  submitReport: (input: {
    targetType: 'person' | 'plan' | 'place';
    targetId: string;
    targetLabel: string;
    reason: string;
    details: string;
    alsoBlock?: boolean;
  }) => Promise<void>;
  openPlaceModal: (placeId: string) => void;
  openCreatePlanModal: (prefillVenue?: { id?: string; name: string; area: string }) => void;
  openReportModal: (target: ReportTarget) => void;
}

const AfterClassContext = createContext<AfterClassContextValue | null>(null);

export function AfterClassProvider({
  initialData,
  children,
}: {
  initialData: BootstrapPayload;
  children: React.ReactNode;
}) {
  const [state, setState] = useState<BootstrapPayload>(initialData);
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [selectedPlaceId, setSelectedPlaceId] = useState<string | null>(null);
  const [createPlanOpen, setCreatePlanOpen] = useState(false);
  const [prefillVenue, setPrefillVenue] = useState<{
    id?: string;
    name: string;
    area: string;
  } | null>(null);
  const [reportTarget, setReportTarget] = useState<ReportTarget | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((curr) => (curr === msg ? null : curr));
    }, 3200);
  }, []);

  const refreshAll = useCallback(async () => {
    const res = await fetch('/api/bootstrap', { cache: 'no-store' });
    if (res.ok) {
      const next = (await res.json()) as BootstrapPayload;
      setState(next);
    }
  }, []);

  useEffect(() => {
    let ignore = false;
    fetch('/api/bootstrap', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((next: BootstrapPayload | null) => {
        if (!ignore && next) {
          setState(next);
        }
      })
      .catch(() => {});
    return () => {
      ignore = true;
    };
  }, []);

  const toggleSavePlace = useCallback(
    async (placeId: string) => {
      const res = await fetch(`/api/places/${placeId}/save`, { method: 'POST' });
      if (!res.ok) {
        showToast('Could not update saved place.');
        return;
      }
      const data = (await res.json()) as {
        savedPlaceIds: string[];
        saved: boolean;
      };
      setState((prev) => ({
        ...prev,
        currentUser: {
          ...prev.currentUser,
          savedPlaceIds: data.savedPlaceIds,
        },
      }));
      showToast(data.saved ? 'Saved to your places' : 'Removed from saved places');
    },
    [showToast]
  );

  const toggleEventRsvp = useCallback(
    async (eventId: string) => {
      const res = await fetch(`/api/events/${eventId}/rsvp`, { method: 'POST' });
      if (!res.ok) {
        showToast('Could not update event RSVP.');
        return;
      }
      const data = (await res.json()) as {
        rsvpedEventIds: string[];
        event: CampusEvent;
      };
      setState((prev) => ({
        ...prev,
        currentUser: {
          ...prev.currentUser,
          rsvpedEventIds: data.rsvpedEventIds,
        },
        events: prev.events.map((e) => (e.id === eventId ? data.event : e)),
      }));
      const joined = data.rsvpedEventIds.includes(eventId);
      showToast(joined ? 'RSVP confirmed for campus event' : 'RSVP cancelled');
    },
    [showToast]
  );

  const togglePlanRsvp = useCallback(
    async (planId: string) => {
      const res = await fetch(`/api/plans/${planId}/rsvp`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? 'Could not update plan RSVP.');
        return;
      }
      const updatedPlan = data.plan as Plan;
      setState((prev) => ({
        ...prev,
        plans: prev.plans.map((p) => (p.id === planId ? updatedPlan : p)),
      }));
      const joined = updatedPlan.attendeeIds.includes(state.currentUser.id);
      showToast(joined ? "You're on the plan! See you there." : 'Left this plan');
    },
    [showToast, state.currentUser.id]
  );

  const createPlan = useCallback(
    async (input: {
      title: string;
      category: PlanCategory;
      venueId?: string;
      venueName: string;
      venueArea: string;
      dateLabel: string;
      timeWindow: string;
      maxGroupSize: number;
      description: string;
      tags?: string[];
    }) => {
      const res = await fetch('/api/plans', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? 'Could not create plan.');
        return null;
      }
      const created = data.plan as Plan;
      setState((prev) => ({
        ...prev,
        plans: [created, ...prev.plans],
      }));
      showToast('Plan published to Churchgate feed!');
      return created;
    },
    [showToast]
  );

  const connectionAction = useCallback(
    async (
      peerId: string,
      action: 'request' | 'accept' | 'decline' | 'cancel'
    ) => {
      const res = await fetch('/api/connections', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ peerId, action }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? 'Could not update connection.');
        return;
      }
      setState((prev) => ({
        ...prev,
        peers: data.peers as PublicPeerView[],
      }));
      const labels: Record<typeof action, string> = {
        request: 'Connection request sent',
        accept: 'Connection accepted — messaging unlocked!',
        decline: 'Connection request declined',
        cancel: 'Request withdrawn',
      };
      showToast(labels[action]);
    },
    [showToast]
  );

  const sendMessage = useCallback(
    async (peerId: string, body: string) => {
      const res = await fetch('/api/messages', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ peerId, body }),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? 'Could not send message.');
        return false;
      }
      setState((prev) => ({
        ...prev,
        messages: [...prev.messages, data.message as DirectMessage],
      }));
      return true;
    },
    [showToast]
  );

  const updateProfile = useCallback(
    async (
      patch: Partial<
        Pick<
          CurrentUserProfile,
          | 'displayName'
          | 'college'
          | 'academicYear'
          | 'interests'
          | 'hobbies'
          | 'societies'
          | 'bio'
          | 'privacy'
        >
      >
    ) => {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(patch),
      });
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error ?? 'Could not update profile.');
        return;
      }
      setState((prev) => ({
        ...prev,
        currentUser: data.currentUser as CurrentUserProfile,
      }));
      await refreshAll();
      showToast('Profile & privacy settings saved');
    },
    [refreshAll, showToast]
  );

  const blockUser = useCallback(
    async (peerId: string, displayName?: string) => {
      const res = await fetch('/api/safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'block', targetId: peerId }),
      });
      if (res.ok) {
        const next = (await res.json()) as BootstrapPayload;
        setState(next);
        showToast(
          displayName
            ? `Blocked ${displayName}. Profile and messages hidden.`
            : 'User blocked.'
        );
      }
    },
    [showToast]
  );

  const unblockUser = useCallback(
    async (peerId: string) => {
      const res = await fetch('/api/safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'unblock', targetId: peerId }),
      });
      if (res.ok) {
        const next = (await res.json()) as BootstrapPayload;
        setState(next);
        showToast('User unblocked.');
      }
    },
    [showToast]
  );

  const submitReport = useCallback(
    async (input: {
      targetType: 'person' | 'plan' | 'place';
      targetId: string;
      targetLabel: string;
      reason: string;
      details: string;
      alsoBlock?: boolean;
    }) => {
      const res = await fetch('/api/safety', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'report',
          targetType: input.targetType,
          targetId: input.targetId,
          targetLabel: input.targetLabel,
          reason: input.reason,
          details: input.details,
        }),
      });
      if (!res.ok) {
        showToast('Failed to submit report.');
        return;
      }
      let next = (await res.json()) as BootstrapPayload;
      if (input.alsoBlock && input.targetType === 'person') {
        const blockRes = await fetch('/api/safety', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action: 'block', targetId: input.targetId }),
        });
        if (blockRes.ok) {
          next = (await blockRes.json()) as BootstrapPayload;
        }
      }
      setState(next);
      showToast('Report submitted to Campus Safety & Moderation.');
    },
    [showToast]
  );

  const selectedPlace =
    state.places.find((p) => p.id === selectedPlaceId) ?? null;

  return (
    <AfterClassContext.Provider
      value={{
        ...state,
        toastMessage,
        showToast,
        toggleSavePlace,
        toggleEventRsvp,
        togglePlanRsvp,
        createPlan,
        connectionAction,
        sendMessage,
        updateProfile,
        blockUser,
        unblockUser,
        submitReport,
        openPlaceModal: (id) => setSelectedPlaceId(id),
        openCreatePlanModal: (venue) => {
          setPrefillVenue(venue ?? null);
          setCreatePlanOpen(true);
        },
        openReportModal: (target) => setReportTarget(target),
      }}
    >
      {children}

      {selectedPlace && (
        <PlaceDetailModal
          place={selectedPlace}
          onClose={() => setSelectedPlaceId(null)}
        />
      )}

      {createPlanOpen && (
        <CreatePlanModal
          prefillVenue={prefillVenue}
          onClose={() => {
            setCreatePlanOpen(false);
            setPrefillVenue(null);
          }}
        />
      )}

      {reportTarget && (
        <ReportModal
          target={reportTarget}
          onClose={() => setReportTarget(null)}
        />
      )}

      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex items-center gap-2.5 rounded-full bg-[#172033] text-white px-5 py-3 text-sm font-medium shadow-2xl border border-white/15"
        >
          <span className="h-2.5 w-2.5 rounded-full bg-[#D8F36A]" />
          <span>{toastMessage}</span>
        </div>
      )}
    </AfterClassContext.Provider>
  );
}

export function useAfterClass() {
  const ctx = useContext(AfterClassContext);
  if (!ctx) {
    throw new Error('useAfterClass must be used inside AfterClassProvider');
  }
  return ctx;
}
