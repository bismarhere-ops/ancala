"use client";

import * as React from "react";
import { LANG_KEY, localePath, type Lang } from "@/lib/i18n/config";
import { useLang, usePath, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

const PLACE_KEY = "fg-lang-place";
const CHOICES: { lang: Lang; short: string; name: string }[] = [
  { lang: "en", short: "EN", name: "English" },
  { lang: "id", short: "ID", name: "Bahasa Indonesia" },
];

/** Both languages lay out the same elements in the same order, so "the 14th text on the page" is the same place. */
const texts = () =>
  // Not the pinned opening photo: its words stay on screen under the page however far you scroll.
  [...document.querySelectorAll<HTMLElement>("main :is(h1,h2,h3,h4,p,li,dt,dd)")].filter((el) => !el.closest("[data-pinned]"));

/** EN | ID. Opens the same page in the other language, at the place the reader had reached. */
export function LanguageSwitch({ className }: { className?: string }) {
  const lang = useLang();
  const path = usePath();
  const t = useT();

  React.useEffect(() => {
    try {
      const saved = sessionStorage.getItem(PLACE_KEY);
      if (!saved) return;
      sessionStorage.removeItem(PLACE_KEY);
      const { i, top } = JSON.parse(saved) as { i: number; top: number };
      const el = texts()[i];
      if (el) window.scrollBy({ top: el.getBoundingClientRect().top - top, behavior: "instant" as ScrollBehavior });
    } catch {
      /* storage blocked: the page simply opens at the top */
    }
  }, []);

  const choose = (e: React.MouseEvent<HTMLAnchorElement>, to: Lang) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey) return;
    e.preventDefault();
    if (to === lang) return;
    try {
      localStorage.setItem(LANG_KEY, to);
      if (window.scrollY > 40) {
        const all = texts();
        const i = all.findIndex((el) => el.getClientRects().length > 0 && el.getBoundingClientRect().top > 72);
        if (i >= 0) sessionStorage.setItem(PLACE_KEY, JSON.stringify({ i, top: all[i].getBoundingClientRect().top }));
      }
    } catch {
      /* storage blocked: the link still works, the choice just isn't remembered */
    }
    window.location.assign(localePath(to, path) + window.location.search + window.location.hash);
  };

  return (
    <div role="group" aria-label={t("Language")} className={cn("flex min-h-11 items-center gap-0.5 rounded-full p-1", className)}>
      {CHOICES.map((c) => (
        <a
          key={c.lang}
          href={localePath(c.lang, path)}
          hrefLang={c.lang}
          lang={c.lang}
          aria-label={c.name}
          aria-current={c.lang === lang ? "true" : undefined}
          onClick={(e) => choose(e, c.lang)}
          className="flex min-h-9 min-w-[2.15rem] items-center justify-center rounded-full text-[14.5px] font-semibold transition-colors sm:min-w-[2.4rem]"
        >
          {c.short}
        </a>
      ))}
    </div>
  );
}
