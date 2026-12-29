import type { Lang } from "./i18n/config";
import type {
  AdvisoryListResponse,
  ImpactResponse,
  ReportListResponse,
  RequestListResponse,
  TrackedRequest,
  Trail,
  TrailListResponse,
  WeatherResponse,
} from "./types";

// Server-side default — reached from server components.
// Client-side requests hit same-origin and get rewritten by next.config.mjs.
// A host without a scheme (e.g. Render's fromService `host`) defaults to https.
// On Netlify and Vercel the API is part of the same site, so fall back to the
// site's own URL. HOSTED_SITE_URL is inlined at build by next.config.mjs,
// because the host's own variables may be missing at runtime.
const RAW_SERVER_BASE =
  process.env.API_BASE_URL ||
  process.env.HOSTED_SITE_URL ||
  "http://localhost:3000";
const SERVER_BASE = /^https?:\/\//.test(RAW_SERVER_BASE)
  ? RAW_SERVER_BASE
  : `https://${RAW_SERVER_BASE}`;

function baseUrl() {
  // On the server, go direct to the API to skip the rewrite hop.
  if (typeof window === "undefined") return SERVER_BASE;
  return ""; // same-origin → rewritten to API_BASE_URL
}

async function req<T>(
  path: string,
  init?: RequestInit & { revalidate?: number }
): Promise<T> {
  const url = `${baseUrl()}${path}`;
  const res = await fetch(url, {
    ...init,
    headers: {
      accept: "application/json",
      ...(init?.headers || {}),
    },
    // Short ISR-style cache for server fetches; client calls go live.
    next: init?.revalidate != null ? { revalidate: init.revalidate } : undefined,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(`API ${res.status} ${res.statusText} — ${url}${text ? `: ${text}` : ""}`);
  }
  return (await res.json()) as T;
}

/** English is the API's own language, so only others are asked for by name. */
const inLang = (lang: Lang) => (lang === "en" ? {} : { lang });

// --- Trails ----------------------------------------------------------------
export async function listTrails(params: Record<string, string | number | undefined> = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined && v !== "") qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return req<TrailListResponse>(`/api/trails${suffix}`, { revalidate: 60 });
}

/** Page size for the public trail list. */
export const TRAIL_PAGE_SIZE = 24;

/** Empty list response, for callers that degrade gracefully when the API is down. */
export const EMPTY_TRAIL_LIST: TrailListResponse = {
  data: [],
  pagination: { total: 0, limit: 0, offset: 0 },
};

/**
 * Every trail, paging until the total is exhausted. Callers that need a
 * complete set (the planner, the report picker) must use this rather than
 * guessing a limit — a hardcoded cap silently omits trails as the dataset grows.
 */
export async function listAllTrails(
  params: Record<string, string | number | undefined> = {},
  lang: Lang = "en"
): Promise<Trail[]> {
  const PER_PAGE = 100; // the API's maximum
  const all: Trail[] = [];

  for (let offset = 0; ; offset += PER_PAGE) {
    const page = await listTrails({ ...params, limit: PER_PAGE, offset, ...inLang(lang) });
    all.push(...page.data);
    if (all.length >= page.pagination.total || page.data.length === 0) break;
  }
  return all;
}

export async function getTrail(slug: string, lang: Lang = "en") {
  const json = await req<{ data: Trail }>(`/api/trails/${encodeURIComponent(slug)}${lang === "en" ? "" : `?lang=${lang}`}`, {
    revalidate: 60,
  });
  return json.data;
}

// --- Weather ---------------------------------------------------------------
export async function getWeather(params: { slug?: string; lat?: number; lng?: number }) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined) qs.set(k, String(v));
  });
  return req<WeatherResponse>(`/api/weather?${qs.toString()}`, { revalidate: 600 });
}

// --- Impact ----------------------------------------------------------------
export async function getImpact() {
  return req<ImpactResponse>(`/api/impact`, { revalidate: 300 });
}

// --- Advisories ------------------------------------------------------------
export async function listAdvisories(params: { status?: string; type?: string } = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v) qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  // Short revalidate: conditions change, so the feed must not go stale for long.
  return req<AdvisoryListResponse>(`/api/advisories${suffix}`, { revalidate: 60 });
}

// --- Reports ---------------------------------------------------------------
export async function listReports(params: { trailSlug?: string; limit?: number } = {}) {
  const qs = new URLSearchParams();
  Object.entries(params).forEach(([k, v]) => {
    if (v !== undefined) qs.set(k, String(v));
  });
  const suffix = qs.toString() ? `?${qs.toString()}` : "";
  return req<ReportListResponse>(`/api/reports${suffix}`, { revalidate: 30 });
}

export async function submitReport(form: FormData) {
  const res = await fetch(`/api/reports`, { method: "POST", body: form });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || `Request failed (${res.status})`);
  return json;
}

// --- Volunteers ------------------------------------------------------------
export async function registerVolunteer(payload: {
  name: string;
  email: string;
  phone?: string;
  region?: string;
  interests?: string[];
}) {
  const res = await fetch(`/api/volunteers`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(json?.message || `Request failed (${res.status})`);
  return json;
}

// --- Requests for mountains --------------------------------------------------
export async function listRequests() {
  return req<RequestListResponse>(`/api/requests`, { revalidate: 60 });
}

export interface NewRequest {
  kind: "new" | "info";
  mountain?: string;
  trailSlug?: string;
  province?: string;
  notes?: string;
  sourceUrl?: string;
  name?: string;
  email?: string;
  lang: Lang;
  website?: string;
}

/** Sends a request. Resolves to its tracking code. */
export async function sendRequest(payload: NewRequest): Promise<{ code: string; mountain: string }> {
  const res = await fetch(`/api/requests`, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify(payload),
  });
  const json = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(res.status === 400 ? "Something in the form is not right. Check it and try again." : json?.message || "Something went wrong.");
  return json.data;
}

/** One request by its code. Null when no request has that code. */
export async function followRequest(code: string): Promise<TrackedRequest | null> {
  const res = await fetch(`/api/requests/${encodeURIComponent(code)}`);
  if (res.status === 404) return null;
  if (!res.ok) throw new Error("Something went wrong.");
  return (await res.json()).data;
}
