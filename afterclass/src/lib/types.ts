export type DataProvenance = 'verified_campus' | 'curated_local' | 'sample_demo';

export type BudgetTier = 'free' | 'under_100' | '100_250' | '250_500';

export type PlaceCategory =
  | 'Cafés'
  | 'Street food'
  | 'Restaurants'
  | 'Desserts'
  | 'Outdoor hangouts';

export type PlaceVibe =
  | 'Study-friendly'
  | 'Outdoor hangouts'
  | 'Group-friendly';

export interface StudentReview {
  id: string;
  authorName: string;
  authorCollege: string;
  rating: number;
  text: string;
  helpfulTag: string;
  createdAt: string;
  isSampleDemo: boolean;
}

export interface Place {
  id: string;
  slug: string;
  name: string;
  category: PlaceCategory;
  vibes: PlaceVibe[];
  budgetTier: BudgetTier;
  approxSpendLabel: string;
  approxSpendValue: number;
  locationArea: string;
  walkMinutes: number;
  coordinates: {
    lat: number;
    lng: number;
    /** Normalized map position (0-100) centered on Jai Hind College */
    mapX: number;
    mapY: number;
  };
  image: string;
  shortTagline: string;
  description: string;
  highlights: string[];
  bestTimeAfterClass: string;
  rating: number;
  reviewCount: number;
  reviews: StudentReview[];
  isTrending?: boolean;
  isBudgetFriendly?: boolean;
  isPopularHangout?: boolean;
  isSeedLocation?: boolean;
  provenance: {
    placeLabel: string;
    reviewsLabel: string;
    isSampleDemoReviews: boolean;
  };
}

export type PlanCategory =
  | 'Coffee after lectures'
  | 'Group study'
  | 'Sports sessions'
  | 'Society meetups'
  | 'Group outings';

export interface Plan {
  id: string;
  title: string;
  category: PlanCategory;
  venueId?: string;
  venueName: string;
  venueArea: string;
  isPublicVenue: true;
  dateLabel: string;
  timeWindow: string;
  maxGroupSize: number;
  attendeeIds: string[];
  attendeeNames: string[];
  hostId: string;
  hostName: string;
  hostCollege: string;
  hostVerified: boolean;
  description: string;
  tags: string[];
  isRecommended?: boolean;
  isSampleDemo: boolean;
}

export interface CampusEvent {
  id: string;
  title: string;
  society: string;
  college: string;
  venue: string;
  dateLabel: string;
  timeWindow: string;
  category: string;
  description: string;
  attendeeCount: number;
  image: string;
  isSampleDemo: boolean;
}

export interface StudentPeer {
  id: string;
  displayName: string;
  initials: string;
  avatarTone: string;
  college: string;
  academicYear: string;
  isCampusVerified: boolean;
  verificationBadge: string;
  isDiscoverable: boolean;
  interests: string[];
  hobbies: string[];
  societies: string[];
  bio: string;
  isSampleDemo: boolean;
}

export type ConnectionStatus =
  | 'none'
  | 'pending_outgoing'
  | 'pending_incoming'
  | 'connected';

export interface PublicPeerView extends StudentPeer {
  mutualConnectionCount: number;
  mutualConnectionNames: string[];
  connectionStatus: ConnectionStatus;
  connectionId?: string;
}

export interface ConnectionRecord {
  id: string;
  fromUserId: string;
  toUserId: string;
  status: 'pending' | 'accepted' | 'declined';
  createdAt: string;
}

export interface DirectMessage {
  id: string;
  connectionId: string;
  senderId: string;
  recipientId: string;
  body: string;
  createdAt: string;
}

export interface ModerationReport {
  id: string;
  reporterId: string;
  targetType: 'person' | 'plan' | 'place';
  targetId: string;
  targetLabel: string;
  reason: string;
  details: string;
  createdAt: string;
  status: 'submitted';
}

export interface CurrentUserProfile {
  id: string;
  displayName: string;
  initials: string;
  college: string;
  academicYear: string;
  isCampusVerified: boolean;
  verificationBadge: string;
  interests: string[];
  hobbies: string[];
  societies: string[];
  bio: string;
  privacy: {
    /** Profiles must be private by default */
    isDiscoverable: boolean;
    showMutualConnections: boolean;
    allowPlanInvitesFromConnections: boolean;
  };
  savedPlaceIds: string[];
  rsvpedEventIds: string[];
  blockedUserIds: string[];
}

export interface AfterClassDatabase {
  currentUser: CurrentUserProfile;
  places: Place[];
  plans: Plan[];
  events: CampusEvent[];
  peers: StudentPeer[];
  connections: ConnectionRecord[];
  messages: DirectMessage[];
  reports: ModerationReport[];
}
