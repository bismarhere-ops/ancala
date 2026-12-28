"use client";

import * as React from "react";
import { STALE_AFTER_DAYS, daysBetween, jakartaDay } from "@/lib/access";
import { useFormat, useT } from "@/lib/i18n/client";
import type { TrailStatus } from "@/lib/trail-status";
import type { Advisory, AdvisorySeverity, AdvisoryType } from "@/lib/types";
import { cn } from "@/lib/utils";

const TYPE_LABEL: Record<AdvisoryType, string> = {
  fire: "Fire",
  flood: "Flood",
  landslide: "Landslide",
  volcanic: "Volcano",
  weather: "Weather",
  earthquake: "Earthquake",
  closure: "Access",
  other: "Other",
};

const SEVERITY: Record<AdvisorySeverity, { label: string; tone: TrailStatus }> = {
  danger: { label: "Danger", tone: "closed" },
  warning: { label: "Warning", tone: "warning" },
  info: { label: "Notice", tone: "open" },
};

/** Red only for closures, amber for warnings, blue for "check the volcano level", green when there is nothing to stop you. */
const GROUND: Record<TrailStatus, string> = {
  closed: "bg-destructive/[0.13]",
  warning: "bg-[#b9803a]/[0.16]",
  check: "bg-[#4f7fa8]/[0.16]",
  open: "bg-[#6a9a78]/[0.18]",
};

/** A tinted block for what a hiker has to know before anything else on the page. */
export function Notice({
  tone,
  title,
  className,
  children,
  ...rest
}: { tone: TrailStatus; title: string } & Omit<React.HTMLAttributes<HTMLElement>, "title">) {
  return (
    <section className={cn("rounded-2xl p-5 sm:px-6", GROUND[tone], className)} {...rest}>
      <h2 className="text-[23px] font-medium leading-tight">{title}</h2>
      <div className="mt-2 space-y-2">{children}</div>
    </section>
  );
}

/**
 * Today in Jakarta. It starts from the day the page was made and then follows
 * the clock, so a page saved for offline use still counts the days correctly.
 */
function useToday(madeOn?: string) {
  const [day, setDay] = React.useState(() => madeOn ?? jakartaDay());
  React.useEffect(() => setDay(jakartaDay()), []);
  return day;
}

/** What a notice says below its headline: the detail, its dates and where it comes from. */
function AdvisoryText({ advisory: a, today }: { advisory: Advisory; today: string }) {
  const t = useT();
  const f = useFormat();
  const day = (iso: string) => f.date(iso, { day: "numeric", month: "short", year: "numeric" });
  const age = a.checkedAt ? daysBetween(a.checkedAt, today) : null;
  const site = a.source?.match(/^https?:\/\/(?:www\.)?([^/]+)/)?.[1];

  return (
    <>
      {a.detail && <p>{a.detail}</p>}
      {age != null && age > STALE_AFTER_DAYS && a.severity !== "info" && (
        <p className="font-semibold">
          {t("Not re-checked for over {n} days. Confirm with the park office or basecamp before you travel.", { n: STALE_AFTER_DAYS })}
        </p>
      )}
      <p className="flex flex-wrap gap-x-5 gap-y-1 text-[15px] text-foreground/75">
        <span>
          {t(SEVERITY[a.severity].label)}: {t(TYPE_LABEL[a.type] ?? "Other").toLowerCase()}
        </span>
        {a.effectiveFrom && a.effectiveUntil ? (
          <span>{t("From {from} to {to}", { from: day(a.effectiveFrom), to: day(a.effectiveUntil) })}</span>
        ) : a.effectiveFrom ? (
          <span>{t("Since {date}", { date: day(a.effectiveFrom) })}</span>
        ) : (
          a.effectiveUntil && <span>{t("Until {date}", { date: day(a.effectiveUntil) })}</span>
        )}
        {a.checkedAt && age != null && (
          <span>
            {age === 0
              ? t("Last checked {date}, today", { date: day(a.checkedAt) })
              : age === 1
                ? t("Last checked {date}, yesterday", { date: day(a.checkedAt) })
                : t("Last checked {date}, {n} days ago", { date: day(a.checkedAt), n: f.num(age) })}
          </span>
        )}
        {a.source &&
          (site ? (
            <a href={a.source} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4 hover:text-foreground">
              {t("Source: {name}", { name: site })}
            </a>
          ) : (
            <span>{t("Source: {name}", { name: a.source })}</span>
          ))}
      </p>
    </>
  );
}

/** Live notices, one block each and coloured by how serious they are. Used inside the planner. */
export function AdvisoryBanner({ advisories }: { advisories: Advisory[] }) {
  const today = useToday();
  if (!advisories || advisories.length === 0) return null;
  return (
    <div className="space-y-3" role="alert">
      {advisories.map((a) => (
        <Notice key={a.id} tone={SEVERITY[a.severity].tone} title={a.headline}>
          <AdvisoryText advisory={a} today={today} />
        </Notice>
      ))}
    </div>
  );
}

/** Live notices inside a block that already carries the mountain's status. */
export function AdvisoryList({ advisories, madeOn }: { advisories: Advisory[]; madeOn: string }) {
  const today = useToday(madeOn);
  return (
    <ul className="divide-y divide-foreground/15">
      {advisories.map((a) => (
        <li key={a.id} className="space-y-1.5 py-4 first:pt-1 last:pb-0">
          <h3 className="font-sans text-lg font-semibold leading-snug tracking-normal">{a.headline}</h3>
          <AdvisoryText advisory={a} today={today} />
        </li>
      ))}
    </ul>
  );
}
