"use client";

import * as React from "react";
import Image from "next/image";
import Link from "@/components/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { StatusBadge } from "@/components/status-badge";
import { coverFocus } from "@/lib/cover-photos";
import type { Trail } from "@/lib/types";

/** Sideways-scrolling row of mountain photo cards, with arrows for mouse users. */
export function MountainStrip({ trails, children }: { trails: Trail[]; children: React.ReactNode }) {
  const ref = React.useRef<HTMLUListElement>(null);
  const scroll = (dir: 1 | -1) =>
    ref.current?.scrollBy({ left: dir * ref.current.clientWidth * 0.8, behavior: "smooth" });

  return (
    <section className="mt-20 md:mt-28">
      <div className="container flex items-end justify-between gap-4">
        <div>{children}</div>
        <div className="hidden shrink-0 gap-2 sm:flex">
          <button
            aria-label="Previous mountains"
            onClick={() => scroll(-1)}
            className="flex size-11 items-center justify-center rounded-full border bg-card hover:bg-secondary"
          >
            <ChevronLeft className="size-5" />
          </button>
          <button
            aria-label="Next mountains"
            onClick={() => scroll(1)}
            className="flex size-11 items-center justify-center rounded-full bg-primary text-primary-foreground hover:bg-primary/90"
          >
            <ChevronRight className="size-5" />
          </button>
        </div>
      </div>
      <ul
        ref={ref}
        className="no-scrollbar mt-6 flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-px-4 px-4 pb-2 md:scroll-px-8 md:px-[max(2rem,calc((100vw-1400px)/2+2rem))]"
      >
        {trails.map((t) => {
          const focus = coverFocus(t.slug);
          return (
            <li key={t.slug} className="w-[260px] shrink-0 snap-start md:w-[300px]">
              <Link
                href={`/trails/${t.slug}`}
                className="group relative block aspect-[4/3] overflow-hidden rounded-2xl bg-forest-800"
              >
                <Image
                  src={t.coverImage!}
                  alt={`${t.name}, ${t.region}`}
                  fill
                  sizes="300px"
                  className="object-cover transition-transform duration-500 group-hover:scale-105"
                  style={focus}
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/5 to-transparent" />
                <StatusBadge trail={t} className="absolute left-3 top-3 bg-white/95" />
                <div className="absolute inset-x-0 bottom-0 p-4 text-white">
                  <div className="text-[11px] uppercase tracking-wider text-white/80">{t.region}</div>
                  <div className="flex items-baseline justify-between gap-2">
                    <span className="truncate font-display text-xl font-semibold leading-tight">{t.name}</span>
                    {t.elevationM != null && (
                      <span className="shrink-0 text-sm tabular-nums text-amber-200">
                        {t.elevationM.toLocaleString("en-US")} m
                      </span>
                    )}
                  </div>
                </div>
              </Link>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
