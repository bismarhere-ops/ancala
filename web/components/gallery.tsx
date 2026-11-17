"use client";

import * as React from "react";
import Image from "next/image";
import { ChevronLeft, ChevronRight, X } from "lucide-react";
import { cn } from "@/lib/utils";

export interface GalleryPhoto {
  src: string;
  caption: string;
  credit?: string | null;
  sourceUrl?: string | null;
}

/** Photos shown before the viewer is opened: one large, four small. */
const PREVIEW = 5;

/**
 * A calm preview (five photos) that opens a full-screen viewer for the rest.
 * Arrow keys, swipe and the on-screen arrows all move between photos.
 */
export function Gallery({ photos }: { photos: GalleryPhoto[] }) {
  const [open, setOpen] = React.useState<number | null>(null);
  const preview = photos.slice(0, PREVIEW);
  const more = photos.length - preview.length;

  return (
    <>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
        {preview.map((g, i) => {
          const last = i === preview.length - 1 && more > 0;
          return (
            <button
              key={g.src}
              onClick={() => setOpen(i)}
              aria-label={last ? `Show all ${photos.length} photos` : `Open photo: ${g.caption}`}
              className={cn(
                "group relative block overflow-hidden rounded-2xl bg-forest-800 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
                i === 0 ? "col-span-2 row-span-2 aspect-[4/3] md:aspect-auto md:min-h-[380px]" : "aspect-[4/3]"
              )}
            >
              <Image
                src={g.src}
                alt={g.caption}
                fill
                sizes={i === 0 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 768px) 25vw, 50vw"}
                className="object-cover transition-transform duration-300 group-hover:scale-105"
              />
              {i === 0 && (
                <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-4 pt-10 text-sm font-medium text-white">
                  {g.caption}
                  {g.credit && <span className="mt-0.5 block text-[11px] font-normal text-white/75">{g.credit}</span>}
                </span>
              )}
              {last && (
                <span className="absolute inset-0 flex flex-col items-center justify-center bg-forest-900/75 text-white">
                  <span className="font-display text-3xl font-semibold">+{more}</span>
                  <span className="text-sm">Show all {photos.length} photos</span>
                </span>
              )}
            </button>
          );
        })}
      </div>
      {open != null && <Viewer photos={photos} index={open} onIndex={setOpen} onClose={() => setOpen(null)} />}
    </>
  );
}

function Viewer({
  photos,
  index,
  onIndex,
  onClose,
}: {
  photos: GalleryPhoto[];
  index: number;
  onIndex: (i: number) => void;
  onClose: () => void;
}) {
  const g = photos[index];
  const go = React.useCallback(
    (d: number) => onIndex((index + d + photos.length) % photos.length),
    [index, photos.length, onIndex]
  );

  React.useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") go(1);
      if (e.key === "ArrowLeft") go(-1);
    };
    window.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [go, onClose]);

  // Swipe left/right on touch screens.
  const startX = React.useRef<number | null>(null);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Photo ${index + 1} of ${photos.length}`}
      className="fixed inset-0 z-[100] flex flex-col bg-black/95 text-white"
      onTouchStart={(e) => (startX.current = e.touches[0].clientX)}
      onTouchEnd={(e) => {
        if (startX.current == null) return;
        const dx = e.changedTouches[0].clientX - startX.current;
        if (Math.abs(dx) > 50) go(dx < 0 ? 1 : -1);
        startX.current = null;
      }}
    >
      <div className="flex items-center justify-between px-4 py-3">
        <span className="text-sm tabular-nums text-white/80">
          {index + 1} / {photos.length}
        </span>
        <button
          autoFocus
          onClick={onClose}
          aria-label="Close photo viewer"
          className="flex size-11 items-center justify-center rounded-full bg-white/10 hover:bg-white/20"
        >
          <X className="size-5" />
        </button>
      </div>
      <div className="relative min-h-0 flex-1">
        <Image key={g.src} src={g.src} alt={g.caption} fill sizes="100vw" className="object-contain" priority />
        <button
          onClick={() => go(-1)}
          aria-label="Previous photo"
          className="absolute left-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 hover:bg-black/70"
        >
          <ChevronLeft className="size-6" />
        </button>
        <button
          onClick={() => go(1)}
          aria-label="Next photo"
          className="absolute right-3 top-1/2 flex size-12 -translate-y-1/2 items-center justify-center rounded-full bg-black/50 hover:bg-black/70"
        >
          <ChevronRight className="size-6" />
        </button>
      </div>
      <div className="px-4 py-4 text-center">
        <div className="font-medium">{g.caption}</div>
        {g.credit && (
          <div className="mt-1 text-xs text-white/70">
            {g.credit}
            {g.sourceUrl && (
              <>
                {" · "}
                <a href={g.sourceUrl} target="_blank" rel="noopener noreferrer" className="underline">
                  source
                </a>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
