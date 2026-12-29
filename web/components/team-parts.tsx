"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** Runs one change with the password. False, after telling why, when it failed. */
export type Change = (run: (password: string) => Promise<void>) => Promise<boolean>;

/** Which list is open. Clicking an alert opens the one with what is new. */
export function useStatus<S extends string>(first: S, fresh: S, alerted: number) {
  const [status, setStatus] = React.useState(first);
  React.useEffect(() => {
    if (alerted > 0) setStatus(fresh);
  }, [alerted, fresh]);
  return [status, setStatus] as const;
}

/** Runs one action at a time. */
export function useBusy() {
  const [busy, setBusy] = React.useState(false);
  const run = async (action: () => Promise<boolean>) => {
    setBusy(true);
    const ok = await action();
    setBusy(false);
    return ok;
  };
  return [busy, run] as const;
}

/** "Delete" asks once more. The second half of a double click never counts as the answer. */
export function DeleteButton({ busy, onDelete }: { busy: boolean; onDelete: () => void }) {
  const t = useT();
  const [sure, setSure] = React.useState(false);
  if (!sure)
    return (
      <Button type="button" variant="ghost" disabled={busy} onClick={() => setSure(true)}>
        {t("Delete")}
      </Button>
    );
  return (
    <>
      <Button type="button" variant="ghost" disabled={busy} onClick={() => setSure(false)}>
        {t("Keep it")}
      </Button>
      <Button type="button" variant="destructive" disabled={busy} onClick={(e) => e.detail < 2 && onDelete()}>
        {t("Delete for good")}
      </Button>
    </>
  );
}

/** The chips that pick a status, with how many there are. */
export function StatusTabs<S extends string>({ all, labels, counts, value, onPick }: { all: S[]; labels: Record<S, string>; counts: Partial<Record<S, number>>; value: S; onPick: (s: S) => void }) {
  const t = useT();
  return (
    <div className="mt-6 flex flex-wrap gap-2" role="group" aria-label={t("Status")}>
      {all.map((s) => (
        <button
          key={s}
          type="button"
          aria-pressed={value === s}
          onClick={() => onPick(s)}
          className={cn("min-h-11 rounded-full border px-4 text-[15px] font-medium", value === s ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary")}
        >
          {t(labels[s])} <span className="opacity-80">{counts[s] ?? 0}</span>
        </button>
      ))}
    </div>
  );
}
