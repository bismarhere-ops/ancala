import Image from "next/image";
import type { ReactNode } from "react";
import { Ridge } from "@/components/ridge";
import { cn } from "@/lib/utils";

/**
 * Full-bleed page header over a real mountain photo. The gradient keeps the
 * white text readable on bright skies; the credit sits in the corner.
 */
export function PhotoHero({
  src,
  credit,
  eyebrow,
  title,
  children,
  position = "center",
  className,
}: {
  src: string;
  credit?: string | null;
  eyebrow?: ReactNode;
  title: ReactNode;
  children?: ReactNode;
  /** CSS object-position, to keep the subject in frame. */
  position?: string;
  className?: string;
}) {
  return (
    <section className={cn("relative isolate overflow-hidden bg-forest-900 text-white", className)}>
      <Image
        src={src}
        alt=""
        fill
        priority
        sizes="100vw"
        className="-z-10 object-cover"
        style={{ objectPosition: position }}
      />
      <div className="absolute inset-0 -z-10 bg-gradient-to-r from-black/75 via-black/45 to-black/10" />
      <div className="absolute inset-x-0 bottom-0 -z-10 h-1/3 bg-gradient-to-t from-black/50 to-transparent" />
      <div className="container flex min-h-[340px] flex-col justify-end pb-[calc(max(72px,8.34vw)+20px)] pt-16 md:min-h-[520px]">
        {eyebrow && (
          <div className="mb-3 text-base font-medium text-sand">{eyebrow}</div>
        )}
        <h1 className="max-w-3xl font-display text-[2.6rem] font-medium leading-[1.05] text-balance md:text-7xl">
          {title}
        </h1>
        {children && <div className="mt-5 max-w-2xl text-lg text-white/90">{children}</div>}
      </div>
      {credit && <div className="container absolute inset-x-0 bottom-[calc(max(72px,8.34vw)-4px)] text-[13px] text-white/75">{credit}</div>}
      <Ridge shape="b" to="hsl(var(--background))" className="absolute inset-x-0 bottom-0" />
    </section>
  );
}
