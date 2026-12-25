import type { Metadata } from "next";
import Link from "@/components/link";
import Image from "next/image";
import { OctagonAlert } from "lucide-react";
import { listAllTrails } from "@/lib/api";
import { fallback } from "@/lib/server-fallback";
import { StatusBadge } from "@/components/status-badge";
import { coverFor } from "@/lib/cover-photos";
import { STATUS_LABEL, STATUS_ORDER, statusCounts, trailStatus } from "@/lib/trail-status";
import type { Lang } from "@/lib/i18n/config";
import { getFormat, getT, setLang, tFor } from "@/lib/i18n/server";

export function pageMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return {
    title: t("Telemetry"),
    description: t("Live GPS telemetry on a topographic map for any trail, with a demo mode."),
  };
}


export default async function TelemetryIndexPage({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT();
  const f = getFormat();
  const trails = await listAllTrails({ sort: "popular" }, lang).catch(fallback([], "trails"));
  const trackable = trails.filter((t) => trailStatus(t) !== "closed");
  const closed = trails.filter((t) => trailStatus(t) === "closed");
  const counts = statusCounts(trails);

  return (
    <div className="container py-10 md:py-14">
      <div className="mb-2 text-xs font-semibold uppercase tracking-[0.18em] text-primary">Topo telemetry</div>
      <h1 className="font-display text-3xl font-semibold tracking-tight md:text-4xl">Pick a trail to track.</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        Your phone&apos;s GPS on a topographic map, with altitude, climb progress and the next checkpoint. Use Demo to see
        how it looks without going outside.
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        {STATUS_ORDER.filter((s) => counts[s] > 0)
          .map((s) => `${counts[s]} ${STATUS_LABEL[s].toLowerCase()}`)
          .join(" · ")}
      </p>

      <ul className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {trackable.map((t) => {
          const cover = coverFor(t.slug, t.coverImage, t.coverCredit ?? null);
          return (
            <li key={t.slug}>
              <Link
                href={`/trails/${t.slug}/telemetry`}
                className="flex items-center gap-3 rounded-2xl border bg-card p-2.5 transition-shadow hover:shadow-md"
              >
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-forest-700">
                  {cover && <Image src={cover.src} alt="" fill sizes="64px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-lg font-semibold leading-tight">{t.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">
                    {t.region}
                    {t.elevationM ? ` · ${t.elevationM.toLocaleString("en-US")} m` : ""}
                  </span>
                </span>
                <StatusBadge trail={t} className="shrink-0" />
              </Link>
            </li>
          );
        })}
      </ul>

      {closed.length > 0 && (
        <>
          <h2 className="mt-12 flex items-center gap-1.5 text-sm font-semibold uppercase tracking-wider text-red-700">
            <OctagonAlert className="size-4" /> Closed now ({closed.length})
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">Viewable, but tracking is disabled until they reopen.</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {closed.map((t) => (
              <li key={t.slug}>
                <Link
                  href={`/trails/${t.slug}/telemetry`}
                  className="inline-flex h-10 items-center rounded-full border px-4 text-sm text-muted-foreground hover:bg-muted"
                >
                  {t.name}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
