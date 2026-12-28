"use client";

import * as React from "react";
import { CheckCircle2, Download, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useFormat, useT } from "@/lib/i18n/client";
import { clearPacks, downloadAllPacks, useOfflineSim, usePackMeta } from "@/lib/offline";
import { cn } from "@/lib/utils";

/** Saves every route for use without signal. Made for a dark ground. */
export function OfflinePackPanel({ slugs, className }: { slugs: string[]; className?: string }) {
  const t = useT();
  const f = useFormat();
  const pack = usePackMeta();
  const [sim, setSim] = useOfflineSim();
  const [open, setOpen] = React.useState(false);
  const [progress, setProgress] = React.useState({ done: 0, total: 1, bytes: 0 });
  const [running, setRunning] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  const start = async () => {
    setOpen(true);
    setRunning(true);
    setError(null);
    try {
      if (typeof caches === "undefined") throw new Error("This browser can't store offline data.");
      await downloadAllPacks(slugs, (done, total, bytes) => setProgress({ done, total, bytes }));
    } catch (e) {
      setError(e instanceof Error ? e.message : "Download failed.");
    } finally {
      setRunning(false);
    }
  };

  const pct = Math.round((progress.done / progress.total) * 100);
  const incomplete = !!pack && !pack.complete;
  const size = (n: number) => (n < 1024 * 1024 ? `${f.num(n / 1024)} KB` : `${f.num(n / 1024 / 1024, 1)} MB`);
  const savedOn = pack ? f.date(pack.savedAt, { day: "numeric", month: "short", year: "numeric" }) : "";

  return (
    <div className={cn("grid gap-x-14 gap-y-8 md:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)] md:items-end", className)}>
      <div>
        <h2 className="text-[34px] font-medium leading-[1.08] text-balance md:text-5xl">{t("Offline field packs")}</h2>
        <p className="mt-4 max-w-[52ch] text-[17px] text-[#c3d1c7]" role="status">
          {!pack
            ? t("Save all {n} routes on this device, with their data, offline guides and pages, for use without signal.", { n: slugs.length })
            : pack.complete
              ? t("Saved on this device: {n} routes, {size}, on {date}.", { n: pack.trails, size: size(pack.bytes), date: savedOn })
              : pack.failed === 1
                ? t("Not complete: 1 file failed on {date}. Download again.", { date: savedOn })
                : t("Not complete: {n} files failed on {date}. Download again.", { n: pack.failed, date: savedOn })}
        </p>
      </div>

      <div>
        <div className="flex flex-wrap gap-3">
          <Button
            onClick={start}
            disabled={running || slugs.length === 0}
            className="h-12 rounded-xl bg-sand px-6 text-base font-semibold text-deep shadow-none hover:bg-[#e0b78b]"
          >
            <Download aria-hidden="true" /> {pack ? t("Update packs") : t("Download all {n} packs", { n: slugs.length })}
          </Button>
          {pack && (
            <Button
              variant="ghost"
              onClick={() => clearPacks()}
              className="h-12 rounded-xl px-4 text-base text-[#e4ebe4] hover:bg-white/10 hover:text-white"
            >
              <Trash2 aria-hidden="true" /> {t("Delete all packs")}
            </Button>
          )}
        </div>
        <p className="mt-3 text-[15px] text-[#c3d1c7]">{t("Each language has its own pack: this one saves the English pages.")}</p>
        <label className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-3 text-[15px]">
          <input type="checkbox" className="size-5 accent-sand" checked={sim} onChange={(e) => setSim(e.target.checked)} />
          {t("Offline test: show only what is saved on this device")}
        </label>
      </div>

      <Dialog open={open} onOpenChange={(o) => !running && setOpen(o)}>
        <DialogContent className="max-w-[min(26rem,calc(100vw-2rem))] rounded-2xl">
          <DialogHeader>
            <DialogTitle className="pr-6 text-2xl font-medium leading-tight">
              {running ? t("Downloading field packs…") : error ? t("Download stopped") : incomplete ? t("Some files failed") : t("Packs saved")}
            </DialogTitle>
            <DialogDescription className="text-base">
              {running
                ? t("Keep this page open. Each route's data, offline guide and pages are saved to this device.")
                : error
                  ? t(error)
                  : incomplete
                    ? pack.failed === 1
                      ? t("1 file could not be saved, so some routes may be missing offline. Try again with a better connection.")
                      : t("{n} files could not be saved, so some routes may be missing offline. Try again with a better connection.", { n: pack.failed })
                    : t("You can now read the routes with no signal. Update the packs before each trip for the latest conditions.")}
            </DialogDescription>
          </DialogHeader>
          <Progress value={pct} aria-label={t("Download progress")} />
          <div className="flex justify-between gap-4 text-sm tabular-nums text-muted-foreground">
            <span>{t("{done} of {total} files", { done: f.num(progress.done), total: f.num(progress.total) })}</span>
            <span>{size(progress.bytes)}</span>
          </div>
          {!running && !error && !incomplete && pack && (
            <p className="flex items-center gap-2 font-medium text-primary">
              <CheckCircle2 className="size-5" aria-hidden="true" /> {t("{size} stored offline", { size: size(pack.bytes) })}
            </p>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
