"use client";

import * as React from "react";
import { toast } from "sonner";
import Link from "@/components/link";
import { DeleteButton, StatusTabs, useBusy, useStatus, type Change } from "@/components/team-parts";
import { Button } from "@/components/ui/button";
import { useFormat, useT } from "@/lib/i18n/client";
import { teamCall, type ReportsAnswer } from "@/lib/team-api";
import type { TeamReport } from "@/lib/types";
import { cn, riskColor } from "@/lib/utils";

type Status = TeamReport["status"];
const STATUSES: Status[] = ["new", "ack", "resolved"];
const LABEL: Record<Status, string> = { new: "New", ack: "Being handled", resolved: "Solved" };
const NEXT: Record<Status, { to: Status; label: string }[]> = {
  new: [
    { to: "ack", label: "We are handling it" },
    { to: "resolved", label: "Solved" },
  ],
  ack: [{ to: "resolved", label: "Solved" }],
  resolved: [{ to: "new", label: "Open again" }],
};
const LINK = "font-medium text-primary underline underline-offset-4";

export function TeamReports({ answer, alerted, change, onChange }: { answer: ReportsAnswer; alerted: number; change: Change; onChange: (next: (now: ReportsAnswer) => ReportsAnswer) => void }) {
  const t = useT();
  const [status, setStatus] = useStatus<Status>("new", "new", alerted);
  const counts = Object.fromEntries(STATUSES.map((s) => [s, answer.list.filter((r) => r.status === s).length]));
  const shown = answer.list.filter((r) => r.status === status);

  return (
    <section aria-label={t("Trail reports")}>
      <StatusTabs all={STATUSES} labels={LABEL} counts={counts} value={status} onPick={setStatus} />
      {answer.list.length < answer.total && (
        <p className="mt-3 text-[15px] text-muted-foreground">{t("Showing {n} of {total}.", { n: answer.list.length, total: answer.total })}</p>
      )}
      {shown.length === 0 && <p className="mt-8 border-t pt-6 text-lg text-muted-foreground">{t("No reports here.")}</p>}
      <ul className="mt-6 divide-y border-y empty:hidden">
        {shown.map((r) => (
          <li key={r.id} className="py-6">
            <ReportRow
              report={r}
              onMove={(to) =>
                change(async (p) => {
                  const next = await teamCall<TeamReport>(p, `/reports/${r.id}`, { method: "PATCH", body: { status: to } });
                  onChange((now) => ({ ...now, list: now.list.map((x) => (x.id === next.id ? next : x)) }));
                  toast.success(t("Moved to: {list}", { list: t(LABEL[to]) }));
                })
              }
              onDelete={() =>
                change(async (p) => {
                  await teamCall<void>(p, `/reports/${r.id}`, { method: "DELETE" });
                  onChange((now) => ({ total: now.total - 1, list: now.list.filter((x) => x.id !== r.id) }));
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

function ReportRow({ report: r, onMove, onDelete }: { report: TeamReport; onMove: (to: Status) => Promise<boolean>; onDelete: () => Promise<boolean> }) {
  const t = useT();
  const f = useFormat();
  const [busy, run] = useBusy();
  const sent = `${f.date(r.createdAt, { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} WIB`;

  return (
    <article className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h2 className="text-2xl font-medium">{t(r.type)}</h2>
        <p className="mt-1 flex flex-wrap items-center gap-x-6 gap-y-1">
          <span className="inline-flex items-center gap-2 font-medium first-letter:uppercase">
            <span aria-hidden="true" className={cn("size-2.5 rounded-full", riskColor(r.severity))} />
            {t("Severity: {level}", { level: t(r.severity) })}
          </span>
          {r.trail && (
            <Link href={`/trails/${r.trail.slug}`} className={LINK}>
              {r.trail.name}
            </Link>
          )}
          {r.location && (
            <a href={`https://www.google.com/maps?q=${r.location.lat},${r.location.lng}`} target="_blank" rel="noopener noreferrer" className={LINK}>
              {t("Open the place on a map")}
            </a>
          )}
        </p>
        <p className="mt-3 max-w-[70ch] whitespace-pre-line">{r.description ?? <span className="text-muted-foreground">{t("No details given.")}</span>}</p>
        {r.photos.length > 0 && (
          <ul className="mt-3 flex flex-wrap gap-3">
            {r.photos.map((src, i) => (
              <li key={src}>
                <a href={src} target="_blank" rel="noopener noreferrer">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={src} alt={t("Photo {n} of this report", { n: i + 1 })} className="h-24 w-32 rounded-md border bg-secondary object-cover text-xs" />
                </a>
              </li>
            ))}
          </ul>
        )}
        <p className="mt-3 text-[15px] text-muted-foreground">
          {t("Sent {date}", { date: sent })} ·{" "}
          {r.contact.name || r.contact.email ? (
            <>
              {r.contact.name}{" "}
              {r.contact.email && (
                <a href={`mailto:${r.contact.email}`} className={LINK}>
                  {r.contact.email}
                </a>
              )}
            </>
          ) : (
            t("No name or email given.")
          )}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {NEXT[r.status].map((n, i) => (
          <Button key={n.to} type="button" variant={i === 0 ? "default" : "outline"} disabled={busy} onClick={() => run(() => onMove(n.to))}>
            {t(n.label)}
          </Button>
        ))}
        <DeleteButton busy={busy} onDelete={() => run(onDelete)} />
      </div>
    </article>
  );
}
