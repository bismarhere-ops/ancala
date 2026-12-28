import type { PrepItem } from "./prep-checklist";
import type { Trail } from "./types";

/**
 * Season- and type-aware conditions for one mountain, derived from its own
 * data (best months, terrain, hazards, altitude) and today's month. These are
 * general safety rules, not facts about the mountain, so they live here
 * rather than in mountains.csv, and they switch on their own with the season.
 */

const MONTHS = ["jan", "feb", "mar", "apr", "may", "jun", "jul", "aug", "sep", "oct", "nov", "dec"];
// Capitalised month names only, so words like the verb "may" never count.
const MONTH =
  "\\b(Jan(?:uary)?|Feb(?:ruary)?|Mar(?:ch)?|Apr(?:il)?|May|June?|July?|Aug(?:ust)?|Sept?(?:ember)?|Oct(?:ober)?|Nov(?:ember)?|Dec(?:ember)?)\\b";
/** Clauses that say when NOT to go: "closed Dec-March", "avoid Dec-Feb monsoon". */
const AVOID = /\b(?:avoid|clos(?:e|es|ed|ure))\b[^;,.()]*/gi;

/** Rainy season across Java, Bali and Nusa Tenggara: about November to March. */
const RAINY = new Set([10, 11, 0, 1, 2]);

/** Months (0-11) named in a piece of text, as ranges ("May-October") or singly. */
function monthsNamed(text: string): Set<number> {
  const out = new Set<number>();
  const index = (m: string) => MONTHS.indexOf(m.slice(0, 3).toLowerCase());
  const rest = text.replace(new RegExp(`${MONTH}\\s*(?:-|–|to)\\s*${MONTH}`, "g"), (_, a: string, b: string) => {
    for (let k = index(a), n = 0; n < 12; n++, k = (k + 1) % 12) {
      out.add(k);
      if (k === index(b)) break;
    }
    return " ";
  });
  for (const [, m] of rest.matchAll(new RegExp(MONTH, "g"))) out.add(index(m));
  return out;
}

/**
 * Best months, and months to stay away from, in text such as
 * "April-November (closed Dec-March for monsoon/safety)". The two must stay
 * apart: reading the closed months as good ones hides the warning.
 */
export function seasonMonths(text: string): { best: Set<number>; avoid: Set<number> } {
  const avoid = monthsNamed((text.match(AVOID) ?? []).join(" ; "));
  const best = monthsNamed(text.replace(AVOID, " "));
  avoid.forEach((m) => best.delete(m));
  return { best, avoid };
}

export interface Conditions {
  rainy: boolean;
  /** Outside the mountain's best months, or in months its data says to avoid. */
  offSeason: boolean;
  bestMonths: string | null;
  /** Off-season, and the data calls this time of year unsafe or usually closed. */
  avoidNow: boolean;
  exposed: boolean;
  crater: boolean;
  high: boolean;
  savanna: boolean;
  forest: boolean;
}

export function conditionsFor(trail: Trail, today: Date = new Date()): Conditions {
  const month = today.getMonth();
  const p = trail.profile;
  // The rules below read English. A translated trail brings its English along.
  const en = trail.en ?? {
    bestTimeMonths: trail.bestMonths ?? p?.experience.bestTimeMonths ?? null,
    trailType: p?.route.trailType ?? [],
    criticalPoints: p?.assessment.criticalPoints ?? null,
    hazards: trail.hazards,
    keyHazards: p?.assessment.keyHazards ?? [],
    tags: trail.tags,
  };
  const best = en.bestTimeMonths;
  const terrain = [...en.trailType, en.criticalPoints ?? ""].join(" ");
  const risks = [terrain, ...en.hazards, ...en.keyHazards, ...en.tags].join(" ");
  const months = seasonMonths(best ?? "");
  const yearRound = /year.?round/i.test(best ?? "");
  const offSeason = months.avoid.has(month) || (!yearRound && months.best.size > 0 && !months.best.has(month));
  const unsafeOffSeason = /dry season only|impassable|too dangerous|avoid (?:the )?(?:wet|monsoon|rain)/i.test(best ?? "");
  return {
    rainy: RAINY.has(month),
    offSeason,
    // Shown to the reader, so in their language.
    bestMonths: trail.bestMonths ?? p?.experience.bestTimeMonths ?? best,
    avoidNow: offSeason && (months.avoid.has(month) || unsafeOffSeason),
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
  note?: string,
  vars?: PrepItem["vars"]
): PrepItem => ({ id, label, id_label, urgency, note, vars });

/** Extra checklist items for this mountain in the current season, in English; translated where they are shown. */
export function conditionItems(c: Conditions): PrepItem[] {
  const items: PrepItem[] = [];
  if (c.avoidNow)
    items.push(item("ctx-offseason", "Confirmed with the basecamp that the route is open and safe this month", "Konfirmasi ke basecamp", "mandatory", "Best months: {months}", { months: c.bestMonths ?? "—" }));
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
