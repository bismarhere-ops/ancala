"use client";

import * as React from "react";
import { Search, UserRound } from "lucide-react";
import { BrandMark } from "@/components/brand-mark";
import { LanguageSwitch } from "@/components/language-switch";
import Link from "@/components/link";
import { OfflinePill } from "@/components/offline-pill";
import { SosButton } from "@/components/sos-button";
import { localePath } from "@/lib/i18n/config";
import { useLang, usePath, useT } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";
import styles from "./site-header.module.css";

const nav = [
  { href: "/trails", label: "Trails" },
  { href: "/trails?view=map", label: "Topo Map" },
  { href: "/telemetry", label: "Telemetry" },
  { href: "/dashboard", label: "Hiker Dashboard" },
  { href: "/program", label: "Program" },
  { href: "/community", label: "Community" },
];

function isActive(path: string, href: string) {
  if (href.includes("?")) return false; // query-based views don't own a route
  if (href === "/trails") return path === "/trails" || /^\/trails\/[^/]+$/.test(path);
  if (href === "/telemetry") return path === "/telemetry" || path.endsWith("/telemetry");
  return path === href || path.startsWith(`${href}/`);
}

export function SiteHeader() {
  const path = usePath();
  const lang = useLang();
  const t = useT();
  const home = path === "/";
  const [open, setOpen] = React.useState(false);
  const [clear, setClear] = React.useState(home);
  const root = React.useRef<HTMLElement>(null);
  const links = React.useRef<HTMLDivElement>(null);
  const button = React.useRef<HTMLButtonElement>(null);

  // Home only: clear over the photo until the first ridge (#curtain) reaches the header.
  React.useEffect(() => {
    if (!home) {
      setClear(false);
      return;
    }
    const update = () => {
      const ridge = document.getElementById("curtain")?.getBoundingClientRect();
      setClear(ridge ? ridge.top + ridge.height * 0.45 > 58 : window.scrollY < 40);
    };
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [home]);

  React.useEffect(() => setOpen(false), [path]);

  // The phone menu takes the keyboard with it, and closes with Escape, a tap
  // anywhere else, or tabbing out of the header.
  React.useEffect(() => {
    if (!open) return;
    links.current?.querySelector("a")?.focus({ preventScroll: true });
    const key = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      setOpen(false);
      button.current?.focus();
    };
    const leave = (e: FocusEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    const tap = (e: PointerEvent) => !root.current?.contains(e.target as Node) && setOpen(false);
    document.addEventListener("keydown", key);
    document.addEventListener("pointerdown", tap);
    document.addEventListener("focusin", leave);
    return () => {
      document.removeEventListener("keydown", key);
      document.removeEventListener("pointerdown", tap);
      document.removeEventListener("focusin", leave);
    };
  }, [open]);

  return (
    <header ref={root} className={cn(styles.box, home && styles.over)}>
      <div className={cn(styles.bar, home && clear && styles.clear)}>
        <Link href="/" className={styles.brand}>
          <BrandMark />
          <span>Forest Guardian</span>
        </Link>

        <div ref={links} id="site-menu" className={cn(styles.links, open && styles.open)}>
          <nav aria-label={t("Main")} className={styles.nav}>
            <ul>
              {nav.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} aria-current={isActive(path, item.href) ? "page" : undefined} onClick={() => setOpen(false)}>
                    {t(item.label)}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className={styles.tools}>
            <form action={localePath(lang, "/trails")} role="search" className={cn(styles.pill, styles.search)}>
              <Search aria-hidden="true" />
              <input name="q" type="search" autoComplete="off" placeholder={t("Search trails, peaks…")} aria-label={t("Search trails and peaks")} />
            </form>
            <OfflinePill className={styles.pill} />
            <Link href="/dashboard" aria-label={t("Your dashboard")} className={cn(styles.pill, styles.profile)}>
              <UserRound aria-hidden="true" />
            </Link>
          </div>
        </div>

        <LanguageSwitch className={cn(styles.pill, styles.lang)} />
        <SosButton />
        <button ref={button} type="button" className={styles.menu} aria-expanded={open} aria-controls="site-menu" onClick={() => setOpen((v) => !v)}>
          {t("Menu")}
        </button>
      </div>
    </header>
  );
}
