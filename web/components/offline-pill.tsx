"use client";

import Link from "@/components/link";
import { useT } from "@/lib/i18n/client";
import { useOnline, useOfflineSim, usePackMeta } from "@/lib/offline";
import { cn } from "@/lib/utils";

/**
 * Honest connection badge: "Offline ready" only once packs are actually
 * downloaded. Links to the pack controls on the trails page.
 */
export function OfflinePill({ className }: { className?: string }) {
  const online = useOnline();
  const [sim] = useOfflineSim();
  const pack = usePackMeta();
  const t = useT();

  const state = sim
    ? { label: "Offline test", dot: "bg-amber-500" }
    : !online
      ? pack
        ? { label: "Offline, pack saved", dot: "bg-amber-500" }
        : { label: "Offline", dot: "bg-red-500" }
      : pack?.complete
        ? { label: "Offline ready", dot: "bg-telemetry" }
        : { label: "Online", dot: "bg-[#5fbf7d]" };

  return (
    <Link
      href="/trails#offline"
      title={
        pack
          ? pack.complete
            ? t("Offline packs saved for {n} trails", { n: pack.trails })
            : t("Offline packs incomplete: {n} file(s) failed. Download again.", { n: pack.failed })
          : t("Download trail packs for offline use")
      }
      className={cn("inline-flex items-center gap-2 whitespace-nowrap px-4 text-[15px] font-medium", className)}
    >
      <span className={cn("size-2 rounded-full", state.dot)} />
      {t(state.label)}
    </Link>
  );
}
