import fs from 'node:fs/promises';
import path from 'node:path';
import { createSeedDatabase } from './seed';
import type {
  AfterClassDatabase,
  ConnectionRecord,
  ConnectionStatus,
  CurrentUserProfile,
  DirectMessage,
  ModerationReport,
  Plan,
  PlanCategory,
  PublicPeerView,
  StudentPeer,
} from './types';

const DATA_DIR = path.join(process.cwd(), '.data');
const DB_PATH = path.join(DATA_DIR, 'afterclass-db.json');

let memoryDb: AfterClassDatabase | null = null;
let writeQueue: Promise<void> = Promise.resolve();

async function loadDatabase(): Promise<AfterClassDatabase> {
  try {
    const raw = await fs.readFile(DB_PATH, 'utf8');
    const parsed = JSON.parse(raw) as AfterClassDatabase;
    memoryDb = parsed;
    return memoryDb;
  } catch {
    if (memoryDb) return memoryDb;
    const seed = createSeedDatabase();
    memoryDb = seed;
    await persistDatabase(seed);
    return seed;
  }
}

async function persistDatabase(db: AfterClassDatabase): Promise<void> {
  memoryDb = db;
  writeQueue = writeQueue.then(async () => {
    try {
      await fs.mkdir(DATA_DIR, { recursive: true });
      await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2), 'utf8');
    } catch {
      // Keep in-memory state if filesystem is read-only
    }
  });
  await writeQueue;
}

function getAcceptedFriendIds(
  connections: ConnectionRecord[],
  userId: string
): Set<string> {
  const friends = new Set<string>();
  for (const conn of connections) {
    if (conn.status !== 'accepted') continue;
    if (conn.fromUserId === userId) friends.add(conn.toUserId);
    if (conn.toUserId === userId) friends.add(conn.fromUserId);
  }
  return friends;
}

function getConnectionBetween(
  connections: ConnectionRecord[],
  userA: string,
  userB: string
): ConnectionRecord | undefined {
  return connections.find(
    (c) =>
      (c.fromUserId === userA && c.toUserId === userB) ||
      (c.fromUserId === userB && c.toUserId === userA)
  );
}

function toPeerDisplayNameMap(db: AfterClassDatabase): Map<string, string> {
  const map = new Map<string, string>();
  map.set(db.currentUser.id, db.currentUser.displayName);
  for (const peer of db.peers) {
    map.set(peer.id, peer.displayName);
  }
  return map;
}

export async function getPublicPeers(filters?: {
  query?: string;
  interest?: string;
  college?: string;
  year?: string;
}): Promise<PublicPeerView[]> {
  const db = await loadDatabase();
  const blocked = new Set(db.currentUser.blockedUserIds);
  const myFriends = getAcceptedFriendIds(db.connections, db.currentUser.id);
  const nameMap = toPeerDisplayNameMap(db);

  const visiblePeers = db.peers
    .filter((peer) => peer.isDiscoverable && !blocked.has(peer.id))
    .map((peer: StudentPeer): PublicPeerView => {
      const peerFriends = getAcceptedFriendIds(db.connections, peer.id);
      const mutualIds: string[] = [];
      for (const id of myFriends) {
        if (id !== peer.id && peerFriends.has(id) && !blocked.has(id)) {
          mutualIds.push(id);
        }
      }

      const conn = getConnectionBetween(db.connections, db.currentUser.id, peer.id);
      let connectionStatus: ConnectionStatus = 'none';
      if (conn) {
        if (conn.status === 'accepted') {
          connectionStatus = 'connected';
        } else if (conn.status === 'pending') {
          connectionStatus =
            conn.fromUserId === db.currentUser.id
              ? 'pending_outgoing'
              : 'pending_incoming';
        }
      }

      return {
        ...peer,
        mutualConnectionCount: db.currentUser.privacy.showMutualConnections
          ? mutualIds.length
          : 0,
        mutualConnectionNames: db.currentUser.privacy.showMutualConnections
          ? mutualIds.map((id) => nameMap.get(id) ?? 'Campus Peer')
          : [],
        connectionStatus,
        connectionId: conn?.id,
      };
    });

  return visiblePeers.filter((peer) => {
    if (filters?.college && filters.college !== 'All' && peer.college !== filters.college) {
      return false;
    }
    if (filters?.year && filters.year !== 'All' && !peer.academicYear.startsWith(filters.year)) {
      return false;
    }
    if (
      filters?.interest &&
      filters.interest !== 'All' &&
      !peer.interests.includes(filters.interest)
    ) {
      return false;
    }
    if (filters?.query && filters.query.trim()) {
      const q = filters.query.trim().toLowerCase();
      const haystack = [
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
      if (!haystack.includes(q)) return false;
    }
    return true;
  });
}

export async function getBootstrapState() {
  const db = await loadDatabase();
  const peers = await getPublicPeers();
  const blocked = new Set(db.currentUser.blockedUserIds);
  const myFriends = getAcceptedFriendIds(db.connections, db.currentUser.id);

  // Only return messages for mutually accepted connections with non-blocked peers
  const allowedMessages = db.messages.filter((msg) => {
    const otherId =
      msg.senderId === db.currentUser.id ? msg.recipientId : msg.senderId;
    return myFriends.has(otherId) && !blocked.has(otherId);
  });

  return {
    currentUser: db.currentUser,
    places: db.places,
    plans: db.plans,
    events: db.events,
    peers,
    messages: allowedMessages,
    reportsCount: db.reports.length,
    blockedPeers: db.peers
      .filter((p) => blocked.has(p.id))
      .map((p) => ({ id: p.id, displayName: p.displayName, college: p.college })),
  };
}

export async function toggleSavedPlace(placeId: string) {
  const db = await loadDatabase();
  const exists = db.places.some((p) => p.id === placeId);
  if (!exists) {
    throw new Error('Place not found');
  }
  const current = new Set(db.currentUser.savedPlaceIds);
  const isSaved = current.has(placeId);
  if (isSaved) {
    current.delete(placeId);
  } else {
    current.add(placeId);
  }
  db.currentUser.savedPlaceIds = Array.from(current);
  await persistDatabase(db);
  return {
    savedPlaceIds: db.currentUser.savedPlaceIds,
    saved: !isSaved,
  };
}

export async function toggleEventRsvp(eventId: string) {
  const db = await loadDatabase();
  const event = db.events.find((e) => e.id === eventId);
  if (!event) {
    throw new Error('Event not found');
  }
  const current = new Set(db.currentUser.rsvpedEventIds);
  const wasRsvped = current.has(eventId);
  if (wasRsvped) {
    current.delete(eventId);
    event.attendeeCount = Math.max(0, event.attendeeCount - 1);
  } else {
    current.add(eventId);
    event.attendeeCount += 1;
  }
  db.currentUser.rsvpedEventIds = Array.from(current);
  await persistDatabase(db);
  return {
    rsvpedEventIds: db.currentUser.rsvpedEventIds,
    event,
  };
}

export async function togglePlanRsvp(planId: string) {
  const db = await loadDatabase();
  const plan = db.plans.find((p) => p.id === planId);
  if (!plan) {
    throw new Error('Plan not found');
  }
  const userId = db.currentUser.id;
  const idx = plan.attendeeIds.indexOf(userId);
  if (idx >= 0) {
    plan.attendeeIds.splice(idx, 1);
    plan.attendeeNames.splice(idx, 1);
  } else {
    if (plan.attendeeIds.length >= plan.maxGroupSize) {
      throw new Error('This plan is already full');
    }
    plan.attendeeIds.push(userId);
    plan.attendeeNames.push(db.currentUser.displayName);
  }
  await persistDatabase(db);
  return { plan };
}

export async function createPlan(input: {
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
}) {
  const db = await loadDatabase();
  const title = input.title.trim();
  const venueName = input.venueName.trim();
  const description = input.description.trim();

  if (!title || !venueName || !description) {
    throw new Error('Title, public meeting venue, and description are required.');
  }
  const maxGroupSize = Math.min(30, Math.max(2, Number(input.maxGroupSize) || 6));

  const newPlan: Plan = {
    id: `plan-${Date.now()}`,
    title,
    category: input.category,
    venueId: input.venueId,
    venueName,
    venueArea: input.venueArea.trim() || 'Churchgate',
    isPublicVenue: true,
    dateLabel: input.dateLabel.trim() || 'Today',
    timeWindow: input.timeWindow.trim() || '3:00 PM – 4:30 PM',
    maxGroupSize,
    attendeeIds: [db.currentUser.id],
    attendeeNames: [db.currentUser.displayName],
    hostId: db.currentUser.id,
    hostName: db.currentUser.displayName,
    hostCollege: db.currentUser.college,
    hostVerified: db.currentUser.isCampusVerified,
    description,
    tags: (input.tags ?? []).slice(0, 4),
    isRecommended: false,
    isSampleDemo: false,
  };

  db.plans.unshift(newPlan);
  await persistDatabase(db);
  return { plan: newPlan };
}

export async function handleConnectionAction(input: {
  peerId: string;
  action: 'request' | 'accept' | 'decline' | 'cancel';
}) {
  const db = await loadDatabase();
  const peer = db.peers.find((p) => p.id === input.peerId);
  if (!peer) {
    throw new Error('Student profile not found');
  }
  if (db.currentUser.blockedUserIds.includes(input.peerId)) {
    throw new Error('Cannot connect with a blocked user');
  }

  const existing = getConnectionBetween(
    db.connections,
    db.currentUser.id,
    input.peerId
  );

  if (input.action === 'request') {
    if (!existing) {
      db.connections.push({
        id: `conn-${Date.now()}`,
        fromUserId: db.currentUser.id,
        toUserId: input.peerId,
        status: 'pending',
        createdAt: new Date().toISOString(),
      });
    } else if (existing.status === 'declined') {
      existing.fromUserId = db.currentUser.id;
      existing.toUserId = input.peerId;
      existing.status = 'pending';
    }
  } else if (input.action === 'accept') {
    if (!existing || existing.toUserId !== db.currentUser.id) {
      throw new Error('No incoming connection request found');
    }
    existing.status = 'accepted';
  } else if (input.action === 'decline' || input.action === 'cancel') {
    if (existing) {
      db.connections = db.connections.filter((c) => c.id !== existing.id);
    }
  }

  await persistDatabase(db);
  return { peers: await getPublicPeers() };
}

export async function sendDirectMessage(input: {
  peerId: string;
  body: string;
}) {
  const db = await loadDatabase();
  const body = input.body.trim();
  if (!body) {
    throw new Error('Message cannot be empty');
  }
  if (db.currentUser.blockedUserIds.includes(input.peerId)) {
    throw new Error('Messaging is unavailable for blocked users.');
  }

  const conn = getConnectionBetween(
    db.connections,
    db.currentUser.id,
    input.peerId
  );
  if (!conn || conn.status !== 'accepted') {
    throw new Error(
      'Messaging is only enabled after a mutual connection is accepted.'
    );
  }

  const now = new Date();
  const formattedTime = now.toLocaleTimeString('en-IN', {
    hour: 'numeric',
    minute: '2-digit',
  });

  const message: DirectMessage = {
    id: `msg-${Date.now()}`,
    connectionId: conn.id,
    senderId: db.currentUser.id,
    recipientId: input.peerId,
    body,
    createdAt: formattedTime,
  };

  db.messages.push(message);
  await persistDatabase(db);
  return { message };
}

export async function updateCurrentUserProfile(
  patch: Partial<
    Pick<
      CurrentUserProfile,
      'displayName' | 'college' | 'academicYear' | 'interests' | 'hobbies' | 'societies' | 'bio' | 'privacy'
    >
  >
) {
  const db = await loadDatabase();
  if (patch.displayName !== undefined) {
    const clean = patch.displayName.trim();
    if (clean) {
      db.currentUser.displayName = clean;
      db.currentUser.initials = clean
        .split(/\s+/)
        .slice(0, 2)
        .map((s) => s[0]?.toUpperCase() ?? '')
        .join('');
    }
  }
  if (patch.college !== undefined) db.currentUser.college = patch.college.trim() || db.currentUser.college;
  if (patch.academicYear !== undefined) db.currentUser.academicYear = patch.academicYear;
  if (patch.interests !== undefined) db.currentUser.interests = patch.interests;
  if (patch.hobbies !== undefined) db.currentUser.hobbies = patch.hobbies;
  if (patch.societies !== undefined) db.currentUser.societies = patch.societies;
  if (patch.bio !== undefined) db.currentUser.bio = patch.bio.slice(0, 280);
  if (patch.privacy !== undefined) {
    db.currentUser.privacy = {
      ...db.currentUser.privacy,
      ...patch.privacy,
    };
  }

  await persistDatabase(db);
  return { currentUser: db.currentUser };
}

export async function handleSafetyAction(input: {
  action: 'block' | 'unblock' | 'report';
  targetType?: 'person' | 'plan' | 'place';
  targetId: string;
  targetLabel?: string;
  reason?: string;
  details?: string;
}) {
  const db = await loadDatabase();

  if (input.action === 'block') {
    if (!db.currentUser.blockedUserIds.includes(input.targetId)) {
      db.currentUser.blockedUserIds.push(input.targetId);
    }
    // Remove any existing connection when blocking
    db.connections = db.connections.filter(
      (c) =>
        !(
          (c.fromUserId === db.currentUser.id && c.toUserId === input.targetId) ||
          (c.toUserId === db.currentUser.id && c.fromUserId === input.targetId)
        )
    );
  } else if (input.action === 'unblock') {
    db.currentUser.blockedUserIds = db.currentUser.blockedUserIds.filter(
      (id) => id !== input.targetId
    );
  } else if (input.action === 'report') {
    const report: ModerationReport = {
      id: `rep-${Date.now()}`,
      reporterId: db.currentUser.id,
      targetType: input.targetType ?? 'person',
      targetId: input.targetId,
      targetLabel: input.targetLabel ?? input.targetId,
      reason: input.reason?.trim() || 'Safety concern',
      details: input.details?.trim() || '',
      createdAt: new Date().toISOString(),
      status: 'submitted',
    };
    db.reports.push(report);
  }

  await persistDatabase(db);
  return {
    ...(await getBootstrapState()),
  };
}
