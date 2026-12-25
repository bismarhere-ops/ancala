import { cache } from "react";
import type { Lang } from "./config";
import { ID } from "./dictionary";
import { makeFormat } from "./format";
import { makeT } from "./translate";

/**
 * The language of the page being rendered, for server components. Each page
 * calls setLang first; the value lives only for that one render.
 */
const store = cache((): { lang: Lang } => ({ lang: "en" }));

export const setLang = (lang: Lang) => {
  store().lang = lang;
};
export const getLang = () => store().lang;

export const tFor = (lang: Lang) => makeT(lang === "id" ? ID : null);
export const getT = () => tFor(getLang());
export const getFormat = () => makeFormat(getLang());
