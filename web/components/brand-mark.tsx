import * as React from "react";
import { cn } from "@/lib/utils";

/** A volcano with the sun beside it, in the colour of the text around it. */
export function BrandMark({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 28 28" aria-hidden="true" className={cn("size-7", className)}>
      <path d="M1 25C6 21 8 14 10.5 9h2.6c1.4 3 2.6 5.6 4 7.6L19 14c2 4 4 8 8 11z" fill="currentColor" />
      <circle cx="20.5" cy="6.5" r="3" fill="#D4A574" />
    </svg>
  );
}

export function BrandLockup({ className }: { className?: string }) {
  return (
    <span className={cn("flex items-center gap-2.5 font-display text-xl font-medium leading-none", className)}>
      <BrandMark />
      Forest Guardian
    </span>
  );
}
