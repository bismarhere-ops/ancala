import { ChevronDown } from "lucide-react";
import { isLowReliability } from "@/lib/access";
import type { Format } from "@/lib/i18n/format";
import { getFormat, getT } from "@/lib/i18n/server";
import type { T } from "@/lib/i18n/translate";
import { withUnit } from "@/lib/prep-checklist";
import type { MountainProfile } from "@/lib/types";
import { cn } from "@/lib/utils";

/** One ruled line of a list: a name, and what to know about it. */
export function Row({ label, title = false, children }: { label: string; title?: boolean; children: React.ReactNode }) {
  return (
    <div className="grid gap-x-8 gap-y-1 border-b py-3.5 last:border-b-0 sm:grid-cols-[minmax(0,1fr)_minmax(0,1.9fr)]">
      <dt className={title ? "font-display text-[21px] font-medium leading-tight" : "text-muted-foreground"}>{label}</dt>
      <dd className={cn(title && "text-muted-foreground")}>{children}</dd>
    </div>
  );
}

/** Notes in the source are often fragments that start in lower case. */
export function Points({ items, className }: { items: string[]; className?: string }) {
  return (
    <ul className={cn("space-y-1.5", className)}>
      {items.map((x) => (
        <li key={x} className="first-letter:uppercase">
          {x}
        </li>
      ))}
    </ul>
  );
}

/** Collapsible so the page stays short; hikers open only what they need. */
function Section({ title, children, open = false }: { title: string; children: React.ReactNode; open?: boolean }) {
  return (
    <details open={open} className="group border-b">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-4 py-3 font-display text-[23px] font-medium leading-tight [&::-webkit-details-marker]:hidden">
        {title}
        <ChevronDown className="ml-auto size-5 flex-none text-muted-foreground motion-safe:transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <dl className="pb-6">{children}</dl>
    </details>
  );
}

/**
 * Amounts in a fee note are bare numbers: "27500 weekday / 42500 weekend
 * (2024)" becomes "Rp 27,500 weekday / Rp 42,500 weekend (2024)". Years from
 * 2010 on stay years; "SIMAKSI 2000" is an amount.
 */
function fee(note: string, t: T, f: Format) {
  return note.replace(/\b(?!20[1-9]\d\b)(\d{4,})(?:\s*[-–]\s*(\d{4,}))?\b/g, (_, from: string, to?: string) =>
    to
      ? t("Rp {from}–{to}", { from: f.num(Number(from)), to: f.num(Number(to)) })
      : t("Rp {n}", { n: f.num(Number(from)) })
  );
}

export function TrailProfile({ profile }: { profile: MountainProfile }) {
  const t = getT();
  const f = getFormat();
  const { logistics, facilities, safety, conservation, experience } = profile;

  /**
   * A null value means the source data recorded "Unknown". We say so rather
   * than leaving it out, because a hiker needs to know the difference between
   * "no water here" and "we don't know".
   */
  const field = (label: string, value: string | string[] | null) => (
    <Row key={label} label={label}>
      {!value?.length ? (
        <span className="text-muted-foreground">{t("Unknown")}</span>
      ) : Array.isArray(value) ? (
        <Points items={value} />
      ) : (
        <span className="inline-block first-letter:uppercase">{value}</span>
      )}
    </Row>
  );
  const month = profile.sourceLastUpdated?.match(/^\d{4}-\d{2}$/)
    ? f.date(`${profile.sourceLastUpdated}-01`, { month: "long", year: "numeric" })
    : profile.sourceLastUpdated;

  return (
    <div>
      <div className="border-t">
        <Section title={t("Safety and preparation")} open>
          {field(t("Minimum gear"), safety.minimumGear)}
          {field(t("Water needed"), safety.waterRequirementLiters && withUnit(f, safety.waterRequirementLiters, "{n} L"))}
          {field(t("Emergency contact"), safety.emergencyContact || t("Not listed for this mountain. In an emergency call 112."))}
          {field(t("Common accidents"), safety.commonAccidentTypes)}
        </Section>

        <Section title={t("Water, camps and shelter")}>
          {field(t("Water sources"), facilities.waterSources)}
          {field(t("Camping"), facilities.campingArea)}
          {field(t("Shelter"), facilities.emergencyShelter)}
          {field(t("Toilet and warung"), facilities.toiletWarung)}
        </Section>

        <Section title={t("Signal")}>
          {field(t("Coverage"), facilities.signalCoverage)}
          {field(t("Offline map"), profile.offlineMapAvailable)}
        </Section>

        <Section title={t("Getting there")}>
          {field(t("Basecamp"), profile.basecamp.name)}
          {field(t("Access"), profile.basecamp.access)}
          {field(
            t("From Surabaya"),
            logistics.distanceFromSurabayaKm &&
              [
                withUnit(f, logistics.distanceFromSurabayaKm, "{n} km"),
                logistics.travelTimeFromSurabayaHours && withUnit(f, logistics.travelTimeFromSurabayaHours, t("{n} h")),
              ]
                .filter(Boolean)
                .join(" · ")
          )}
          {field(t("Transport"), logistics.recommendedTransport)}
          {field(t("Registration"), logistics.registrationMethod)}
          {field(t("Permit"), logistics.permitRequired)}
          {field(t("Entry fee"), logistics.entryFeeIdr && fee(logistics.entryFeeIdr, t, f))}
        </Section>

        <Section title={t("When to go")}>
          {field(t("Best months"), experience.bestTimeMonths)}
          {field(t("Sunrise view"), experience.sunriseSunsetRating ? t("{n} out of 5", { n: experience.sunriseSunsetRating }) : null)}
          {field(t("Crowds"), experience.crowdLevel)}
        </Section>

        <Section title={t("Conservation")}>
          {field(t("Condition"), conservation.environmentalCondition)}
          {field(t("Known issues"), conservation.commonIssues)}
          {field(t("Reforestation"), conservation.reforestationActivity)}
          {field(t("CSR potential"), conservation.csrPotential)}
          {field(t("Recommended actions"), conservation.recommendedConservation)}
        </Section>
      </div>

      <p className="mt-5 text-[15px] text-muted-foreground">
        {t("Data reliability: {level}.", { level: t(profile.dataReliability ?? "Unknown") })}
        {month && ` ${t("Source last updated {when}.", { when: month })}`}
        {isLowReliability(profile.dataReliabilityTier) && (
          <span className="font-semibold text-foreground"> {t("Verify these figures locally before relying on them.")}</span>
        )}
      </p>
    </div>
  );
}
