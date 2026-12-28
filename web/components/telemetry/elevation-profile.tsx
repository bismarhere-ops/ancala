"use client";

import * as React from "react";
import { useSize } from "@/components/telemetry/use-size";
import { useFormat, useT } from "@/lib/i18n/client";
import { elevationAt, type ProfilePoint } from "@/lib/telemetry";
import { cn } from "@/lib/utils";

/**
 * Ascent cross-section. The line joins only the points whose elevation the
 * source gives (unknown checkpoints are ticked on the axis but not plotted),
 * so the curve never implies terrain we haven't got.
 */
export function ElevationProfile({
  points,
  ascentKm,
  markerKm,
  markerLabel,
  demo,
  night,
  compact,
  className,
}: {
  points: ProfilePoint[];
  ascentKm: number;
  markerKm?: number | null;
  markerLabel?: string;
  demo?: boolean;
  night?: boolean;
  compact?: boolean;
  className?: string;
}) {
  const t = useT();
  const f = useFormat();
  const box = React.useRef<HTMLDivElement>(null);
  // Drawn at its real width, so the words are 13px on a phone and on a desk.
  const [W] = useSize(box, [compact ? 330 : 760, 0]);
  const H = compact ? 116 : 260;
  const pad = { l: compact ? 6 : 62, r: 12, t: compact ? 26 : 34, b: compact ? 8 : 34 };
  const plotted = points.filter((p) => p.elevationM != null) as (ProfilePoint & { elevationM: number })[];

  if (plotted.length < 2) {
    return (
      <p className={cn("rounded-2xl border border-dashed px-6 py-8 text-center", night ? "border-hud-line text-[15px] text-emerald-100/80" : "text-muted-foreground", className)}>
        {t("No sourced checkpoint elevations for this trail yet, so no profile is drawn.")}
      </p>
    );
  }

  const lo = Math.min(...plotted.map((p) => p.elevationM));
  const hi = Math.max(...plotted.map((p) => p.elevationM));
  const span = Math.max(100, hi - lo);
  const x = (km: number) => pad.l + (km / (ascentKm || 1)) * (W - pad.l - pad.r);
  const y = (m: number) => pad.t + (1 - (m - lo) / span) * (H - pad.t - pad.b);

  const line = plotted.map((p, i) => `${i ? "L" : "M"}${x(p.km).toFixed(1)} ${y(p.elevationM).toFixed(1)}`).join(" ");
  const area = `${line} L${x(plotted[plotted.length - 1].km)} ${H - pad.b} L${x(plotted[0].km)} ${H - pad.b} Z`;
  const stroke = night ? "#22c55e" : "#2d5a3d";
  const text = night ? "fill-emerald-100/80" : "fill-muted-foreground";
  const markerAlt = markerKm != null ? elevationAt(points, markerKm) : null;
  const markerColor = demo ? (night ? "#f59e0b" : "#b9803a") : night ? "#22c55e" : "#2d5a3d";
  const short = (name: string) => name.replace(/\s*\(.*\)/, "");

  // The route climbs to the right, so the room for a name is up and to the left of its point.
  // A name that would run into the one before it is left to the table below.
  let last: [right: number, y: number] = [0, Infinity];
  const names = compact
    ? []
    : plotted.slice(1).flatMap((p) => {
        const name = short(p.name);
        const right = x(p.km) - 8;
        const left = right - name.length * 6.8;
        const top = y(p.elevationM) - 9;
        if (left < pad.l + 4 || (left < last[0] && Math.abs(top - last[1]) < 17)) return [];
        last = [right, top];
        return [{ name, right, top }];
      });
  const markerLeft = markerKm != null && x(markerKm) > W / 2;

  return (
    <div ref={box} className={className}>
      <svg viewBox={`0 0 ${W} ${H}`} className="block w-full text-[13px]" role="img" aria-label={t("Elevation profile of the ascent")}>
        <defs>
          <linearGradient id={`fill-${night ? "n" : "d"}`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor={stroke} stopOpacity=".32" />
            <stop offset="1" stopColor={stroke} stopOpacity=".04" />
          </linearGradient>
        </defs>

        {!compact &&
          [lo, lo + span / 2, lo + span].map((m) => (
            <g key={m}>
              <line x1={pad.l} x2={W - pad.r} y1={y(m)} y2={y(m)} stroke={stroke} strokeOpacity=".15" />
              <text x={pad.l - 10} y={y(m) + 4} textAnchor="end" className={cn(text, "tabular-nums")}>
                {f.m(m)}
              </text>
            </g>
          ))}

        <path d={area} fill={`url(#fill-${night ? "n" : "d"})`} />
        <path d={line} fill="none" stroke={stroke} strokeWidth="2.2" strokeLinejoin="round" />

        {points.map((p) => {
          const px = x(p.km);
          return p.elevationM != null ? (
            <circle key={`${p.name}-${p.km}`} cx={px} cy={y(p.elevationM)} r="3.5" fill={night ? "#0e1813" : "#fff"} stroke={stroke} strokeWidth="1.8" />
          ) : (
            <line key={`${p.name}-${p.km}`} x1={px} x2={px} y1={H - pad.b - 6} y2={H - pad.b} stroke={stroke} strokeOpacity=".6" />
          );
        })}
        {names.map((n) => (
          <text key={`${n.name}-${n.right}`} x={n.right} y={n.top} textAnchor="end" className="fill-foreground font-medium">
            {n.name}
          </text>
        ))}

        {markerKm != null && markerAlt != null && (
          <g>
            <line x1={x(markerKm)} x2={x(markerKm)} y1={pad.t - 14} y2={H - pad.b} stroke={markerColor} strokeDasharray="3 4" strokeWidth="1.4" />
            <circle cx={x(markerKm)} cy={y(markerAlt)} r="10" fill={markerColor} fillOpacity=".25" />
            <circle cx={x(markerKm)} cy={y(markerAlt)} r="5.5" fill={markerColor} stroke="#fff" strokeWidth="1.8" />
            {markerLabel && (
              <text x={x(markerKm) + (markerLeft ? -8 : 8)} y={pad.t - 8} textAnchor={markerLeft ? "end" : "start"} className="font-semibold" fill={demo && !night ? "#8a5a17" : markerColor}>
                {markerLabel}
              </text>
            )}
          </g>
        )}

        {!compact && (
          <>
            <text x={pad.l} y={H - 10} className={text}>
              {short(points[0].name)}
            </text>
            <text x={W - pad.r} y={H - 10} textAnchor="end" className={text}>
              {t("{km} to the summit", { km: f.km(ascentKm) })}
            </text>
          </>
        )}
      </svg>
    </div>
  );
}
