"use client";

import Image from "next/image";
import Link from "@/components/link";
import { MountainArt } from "@/components/mountain-art";
import { StatusBadge } from "@/components/status-badge";
import { isLowReliability } from "@/lib/access";
import { coverFocus, coverFor } from "@/lib/cover-photos";
import { useFormat, useT } from "@/lib/i18n/client";
import type { Risk, Trail } from "@/lib/types";

const RISK_LABEL: Record<Risk, string> = { low: "Low risk", medium: "Medium risk", high: "High risk" };

/** One mountain in the directory: its photo with name and status, then what the climb asks of you. */
export function TrailCard({ trail }: { trail: Trail }) {
  const t = useT();
  const f = useFormat();
  const cover = coverFor(trail.slug, trail.coverImage, trail.coverCredit ?? null);
  const facts = [
    [t("Round trip"), f.km(trail.distanceKm)],
    [t("Elevation gain"), f.gain(trail.elevationGainM)],
    [t("Est. time up"), f.duration(trail.estimatedMinutes)],
  ];

  return (
    <article className="group relative flex h-full flex-col">
      <div className="grid overflow-hidden rounded-2xl bg-forest-700 bg-topo text-white">
        <div className="relative col-start-1 row-start-1 aspect-[3/2] overflow-hidden">
          {cover ? (
            <Image
              src={cover.src}
              alt=""
              fill
              sizes="(min-width: 1024px) 400px, (min-width: 768px) 50vw, 100vw"
              className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
              style={coverFocus(trail.slug)}
            />
          ) : (
            <MountainArt slug={trail.slug} elevationGainM={trail.elevationGainM ?? 0} />
          )}
          {/* Keeps the white words readable over bright photos. */}
          <div className="absolute inset-0 bg-gradient-to-t from-[rgba(8,15,12,0.84)] via-[rgba(8,15,12,0.2)] via-55% to-transparent" />
        </div>
        <div className="z-[1] col-start-1 row-start-1 flex flex-col items-start justify-between p-4 lg:p-5">
          <StatusBadge trail={trail} className="bg-card" />
          <div>
            <h3 className="font-display text-[28px] font-medium leading-[1.1]">
              {/* The link stretches over the whole card. */}
              <Link href={`/trails/${trail.slug}`} className="after:absolute after:inset-0">
                {trail.name}
              </Link>
            </h3>
            <p className="mt-1 text-[15px] text-white/90">
              {trail.elevationM != null && `${f.height(trail.elevationM)}, `}
              {t(trail.region)}
            </p>
          </div>
        </div>
      </div>

      <p className="mt-4 text-[15px] font-semibold">
        <span className="inline-block first-letter:uppercase">{t(trail.difficulty)}</span> · {t(RISK_LABEL[trail.risk])}
        {isLowReliability(trail.dataReliabilityTier) && (
          <span className="font-normal text-muted-foreground"> · {t("Data not verified")}</span>
        )}
      </p>
      <p className="mt-1.5 line-clamp-2 text-muted-foreground">{trail.summary}</p>
      <dl className="mt-auto grid grid-cols-[1fr_1.1fr_1.45fr] gap-x-3 pt-4">
        {facts.map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-lg font-medium xl:text-xl">{value}</dd>
          </div>
        ))}
      </dl>
    </article>
  );
}
