"use client";

import Image from "next/image";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** "Photo: Jane Doe, CC BY-SA 4.0". The first word is translated; the name and licence never change. */
export function PhotoCredit({ credit }: { credit: string }) {
  const t = useT();
  const who = credit.replace(/^Photo: /, "");
  return <>{who === credit ? credit : t("Photo: {who}", { who })}</>;
}

/** A framed photo with a caption over its lower edge. Owner photos by default. */
export function CaptionedPhoto({
  src,
  caption,
  credit = "Photo: Jejak Ancala",
  className,
}: {
  src: string;
  /** Already in the reader's language. */
  caption: string;
  credit?: string | null;
  className?: string;
}) {
  return (
    <figure className={cn("relative overflow-hidden rounded-2xl bg-forest-800", className)}>
      <Image src={src} alt={caption} fill sizes="(min-width: 768px) 40vw, 100vw" className="object-cover" />
      <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-5 pt-14 text-base font-medium leading-snug text-white">
        {caption}
        {credit && (
          <span className="mt-1 block text-[13px] font-normal text-white/80">
            <PhotoCredit credit={credit} />
          </span>
        )}
      </figcaption>
    </figure>
  );
}
