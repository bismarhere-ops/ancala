import type { Lang } from "./config";

type Maybe = number | null | undefined;

/** Numbers, distances, times and dates the way each language writes them. Unknown is "—", never 0. */
export function makeFormat(lang: Lang) {
  const id = lang === "id";
  const locale = id ? "id-ID" : "en-GB";
  const num = (n: number, digits = 0) => n.toLocaleString(id ? "id-ID" : "en-US", { maximumFractionDigits: digits });
  const duration = (min: Maybe) => {
    if (!min || !Number.isFinite(min)) return "—";
    const h = Math.floor(min / 60);
    const m = Math.round(min % 60);
    return [h && `${h} ${id ? "jam" : "h"}`, m && `${m} ${id ? "menit" : "min"}`].filter(Boolean).join(" ") || "—";
  };
  /** Accepts YYYY-MM-DD (kept as that calendar day) or a full timestamp (shown in Jakarta time). */
  const date = (value: string | null | undefined, options: Intl.DateTimeFormatOptions = { day: "numeric", month: "short" }) => {
    if (!value) return "";
    const plain = /^\d{4}-\d{2}-\d{2}$/.test(value);
    const d = new Date(plain ? `${value}T00:00:00Z` : value);
    return Number.isNaN(d.getTime()) ? "" : d.toLocaleDateString(locale, { timeZone: plain ? "UTC" : "Asia/Jakarta", ...options });
  };
  const time = (value: string | Date, options: Intl.DateTimeFormatOptions = {}) =>
    new Date(value).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit", ...options });
  return {
    num,
    duration,
    date,
    time,
    /** Height above sea level: "3,726 m" or "3.726 mdpl". */
    height: (m: Maybe) => (m ? `${num(m)} ${id ? "mdpl" : "m"}` : "—"),
    m: (m: Maybe) => (m == null ? "—" : `${num(Math.round(m))} m`),
    gain: (m: Maybe) => (m ? `+${num(m)} m` : "—"),
    km: (km: Maybe) => (km ? `${num(km, 1)} km` : "—"),
  };
}

export type Format = ReturnType<typeof makeFormat>;
