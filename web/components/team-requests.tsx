"use client";

import * as React from "react";
import { toast } from "sonner";
import type { KnownTrail } from "@/components/request-desk";
import { REQUEST_STATUS_LABEL } from "@/components/request-steps";
import { DeleteButton, StatusTabs, useBusy, useStatus, type Change } from "@/components/team-parts";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useFormat, useT } from "@/lib/i18n/client";
import { teamCall, type RequestsAnswer } from "@/lib/team-api";
import type { RequestStatus, TeamRequest } from "@/lib/types";

const STATUSES: RequestStatus[] = ["new", "checking", "added", "declined"];
const SELECT = "h-11 w-full rounded-lg border border-input bg-background px-3 text-base";

const move = (counts: RequestsAnswer["counts"], from: RequestStatus, to: RequestStatus | null) => {
  const next = { ...counts, [from]: Math.max(0, (counts[from] ?? 0) - 1) };
  if (to) next[to] = (next[to] ?? 0) + 1;
  return next;
};

export function TeamRequests({ answer, alerted, trails, change, onChange }: { answer: RequestsAnswer; alerted: number; trails: KnownTrail[]; change: Change; onChange: (next: (now: RequestsAnswer) => RequestsAnswer) => void }) {
  const t = useT();
  const [status, setStatus] = useStatus<RequestStatus>(STATUSES.find((s) => (answer.counts[s] ?? 0) > 0) ?? "new", "new", alerted);
  const total = Object.values(answer.counts).reduce((a, b) => a + (b ?? 0), 0);

  return (
    <section aria-label={t("Mountain requests")}>
      <StatusTabs all={STATUSES} labels={REQUEST_STATUS_LABEL} counts={answer.counts} value={status} onPick={setStatus} />
      {answer.list.length < total && (
        <p className="mt-3 text-[15px] text-muted-foreground">{t("Showing {n} of {total}.", { n: answer.list.length, total })}</p>
      )}
      {!answer.list.some((r) => r.status === status) && <p className="mt-8 border-t pt-6 text-lg text-muted-foreground">{t("No requests here.")}</p>}
      {/* Every card stays on the page, so a half-written note survives a look at another list. */}
      <ul className="mt-6 space-y-6">
        {answer.list.map((r) => (
          <li key={r.code} hidden={r.status !== status} className="rounded-2xl border bg-card p-5 md:p-7">
            <RequestCard
              request={r}
              trails={trails}
              onSave={(changes) =>
                change(async (p) => {
                  const next = await teamCall<TeamRequest>(p, `/requests/${r.code}`, { method: "PATCH", body: changes });
                  onChange((now) => ({ counts: move(now.counts, r.status, next.status), list: now.list.map((x) => (x.code === next.code ? next : x)) }));
                  toast.success(next.status === r.status ? t("Saved.") : t("Moved to: {list}", { list: t(REQUEST_STATUS_LABEL[next.status]) }));
                })
              }
              onDelete={() =>
                change(async (p) => {
                  await teamCall<void>(p, `/requests/${r.code}`, { method: "DELETE" });
                  onChange((now) => ({ counts: move(now.counts, r.status, null), list: now.list.filter((x) => x.code !== r.code) }));
                  toast.success(t("Deleted."));
                })
              }
            />
          </li>
        ))}
      </ul>
    </section>
  );
}

interface Fields {
  status: RequestStatus;
  note: string;
  mountain: string;
  province: string;
  trailSlug: string;
}

function RequestCard({ request: r, trails, onSave, onDelete }: { request: TeamRequest; trails: KnownTrail[]; onSave: (c: Partial<Fields>) => Promise<boolean>; onDelete: () => Promise<boolean> }) {
  const t = useT();
  const f = useFormat();
  const day = (iso: string) => f.date(iso, { day: "numeric", month: "short", year: "numeric" });
  const isNew = r.kind === "new";
  const saved: Fields = { status: r.status, note: r.note ?? "", mountain: r.mountain, province: r.province ?? "", trailSlug: r.trail?.slug ?? "" };
  // Only what this person touched. The rest follows the server, so saving never
  // puts back an old value over a colleague's newer one.
  const [draft, setDraft] = React.useState<Partial<Fields>>({});
  const now = { ...saved, ...draft };
  const edit = (change: Partial<Fields>) => setDraft((d) => ({ ...d, ...change }));
  const changes = Object.fromEntries(Object.entries(draft).filter(([k, v]) => v !== saved[k as keyof Fields])) as Partial<Fields>;
  // The link to its page belongs to "on the site" only.
  if (isNew && now.status !== "added") {
    delete changes.trailSlug;
    if (saved.trailSlug) changes.trailSlug = "";
  }
  const [busy, run] = useBusy();
  const id = (name: string) => `${r.code}-${name}`;

  async function save() {
    const sent = draft;
    // What was typed while this was on its way is not saved yet: keep it.
    if (await run(() => onSave(changes))) setDraft((d) => Object.fromEntries(Object.entries(d).filter(([k, v]) => v !== sent[k as keyof Fields])));
  }

  return (
    <div className="grid gap-7 lg:grid-cols-2 lg:gap-12">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h2 className="text-2xl font-medium">{isNew ? r.mountain : t("Info on {name}", { name: r.mountain })}</h2>
        <p className="mt-1 text-[15px] text-muted-foreground">
          {[r.code, t("Sent {date}", { date: day(r.createdAt) }), r.updatedAt !== r.createdAt && t("Updated {date}", { date: day(r.updatedAt) }), r.province].filter(Boolean).join(" · ")}
        </p>
        <p className="mt-4 whitespace-pre-line">{r.notes ?? <span className="text-muted-foreground">{t("No details given.")}</span>}</p>
        {r.sourceUrl && (
          <p className="mt-3 text-[15px]">
            {t("Their link:")}{" "}
            <a href={r.sourceUrl} target="_blank" rel="noopener noreferrer nofollow" className="font-medium text-primary underline underline-offset-4">
              {r.sourceUrl}
            </a>
          </p>
        )}
        <p className="mt-3 text-[15px]">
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
          save();
        }}
      >
        <div className="space-y-1.5">
          <Label htmlFor={id("status")}>{t("Status")}</Label>
          <select id={id("status")} className={SELECT} value={now.status} onChange={(e) => edit({ status: e.target.value as RequestStatus })}>
            {STATUSES.map((s) => (
              <option key={s} value={s}>
                {t(REQUEST_STATUS_LABEL[s])}
              </option>
            ))}
          </select>
        </div>
        {isNew && now.status === "added" && (
          <div className="space-y-1.5">
            <Label htmlFor={id("trail")}>{t("Its page on this site")}</Label>
            <select id={id("trail")} className={SELECT} value={now.trailSlug} onChange={(e) => edit({ trailSlug: e.target.value })}>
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
              <Input id={id("mountain")} value={now.mountain} onChange={(e) => edit({ mountain: e.target.value })} required minLength={2} maxLength={80} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor={id("province")}>{t("Province shown to everyone")}</Label>
              <Input id={id("province")} value={now.province} onChange={(e) => edit({ province: e.target.value })} maxLength={80} />
            </div>
          </div>
        )}
        <div className="space-y-1.5">
          <Label htmlFor={id("note")}>{t("Note to the person who asked")}</Label>
          <Textarea id={id("note")} rows={2} maxLength={500} value={now.note} onChange={(e) => edit({ note: e.target.value })} />
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Button type="submit" disabled={busy || Object.keys(changes).length === 0}>
            {t("Save")}
          </Button>
          <DeleteButton busy={busy} onDelete={() => run(onDelete)} />
        </div>
      </form>
    </div>
  );
}
