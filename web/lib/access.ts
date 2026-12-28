import type { AccessStatus, Trail } from "./types";

/**
 * Single source of truth for access policy and its copy.
 *
 * The server derives `plannable` / `requiresAlertCheck` on the trail; these
 * helpers exist so no component re-implements the rule from `accessStatus`,
 * and so the wording appears once. It is written in English here and
 * translated where it is shown.
 */

export const ACCESS_COPY: Record<Exclude<AccessStatus, "open">, { title: string; body: string }> = {
  closed: {
    title: "Closed to hikers",
    body: "Do not attempt to climb it while it is closed. The notice on this page says why and when it was last checked. Confirm with the park office or basecamp before you travel.",
  },
  conditional: {
    title: "Access depends on the volcanic alert level",
    body: "This route closes without notice when activity rises. Check the current PVMBG/BPPTKG status before you travel, and again before you set off.",
  },
};

/** Trails a user may plan. Falls back to the status when the flag is absent. */
export function isPlannable(trail: Pick<Trail, "plannable" | "accessStatus">) {
  return trail.plannable ?? trail.accessStatus !== "closed";
}

/** True when the source data is too thin to rely on for safety decisions. */
export function isLowReliability(tier: string | null | undefined) {
  return tier === "low";
}

/** A closure not re-confirmed for this long is flagged so hikers double-check. */
export const STALE_AFTER_DAYS = 14;

/** Today as YYYY-MM-DD, on the Jakarta calendar. */
export const jakartaDay = (now = new Date()) => now.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });

/** Whole days from one YYYY-MM-DD day to another; never negative. */
export const daysBetween = (from: string, to: string) =>
  Math.max(0, Math.round((Date.parse(`${to}T00:00:00Z`) - Date.parse(`${from}T00:00:00Z`)) / 86_400_000));
