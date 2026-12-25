import Image from "next/image";
import Link from "@/components/link";
import type { Trail } from "@/lib/types";
import { StatusBadge } from "@/components/status-badge";
import { MountainArt } from "@/components/mountain-art";
import { coverFor } from "@/lib/cover-photos";
import { cn, fmtKm, fmtGain, fmtDuration } from "@/lib/utils";

/** Distance, gain and time on one line, leaving out whatever is unknown. */
export function statLine(trail: Pick<Trail, "distanceKm" | "elevationGainM" | "estimatedMinutes">) {
  return [
    trail.distanceKm ? fmtKm(trail.distanceKm) : null,
    trail.elevationGainM ? fmtGain(trail.elevationGainM) : null,
    trail.estimatedMinutes ? fmtDuration(trail.estimatedMinutes) : null,
  ]
    .filter(Boolean)
    .join(" · ");
}

/** Compact, scannable trail entry: thumbnail, name, status and the key numbers. */
export function TrailRow({ trail, highlighted = false }: { trail: Trail; highlighted?: boolean }) {
  const cover = coverFor(trail.slug, trail.coverImage, trail.coverCredit ?? null);
  const stats = statLine(trail);
  return (
    <Link
      id={`trail-${trail.slug}`}
      href={`/trails/${trail.slug}`}
      className={cn(
        "flex min-w-0 scroll-mt-28 gap-3 rounded-2xl border bg-card p-2.5 transition-shadow hover:shadow-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        highlighted && "ring-2 ring-primary ring-offset-2"
      )}
    >
      <div className="relative size-[92px] shrink-0 overflow-hidden rounded-xl bg-forest-700">
        {cover ? (
          <Image src={cover.src} alt="" fill sizes="92px" className="object-cover" />
        ) : (
          <MountainArt slug={trail.slug} elevationGainM={trail.elevationGainM ?? 0} />
        )}
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center gap-1">
        <div className="flex items-center justify-between gap-2">
          <span className="min-w-0 truncate font-display text-lg font-semibold leading-tight">{trail.name}</span>
          <StatusBadge trail={trail} className="shrink-0" />
        </div>
        <div className="truncate text-[13px] text-muted-foreground">
          {trail.region}
          {trail.elevationM != null && ` · ${trail.elevationM.toLocaleString("en-US")} m`}
          <span className="capitalize"> · {trail.difficulty}</span>
        </div>
        {stats && <div className="truncate text-sm tabular-nums">{stats}</div>}
      </div>
    </Link>
  );
}
