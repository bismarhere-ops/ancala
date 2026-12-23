import { Cloud, CloudRain, Droplets, Snowflake, Sun, Wind, Zap } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import type { WeatherResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

function iconFor(condition: string) {
  const c = condition.toLowerCase();
  if (c.includes("thunder")) return Zap;
  if (c.includes("snow")) return Snowflake;
  if (c.includes("rain") || c.includes("shower")) return CloudRain;
  if (c.includes("cloud")) return Cloud;
  return Sun;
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
  const title = place ? `Weather · ${place}` : "Weather";
  if (!weather) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="font-medium">{noPosition ? "No forecast for this mountain yet" : "Forecast unavailable"}</p>
          <p className="mt-1 text-sm text-muted-foreground">
            {noPosition
              ? "We don't have a confirmed GPS position for it yet, so we can't fetch a forecast. Check "
              : "We could not reach the weather service, so no numbers are shown. Check "}
            <a href="https://www.bmkg.go.id/" target="_blank" rel="noopener noreferrer" className="underline">
              BMKG
            </a>{" "}
            before you go.
          </p>
        </CardContent>
      </Card>
    );
  }

  const { current, daily, source, updatedAt } = weather.data;
  const CurrentIcon = iconFor(current.condition);
  const sample = /mock/i.test(source);
  const updated = updatedAt
    ? new Date(updatedAt).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: "Asia/Jakarta" })
    : null;

  return (
    <Card className="overflow-hidden">
      <CardHeader className="flex-row items-center justify-between">
        <CardTitle>{title}</CardTitle>
        <span
          className={cn(
            "rounded-full px-2 py-0.5 text-[11px] font-semibold",
            sample ? "bg-amber-100 text-amber-900" : "bg-secondary text-primary"
          )}
        >
          {sample ? "Sample data" : "Live forecast"}
        </span>
      </CardHeader>
      <CardContent>
        <div className="flex items-center gap-4">
          <CurrentIcon className="size-10 text-primary" />
          <div>
            <div className="font-display text-3xl font-semibold">{current.tempC}°C</div>
            <div className="text-sm text-muted-foreground">{current.condition}</div>
          </div>
          <div className="ml-auto grid grid-cols-2 gap-x-4 gap-y-1 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1"><Wind className="size-3.5" /> {current.windKph} km/h</span>
            <span className="inline-flex items-center gap-1"><Droplets className="size-3.5" /> {current.humidity}%</span>
          </div>
        </div>

        {!compact && (
          <div className="mt-5 grid grid-cols-5 gap-2">
            {daily.slice(0, 5).map((d) => {
              const I = iconFor(d.condition);
              return (
                <div
                  key={d.date}
                  className={cn(
                    "rounded-lg border p-2 text-center",
                    d.precipitationMm > 3 && "border-blue-200 bg-blue-50/60"
                  )}
                >
                  <div className="text-[10px] font-medium uppercase text-muted-foreground">
                    {new Date(d.date).toLocaleDateString(undefined, { weekday: "short" })}
                  </div>
                  <I className="mx-auto my-1 size-4" />
                  <div className="text-xs font-semibold">
                    {d.tempMaxC}° <span className="font-normal text-muted-foreground">/ {d.tempMinC}°</span>
                  </div>
                  <div className="text-[10px] text-muted-foreground">{d.precipitationMm}mm</div>
                </div>
              );
            })}
          </div>
        )}
        <p className="mt-4 border-t pt-3 text-xs text-muted-foreground">
          {sample
            ? "Sample values for development, not a real forecast."
            : `Source: Open-Meteo${updated ? ` · updated ${updated} WIB` : ""}`}
        </p>
      </CardContent>
    </Card>
  );
}
