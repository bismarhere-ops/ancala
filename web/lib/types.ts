export type Difficulty = "easy" | "moderate" | "hard" | "expert";
export type Risk = "low" | "medium" | "high";

export interface Checkpoint {
  position: number;
  name: string;
  km: number;
  elevationM: number | null;
  etaMin: number | null;
  notes: string | null;
}

export type AccessStatus = "open" | "conditional" | "closed";

export interface Coordinates {
  lat: number;
  lng: number;
}

export type AdvisoryType =
  | "fire" | "flood" | "landslide" | "volcanic"
  | "weather" | "earthquake" | "closure" | "other";
export type AdvisorySeverity = "info" | "warning" | "danger";

/** A live, time-bound condition on a trail — fire, flood, closure, etc. */
export interface Advisory {
  id: string;
  type: AdvisoryType;
  severity: AdvisorySeverity;
  headline: string;
  detail: string | null;
  source: string | null;
  effectiveFrom: string | null;
  effectiveUntil: string | null;
  /** Day (YYYY-MM-DD) the advisory was last confirmed to still apply. */
  checkedAt?: string | null;
  trail?: { slug: string };
}

/**
 * Extended data imported from the mountains dataset. Every field is nullable:
 * null means the source recorded "Unknown", which the UI should state
 * explicitly rather than hiding.
 */
export type ReliabilityTier = "high" | "medium" | "low";

export interface MountainProfile {
  accessStatus: AccessStatus;
  dataReliability: string | null;
  dataReliabilityTier: ReliabilityTier | null;
  sourceLastUpdated: string | null;
  elevationM: number | null;
  nearestCity: string | null;
  basecamp: {
    name: string | null;
    access: string | null;
    coordinates: Coordinates | null;
  };
  summitCoordinates: Coordinates | null;
  route: {
    distanceOneWayKm: string | null;
    distanceRoundTripKm: string | null;
    ascentTimeHours: string | null;
    descentTimeHours: string | null;
    numPos: string | null;
    posBreakdown: string | null;
    elevationGainSegments: string | null;
    trailType: string[];
  };
  assessment: {
    difficultyRaw: string | null;
    riskRaw: string | null;
    keyHazards: string[];
    criticalPoints: string | null;
  };
  logistics: {
    distanceFromSurabayaKm: string | null;
    travelTimeFromSurabayaHours: string | null;
    recommendedTransport: string | null;
    registrationMethod: string | null;
    permitRequired: string | null;
    entryFeeIdr: string | null;
  };
  facilities: {
    waterSources: string | null;
    campingArea: string | null;
    emergencyShelter: string | null;
    signalCoverage: string | null;
    toiletWarung: string | null;
  };
  conservation: {
    environmentalCondition: string | null;
    commonIssues: string[];
    reforestationActivity: string | null;
    csrPotential: string | null;
    recommendedConservation: string[];
  };
  experience: {
    bestTimeMonths: string | null;
    sunriseSunsetRating: number | null;
    uniqueSellingPoint: string | null;
    crowdLevel: string | null;
  };
  safety: {
    minimumGear: string[];
    waterRequirementLiters: string | null;
    emergencyContact: string | null;
    commonAccidentTypes: string[];
  };
  offlineMapAvailable: string | null;
}

/** Visitor-facing content layered on a trail's safety record (see server/lib/stories.js). */
export interface MountainStory {
  /** "owner": the organiser's own material. "research": sourced web research. */
  origin: "owner" | "research";
  tagline: string | null;
  highlights: { title: string; body: string; source?: string }[];
  stats: { value: string; label: string; note?: string }[];
  packing: { item: string; why: string }[];
  assessment: { title: string; body: string }[];
  /** credit/sourceUrl are set for photos that need attribution (e.g. Wikimedia). */
  gallery: { src: string; caption: string; credit?: string | null; sourceUrl?: string | null }[];
  sources: { title: string; url?: string }[];
  /** Sections that could not be verified and are intentionally empty. */
  unknown: string[];
  updated: string | null;
}

export interface Trail {
  id: number;
  slug: string;
  name: string;
  region: string;
  summary: string;
  /** Null when the source data says "Unknown" (never shown as 0). */
  distanceKm: number | null;
  elevationGainM: number | null;
  estimatedMinutes: number | null;
  difficulty: Difficulty;
  risk: Risk;
  popularity: number;
  coordinates: Coordinates | null;
  /** Summit position (null until sourced) and summit height in metres. */
  summitCoordinates: Coordinates | null;
  elevationM: number | null;
  /** Best months as written in the source, e.g. "May-October (dry season)". */
  bestMonths: string | null;
  tags: string[];
  hazards: string[];
  /** First gallery photo, or null when the mountain has no photos yet. */
  coverImage: string | null;
  /** Attribution for the cover photo, when it needs one. */
  coverCredit?: string | null;
  /** Only on the detail endpoint; null when no story has been written. */
  story?: MountainStory | null;
  /** Null for trails with no imported profile. */
  accessStatus: AccessStatus | null;
  dataReliability: string | null;
  dataReliabilityTier: ReliabilityTier | null;
  /** Derived server-side so clients never re-implement access policy. */
  plannable: boolean;
  requiresAlertCheck: boolean;
  /** Live conditions and their highest severity (null when none active). */
  advisories: Advisory[];
  advisoryLevel: AdvisorySeverity | null;
  checkpoints: Checkpoint[];
  profile: MountainProfile | null;
  /** Only on a translated trail: the English text the season rules read. */
  en?: {
    bestTimeMonths: string | null;
    trailType: string[];
    criticalPoints: string | null;
    hazards: string[];
    keyHazards: string[];
    tags: string[];
  };
  createdAt: string;
  updatedAt: string;
}

export interface TrailListResponse {
  data: Trail[];
  pagination: { total: number; limit: number; offset: number };
}

export interface WeatherDay {
  date: string;
  condition: string;
  tempMinC: number;
  tempMaxC: number;
  windKph: number;
  precipitationMm: number;
}

export interface WeatherResponse {
  data: {
    source: string;
    updatedAt: string;
    current: {
      tempC: number;
      condition: string;
      windKph: number;
      humidity: number;
    };
    daily: WeatherDay[];
  };
  cached: boolean;
}

/**
 * `measured` values are derived from the database and are facts about the
 * platform. `reported` values have no data source yet — render them as goals,
 * never as achievements.
 */
export type MetricKind = "measured" | "reported";

export interface ImpactMetric {
  key: string;
  value: number;
  target: number | null;
  label: string;
  unit: string;
  kind: MetricKind;
  updatedAt: string;
}

export interface ImpactResponse {
  data: {
    updatedAt: string;
    metrics: ImpactMetric[];
  };
}

export interface Report {
  id: string;
  trail: { slug: string; name: string } | null;
  type: string;
  description: string | null;
  severity: Risk;
  status: "new" | "ack" | "resolved";
  location: { lat: number; lng: number } | null;
  reporter: { name: string } | null;
  anonymous: boolean;
  photos: string[];
  createdAt: string;
}

export interface ReportListResponse {
  data: Report[];
}

export interface AdvisoryListResponse {
  data: Advisory[];
}

// --- Requests for mountains ---------------------------------------------------------
export type RequestStatus = "new" | "checking" | "added" | "declined";

/** What the holder of a tracking code sees. */
export interface TrackedRequest {
  code: string;
  kind: "new" | "info";
  mountain: string;
  status: RequestStatus;
  note: string | null;
  trail: { slug: string; name: string } | null;
  createdAt: string;
  updatedAt: string;
}

/** One line of the public list: a mountain the team has started on. */
export interface RequestedMountain {
  mountain: string;
  province: string | null;
  status: "checking" | "added";
  trail: { slug: string; name: string } | null;
  people: number;
  updatedAt: string;
}

export interface RequestListResponse {
  data: RequestedMountain[];
  /** How many nobody has looked at yet. Only the number is public. */
  waiting: number;
}

/** Team only: with what the visitor wrote and how to reach them. */
export interface TeamRequest extends TrackedRequest {
  province: string | null;
  notes: string | null;
  sourceUrl: string | null;
  contact: { name: string | null; email: string | null };
  lang: "en" | "id";
}

export type VolunteerStatus = "pending" | "confirmed" | "active" | "paused";

/** Team only. */
export interface TeamVolunteer {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  region: string | null;
  interests: string[];
  status: VolunteerStatus;
  createdAt: string;
}

/** Team only: a trail report with who sent it. */
export interface TeamReport extends Omit<Report, "reporter" | "anonymous"> {
  contact: { name: string | null; email: string | null };
}
