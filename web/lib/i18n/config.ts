/**
 * Two languages, two sets of addresses: English at /trails, Indonesian at
 * /id/trails. Each has its own saved pages, so both work offline and both can
 * be shared as a link.
 */
export type Lang = "en" | "id";

/** Where the visitor's choice is remembered (this device only). */
export const LANG_KEY = "fg-lang";

/** Files and API routes are the same in both languages; only pages have two addresses. */
const NOT_A_PAGE = /^\/(?:api|uploads|mountains|_next|id)(?:\/|$)|\.[a-z0-9]{2,11}(?:[?#]|$)/i;

/** The address of a page in the given language: "/trails" -> "/id/trails". */
export function localePath(lang: Lang, href: string): string {
  if (lang === "en" || !href.startsWith("/") || href.startsWith("//") || NOT_A_PAGE.test(href)) return href;
  return href.length === 1 ? `/${lang}` : /^\/[?#]/.test(href) ? `/${lang}${href.slice(1)}` : `/${lang}${href}`;
}

/** "/id/trails/rinjani" -> { lang: "id", path: "/trails/rinjani" }. */
export function splitLocale(pathname: string): { lang: Lang; path: string } {
  const m = pathname.match(/^\/id(?=\/|$)(.*)$/);
  return m ? { lang: "id", path: m[1] || "/" } : { lang: "en", path: pathname };
}
