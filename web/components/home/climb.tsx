"use client";

import * as React from "react";
import styles from "./home.module.css";
import { useArrival } from "./use-arrival";

type Point = [number, number];

/** A gentle S between two points. */
const seg = (a: Point, b: Point) => {
  const mid = (a[0] + b[0]) / 2;
  return `C${mid} ${a[1]} ${mid} ${b[1]} ${b[0]} ${b[1]}`;
};

/** The five checks, on a trail that draws itself up a slope through their photos. */
export function Climb({ children }: { children: React.ReactNode }) {
  const root = useArrival<HTMLDivElement>();
  const [path, setPath] = React.useState<{ trail: string; slope: string } | null>(null);

  React.useEffect(() => {
    const el = root.current;
    if (!el) return;
    // Measured from layout, not from the screen, so posts still settling don't bend the trail.
    const middle = (x: HTMLElement): Point => {
      let left = x.offsetWidth / 2;
      let top = x.offsetHeight / 2;
      for (let n: HTMLElement | null = x; n && n !== el; n = n.offsetParent as HTMLElement | null) {
        left += n.offsetLeft;
        top += n.offsetTop;
      }
      return [left, top];
    };
    const draw = () => {
      const p = [...el.querySelectorAll<HTMLElement>("[data-post]")].map(middle);
      if (p.length < 2) return;
      const last = p[p.length - 1];
      const line = p.slice(1).map((q, i) => seg(p[i], q)).join("");
      const start: Point = [-120, p[0][1] + 34];
      const left: Point = [-700, p[0][1] + 110];
      const right: Point = [el.clientWidth + 700, last[1] + 190];
      setPath({
        trail: `M${start}${seg(start, p[0])}${line}`,
        slope: `M${left}${seg(left, p[0])}${line}${seg(last, right)}V${el.clientHeight + 70}H-700z`,
      });
    };
    const size = new ResizeObserver(draw);
    size.observe(el);
    return () => size.disconnect();
  }, [root]);

  return (
    <div ref={root} className={styles.climb}>
      <svg aria-hidden="true">
        <defs>
          <linearGradient id="slope-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#b9cfbb" />
            <stop offset="1" stopColor="#b9cfbb" stopOpacity="0" />
          </linearGradient>
          <mask id="trail-reveal" maskUnits="userSpaceOnUse" x="-200" y="-200" width="3000" height="1600">
            <path className={styles.draw} pathLength="1" d={path?.trail} />
          </mask>
        </defs>
        {path && (
          <>
            <path d={path.slope} fill="url(#slope-fade)" />
            <path d={path.trail} className={styles.dash} mask="url(#trail-reveal)" />
          </>
        )}
      </svg>
      <div className={styles.posts}>{children}</div>
    </div>
  );
}
