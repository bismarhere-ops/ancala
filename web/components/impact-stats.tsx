"use client";

import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import type { ImpactMetric, ImpactResponse } from "@/lib/types";
import { useFormat, useT } from "@/lib/i18n/client";

function MetricCard({ metric }: { metric: ImpactMetric }) {
  const t = useT();
  const f = useFormat();
  const { value, target, label, unit, kind } = metric;
  const pct = target && target > 0 ? Math.min(100, Math.round((value / target) * 100)) : 0;
  const notStarted = kind === "reported" && value === 0;

  return (
    <Card className="p-6">
      <div className="flex items-start justify-between gap-2">
        <div className="font-display text-3xl font-semibold tracking-tight">
          {notStarted ? (
            <span className="text-muted-foreground/60">—</span>
          ) : (
            <>
              {f.num(value)}
              {unit === "kg" && <span className="ml-1 text-base text-muted-foreground">kg</span>}
            </>
          )}
        </div>
        <Badge variant={kind === "measured" ? "secondary" : "outline"} className="shrink-0 text-[13px]">
          {t(kind === "measured" ? "Measured" : "Goal")}
        </Badge>
      </div>

      <div className="mt-1 text-sm font-medium text-foreground/80">{t(label)}</div>

      {notStarted ? (
        <div className="mt-4 text-xs text-muted-foreground">
          {t("Not yet recorded. Goal: {n}", { n: f.num(target ?? 0) })}
        </div>
      ) : (
        <div className="mt-4">
          <Progress value={pct} />
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {t("{pct}% of {n}", { pct, n: f.num(target ?? 0) })}
            </span>
            <span>{t("Target")}</span>
          </div>
        </div>
      )}
    </Card>
  );
}

export function ImpactStats({ impact }: { impact: ImpactResponse }) {
  const t = useT();
  const metrics = impact.data.metrics;
  const hasReported = metrics.some((m) => m.kind === "reported" && m.value === 0);

  return (
    <div>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {metrics.map((m) => (
          <MetricCard key={m.key} metric={m} />
        ))}
      </div>
      {hasReported && (
        <p className="mt-4 text-xs text-muted-foreground">
          {t("Figures marked Measured are counted from this site's own records. Those marked Goal are programme targets with no results yet: we publish them as commitments, not achievements.")}
        </p>
      )}
    </div>
  );
}
