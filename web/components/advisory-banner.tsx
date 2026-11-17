import {
  AlertTriangle,
  Ban,
  CloudRain,
  Flame,
  Mountain,
  Waves,
} from "lucide-react";
import type { Advisory, AdvisorySeverity, AdvisoryType } from "@/lib/types";

const TYPE_ICON: Record<AdvisoryType, React.ComponentType<{ className?: string }>> = {
  fire: Flame,
  flood: Waves,
  landslide: Mountain,
  volcanic: Flame,
  weather: CloudRain,
  earthquake: AlertTriangle,
  closure: Ban,
  other: AlertTriangle,
};

// Each severity carries its own colour token set, defined here once.
const SEVERITY_STYLE: Record<
  AdvisorySeverity,
  { box: string; icon: string; label: string }
> = {
  danger: {
    box: "border-red-300 bg-red-50 text-red-900",
    icon: "text-red-600",
    label: "Danger",
  },
  warning: {
    box: "border-amber-300 bg-amber-50 text-amber-900",
    icon: "text-amber-600",
    label: "Warning",
  },
  info: {
    box: "border-blue-300 bg-blue-50 text-blue-900",
    icon: "text-blue-600",
    label: "Notice",
  },
};

const DAY_MS = 86_400_000;
/** A closure not re-confirmed for this long is flagged so hikers double-check. */
export const STALE_AFTER_DAYS = 14;

/** "2026-08-26" -> "26 Aug 2026". Parsed as a plain date, so no timezone drift. */
export function fmtDay(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  });
}

/** Whole days since an ISO day, counted on the Jakarta calendar. */
export function daysSince(iso: string, now = new Date()) {
  const today = now.toLocaleDateString("en-CA", { timeZone: "Asia/Jakarta" });
  return Math.max(0, Math.round((Date.parse(`${today}T00:00:00Z`) - Date.parse(`${iso}T00:00:00Z`)) / DAY_MS));
}

function dateRange(a: Advisory) {
  if (!a.effectiveFrom && !a.effectiveUntil) return null;
  if (a.effectiveFrom && a.effectiveUntil) return `${fmtDay(a.effectiveFrom)} to ${fmtDay(a.effectiveUntil)}`;
  return a.effectiveFrom ? `since ${fmtDay(a.effectiveFrom)}` : `until ${fmtDay(a.effectiveUntil!)}`;
}

function sourceLabel(source: string) {
  try {
    return new URL(source).hostname.replace(/^www\./, "");
  } catch {
    return source;
  }
}

/** Full advisory cards — used on trail detail and inside the planner. */
export function AdvisoryBanner({ advisories }: { advisories: Advisory[] }) {
  if (!advisories || advisories.length === 0) return null;

  return (
    <div className="space-y-3" role="alert">
      {advisories.map((a) => {
        const style = SEVERITY_STYLE[a.severity];
        const Icon = TYPE_ICON[a.type] ?? AlertTriangle;
        const range = dateRange(a);
        const age = a.checkedAt ? daysSince(a.checkedAt) : null;
        const stale = age != null && age > STALE_AFTER_DAYS && a.severity !== "info";
        const isLink = !!a.source && /^https?:\/\//.test(a.source);
        return (
          <div key={a.id} className={`rounded-xl border p-4 ${style.box}`}>
            <div className="flex items-start gap-3">
              <Icon className={`mt-0.5 size-5 shrink-0 ${style.icon}`} />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                  <span className="text-[11px] font-semibold uppercase tracking-wider">
                    {style.label} · {a.type}
                  </span>
                  {range && <span className="text-xs opacity-80">{range}</span>}
                </div>
                <div className="mt-0.5 font-display text-base font-semibold">{a.headline}</div>
                {a.detail && <p className="mt-1 text-sm opacity-90">{a.detail}</p>}
                <p className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-xs opacity-80">
                  {a.checkedAt && (
                    <span>
                      Last checked {fmtDay(a.checkedAt)}
                      {age != null && age > 0 ? ` · ${age} day${age === 1 ? "" : "s"} ago` : " · today"}
                    </span>
                  )}
                  {a.source &&
                    (isLink ? (
                      <a href={a.source} target="_blank" rel="noopener noreferrer" className="underline">
                        Source: {sourceLabel(a.source)}
                      </a>
                    ) : (
                      <span>Source: {a.source}</span>
                    ))}
                </p>
                {stale && (
                  <p className="mt-2 rounded-lg bg-white/70 px-3 py-2 text-sm font-medium text-amber-900 ring-1 ring-amber-300">
                    Not re-checked for over {STALE_AFTER_DAYS} days. Confirm with the park office or basecamp before
                    you travel.
                  </p>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

/** Compact corner badge for trail cards. Renders nothing when no advisory. */
export function AdvisoryBadge({ level }: { level: AdvisorySeverity | null }) {
  if (!level || level === "info") return null;
  const danger = level === "danger";
  return (
    <span
      className={
        danger
          ? "rounded-full bg-red-600 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-white"
          : "rounded-full bg-amber-500 px-2 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-amber-950"
      }
    >
      {danger ? "Alert" : "Advisory"}
    </span>
  );
}
