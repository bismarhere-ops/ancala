"use client";

import * as React from "react";
import Image from "next/image";
import { useRouter } from "next/navigation";
import Link from "@/components/link";
import { localePath } from "@/lib/i18n/config";
import { useFormat, useLang, useT } from "@/lib/i18n/client";
import type { TrailStatus } from "@/lib/trail-status";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";

export interface PanelMountain {
  slug: string;
  name: string;
  m: number;
  region: string;
  status: TrailStatus;
  photo: string;
}

const LABEL: Record<TrailStatus, string> = { open: "Open", warning: "Warning", check: "Check level", closed: "Closed" };
/** Lighter than on paper, to read over a dark photo. */
const DOT: Record<TrailStatus, string> = { open: "#8fc39e", warning: "#e6b67f", check: "#9cc4e4", closed: "#ff8a7c" };

type ViewTransitions = { startViewTransition?: (update: () => Promise<void>) => { finished: Promise<void> } };

/** Resolves once the mountain page's own header photo is in the document (or after 2.5 s regardless). */
function pagePhoto(): Promise<void> {
  return new Promise((done) => {
    const check = () => {
      const img = document.querySelector<HTMLImageElement>("img[data-hero-photo]");
      if (!img) return false;
      watch.disconnect();
      clearTimeout(limit);
      // Give the photo a moment to be ready, so it doesn't grow out of an empty box.
      Promise.race([img.decode().catch(() => {}), new Promise((r) => setTimeout(r, 400))]).then(() => done());
      return true;
    };
    const watch = new MutationObserver(check);
    const limit = setTimeout(() => {
      watch.disconnect();
      done();
    }, 2500);
    watch.observe(document.body, { childList: true, subtree: true });
    check();
  });
}

/** Five photos that widen as you point at them. Opening one grows its photo into the mountain's page. */
export function Panels({ mountains }: { mountains: PanelMountain[] }) {
  const t = useT();
  const f = useFormat();
  const lang = useLang();
  const router = useRouter();

  const open = (e: React.MouseEvent<HTMLAnchorElement>, slug: string) => {
    const doc = document as Document & ViewTransitions;
    if (e.metaKey || e.ctrlKey || e.shiftKey || !doc.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const img = e.currentTarget.querySelector("img");
    if (!img) return;
    e.preventDefault();
    img.style.viewTransitionName = "shot";
    doc
      .startViewTransition(async () => {
        img.style.viewTransitionName = "";
        router.push(localePath(lang, `/trails/${slug}`));
        await pagePhoto();
      })
      .finished.catch(() => {});
  };

  return (
    <div className={styles.panels}>
      {mountains.map((m) => (
        <Link key={m.slug} href={`/trails/${m.slug}`} className={styles.panel} onClick={(e) => open(e, m.slug)}>
          <Image src={m.photo} alt="" fill sizes="(min-width: 640px) 45vw, 100vw" />
          <span>
            <b>{m.name}</b>
            <small>
              {f.height(m.m)}, {t(m.region)}
            </small>
            <em style={{ "--c": DOT[m.status] } as React.CSSProperties}>
              <i />
              {t(LABEL[m.status])}
            </em>
          </span>
        </Link>
      ))}
    </div>
  );
}
