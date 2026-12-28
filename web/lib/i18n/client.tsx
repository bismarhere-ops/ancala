"use client";

import * as React from "react";
import { usePathname } from "next/navigation";
import { splitLocale, type Lang } from "./config";
import { makeFormat, type Format } from "./format";
import { makeT, type T } from "./translate";

const LangContext = React.createContext<{ lang: Lang; t: T; f: Format }>({ lang: "en", t: makeT(null), f: makeFormat("en") });

export function LangProvider({ lang, dict, children }: { lang: Lang; dict: Record<string, string> | null; children: React.ReactNode }) {
  const value = React.useMemo(() => ({ lang, t: makeT(dict), f: makeFormat(lang) }), [lang, dict]);
  return <LangContext.Provider value={value}>{children}</LangContext.Provider>;
}

export const useLang = () => React.useContext(LangContext).lang;
export const useT = () => React.useContext(LangContext).t;
export const useFormat = () => React.useContext(LangContext).f;

/** The page's address without its language: "/trails" on both /trails and /id/trails. */
export const usePath = () => splitLocale(usePathname()!).path;
