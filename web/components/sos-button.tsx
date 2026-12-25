"use client";

import * as React from "react";
import { LifeBuoy, MessageSquare, Phone, Radio, Share2 } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { getPositionOnce, type GpsFix } from "@/lib/use-gps";
import { formatCoords, mapsLink } from "@/lib/geo";
import { useFormat, usePath, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/**
 * Emergency help. It does not "broadcast" anything by itself: it opens the
 * phone's dialer for 112 (national emergency) or 115 (Basarnas search and
 * rescue), and prepares a text with the hiker's GPS position that they send
 * to anyone. Calls and SMS work on basic cell signal with no internet.
 */
export function SosButton({ className, compact = false }: { className?: string; compact?: boolean }) {
  const pathname = usePath();
  const t = useT();
  const f = useFormat();
  const [open, setOpen] = React.useState(false);
  const [fix, setFix] = React.useState<GpsFix | null>(null);
  const [locating, setLocating] = React.useState(false);

  // "/trails/rinjani" or "/trails/rinjani/telemetry" -> "rinjani"
  const trail = pathname.match(/^\/trails\/([^/]+)/)?.[1] ?? null;

  React.useEffect(() => {
    if (!open) return;
    setLocating(true);
    getPositionOnce().then((f) => {
      setFix(f);
      setLocating(false);
    });
  }, [open]);

  const message = [
    t("SOS - I need help."),
    trail ? t("Trail: {name}.", { name: trail }) : null,
    fix
      ? t("My position: {lat}, {lng} (±{m} m)", { lat: fix.lat.toFixed(5), lng: fix.lng.toFixed(5), m: Math.round(fix.accuracy) })
      : t("My position is unknown (no GPS fix)."),
    fix?.altitude != null ? t("Altitude ~{m} m.", { m: Math.round(fix.altitude) }) : null,
    fix ? mapsLink(fix) : null,
  ]
    .filter(Boolean)
    .join(" ");

  const share = async () => {
    try {
      await navigator.share({ title: "SOS", text: message });
    } catch {
      /* cancelled */
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <button
          type="button"
          className={cn(
            "inline-flex min-h-11 flex-none items-center gap-2 rounded-full bg-destructive px-3.5 text-[15px] font-semibold text-white hover:bg-destructive/90 sm:px-[18px]",
            className
          )}
        >
          <Radio className="hidden size-4 sm:block" aria-hidden="true" /> SOS
          {!compact && <span className="sr-only">{t("Emergency help")}</span>}
        </button>
      </DialogTrigger>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <LifeBuoy className="size-5" /> {t("Emergency help")}
          </DialogTitle>
          <DialogDescription>
            {t("Calls and text messages work on basic signal, without internet. Stay where you are if you can, and keep your phone warm to save battery.")}
          </DialogDescription>
        </DialogHeader>

        <div className="rounded-lg border bg-muted/50 p-3 text-sm">
          <div className="font-semibold text-muted-foreground">{t("Your position")}</div>
          {locating ? (
            <p className="mt-1">{t("Getting a GPS fix…")}</p>
          ) : fix ? (
            <>
              <p className="mt-1 font-mono text-base font-semibold tabular-nums">{formatCoords(fix)}</p>
              <p className="font-mono text-xs tabular-nums text-muted-foreground">
                {fix.lat.toFixed(5)}, {fix.lng.toFixed(5)} · ±{Math.round(fix.accuracy)} m
                {fix.altitude != null && ` · ${t("{m} m altitude", { m: f.num(Math.round(fix.altitude)) })}`}
              </p>
              <p className="mt-1 text-xs text-muted-foreground">{t("Read these numbers to the operator.")}</p>
            </>
          ) : (
            <p className="mt-1">
              {t("No GPS fix. Allow location access, or describe the nearest checkpoint to the operator.")}
            </p>
          )}
        </div>

        <div className="grid gap-2">
          <Button asChild size="lg" variant="destructive" className="h-12 text-base">
            <a href="tel:112">
              <Phone /> {t("Call 112 (emergency)")}
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11">
            <a href="tel:115">
              <Phone /> {t("Call 115 (Basarnas search and rescue)")}
            </a>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-11">
            <a href={`sms:?&body=${encodeURIComponent(message)}`}>
              <MessageSquare /> {t("Text my location to a contact")}
            </a>
          </Button>
          {typeof navigator !== "undefined" && "share" in navigator && (
            <Button size="lg" variant="ghost" className="h-11" onClick={share}>
              <Share2 /> {t("Share my location")}
            </Button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
