"use client";

import * as React from "react";
import { Cloud, CloudFog, CloudLightning, CloudRain, CloudSun, Snowflake, Sun, type LucideProps } from "lucide-react";
import { useFormat, useT } from "@/lib/i18n/client";
import type { WeatherResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

/** Reads the weather service's own English, never the translated word. */
function iconFor(condition: string) {
  const c = condition.toLowerCase();
  if (c.includes("thunder")) return CloudLightning;
  if (c.includes("snow")) return Snowflake;
  if (c.includes("rain") || c.includes("shower")) return CloudRain;
  if (c.includes("fog")) return CloudFog;
  if (c.includes("partly")) return CloudSun;
  if (c.includes("clear")) return Sun;
  return Cloud;
}

function WeatherIcon({ condition, ...props }: { condition: string } & LucideProps) {
  return React.createElement(iconFor(condition), props);
}

export function WeatherCard({
  weather,
  compact = false,
  place,
  noPosition = false,
}: {
  /** Null when the forecast could not be loaded: no numbers are shown. */
  weather: WeatherResponse | null;
  compact?: boolean;
  /** Which mountain the forecast is for, shown in the title. */
  place?: string;
  /** True when the mountain has no sourced GPS position to forecast for. */
  noPosition?: boolean;
}) {
  const t = useT();
  const f = useFormat();
  const title = (
    <h2 className="text-[23px] font-medium leading-tight">{place ? t("Weather on {place}", { place }) : t("Weather")}</h2>
  );

  if (!weather) {
    return (
      <section className="rounded-2xl border bg-card p-5 sm:p-6">
        {title}
        <p className="mt-3 font-semibold">{noPosition ? t("No forecast for this mountain yet") : t("Forecast unavailable")}</p>
        <p className="mt-1 text-muted-foreground">
          {noPosition
            ? t("We don't have a confirmed GPS position for it yet, so we can't fetch a forecast.")
            : t("We could not reach the weather service, so no numbers are shown.")}
        </p>
        <a href="https://www.bmkg.go.id/" target="_blank" rel="noopener noreferrer" className="mt-1 inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          {t("Check BMKG before you go")}
        </a>
      </section>
    );
  }

  const { current, daily, source, updatedAt } = weather.data;
  const sample = /mock/i.test(source);
  // A value the weather service left out arrives as null.
  const n = (value: number | null, digits = 0) => (value == null ? "—" : f.num(value, digits));

  return (
    <section className="rounded-2xl border bg-card p-5 sm:p-6">
      <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
        {title}
        {sample ? (
          <span className="rounded-full bg-[#b9803a]/20 px-3 py-0.5 text-sm font-semibold">{t("Sample data")}</span>
        ) : (
          <span className="text-sm text-muted-foreground">{t("Live forecast")}</span>
        )}
      </div>

      <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3">
        <WeatherIcon condition={current.condition} className="size-11 flex-none text-primary" strokeWidth={1.5} aria-hidden />
        <div>
          <p className="font-display text-4xl font-medium leading-none">{n(current.tempC)}°C</p>
          <p className="mt-1">{t(current.condition)}</p>
        </div>
        <dl className="ml-auto grid grid-cols-[auto_auto] gap-x-3 text-[15px]">
          <dt className="text-muted-foreground">{t("Wind")}</dt>
          <dd className="text-right">{t("{n} km/h", { n: n(current.windKph) })}</dd>
          <dt className="text-muted-foreground">{t("Humidity")}</dt>
          <dd className="text-right">{n(current.humidity)}%</dd>
        </dl>
      </div>

      {!compact && (
        <ul className="mt-5 grid grid-cols-5 border-t pt-4">
          {daily.slice(0, 5).map((d) => {
            const wet = d.precipitationMm > 3;
            return (
              <li key={d.date} className={cn("rounded-xl px-1 py-2 text-center text-[15px] leading-snug", wet && "bg-secondary")}>
                <span className="block text-muted-foreground">{f.date(d.date, { weekday: "short" })}</span>
                <WeatherIcon condition={d.condition} className="mx-auto my-1.5 size-5 text-primary" strokeWidth={1.6} aria-hidden />
                <span className="sr-only">{t(d.condition)}</span>
                <span className="block font-semibold">{n(d.tempMaxC)}°</span>
                <span className="block text-muted-foreground">{n(d.tempMinC)}°</span>
                <span className={cn("mt-1 block text-sm", wet ? "font-semibold" : "text-muted-foreground")}>{n(d.precipitationMm, 1)} mm</span>
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-4 text-sm text-muted-foreground">
        {sample
          ? t("Sample values for development, not a real forecast.")
          : updatedAt
            ? t("Source: Open-Meteo, updated {time} WIB", { time: f.time(updatedAt, { timeZone: "Asia/Jakarta" }) })
            : t("Source: Open-Meteo")}
      </p>
    </section>
  );
}
