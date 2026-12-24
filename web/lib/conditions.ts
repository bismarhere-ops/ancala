import type { PrepItem } from "./prep-checklist";
import type { Trail } from "./types";

/**
 * Season- and type-aware conditions for one mountain, derived from its own
 * data (best months, terrain, hazards, altitude) and today's month. These are
 * general safety rules, not facts about the mountain, so they live here
 * rather than in mountains.csv, and they switch on their own with the season.
 */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
const MONTH_RE = "(jan\\w*|feb\\w*|mar\\w*|apr\\w*|may|jun\\w*|jul\\w*|aug\\w*|sep\\w*|oct\\w*|nov\\w*|dec\\w*)";

/** Rainy season across Java, Bali and Nusa Tenggara: about November to March. */
const RAINY = new Set([10, 11, 0, 1, 2]);

/** Months (0-11) named in text such as "May-October (dry season)". */
export function monthsIn(text: string): Set<number> {
  const out = new Set<number>();
  const t = text.toLowerCase();
  const index = (m: string) => MONTHS.findIndex((x) => m.startsWith(x));
  for (const [, a, b] of t.matchAll(new RegExp(`${MONTH_RE}\\s*(?:-|–|to)\\s*${MONTH_RE}`, "g"))) {
    let k = index(a);
    const end = index(b);
    if (k < 0 || end < 0) continue;
    for (let n = 0; n < 12; n++) {
      out.add(k);
      if (k === end) break;
      k = (k + 1) % 12;
    }
  }
  return out;
}

export interface Conditions {
  rainy: boolean;
  /** Today is outside the mountain's best months (never for "year-round" mountains). */
  offSeason: boolean;
  bestMonths: string | null;
  /** The data says the route is dangerous or impassable in the wet season. */
  drySeasonOnly: boolean;
  exposed: boolean;
  crater: boolean;
  high: boolean;
  savanna: boolean;
  forest: boolean;
}

export function conditionsFor(trail: Trail, today: Date = new Date()): Conditions {
  const month = today.getMonth();
  const p = trail.profile;
  const best = p?.experience.bestTimeMonths ?? null;
  const terrain = [...(p?.route.trailType ?? []), p?.assessment.criticalPoints ?? ""].join(" ");
  const risks = [terrain, ...trail.hazards, ...(p?.assessment.keyHazards ?? []), ...trail.tags].join(" ");
  const bestSet = best ? monthsIn(best) : new Set<number>();
  return {
    rainy: RAINY.has(month),
    offSeason: !!best && !/year.?round/i.test(best) && bestSet.size > 0 && !bestSet.has(month),
    bestMonths: best,
    drySeasonOnly:
      !!best && /dry season only|impassable|too dangerous|dangerous in|avoid (the )?(wet|monsoon|rain)/i.test(best),
    exposed: /savan|grass|meadow|open ridge|bare|exposed|scree|sand|crater rim|treeless|alpine/i.test(terrain),
    crater: /crater|kawah|fumarol|sulfur|sulphur|belerang|volcanic gas|solfatara/i.test(risks),
    high: (trail.elevationM ?? 0) >= 3000,
    savanna: /savan|grassland|padang/i.test(terrain),
    forest: /forest|hutan|jungle/i.test(terrain),
  };
}

const item = (
  id: string,
  label: string,
  id_label: string,
  urgency: PrepItem["urgency"],
  note?: string
): PrepItem => ({ id, label, id_label, urgency, note });

/** Extra checklist items for this mountain in the current season. */
export function conditionItems(c: Conditions): PrepItem[] {
  const items: PrepItem[] = [];
  if (c.offSeason && c.drySeasonOnly)
    items.push(item("ctx-offseason", "Confirmed with the basecamp that the route is safe in the wet season", "Konfirmasi ke basecamp", "mandatory", `Best months: ${c.bestMonths}`));
  if (c.rainy) {
    items.push(item("ctx-lightning", "Lightning plan: start before dawn, be off the summit by midday, turn back at the first thunder", "Rencana petir: turun sebelum siang", c.exposed ? "mandatory" : "optional", c.exposed ? "Much of this route is exposed" : undefined));
    items.push(item("ctx-drybags", "Dry bags for clothes, sleeping bag and phone", "Dry bag / kantong kedap air", "mandatory"));
    if (c.forest) items.push(item("ctx-leeches", "Leech socks or salt for wet forest", "Kaos kaki anti pacet", "optional"));
  } else {
    items.push(item("ctx-fire", "No open fires: carry a stove and pack out cigarette ends", "Dilarang membuat api", c.savanna ? "mandatory" : "optional", c.savanna ? "Savanna burns fast in the dry season" : undefined));
    items.push(item("ctx-water", "Extra water: springs run low in the dry season", "Air tambahan", "optional"));
  }
  if (c.crater) {
    items.push(item("ctx-mask", "Mask or wet buff for sulfur gas near the crater", "Masker / buff", "mandatory"));
    items.push(item("ctx-pvmbg", "Checked the volcano alert level on MAGMA Indonesia on the day", "Cek status PVMBG (MAGMA)", "mandatory"));
  }
  if (c.high) {
    items.push(item("ctx-sleepbag", "Sleeping bag rated to 0 °C or colder", "Sleeping bag 0 °C", "mandatory"));
    items.push(item("ctx-warm", "Warm layers: fleece, insulated jacket, gloves and hat", "Jaket hangat, sarung tangan, kupluk", "mandatory"));
    items.push(item("ctx-altitude", "Know the signs of altitude sickness and descend if they get worse", "Kenali gejala AMS", "mandatory"));
  }
  return items;
}
