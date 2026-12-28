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
  const trackable = trails.filter((x) => trailStatus(x) !== "closed");
  const closed = trails.filter((x) => trailStatus(x) === "closed");
  const counts = statusCounts(trails);

  return (
    <div className="container py-10 md:py-14">
            <h1 className="text-4xl font-medium md:text-6xl">{t("Pick a trail to track.")}</h1>
      <p className="mt-2 max-w-2xl text-muted-foreground">
        {t("Your phone's GPS on a topographic map, with altitude, climb progress and the next checkpoint. Use Demo to see how it looks without going outside.")}
      </p>
      <p className="mt-4 text-sm text-muted-foreground">
        {STATUS_ORDER.filter((s) => counts[s] > 0)
          .map((s) => `${t(STATUS_LABEL[s])}: ${counts[s]}`)
          .join(" · ")}
      </p>

      <ul className="mt-6 grid grid-cols-[minmax(0,1fr)] gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {trackable.map((x) => {
          const cover = coverFor(x.slug, x.coverImage, x.coverCredit ?? null);
          return (
            <li key={x.slug}>
              <Link
                href={`/trails/${x.slug}/telemetry`}
                className="flex items-center gap-3 rounded-2xl border bg-card p-2.5 transition-shadow hover:shadow-md"
              >
                <span className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-forest-700">
                  {cover && <Image src={cover.src} alt="" fill sizes="64px" className="object-cover" />}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-display text-lg font-semibold leading-tight">{x.name}</span>
                  <span className="block truncate text-[13px] text-muted-foreground">
                    {t(x.region)}
                    {x.elevationM ? `, ${f.height(x.elevationM)}` : ""}
                  </span>
                </span>
                <StatusBadge trail={x} className="shrink-0" />
              </Link>
            </li>
          );
        })}
      </ul>

      {closed.length > 0 && (
        <>
          <h2 className="mt-12 flex items-center gap-1.5 text-2xl font-medium text-destructive">
            <OctagonAlert className="size-4" /> {t("Closed now")} ({closed.length})
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">{t("Viewable, but tracking is disabled until they reopen.")}</p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {closed.map((x) => (
              <li key={x.slug}>
                <Link
                  href={`/trails/${x.slug}/telemetry`}
                  className="inline-flex min-h-11 items-center rounded-full border px-4 text-sm text-muted-foreground hover:bg-muted"
                >
                  {x.name}
                </Link>
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}
