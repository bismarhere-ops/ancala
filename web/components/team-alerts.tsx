"use client";

import * as React from "react";
import { Bell } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { useLang, useT } from "@/lib/i18n/client";
import { sendError } from "@/lib/send-error";
import { teamCall } from "@/lib/team-api";

type State = "looking" | "impossible" | "iphone" | "blocked" | "off" | "on";

/** The browser wants the key as bytes. */
function toBytes(key: string) {
  const raw = atob(key.replace(/-/g, "+").replace(/_/g, "/"));
  return Uint8Array.from(raw, (c) => c.charCodeAt(0));
}
const sameKey = (a: ArrayBuffer | null | undefined, b: Uint8Array) => !!a && a.byteLength === b.length && new Uint8Array(a).every((x, i) => x === b[i]);

const TEXT: Record<State, string> = {
  looking: "",
  impossible: "This browser cannot show alerts. Try Chrome, Edge or Firefox.",
  iphone: "On an iPhone or iPad, first add this site to your Home Screen (Share, then Add to Home Screen) and open the team page from there.",
  blocked: "This browser blocks alerts from this site. Allow notifications in its settings for this site, then reload the page.",
  off: "Get a message on this device when somebody signs up, sends a report or requests a mountain.",
  on: "This device gets a message for every sign-up, report and request, also after you sign out. It never shows names.",
};

/** Turns push messages on or off for this one phone or computer. */
export function TeamAlerts({ password }: { password: string }) {
  const t = useT();
  const lang = useLang();
  const [state, setState] = React.useState<State>("looking");
  const [busy, setBusy] = React.useState(false);

  const register = React.useCallback(
    (sub: PushSubscription, test: boolean) => {
      const { endpoint, keys } = sub.toJSON();
      return teamCall<{ sent: boolean | null }>(password, "/alerts", { method: "POST", body: { endpoint, keys, lang, test } });
    },
    [password, lang]
  );

  React.useEffect(() => {
    let gone = false;
    (async (): Promise<State> => {
      if (!("serviceWorker" in navigator) || !("PushManager" in window) || !("Notification" in window)) {
        const apple = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
        return apple ? "iphone" : "impossible";
      }
      if (Notification.permission === "denied") return "blocked";
      const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
      if (!sub || Notification.permission !== "granted") return "off";
      try {
        const { publicKey } = await teamCall<{ publicKey: string }>(password, "/alerts");
        // Made for another key, so nothing we send could arrive: turn on anew.
        if (!sameKey(sub.options.applicationServerKey, toBytes(publicKey))) {
          await sub.unsubscribe();
          return "off";
        }
        // The list on the server may have lost this device; telling it again costs nothing.
        await register(sub, false);
      } catch {
        /* no answer right now: this device is still turned on */
      }
      return "on";
    })()
      .catch((): State => "off")
      .then((s) => !gone && setState(s));
    return () => {
      gone = true;
    };
  }, [register, password]);

  async function turnOn() {
    setBusy(true);
    try {
      const allowed = await Notification.requestPermission();
      if (allowed !== "granted") {
        setState(allowed === "denied" ? "blocked" : "off");
        return;
      }
      const { publicKey } = await teamCall<{ publicKey: string }>(password, "/alerts");
      const key = toBytes(publicKey);
      // Fails when the file cannot be fetched, where "ready" would wait forever.
      await navigator.serviceWorker.register("/sw.js");
      const worker = await navigator.serviceWorker.ready;
      let sub = await worker.pushManager.getSubscription();
      if (sub && !sameKey(sub.options.applicationServerKey, key)) {
        await sub.unsubscribe();
        sub = null;
      }
      sub ??= await worker.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key }).catch((err) => {
        console.warn("[alerts]", err);
        throw new Error("This browser could not turn alerts on. Try again, or use another browser.");
      });
      const { sent } = await register(sub, true);
      setState("on");
      if (sent) toast.success(t("Alerts are on. A test message is on its way to this device."));
      else toast.error(t("Alerts are on, but the test message could not be sent. Turn them off and on again."));
    } catch (err) {
      toast.error(sendError(err, t));
    } finally {
      setBusy(false);
    }
  }

  async function turnOff() {
    setBusy(true);
    try {
      const sub = await (await navigator.serviceWorker.getRegistration())?.pushManager.getSubscription();
      if (sub) {
        await teamCall<void>(password, "/alerts", { method: "DELETE", body: { endpoint: sub.endpoint } });
        await sub.unsubscribe();
      }
      setState("off");
      toast.success(t("Alerts are off on this device."));
    } catch (err) {
      toast.error(sendError(err, t));
    } finally {
      setBusy(false);
    }
  }

  if (state === "looking") return null;
  return (
    <section aria-label={t("Alerts")} className="flex flex-col gap-4 rounded-2xl bg-secondary/60 p-5 sm:flex-row sm:items-center sm:justify-between md:px-7">
      <p className="flex gap-3">
        <Bell className="mt-1 size-5 shrink-0 text-primary" aria-hidden="true" />
        <span className="max-w-[64ch]">
          <strong className="font-semibold">{t(state === "on" ? "Alerts are on." : "Alerts are off.")}</strong> {t(TEXT[state])}
        </span>
      </p>
      {state === "off" && (
        <Button type="button" disabled={busy} onClick={turnOn} className="shrink-0">
          {t(busy ? "Turning on…" : "Turn on alerts")}
        </Button>
      )}
      {state === "on" && (
        <Button type="button" variant="outline" disabled={busy} onClick={turnOff} className="shrink-0">
          {t("Turn off")}
        </Button>
      )}
    </section>
  );
}
