"use client";

import { useT } from "@/lib/i18n/client";
import { STATUS_LABEL, trailStatus, type TrailStatus } from "@/lib/trail-status";
import type { Trail } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The home page's four status colours: solid for dots and pins, soft for the pill. */
export const STATUS_COLOR: Record<TrailStatus, { dot: string; pin: string; pill: string }> = {
  open: { dot: "bg-[#6a9a78]", pin: "fill-[#6a9a78]", pill: "bg-secondary text-primary" },
  warning: { dot: "bg-[#b9803a]", pin: "fill-[#b9803a]", pill: "bg-[#b9803a]/15 text-[#74470f]" },
  check: { dot: "bg-[#4f7fa8]", pin: "fill-[#4f7fa8]", pill: "bg-[#4f7fa8]/15 text-[#28506f]" },
  closed: { dot: "bg-destructive", pin: "fill-destructive", pill: "bg-destructive/10 text-destructive" },
};

/** A mountain's status as a quiet pill. With "bg-transparent p-0" it is just the dot and the word. */
export function StatusBadge({ trail, className }: { trail: Pick<Trail, "plannable" | "accessStatus" | "advisoryLevel">; className?: string }) {
  const t = useT();
  const s = trailStatus(trail);
  return (
    <span className={cn("inline-flex items-center gap-2 whitespace-nowrap rounded-full px-3 py-1 text-sm font-semibold", STATUS_COLOR[s].pill, className)}>
      <span className={cn("size-2 flex-none rounded-full", STATUS_COLOR[s].dot)} />
      {t(STATUS_LABEL[s])}
    </span>
  );
}
