"use client";

import * as React from "react";
import { toast } from "sonner";
import Link from "@/components/link";
import { RequestSteps } from "@/components/request-steps";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useFormat, useT } from "@/lib/i18n/client";
import { followRequest } from "@/lib/api";
import { sendError } from "@/lib/send-error";
import type { TrackedRequest } from "@/lib/types";

type Found = TrackedRequest | "missing" | "failed";

export function RequestTracker({ codes, onFound, onForget }: { codes: string[]; onFound: (code: string) => void; onForget: (code: string) => void }) {
  const t = useT();
  const [typed, setTyped] = React.useState("");
  const [message, setMessage] = React.useState("");
  const [busy, setBusy] = React.useState(false);
  const [found, setFound] = React.useState<Record<string, Found>>({});

  const load = React.useCallback(async (code: string) => {
    const result: Found = await followRequest(code).then((r) => r ?? ("missing" as const)).catch(() => "failed" as const);
    setFound((now) => ({ ...now, [code]: result }));
  }, []);

  const wanted = codes.filter((c) => !(c in found)).join();
  React.useEffect(() => {
    if (wanted) wanted.split(",").forEach(load);
  }, [wanted, load]);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!typed.trim()) return setMessage(t("Type the code you got when you sent the request."));
    setBusy(true);
    setMessage("");
    try {
      const r = await followRequest(typed);
      if (!r) return setMessage(t("No request has this code. Check it and try again."));
      setFound((now) => ({ ...now, [r.code]: r }));
      onFound(r.code);
      setTyped("");
    } catch (err) {
      setMessage(sendError(err, t));
    } finally {
      setBusy(false);
    }
  }

  /** The code may be written down nowhere else, so it is shown once more, with a way back. */
  function forget(code: string) {
    onForget(code);
    toast(t("No longer following {code}.", { code }), { duration: 10_000, action: { label: t("Undo"), onClick: () => onFound(code) } });
  }

  return (
    <div>
      <form onSubmit={onSubmit} className="flex flex-col gap-3 sm:flex-row" noValidate>
        <Input
          aria-label={t("Tracking code")}
          aria-describedby="follow-message"
          placeholder="FG-7K3F-9QXM"
          value={typed}
          onChange={(e) => setTyped(e.target.value)}
          maxLength={20}
          autoComplete="off"
          autoCapitalize="characters"
          spellCheck={false}
          className="h-12 bg-card text-lg sm:flex-1"
        />
        <Button type="submit" size="lg" disabled={busy}>
          {t("Check")}
        </Button>
      </form>
      <p id="follow-message" role="status" className="mt-2 min-h-6 text-[15px] text-destructive">
        {message}
      </p>
      <ul className="mt-2 space-y-5">
        {codes.map((code) => (
          <li key={code} className="rounded-2xl border bg-card p-5 md:p-6">
            <Followed code={code} request={found[code]} onRetry={() => load(code)} onForget={() => forget(code)} />
          </li>
        ))}
      </ul>
    </div>
  );
}

function Followed({ code, request: r, onRetry, onForget }: { code: string; request?: Found; onRetry: () => void; onForget: () => void }) {
  const t = useT();
  const f = useFormat();
  const day = (iso: string) => f.date(iso, { day: "numeric", month: "short", year: "numeric" });
  const small = "min-h-11 text-[15px] font-medium text-muted-foreground underline underline-offset-4 hover:text-foreground";

  if (!r || typeof r === "string")
    return (
      <div className="flex flex-wrap items-center justify-between gap-x-6">
        <p>
          <span className="font-semibold">{code}</span>{" "}
          <span className="text-muted-foreground">
            {t(!r ? "Loading…" : r === "missing" ? "This request is no longer there." : "Can't check this one right now.")}
          </span>
        </p>
        {r === "failed" && <button type="button" className={small} onClick={onRetry}>{t("Try again")}</button>}
        {r === "missing" && <button type="button" className={small} onClick={onForget}>{t("Remove")}</button>}
      </div>
    );

  return (
    <article>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
        <h3 className="min-w-0 text-xl font-medium [overflow-wrap:anywhere]">{r.kind === "info" ? t("Info on {name}", { name: r.mountain }) : r.mountain}</h3>
        <span className="text-[15px] text-muted-foreground">{r.code}</span>
      </div>
      <p className="mb-5 mt-1 text-[15px] text-muted-foreground">
        {t("Sent {date}", { date: day(r.createdAt) })}
        {r.status !== "new" && ` · ${t("Updated {date}", { date: day(r.updatedAt) })}`}
      </p>
      <RequestSteps status={r.status} t={t} />
      {r.note && (
        <p className="mt-5 rounded-lg bg-secondary/60 px-4 py-3 text-[15px] [overflow-wrap:anywhere]">
          <span className="font-semibold">{t("From our team:")}</span> {r.note}
        </p>
      )}
      <div className="mt-3 flex flex-wrap items-center gap-x-6">
        {r.status === "added" && r.trail && (
          <Link href={`/trails/${r.trail.slug}`} className="inline-flex min-h-11 items-center font-semibold text-primary underline underline-offset-4">
            {t("Open its page")}
          </Link>
        )}
        <button type="button" className={small} onClick={onForget}>
          {t("Stop following here")}
        </button>
      </div>
    </article>
  );
}
