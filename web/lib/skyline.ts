import { conditionsFor } from "./conditions";
import type { T } from "./i18n/translate";
import { trailStatus, type TrailStatus } from "./trail-status";
import type { Trail } from "./types";

/** The skyline's areas, west to east. */
export const AREAS = ["Sumatra", "West Java", "Central Java", "East Java", "Bali and Nusa Tenggara", "Sulawesi"] as const;

/** Status colours on paper: the skyline, its key and its panel. */
export const TONE: Record<TrailStatus, string> = { open: "#6a9a78", warning: "#b9803a", check: "#4f7fa8", closed: "#b3261e" };

function areaOf(region: string): number {
  if (/sumatra|jambi|aceh/i.test(region)) return 0;
  if (/west java/i.test(region)) return 1;
  if (/central java|yogyakarta/i.test(region)) return 2;
  if (/east java/i.test(region)) return 3;
  if (/bali|nusa/i.test(region)) return 4;
  return 5;
}

/** One mountain as the home page needs it: small, and already in the reader's language. */
export interface Peak {
  slug: string;
  name: string;
  m: number;
  area: number;
  status: TrailStatus;
  /** The notice that explains the status, or a sentence saying there is none. */
  why: string;
  season: "ok" | "off" | "avoid";
  best: string | null;
  /** When the main notice took effect, for listing the newest closures first. */
  since: string;
}

const SEVERITY = { danger: 0, warning: 1, info: 2 } as const;

export function toPeaks(trails: Trail[], t: T, today = new Date()): Peak[] {
  return trails
    .filter((x) => x.elevationM)
    .map((x) => {
      const status = trailStatus(x);
      // The most serious notice, and of equals the newest.
      const main = [...x.advisories].sort(
        (a, b) => SEVERITY[a.severity] - SEVERITY[b.severity] || (b.effectiveFrom ?? "").localeCompare(a.effectiveFrom ?? "")
      )[0];
      const c = conditionsFor(x, today);
      const area = areaOf(x.region);
      return {
        // A mountain without a sourced position stands at the end of its area.
        lng: x.summitCoordinates?.lng ?? x.coordinates?.lng ?? 180,
        peak: {
          slug: x.slug,
          name: x.name,
          m: x.elevationM as number,
          area,
          status,
          why:
            main?.headline ??
            t(status === "closed" ? "Closed" : status === "check" ? "Check the volcano alert level before you go" : "No closure or warning today"),
          season: c.avoidNow ? "avoid" : c.offSeason ? "off" : "ok",
          best: c.bestMonths,
          since: main?.effectiveFrom ?? "",
        } satisfies Peak,
      };
    })
    .sort((a, b) => a.peak.area - b.peak.area || a.lng - b.lng)
    .map((x) => x.peak);
}

/** "Gunung Rinjani", "Gn. Rinjani" and "Mount Rinjani" are all "rinjani". */
export const bareName = (typed: string) =>
  typed
    .toLowerCase()
    .replace(/^\s*(?:gunung|gn|gng|g|mount|mt)\b[.\s]*/, "")
    .trim();

/**
 * The mountain a person means, typed the way people type: "rinj", "Gunung
 * Rinjani", "Gn. Gede", "Gede Pangrango", "Arjuno-Welirang", "Mount Bromo".
 */
export function findPeak<P extends Pick<Peak, "slug" | "name">>(peaks: P[], typed: string): P | undefined {
  const q = bareName(typed);
  if (!q) return undefined;
  const words = q.split(/[^a-z]+/).filter((w) => w.length > 2);
  return (
    peaks.find((p) => p.name.toLowerCase() === q) ??
    peaks.find((p) => p.name.toLowerCase().startsWith(q)) ??
    peaks.find((p) => `${p.name} ${p.slug}`.toLowerCase().includes(q)) ??
    // Two mountains in one breath, or a park's name: take the first word that is a mountain.
    words.map((w) => peaks.find((p) => p.slug === w)).find(Boolean)
  );
}

/** Closed mountains, with those under the same notice together, newest first. */
export function closures(peaks: Peak[]): { why: string; since: string; peaks: Peak[] }[] {
  const byNotice = new Map<string, Peak[]>();
  for (const p of peaks) if (p.status === "closed") byNotice.set(p.why, [...(byNotice.get(p.why) ?? []), p]);
  return [...byNotice]
    .map(([why, list]) => ({ why, peaks: list, since: list.map((p) => p.since).sort().pop() ?? "" }))
    .sort((a, b) => b.since.localeCompare(a.since));
}
