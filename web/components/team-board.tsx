"use client";

import * as React from "react";
import { toast } from "sonner";
import type { KnownTrail } from "@/components/request-desk";
import { TeamAlerts } from "@/components/team-alerts";
import type { Change } from "@/components/team-parts";
import { TeamReports } from "@/components/team-reports";
import { TeamRequests } from "@/components/team-requests";
import { TeamVolunteers } from "@/components/team-volunteers";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useT } from "@/lib/i18n/client";
import { sendError } from "@/lib/send-error";
import { teamCall, WrongPassword, type ReportsAnswer, type RequestsAnswer, type VolunteersAnswer } from "@/lib/team-api";
import { cn } from "@/lib/utils";

const KEY = "fg-team";

/** The password stays in this tab only. */
const remembered = () => {
  try {
    return window.sessionStorage.getItem(KEY) ?? "";
  } catch {
    return "";
  }
};
const remember = (password: string | null) => {
  try {
    if (password === null) window.sessionStorage.removeItem(KEY);
    else window.sessionStorage.setItem(KEY, password);
  } catch {
    /* blocked storage: the password is asked again after a reload */
  }
};

const SECTIONS = ["sign-ups", "reports", "requests"] as const;
type Section = (typeof SECTIONS)[number];
const LABEL: Record<Section, string> = { "sign-ups": "Volunteer sign-ups", reports: "Trail reports", requests: "Mountain requests" };

/** The part of this page an address asks for: /team?show=reports */
const asked = (address: string) => SECTIONS.find((s) => s === new URL(address).searchParams.get("show"));

interface Data {
  volunteers: VolunteersAnswer;
  reports: ReportsAnswer;
  requests: RequestsAnswer;
}

export function TeamBoard({ trails }: { trails: KnownTrail[] }) {
  const t = useT();
  const [password, setPassword] = React.useState<string | null>(null);
  const [data, setData] = React.useState<Data | null>(null);
  const [section, setSection] = React.useState<Section>("sign-ups");
  const [typed, setTyped] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  // An answer that arrives after signing out, or after a newer question, is dropped.
  const turn = React.useRef(0);
  // Counts finished changes, so an older list never undoes one on the screen.
  const changed = React.useRef(0);
  // Goes up when an alert is clicked: the lists then show what is new.
  const [alerted, setAlerted] = React.useState(0);

  const leave = React.useCallback(() => {
    turn.current += 1;
    remember(null);
    setPassword(null);
    setData(null);
    setTyped("");
    setBusy(false);
  }, []);

  const load = React.useCallback(
    async (given: string) => {
      const mine = (turn.current += 1);
      setBusy(true);
      setMessage("");
      try {
        let next: Data;
        let before: number;
        do {
          before = changed.current;
          // One first: a wrong password then costs one of the ten tries, not three.
          const volunteers = await teamCall<VolunteersAnswer>(given, "/volunteers");
          const [reports, requests] = await Promise.all([teamCall<ReportsAnswer>(given, "/reports"), teamCall<RequestsAnswer>(given, "/requests")]);
          if (turn.current !== mine) return;
          next = { volunteers, reports, requests };
        } while (changed.current !== before);
        setData(next);
        setPassword(given);
        setTyped("");
        remember(given);
        setBusy(false);
      } catch (err) {
        if (turn.current !== mine) return;
        if (err instanceof WrongPassword) leave();
        setBusy(false);
        setMessage(sendError(err, t));
      }
    },
    [t, leave]
  );

  React.useEffect(() => {
    setSection(asked(window.location.href) ?? "sign-ups");
    const saved = remembered();
    if (saved) load(saved);
  }, [load]);

  // On a phone the open tab may lie outside the row; bring it into view.
  const tabs = React.useRef<HTMLDivElement>(null);
  const ready = data !== null;
  React.useEffect(() => {
    const open = tabs.current?.querySelector<HTMLElement>("[aria-pressed=true]");
    if (open) tabs.current?.scrollBy({ left: open.getBoundingClientRect().left - tabs.current.getBoundingClientRect().left - 20 });
  }, [section, ready]);

  // Clicking an alert brings this page forward; then it should show what came in.
  React.useEffect(() => {
    if (!("serviceWorker" in navigator)) return;
    const onAlert = (e: MessageEvent) => {
      if (e.data?.type !== "fg-alert") return;
      setSection((now) => asked(e.data.url) ?? now);
      setAlerted((n) => n + 1);
      if (password !== null) load(password);
    };
    navigator.serviceWorker.addEventListener("message", onAlert);
    return () => navigator.serviceWorker.removeEventListener("message", onAlert);
  }, [password, load]);

  const change = React.useCallback<Change>(
    async (run) => {
      const mine = turn.current;
      try {
        await run(password ?? "");
        changed.current += 1;
        return true;
      } catch (err) {
        if (err instanceof WrongPassword && turn.current === mine) leave();
        toast.error(sendError(err, t));
        return false;
      }
    },
    [password, leave, t]
  );

  if (password === null || !data)
    return (
      <form
        className="mt-6 max-w-md space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (typed.trim()) load(typed.trim());
        }}
      >
        <p className="text-muted-foreground">{t("For the Forest Guardian team. Visitors' names and emails are here, so please sign out on a shared computer.")}</p>
        <div className="space-y-1.5">
          <Label htmlFor="team-password">{t("Team password")}</Label>
          <Input id="team-password" type="password" autoComplete="current-password" value={typed} onChange={(e) => setTyped(e.target.value)} aria-describedby="team-message" />
        </div>
        <p id="team-message" role="alert" className="min-h-6 text-[15px] text-destructive">
          {message}
        </p>
        <Button type="submit" disabled={busy || !typed.trim()}>
          {t(busy ? "Checking…" : "Sign in")}
        </Button>
      </form>
    );

  const waiting: Record<Section, number> = {
    "sign-ups": data.volunteers.list.filter((v) => v.status === "pending").length,
    reports: data.reports.list.filter((r) => r.status === "new").length,
    requests: data.requests.counts.new ?? 0,
  };
  return (
    <div className="mt-6">
      <TeamAlerts password={password} />
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-b">
        <div ref={tabs} className="no-scrollbar -mx-5 flex max-w-[100vw] gap-6 overflow-x-auto px-5 sm:mx-0 sm:px-0" role="group" aria-label={t("Team page")}>
          {SECTIONS.map((id) => (
            <button
              key={id}
              type="button"
              aria-pressed={section === id}
              onClick={() => setSection(id)}
              className={cn("min-h-12 shrink-0 whitespace-nowrap border-b-2 text-lg font-medium", section === id ? "border-primary" : "border-transparent text-muted-foreground hover:text-foreground")}
            >
              {t(LABEL[id])}
              {waiting[id] > 0 && (
                <span className="ml-2 inline-flex min-w-6 justify-center rounded-full bg-primary px-2 text-sm leading-6 text-primary-foreground">{waiting[id]}</span>
              )}
            </button>
          ))}
        </div>
        <div className="flex gap-2 pb-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => load(password)}>
            {t(busy ? "Loading…" : "Refresh")}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={leave}>
            {t("Sign out")}
          </Button>
        </div>
      </div>
      {message && (
        <p role="alert" className="mt-3 text-destructive">
          {message}
        </p>
      )}
      {/* All stay on the page, so half-written notes survive a look at another list. */}
      <div hidden={section !== "sign-ups"}>
        <TeamVolunteers
          answer={data.volunteers}
          alerted={alerted}
          change={change}
          onChange={(volunteers) => setData((now) => now && { ...now, volunteers: volunteers(now.volunteers) })}
        />
      </div>
      <div hidden={section !== "reports"}>
        <TeamReports
          answer={data.reports}
          alerted={alerted}
          change={change}
          onChange={(reports) => setData((now) => now && { ...now, reports: reports(now.reports) })}
        />
      </div>
      <div hidden={section !== "requests"}>
        <TeamRequests
          answer={data.requests}
          alerted={alerted}
          trails={trails}
          change={change}
          onChange={(requests) => setData((now) => now && { ...now, requests: requests(now.requests) })}
        />
      </div>
    </div>
  );
}
