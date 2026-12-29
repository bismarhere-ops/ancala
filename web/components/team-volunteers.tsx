"use client";

import * as React from "react";
import { toast } from "sonner";
import { DeleteButton, StatusTabs, type Change } from "@/components/team-parts";
import { Button } from "@/components/ui/button";
import { INTERESTS } from "@/components/volunteer-form";
import { useFormat, useT } from "@/lib/i18n/client";
import { teamCall, type VolunteersAnswer } from "@/lib/team-api";
import type { TeamVolunteer, VolunteerStatus } from "@/lib/types";
import { cn } from "@/lib/utils";

const STATUSES: VolunteerStatus[] = ["pending", "confirmed", "active", "paused"];
const LABEL: Record<VolunteerStatus, string> = {
  pending: "Waiting for a reply",
  confirmed: "Contacted",
  active: "Active",
  paused: "Paused",
};
/** What usually comes next, as one button. */
const NEXT: Record<VolunteerStatus, { to: VolunteerStatus; label: string }[]> = {
  pending: [{ to: "confirmed", label: "I have contacted them" }],
  confirmed: [
    { to: "active", label: "Now active" },
    { to: "pending", label: "Back to waiting" },
  ],
  active: [{ to: "paused", label: "Pause" }],
  paused: [{ to: "active", label: "Now active" }],
};

/** The site promises a reply within 48 hours. */
const PROMISE_MS = 48 * 3600_000;
const LINK = "font-medium text-primary underline underline-offset-4";

/** wa.me wants the number with its country and no signs: 0812-345 is 62812345. Null when it is not a phone number. */
export function whatsappNumber(phone: string) {
  const digits = phone.replace(/\D/g, "").replace(/^0(?=[1-9])/, "62");
  return digits.length >= 9 && digits.length <= 15 ? digits : null;
}

export function TeamVolunteers({ answer, change, onChange }: { answer: VolunteersAnswer; change: Change; onChange: (next: (now: VolunteersAnswer) => VolunteersAnswer) => void }) {
  const t = useT();
  const [status, setStatus] = React.useState<VolunteerStatus>("pending");
  const counts = Object.fromEntries(STATUSES.map((s) => [s, answer.list.filter((v) => v.status === s).length]));
  const shown = answer.list.filter((v) => v.status === status);

  return (
    <section aria-label={t("Volunteer sign-ups")}>
      <StatusTabs all={STATUSES} labels={LABEL} counts={counts} value={status} onPick={setStatus} />
      {answer.list.length < answer.total && (
        <p className="mt-3 text-[15px] text-muted-foreground">{t("Showing {n} of {total}.", { n: answer.list.length, total: answer.total })}</p>
      )}
      {shown.length === 0 && <p className="mt-8 border-t pt-6 text-lg text-muted-foreground">{t("Nobody here.")}</p>}
      <ul className="mt-6 divide-y border-y empty:hidden">
        {shown.map((v) => (
          <li key={v.id} className="py-6">
            <Person
              person={v}
              onMove={(to) =>
                change(async (p) => {
                  const next = await teamCall<TeamVolunteer>(p, `/volunteers/${v.id}`, { method: "PATCH", body: { status: to } });
                  onChange((now) => ({ ...now, list: now.list.map((x) => (x.id === next.id ? next : x)) }));
                  toast.success(t("Moved to: {list}", { list: t(LABEL[to]) }));
                })
              }
              onDelete={() =>
                change(async (p) => {
                  await teamCall<void>(p, `/volunteers/${v.id}`, { method: "DELETE" });
                  onChange((now) => ({ total: now.total - 1, list: now.list.filter((x) => x.id !== v.id) }));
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

function Person({ person: v, onMove, onDelete }: { person: TeamVolunteer; onMove: (to: VolunteerStatus) => Promise<boolean>; onDelete: () => Promise<boolean> }) {
  const t = useT();
  const f = useFormat();
  const [busy, setBusy] = React.useState(false);
  const moment = (ms: number) => `${f.date(new Date(ms).toISOString(), { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" })} WIB`;
  const due = Date.parse(v.createdAt) + PROMISE_MS;
  const late = due < Date.now();
  const whatsapp = v.phone ? whatsappNumber(v.phone) : null;

  async function run(action: () => Promise<boolean>) {
    setBusy(true);
    await action();
    setBusy(false);
  }

  return (
    <article className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-12">
      <div className="min-w-0 [overflow-wrap:anywhere]">
        <h2 className="text-2xl font-medium">{v.name}</h2>
        {v.status === "pending" && (
          <p className={cn("mt-1 font-medium", late && "text-destructive")}>
            {late ? t("The promised 48 hours ended {when}", { when: moment(due) }) : t("Reply by {when}", { when: moment(due) })}
          </p>
        )}
        <p className="mt-2 flex flex-wrap gap-x-6 gap-y-1">
          <a href={`mailto:${v.email}`} className={LINK}>
            {v.email}
          </a>
          {v.phone && (
            <span>
              {v.phone}
              {whatsapp && (
                <>
                  {" "}
                  <a href={`https://wa.me/${whatsapp}`} target="_blank" rel="noopener noreferrer" className={LINK}>
                    WhatsApp
                  </a>
                </>
              )}
            </span>
          )}
        </p>
        <p className="mt-2 text-[15px] text-muted-foreground">
          {[
            t("Signed up {when}", { when: moment(Date.parse(v.createdAt)) }),
            v.region && t(v.region),
            ...v.interests.map((i) => t(INTERESTS.find((x) => x.id === i)?.label ?? i)),
          ]
            .filter(Boolean)
            .join(" · ")}
        </p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        {NEXT[v.status].map((n, i) => (
          <Button key={n.to} type="button" variant={i === 0 ? "default" : "outline"} disabled={busy} onClick={() => run(() => onMove(n.to))}>
            {t(n.label)}
          </Button>
        ))}
        <DeleteButton busy={busy} onDelete={() => run(onDelete)} />
      </div>
    </article>
  );
}
