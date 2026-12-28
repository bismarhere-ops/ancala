import { Notice } from "@/components/advisory-banner";
import type { Conditions } from "@/lib/conditions";
import { getT } from "@/lib/i18n/server";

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
  const t = getT();
  const best = { name, months: c.bestMonths ?? "—" };

  return (
    <Notice
      role="note"
      tone={c.avoidNow ? "closed" : "warning"}
      title={t(c.avoidNow ? "Not recommended right now" : c.offSeason ? "Off-season now" : c.rainy ? "Rainy season" : "Dry season")}
    >
      {c.offSeason && (
        <p>
          {c.avoidNow
            ? t("Best months for {name}: {months}. This time of year is described as unsafe or is usually closed, so hiking now is not recommended.", best)
            : c.rainy
              ? t("Best months for {name}: {months}. Expect rain, mud and a cloudy summit, and check for rainy-season route closures.", best)
              : t("Best months for {name}: {months}. Conditions are less settled outside these months, so ask the basecamp before you go.", best)}
        </p>
      )}
      {c.rainy && c.exposed && (
        <p>{t("Lightning: much of this route is exposed. Start before dawn, be off the summit by about midday, and turn back at the first thunder.")}</p>
      )}
      {!c.rainy && c.savanna && (
        <p>{t("Fire season: savanna burns fast. No open fires, carry a stove, and check for closures, as parks shut routes when fires start.")}</p>
      )}
    </Notice>
  );
}
