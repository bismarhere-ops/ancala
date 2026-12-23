import {
  Backpack,
  ChevronDown,
  Droplets,
  Leaf,
  Signal,
  Sparkles,
  Ticket,
  TriangleAlert,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import type { MountainProfile } from "@/lib/types";
import { isLowReliability } from "@/lib/access";
import { cn } from "@/lib/utils";

/**
 * A single label/value row. A null value means the source data recorded
 * "Unknown" — we say so rather than rendering an empty cell, because a hiker
 * needs to know the difference between "no water here" and "we don't know".
 */
function Field({ label, value }: { label: string; value: string | number | null }) {
  const missing = value === null || value === "";
  return (
    <div className="grid grid-cols-3 gap-3 py-2">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className={missing ? "col-span-2 text-sm italic text-muted-foreground/70" : "col-span-2 text-sm"}>
        {missing ? "Unknown" : value}
      </dd>
    </div>
  );
}

function ListField({ label, values }: { label: string; values: string[] }) {
  if (values.length === 0) return <Field label={label} value={null} />;
  return (
    <div className="grid grid-cols-3 gap-3 py-2">
      <dt className="text-xs uppercase tracking-wider text-muted-foreground">{label}</dt>
      <dd className="col-span-2">
        <ul className="space-y-1 text-sm">
          {values.map((v) => (
            <li key={v} className="flex items-start gap-2">
              <span className="mt-1.5 size-1 shrink-0 rounded-full bg-primary" />
              <span>{v}</span>
            </li>
          ))}
        </ul>
      </dd>
    </div>
  );
}

/** Collapsible so the page stays short; hikers open only what they need. */
function Section({
  title,
  icon: Icon,
  children,
  className,
  open = false,
}: {
  title: string;
  icon: React.ComponentType<{ className?: string }>;
  children: React.ReactNode;
  className?: string;
  open?: boolean;
}) {
  return (
    <details open={open} className={cn("group rounded-xl border bg-card shadow-sm", className)}>
      <summary className="flex min-h-14 cursor-pointer list-none items-center gap-2 px-6 py-4 font-display text-base font-semibold [&::-webkit-details-marker]:hidden">
        <Icon className="size-4 text-primary" /> {title}
        <ChevronDown className="ml-auto size-4 text-muted-foreground transition-transform group-open:rotate-180" />
      </summary>
      <div className="px-6 pb-5">
        <dl className="divide-y">{children}</dl>
      </div>
    </details>
  );
}

/** "27500 weekday / 42500 weekend" -> "Rp 27,500 weekday / Rp 42,500 weekend". */
function formatFee(fee: string | number | null) {
  if (fee == null) return null;
  return String(fee).replace(/\b\d{4,}\b/g, (n) => `Rp ${Number(n).toLocaleString("en-US")}`);
}

export function TrailProfile({ profile }: { profile: MountainProfile }) {
  const { assessment, logistics, facilities, safety, conservation, experience } = profile;

  return (
    <div className="space-y-3">
      {assessment.criticalPoints && (
        <Card className="border-red-200 bg-red-50/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base text-red-900">
              <TriangleAlert className="size-4" /> Critical points
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-red-900/90">{assessment.criticalPoints}</p>
          </CardContent>
        </Card>
      )}

      <Section title="Safety & preparation" icon={Backpack} open>
        <ListField label="Minimum gear" values={safety.minimumGear} />
        <Field label="Water needed" value={safety.waterRequirementLiters ? `${safety.waterRequirementLiters} L` : null} />
        <Field label="Emergency contact" value={safety.emergencyContact || "Not listed for this mountain. In an emergency call 112."} />
        <ListField label="Common accidents" values={safety.commonAccidentTypes} />
      </Section>

      <Section title="Facilities" icon={Droplets}>
        <Field label="Water sources" value={facilities.waterSources} />
        <Field label="Camping" value={facilities.campingArea} />
        <Field label="Shelter" value={facilities.emergencyShelter} />
        <Field label="Toilet / warung" value={facilities.toiletWarung} />
      </Section>

      <Section title="Signal coverage" icon={Signal}>
        <Field label="Coverage" value={facilities.signalCoverage} />
        <Field label="Offline map" value={profile.offlineMapAvailable} />
      </Section>

      <Section title="Getting there" icon={Ticket}>
        <Field label="Basecamp" value={profile.basecamp.name} />
        <Field label="Access" value={profile.basecamp.access} />
        <Field
          label="From Surabaya"
          value={
            logistics.distanceFromSurabayaKm
              ? `${logistics.distanceFromSurabayaKm} km · ${logistics.travelTimeFromSurabayaHours ?? "?"} h`
              : null
          }
        />
        <Field label="Transport" value={logistics.recommendedTransport} />
        <Field label="Registration" value={logistics.registrationMethod} />
        <Field label="Permit" value={logistics.permitRequired} />
        <Field label="Entry fee" value={formatFee(logistics.entryFeeIdr)} />
      </Section>

      <Section title="When to go" icon={Sparkles}>
        <Field label="Best months" value={experience.bestTimeMonths} />
        <Field
          label="Sunrise view"
          value={experience.sunriseSunsetRating ? `${experience.sunriseSunsetRating}/5` : null}
        />
        <Field label="Crowds" value={experience.crowdLevel} />
      </Section>

      <Section title="Conservation" icon={Leaf} className="border-forest-200 bg-forest-50/50">
        <Field label="Condition" value={conservation.environmentalCondition} />
        <ListField label="Known issues" values={conservation.commonIssues} />
        <Field label="Reforestation" value={conservation.reforestationActivity} />
        <Field label="CSR potential" value={conservation.csrPotential} />
        <ListField label="Recommended actions" values={conservation.recommendedConservation} />
      </Section>

      <p className="text-xs text-muted-foreground">
        Data reliability:{" "}
        <Badge variant="outline" className="align-middle">
          {profile.dataReliability ?? "Unknown"}
        </Badge>{" "}
        {profile.sourceLastUpdated && <>· Source last updated {profile.sourceLastUpdated}</>}
        {isLowReliability(profile.dataReliabilityTier) && (
          <> · Verify these figures locally before relying on them.</>
        )}
      </p>
    </div>
  );
}
