"use client";

import * as React from "react";
import Image from "next/image";
import { localePath } from "@/lib/i18n/config";
import { useLang, useT } from "@/lib/i18n/client";
import type { Peak } from "@/lib/skyline";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";
import { PICK_EVENT } from "./skyline";

/** The opening photo with the search. Finding a mountain picks it on the skyline below. */
export function Hero({ peaks, children }: { peaks: Pick<Peak, "slug" | "name">[]; children: React.ReactNode }) {
  const t = useT();
  const lang = useLang();
  const root = React.useRef<HTMLElement>(null);
  const [miss, setMiss] = React.useState<string | null>(null);

  // The photo stays pinned while the page climbs over it. One taller than the
  // screen pins by its lower edge, so nothing on it is lost.
  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    const pin = () => el.style.setProperty("--pin", `${Math.min(0, window.innerHeight - el.offsetHeight)}px`);
    pin();
    const size = new ResizeObserver(pin);
    size.observe(el);
    window.addEventListener("resize", pin);
    return () => {
      size.disconnect();
      window.removeEventListener("resize", pin);
    };
  }, []);

  const search = (e: React.FormEvent<HTMLFormElement>) => {
    if (!peaks.length) return; // no list to search here: let the trails page do it
    e.preventDefault();
    const raw = String(new FormData(e.currentTarget).get("q") ?? "").trim();
    const q = raw.toLowerCase();
    if (!q) return setMiss(t("Type a mountain, such as Rinjani, Merbabu or Prau."));
    const hit =
      peaks.find((p) => p.name.toLowerCase() === q) ??
      peaks.find((p) => p.name.toLowerCase().startsWith(q)) ??
      peaks.find((p) => `${p.name} ${p.slug}`.toLowerCase().includes(q));
    if (!hit) return setMiss(t('We don\'t cover "{x}" yet. Try Rinjani, Merbabu or Prau.', { x: raw }));
    setMiss(null);
    window.dispatchEvent(new CustomEvent(PICK_EVENT, { detail: hit.slug }));
  };

  return (
    <section ref={root} data-pinned className={cn(styles.hero, styles.pad)}>
      <div className={styles.photo}>
        <Image src="/home/prau-dawn.jpg" alt={t("Dawn over the volcanoes of Central Java, seen from Gunung Prau")} fill priority sizes="100vw" />
      </div>
      <div className={cn(styles.wrap, styles.words)}>
        <h1 className={styles.h1}>
          <span>{t("Hike the wild.")}</span>
          <em>{t("Guard the forest.")}</em>
        </h1>
        <p className={styles.lead}>
          {t("See whether your mountain is open today, what to pack for this season, and how to look after the forest on the way.")}
        </p>
        <form className={styles.find} action={localePath(lang, "/trails")} onSubmit={search} role="search">
          <input name="q" list="home-mountains" autoComplete="off" aria-label={t("Which mountain are you planning?")} placeholder={t("Which mountain?")} />
          <datalist id="home-mountains">
            {[...peaks].sort((a, b) => a.name.localeCompare(b.name)).map((p) => (
              <option key={p.slug} value={p.name} />
            ))}
          </datalist>
          <button type="submit" className={styles.btn}>
            {t("Check it")}
          </button>
        </form>
        <div>
          <p className={styles.miss} role="status">
            {miss}
          </p>
          {children}
          <p className={styles.credit}>{t("Seen from Gunung Prau. Photo: Tritanto, CC BY-SA 4.0, via Wikimedia Commons")}</p>
        </div>
      </div>
    </section>
  );
}
