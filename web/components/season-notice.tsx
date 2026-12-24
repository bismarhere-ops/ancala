import { CloudLightning, Flame, CalendarX } from "lucide-react";
import type { Conditions } from "@/lib/conditions";
import { cn } from "@/lib/utils";

/** True when the season gives this mountain something worth saying. */
export function hasSeasonNotice(c: Conditions) {
  return c.offSeason || (c.rainy && c.exposed) || (!c.rainy && c.savanna);
}

/**
 * Season warning for one mountain: off-season months, lightning on exposed
 * routes in the rainy season, fire on savanna in the dry season.
 */
export function SeasonNotice({ name, conditions: c }: { name: string; conditions: Conditions }) {
  if (!hasSeasonNotice(c)) return null;
  const strong = c.avoidNow;
  const lines: { icon: typeof Flame; text: string }[] = [];
  if (c.offSeason)
    lines.push({
      icon: CalendarX,
      text: strong
        ? `Best months for ${name}: ${c.bestMonths}. This time of year is described as unsafe or is usually closed, so hiking now is not recommended.`
        : `Best months for ${name}: ${c.bestMonths}. ${
            c.rainy
              ? "Expect rain, mud and a cloudy summit, and check for rainy-season route closures."
              : "Conditions are less settled outside these months, so ask the basecamp before you go."
          }`,
    });
  if (c.rainy && c.exposed)
    lines.push({
      icon: CloudLightning,
      text: "Lightning: much of this route is exposed. Start before dawn, be off the summit by about midday, and turn back at the first thunder.",
    });
  if (!c.rainy && c.savanna)
    lines.push({
      icon: Flame,
      text: "Fire season: savanna burns fast. No open fires, carry a stove, and check for closures, as parks shut routes when fires start.",
    });

  return (
    <div
      role="note"
      className={cn(
        "rounded-lg border p-4",
        strong ? "border-red-300 bg-red-50 text-red-900" : "border-amber/50 bg-amber/10 text-amber-900"
      )}
    >
      <p className="font-semibold">
        {strong ? "Not recommended right now" : c.offSeason ? "Off-season now" : c.rainy ? "Rainy season" : "Dry season"}
      </p>
      <ul className="mt-2 space-y-1.5 text-sm">
        {lines.map(({ icon: Icon, text }) => (
          <li key={text} className="flex gap-2">
            <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
            <span>{text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
