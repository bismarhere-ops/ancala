"use client";

import { useFormat, useT } from "@/lib/i18n/client";
import type { ProfilePoint } from "@/lib/telemetry";
import { cn } from "@/lib/utils";

type Status = "Passed" | "Next" | "Ahead";

/**
 * Checkpoint log. Status is relative to the position shown on the profile
 * (live GPS altitude or the demo position); with no position everything is
 * "Ahead". Elevations appear only where the source names them. A table on a
 * desk; at night (the phone field view) one short block per checkpoint.
 */
export function CheckpointTable({
  points,
  currentKm,
  water,
  night,
}: {
  points: ProfilePoint[];
  currentKm: number | null;
  water: string | null;
  night?: boolean;
}) {
  const t = useT();
  const f = useFormat();
  const nextIdx = currentKm == null ? -1 : points.findIndex((p) => p.km > currentKm + 0.05);

  const rows = points.map((p, i) => ({
    key: `${p.name}-${i}`,
    name: p.name,
    // The start is really at 0 km and 0 min, so it is written out instead of "—".
    km: `${f.num(p.km, 1)} km`,
    altitude: f.m(p.elevationM),
    time: p.etaMin === 0 ? t("0 min") : f.duration(p.etaMin),
    status: (currentKm == null ? "Ahead" : i === nextIdx ? "Next" : p.km <= currentKm + 0.05 ? "Passed" : "Ahead") as Status,
  }));

  const badge = (status: Status) => (
    <span
      className={cn(
        "whitespace-nowrap text-sm",
        status === "Passed" && (night ? "text-emerald-100/70" : "text-muted-foreground"),
        status === "Next" && cn("rounded-full px-2.5 py-0.5 font-semibold", night ? "bg-telemetry text-hud-950" : "bg-primary text-primary-foreground"),
        status === "Ahead" && (night ? "text-emerald-100/90" : "text-foreground")
      )}
    >
      {t(status)}
    </span>
  );
  const waterNote = water && (
    <p className={cn("pt-4", night ? "text-[15px] text-emerald-100/90" : "text-muted-foreground")}>
      <span className={cn("font-semibold", night ? "text-white" : "text-foreground")}>{t("Water")}.</span> {water}
    </p>
  );

  if (night)
    return (
      <div>
        <p className="pb-3 text-sm text-emerald-100/70">{t("Distance, altitude and guidebook time from the start.")}</p>
        <ol className="divide-y divide-hud-line border-y border-hud-line">
          {rows.map((r) => (
            <li key={r.key} className="py-3">
              <div className="flex items-start justify-between gap-3">
                <span className="font-display text-lg font-medium leading-tight">{r.name}</span>
                {badge(r.status)}
              </div>
              <div className="mt-0.5 text-[15px] tabular-nums text-emerald-100/80">{[r.km, r.altitude, r.time].join(" · ")}</div>
            </li>
          ))}
        </ol>
        {waterNote}
      </div>
    );

  const head = "py-2.5 pl-4 text-right font-medium";
  const cell = "py-3 pl-4 text-right tabular-nums";
  return (
    <div>
      <table className="w-full">
        <thead className="border-b text-sm text-muted-foreground">
          <tr>
            <th className="py-2.5 text-left font-medium">{t("Checkpoint")}</th>
            <th className={head}>{t("Distance")}</th>
            <th className={head}>{t("Altitude")}</th>
            <th className={head}>{t("Guidebook time from the start")}</th>
            <th className={head}>{t("Status")}</th>
          </tr>
        </thead>
        <tbody className="divide-y border-b">
          {rows.map((r) => (
            <tr key={r.key}>
              <td className="py-3 font-display text-lg font-medium leading-snug">{r.name}</td>
              <td className={cell}>{r.km}</td>
              <td className={cell}>{r.altitude}</td>
              <td className={cell}>{r.time}</td>
              <td className={cell}>{badge(r.status)}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {waterNote}
    </div>
  );
}
