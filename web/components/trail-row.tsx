"use client";

import Image from "next/image";
import Link from "@/components/link";
import { MountainArt } from "@/components/mountain-art";
import { StatusBadge } from "@/components/status-badge";
import { coverFocus, coverFor } from "@/lib/cover-photos";
import { useFormat, useT } from "@/lib/i18n/client";
import type { Trail } from "@/lib/types";
import { cn } from "@/lib/utils";

/** One mountain in a list: photo, name, status, and the key numbers with whatever is unknown left out. */
export function TrailRow({
  trail,
  href = `/trails/${trail.slug}`,
  numbers = true,
  highlighted = false,
}: {
  trail: Trail;
  href?: string;
  /** Difficulty, distance, climb and time. */
  numbers?: boolean;
  highlighted?: boolean;
}) {
  const t = useT();
  const f = useFormat();
  const cover = coverFor(trail.slug, trail.coverImage, trail.coverCredit ?? null);
  const line = [
    trail.distanceKm && f.km(trail.distanceKm),
    trail.elevationGainM && f.gain(trail.elevationGainM),
    trail.estimatedMinutes && f.duration(trail.estimatedMinutes),
  ].filter(Boolean);

  return (
    <Link
      id={`trail-${trail.slug}`}
      href={href}
      className={cn(
        "group flex min-w-0 scroll-mt-28 gap-4 rounded-xl transition-colors",
        numbers ? "items-start" : "items-center",
        highlighted && "bg-secondary ring-8 ring-secondary"
      )}
    >
      <span className={cn("relative shrink-0 overflow-hidden rounded-xl bg-forest-700", numbers ? "size-24" : "size-[72px]")}>
        {cover ? (
          <Image src={cover.src} alt="" fill sizes="96px" className="object-cover" style={coverFocus(trail.slug)} />
        ) : (
          <MountainArt slug={trail.slug} elevationGainM={trail.elevationGainM ?? 0} />
        )}
      </span>
      <span className="min-w-0 flex-1 text-[15px] leading-snug">
        <span className="block font-display text-[21px] font-medium leading-tight underline-offset-4 group-hover:underline">{trail.name}</span>
        <StatusBadge trail={trail} className="mt-1 bg-transparent p-0" />
        <span className="mt-0.5 block text-muted-foreground">
          {trail.elevationM != null && `${f.height(trail.elevationM)}, `}
          {t(trail.region)}
          {numbers && (
            <>
              {" · "}
              <span className="inline-block first-letter:uppercase">{t(trail.difficulty)}</span>
            </>
          )}
        </span>
        {numbers && line.length > 0 && <span className="mt-0.5 block tabular-nums">{line.join(" · ")}</span>}
      </span>
    </Link>
  );
}
