"use client";

import * as React from "react";
import { toast } from "sonner";
import type { KnownTrail } from "@/components/request-desk";
import { REQUEST_STATUS_LABEL } from "@/components/request-steps";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFormat, useT } from "@/lib/i18n/client";
import type { RequestStatus, TeamRequest } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUSES: RequestStatus[] = ["new", "checking", "added", "declined"];
const KEY = "fg-team";
const SELECT = "h-11 w-full rounded-lg border border-input bg-background px-3 text-base";

class Refused extends Error {}

/** The password stays in this tab only, and goes nowhere but our own API. */
async function call<T>(password: string, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api/team${path}`, {
    method: init.method,
    cache: "no-store",
    headers: {
      authorization: `Bearer ${password}`,
      "x-fg-refresh": "1", // the service worker must not keep a copy
      ...(init.body !== undefined && { "content-type": "application/json" }),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (res.status === 204) return undefined as T;
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new Refused("Wrong password");
  if (!res.ok) throw new Error(json?.message || "Something went wrong.");
  return json.data as T;
}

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

export function TeamBoard({ trails }: { trails: KnownTrail[] }) {
  const t = useT();
  const [password, setPassword] = React.useState<string | null>(null);
  const [requests, setRequests] = React.useState<TeamRequest[]>([]);
  const [status, setStatus] = React.useState<RequestStatus>("new");
  const [typed, setTyped] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);

  const leave = React.useCallback(() => {
    remember(null);
    setPassword(null);
    setRequests([]);
    setTyped("");
  }, []);

  const enter = React.useCallback(
    async (given: string) => {
      setBusy(true);
      setMessage("");
      try {
        const list = await call<TeamRequest[]>(given, "/requests");
        setRequests(list);
        setPassword(given);
        setTyped("");
        remember(given);
        setStatus(STATUSES.find((s) => list.some((r) => r.status === s)) ?? "new");
      } catch (err) {
        if (err instanceof Refused) remember(null);
        setMessage(t(err instanceof Error ? err.message : "Something went wrong."));
      } finally {
        setBusy(false);
      }
    },
    [t]
  );

  React.useEffect(() => {
    const saved = remembered();
    if (saved) enter(saved);
  }, [enter]);

  /** Runs one change. Signs out when the password is no longer right. */
  async function change(run: (password: string) => Promise<void>) {
    try {
      await run(password ?? "");
      return true;
    } catch (err) {
      if (err instanceof Refused) leave();
      toast.error(t(err instanceof Error ? err.message : "Something went wrong."));
      return false;
    }
  }

  if (password === null)
    return (
      <form
        className="mt-6 max-w-md space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          if (typed) enter(typed);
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
        <Button type="submit" disabled={busy || !typed}>
          {t(busy ? "Checking…" : "Sign in")}
        </Button>
      </form>
    );

  const shown = requests.filter((r) => r.status === status);
  return (
    <div className="mt-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex flex-wrap gap-2" role="group" aria-label={t("Status")}>
          {STATUSES.map((s) => (
            <button
              key={s}
              type="button"
              aria-pressed={status === s}
              onClick={() => setStatus(s)}
              className={cn("min-h-11 rounded-full border px-4 text-[15px] font-medium", status === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary")}
            >
              {t(REQUEST_STATUS_LABEL[s])} <span className="opacity-70">{requests.filter((r) => r.status === s).length}</span>
            </button>
          ))}
        </div>
        <div className="flex gap-2">
          <Button type="button" variant="outline" size="sm" disabled={busy} onClick={() => enter(password)}>
            {t("Refresh")}
          </Button>
          <Button type="button" variant="outline" size="sm" onClick={leave}>
            {t("Sign out")}
          </Button>
        </div>
      </div>
      {message && <p role="alert" className="mt-3 text-destructive">{message}</p>}
      {shown.length === 0 ? (
        <p className="mt-8 border-t pt-6 text-lg text-muted-foreground">{t("No requests here.")}</p>
      ) : (
        <ul className="mt-8 space-y-6">
          {shown.map((r) => (
            <li key={r.code} className="rounded-2xl border bg-card p-5 md:p-7">
              <TeamCard
                request={r}
                trails={trails}
                onSave={(changes) =>
                  change(async (p) => {
                    const next = await call<TeamRequest>(p, `/requests/${r.code}`, { method: "PATCH", body: changes });
                    setRequests((now) => now.map((x) => (x.code === next.code ? next : x)));
                    toast.success(t("Saved."));
                  })
                }
                onDelete={() =>
                  change(async (p) => {
                    await call<void>(p, `/requests/${r.code}`, { method: "DELETE" });
                    setRequests((now) => now.filter((x) => x.code !== r.code));
                    toast.success(t("Deleted."));
                  })
                }
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

type Changes = { status: RequestStatus; note: string; mountain?: string; province?: string; trailSlug?: string };

function TeamCard({ request: r, trails, onSave, onDelete }: { request: TeamRequest; trails: KnownTrail[]; onSave: (c: Changes) => Promise<boolean>; onDelete: () => Promise<boolean> }) {
  const t = useT();
  const f = useFormat();
  const day = (iso: string) => f.date(iso, { day: "numeric", month: "short", year: "numeric" });
  const [status, setStatus] = React.useState(r.status);
  const [note, setNote] = React.useState(r.note ?? "");
  const [mountain, setMountain] = React.useState(r.mountain);
  const [province, setProvince] = React.useState(r.province ?? "");
  const [trailSlug, setTrailSlug] = React.useState(r.trail?.slug ?? "");
  const [busy, setBusy] = React.useState(false);
  const [sure, setSure] = React.useState(false);
  const id = (name: string) => `${r.code}-${name}`;
  const isNew = r.kind === "new";

  async function run(action: () => Promise<boolean>) {
    setBusy(true);
    await action();
    setBusy(false);
  }

  return (
    <div className="grid gap-7 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0">
        <h2 className="text-2xl font-medium">{isNew ? r.mountain : t("Info on {name}", { name: r.mountain })}</h2>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {[r.code, t("Sent {date}", { date: day(r.createdAt) }), r.updatedAt !== r.createdAt && t("Updated {date}", { date: day(r.updatedAt) }), r.province].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-4 whitespace-pre-line break-words">{r.notes ?? <span className="text-muted-foreground">{t("No details given.")}</span>}</p>
        {r.sourceUrl && (
          <p className="mt-3 break-all text-[15px]">
            {t("Their link:")}{" "}
            <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="font-medium text-primary underline underline-offset-4">
              {r.sourceUrl}
            </a>
          </p>
        )}
        <p className="mt-3 break-words text-[15px]">
          {r.contact.name || r.contact.email ? (
            <>
              {t("From:")} {r.contact.name}{" "}
              {r.contact.email && (
                <a href={`mailto:${r.contact.email}`} className="font-medium text-primary underline underline-offset-4">
                  {r.contact.email}
                </a>
              )}
            </>
          ) : (
            <span className="text-muted-foreground">{t("No name or email given.")}</span>
          )}{" "}
          <span className="text-muted-foreground">({t(r.lang === "id" ? "wrote in Indonesian" : "wrote in English")})</span>
        </p>
      </div>

      <form
        className="space-y-4"
        onSubmit={(e) => {
          e.preventDefault();
          run(() =>
            onSave({
              status,
              note,
              ...(isNew && { mountain, province }),
              ...(isNew && (status === "added" || r.trail) && { trailSlug: status === "added" ? trailSlug : "" }),
            })
          );
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor={id("status")}>{t("Status")}</Label>
          <select id={id("status")} className={SELECT} value={status} onChange={(e) => setStatus(e.target.value as RequestStatus)}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(REQUEST_STATUS_LABEL[s])}
              </option>
            ))}
          </select>
        </div>
        {isNew && status === "added" && (
          <div className="space-y-1.5">
            <Label htmlFor={id("trail")}>{t("Its page on this site")}</Label>
            <select id={id("trail")} className={SELECT} value={trailSlug} onChange={(e) => setTrailSlug(e.target.value)}>
              <option value="">{t("Choose the mountain")}</option>
              {trails.map((x) => (
                <option key={x.slug} value={x.slug}>
                  {x.name}
                </option>
              ))}
            </select>
          </div>
        )}
        {isNew && (
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor={id("mountain")}>{t("Name shown to everyone")}</Label>
              <Input id={id("mountain")} value={mountain} onChange={(e) => setMountain(e.target.value)} required minLength={2} maxLength={80} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={id("province")}>{t("Province")}</Label>
              <Input id={id("province")} value={province} onChange={(e) => setProvince(e.target.value)} maxLength={80} />
            </div>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor={id("note")}>{t("Note to the person who asked")}</Label>
          <Textarea id={id("note")} rows={2} maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy}>
            {t("Save")}
          </Button>
          {sure ? (
            <>
              <Button type="button" variant="destructive" disabled={busy} onClick={() => run(onDelete)}>
                {t("Delete for good")}
              </Button>
              <Button type="button" variant="ghost" disabled={busy} onClick={() => setSure(false)}>
                {t("Keep it")}
              </Button>
            </>
          ) : (
            <Button type="button" variant="ghost" disabled={busy} onClick={() => setSure(true)}>
              {t("Delete")}
            </Button>
          )}
        </div>
      </form>
    </div>
  );
}
