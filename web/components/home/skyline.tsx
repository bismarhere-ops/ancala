"use client";

import * as React from "react";
import Link from "@/components/link";
import { useFormat, useT } from "@/lib/i18n/client";
import { AREAS, TONE, type Peak } from "@/lib/skyline";
import type { TrailStatus } from "@/lib/trail-status";
import { cn } from "@/lib/utils";
import styles from "./home.module.css";
import { useArrival } from "./use-arrival";

/** Sent by the search at the top of the page, with the mountain's slug. */
export const PICK_EVENT = "fg-pick-mountain";

const STATE: Record<TrailStatus, string> = {
  open: "Open",
  warning: "Open with a warning",
  check: "Check the volcano level",
  closed: "Closed",
};

/** Steady "random" widths, the same on the server and in the browser. */
const wobble = (i: number) => {
  const v = Math.sin(i * 12.99) * 43758.5;
  return v - Math.floor(v);
};
const r1 = (n: number) => Math.round(n * 10) / 10;

/** Where everything stands for a given width. Height is elevation from sea level. */
function layout(peaks: Peak[], W: number) {
  const plot = W < 560 ? 108 : W < 980 ? 158 : 204;
  const base = plot + 26;
  const top = Math.max(3805, ...peaks.map((p) => p.m));
  const gap = W < 560 ? 5 : W / 92;
  const edge = W * 0.012;
  const step = (W - gap * (AREAS.length - 1) - edge * 2) / peaks.length;
  const y = (m: number) => base - (m / top) * plot;
  const x = peaks.map((p, i) => edge + step * (i + 0.5) + gap * p.area);
  const shape = peaks.map((p, i) => {
    const h = base - y(p.m);
    const l = step * (2.15 + 1.1 * wobble(i + 1));
    const r = step * (2.15 + 1.1 * wobble(i + 77));
    const tip = Math.max(0.8, step * 0.17);
    const at = (dx: number, up: number) => `${r1(x[i] + dx)} ${r1(base - up)}`;
    return `M${at(-l, 0)}C${at(-l * 0.5, h * 0.1)} ${at(-l * 0.24, h * 0.52)} ${at(-tip, h)}Q${at(0, h - tip * 0.9)} ${at(tip, h)}C${at(r * 0.24, h * 0.52)} ${at(r * 0.5, h * 0.1)} ${at(r, 0)}z`;
  });
  return { base, step, x, y, shape, twoRows: W < 1110 };
}

export function Skyline({ peaks, start }: { peaks: Peak[]; start: string }) {
  const t = useT();
  const f = useFormat();
  const sky = useArrival<HTMLDivElement>();
  const readout = React.useRef<HTMLDivElement>(null);
  const [width, setWidth] = React.useState(1240);
  const [picked, setPicked] = React.useState(false);
  const [at, setAt] = React.useState(() => Math.max(0, peaks.findIndex((p) => p.slug === start)));
  const p = peaks[at];
  const L = React.useMemo(() => layout(peaks, width), [peaks, width]);

  React.useEffect(() => {
    const el = sky.current;
    if (!el) return;
    const size = new ResizeObserver(() => el.clientWidth && setWidth(el.clientWidth));
    size.observe(el);
    return () => size.disconnect();
  }, [sky]);

  const season = (x: Peak) => {
    const best = x.best ? t("Best months: {months}", { months: x.best }) : "";
    return x.season === "ok" ? best : [t(x.season === "avoid" ? "Not recommended right now" : "Off-season now"), best].filter(Boolean).join(". ");
  };

  // Hold the panel at its tallest text, so the skyline never jumps while you move across it.
  React.useLayoutEffect(() => {
    const box = readout.current;
    if (!box) return;
    const trial = box.cloneNode(true) as HTMLElement;
    trial.removeAttribute("aria-live");
    trial.setAttribute("aria-hidden", "true");
    trial.style.cssText = `position:absolute;visibility:hidden;min-height:0;margin:0;width:${box.offsetWidth}px`;
    box.parentElement?.append(trial);
    const set = (name: string, text: string) => ((trial.querySelector(`[data-${name}]`) as HTMLElement).textContent = text);
    let tallest = 0;
    for (const x of peaks) {
      set("name", x.name);
      set("why", x.why);
      set("season", season(x));
      tallest = Math.max(tallest, trial.offsetHeight);
    }
    trial.remove();
    box.style.minHeight = `${tallest}px`;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [peaks, width]);

  React.useEffect(() => {
    const pick = (e: Event) => {
      const i = peaks.findIndex((x) => x.slug === (e as CustomEvent<string>).detail);
      if (i < 0) return;
      setAt(i);
      setPicked(true);
      document.getElementById("today")?.scrollIntoView();
      readout.current?.querySelector("h3")?.focus({ preventScroll: true });
    };
    window.addEventListener(PICK_EVENT, pick);
    return () => window.removeEventListener(PICK_EVENT, pick);
  }, [peaks]);

  const nearest = (e: React.PointerEvent<HTMLDivElement>) => {
    const px = e.clientX - e.currentTarget.getBoundingClientRect().left;
    let best = 0;
    L.x.forEach((v, i) => {
      if (Math.abs(v - px) < Math.abs(L.x[best] - px)) best = i;
    });
    setAt(best);
    setPicked(true);
  };
  const key = (e: React.KeyboardEvent) => {
    const to = { ArrowRight: at + 1, ArrowLeft: at - 1, Home: 0, End: peaks.length - 1 }[e.key];
    if (to === undefined) return;
    e.preventDefault();
    setAt(Math.max(0, Math.min(peaks.length - 1, to)));
    setPicked(true);
  };

  // Tallest at the back, so no mountain hides behind a lower one.
  const order = React.useMemo(() => peaks.map((_, i) => i).sort((a, b) => peaks[b].m - peaks[a].m), [peaks]);
  const height = L.base + (L.twoRows ? 48 : 32);

  return (
    <div className="relative">
      <div ref={readout} className={styles.read} aria-live="polite">
        <div>
          <h3 data-name tabIndex={-1}>
            {p.name}
          </h3>
          <p className={styles.muted}>
            {f.height(p.m)}, {t(AREAS[p.area])}
          </p>
        </div>
        <div>
          <p className={styles.state} style={{ "--c": TONE[p.status] } as React.CSSProperties}>
            <i />
            {t(STATE[p.status])}
          </p>
          <p data-why>{p.why}</p>
          <p data-season className={styles.muted}>
            {season(p)}
          </p>
        </div>
        <Link href={`/trails/${p.slug}`} prefetch={false}>
          {t("Open its page")}
        </Link>
      </div>

      <div
        ref={sky}
        className={cn(styles.sky, picked && styles.pick)}
        tabIndex={0}
        role="slider"
        aria-label={t("Mountains, west to east")}
        aria-valuemin={1}
        aria-valuemax={peaks.length}
        aria-valuenow={at + 1}
        aria-valuetext={`${p.name}, ${f.height(p.m)}, ${t(STATE[p.status])}`}
        onPointerMove={nearest}
        onPointerDown={nearest}
        onPointerLeave={() => setPicked(false)}
        onKeyDown={key}
      >
        <svg viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
          <path d={`M0 ${r1(L.y(3000))}H${width}`} stroke="hsl(var(--border))" strokeWidth="1.5" strokeDasharray="3 6" />
          {!L.twoRows && (
            <text x="0" y={r1(L.y(3000) - 7)}>
              {f.m(3000)}
            </text>
          )}
          {order.map((i) => (
            <path key={peaks[i].slug} d={L.shape[i]} className={styles.peak} style={{ "--c": TONE[peaks[i].status], "--d": `${i * 13}ms` } as React.CSSProperties} />
          ))}
          {picked && <path d={L.shape[at]} className={cn(styles.peak, styles.chosen)} style={{ "--c": TONE[p.status] } as React.CSSProperties} />}
          {AREAS.map((area, k) => {
            const xs = L.x.filter((_, i) => peaks[i].area === k);
            if (!xs.length) return null;
            const a = xs[0] - L.step * 0.6;
            const b = xs[xs.length - 1] + L.step * 0.6;
            const last = k === AREAS.length - 1 || (L.twoRows && k === AREAS.length - 2);
            return (
              <g key={area}>
                <path d={`M${r1(a)} ${L.base + 5}H${r1(b)}`} stroke="hsl(var(--border))" strokeWidth="2" />
                <text x={k === 0 ? 0 : last ? width : r1((a + b) / 2)} y={L.base + 24 + (L.twoRows && k % 2 ? 18 : 0)} textAnchor={k === 0 ? "start" : last ? "end" : "middle"}>
                  {t(area)}
                </text>
              </g>
            );
          })}
          <g className={styles.mark} style={{ transform: `translate(${r1(L.x[at])}px, ${r1(L.y(p.m) - 5)}px)` }}>
            <path d="M0 0l-6-9h12z" fill="hsl(var(--foreground))" />
          </g>
        </svg>
      </div>
    </div>
  );
}
