import type { Metadata } from "next";
import { localePath, type Lang } from "./config";

/** Tells search engines and link previews that a page exists in both languages. */
export function inBothLanguages(lang: Lang, path: string): Pick<Metadata, "alternates"> {
  return {
    alternates: {
      canonical: localePath(lang, path),
      languages: { en: path, id: localePath("id", path), "x-default": path },
    },
  };
}
