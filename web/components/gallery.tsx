"use client";

import * as React from "react";
import Image from "next/image";
import * as Dialog from "@radix-ui/react-dialog";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { PhotoCredit } from "@/components/captioned-photo";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

export interface GalleryPhoto {
  src: string;
  caption: string;
  credit?: string | null;
  sourceUrl?: string | null;
}

/** Photos shown before the viewer is opened: one large, four small. */
const PREVIEW = 5;

/** Where each preview photo sits, by how many there are, so no row is left half empty. */
const LAYOUT: Record<number, string[]> = {
  1: ["col-span-2 md:col-span-4 aspect-[3/2] md:aspect-[21/9]"],
  2: ["col-span-2 aspect-[3/2]", "col-span-2 aspect-[3/2]"],
  3: ["col-span-2 md:row-span-2 aspect-[3/2]", "aspect-square md:col-span-2 md:aspect-auto", "aspect-square md:col-span-2 md:aspect-auto"],
  4: ["col-span-2 md:row-span-2 aspect-[3/2]", "aspect-square", "aspect-square", "col-span-2 aspect-[2/1] md:aspect-auto"],
  5: ["col-span-2 md:row-span-2 aspect-[3/2]", "aspect-square md:aspect-auto", "aspect-square md:aspect-auto", "aspect-square md:aspect-auto", "aspect-square md:aspect-auto"],
};

/**
 * A calm preview (five photos) that opens a full-screen viewer for the rest.
 * Arrow keys, swipe and the on-screen arrows all move between photos.
 */
export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const t = useT();
  const [open, setOpen] = React.useState<number | null>(null);
  const opener = React.useRef<HTMLButtonElement | null>(null);
  const preview = photos.slice(0, PREVIEW);
  const more = photos.length - preview.length;

  return (
    <>
      <div className="grid grid-cols-2 gap-2.5 md:grid-cols-4">
        {preview.map((g, i) => {
          const last = i === preview.length - 1 && more > 0;
          return (
            <button
              key={g.src}
              type="button"
              onClick={(e) => {
                opener.current = e.currentTarget;
                setOpen(i);
              }}
              aria-label={last ? t("See all {n} photos", { n: photos.length }) : t("Open photo: {caption}", { caption: g.caption })}
              className={cn("group relative block overflow-hidden rounded-2xl bg-forest-800 text-left", LAYOUT[preview.length][i])}
            >
              <Image
                src={g.src}
                alt={g.caption}
                fill
                sizes={i === 0 || preview.length < 4 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                className="object-cover motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-105"
              />
              {i === 0 && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/80 to-transparent p-4 pt-14 font-medium leading-snug text-white sm:p-5 sm:pt-16">
                  {g.caption}
                  {g.credit && (
                    <span className="mt-1 block text-[13px] font-normal text-white/80">
                      <PhotoCredit credit={g.credit} />
                    </span>
                  )}
                </span>
              )}
              {last && (
                <span className="absolute inset-0 flex items-center justify-center bg-deep/70 p-3 text-center font-semibold text-white">
                  {t("See all {n} photos", { n: photos.length })}
                </span>
              )}
            </button>
          );
        })}
      </div>
      <Dialog.Root open={open != null} onOpenChange={(on) => !on && setOpen(null)}>
        {open != null && <Viewer photos={photos} index={open} onIndex={setOpen} opener={opener} />}
      </Dialog.Root>
    </>
  );
}

function Viewer({
  photos,
  index,
  onIndex,
  opener,
}: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (i: number) => void;
  opener: React.RefObject<HTMLButtonElement | null>;
}) {
  const t = useT();
  const g = photos[index];
  const go = (d: number) => onIndex((index + d + photos.length) % photos.length);
  // Swipe left/right on touch screens.
  const startX = React.useRef<number | null>(null);

  return (
    <Dialog.Portal>
      <Dialog.Content
        aria-describedby={undefined}
        className="fixed inset-0 z-[100] flex flex-col bg-[#0b120d] text-white"
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") go(1);
          if (e.key === "ArrowLeft") go(-1);
        }}
        onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
        onTouchEnd={(e) => {
          if (startX.current == null) return;
          const dx = e.changedTouches[0].clientX - startX.current;
          if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
          startX.current = null;
        }}
        onCloseAutoFocus={(e) => {
          // Back to the photo the viewer was opened from.
          e.preventDefault();
          opener.current?.focus();
        }}
      >
        <div className="flex items-center justify-between px-4 py-3">
          <Dialog.Title className="font-sans text-base font-normal tabular-nums tracking-normal text-white/85">
            {photos.length > 1 ? t("Photo {n} of {total}", { n: index + 1, total: photos.length }) : t("Photo")}
          </Dialog.Title>
          <Dialog.Close aria-label={t("Close the photo viewer")} className="flex size-12 items-center justify-center rounded-full bg-white/10 hover:bg-white/20">
            <X className="size-5" aria-hidden />
          </Dialog.Close>
        </div>
        <div className="relative min-h-0 flex-1">
          <Image key={g.src} src={g.src} alt={g.caption} fill sizes="100vw" className="object-contain" priority />
          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={() => go(-1)}
                aria-label={t("Previous photo")}
                className="absolute left-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 hover:bg-black/70"
              >
                <ChevronLeft className="size-6" aria-hidden />
              </button>
              <button
                type="button"
                onClick={() => go(1)}
                aria-label={t("Next photo")}
                className="absolute right-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 hover:bg-black/70"
              >
                <ChevronRight className="size-6" aria-hidden />
              </button>
            </>
          )}
        </div>
        <div className="px-4 py-5 text-center">
          <p className="font-medium">{g.caption}</p>
          {g.credit && (
            <p className="mt-1 text-[13px] text-white/80">
              <PhotoCredit credit={g.credit} />
              {g.sourceUrl && (
                <>
                  {" · "}
                  <a href={g.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline underline-offset-4">
                    {t("photo source")}
                  </a>
                </>
              )}
            </p>
          )}
        </div>
      </Dialog.Content>
    </Dialog.Portal>
  );
}
