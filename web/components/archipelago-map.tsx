"use client";

import * as React from "react";
import { STATUS_COLOR } from "@/components/status-badge";
import { useSize } from "@/components/telemetry/use-size";
import geo from "@/lib/archipelago.json";
import { useFormat, useT } from "@/lib/i18n/client";
import { ISLANDS, type IslandId } from "@/lib/regions";
import { STATUS_LABEL, STATUS_ORDER, trailStatus, type TrailStatus } from "@/lib/trail-status";
import type { Trail } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Indonesian archipelago with a pin per summit. Coastlines are Natural Earth
 * (1:50m) pre-projected to an equirectangular SVG path (lib/archipelago.json),
 * so the map needs no tile server and works offline. Pins use each trail's
 * sourced summit coordinates; trails without one are listed, not guessed.
 */

const K = (geo.scale * Math.PI) / 180;
const project = (lng: number, lat: number): [number, number] => [
  lng * K + geo.translate[0],
  -lat * K + geo.translate[1],
];

type View = [number, number, number, number];

function viewBoxFor(id: IslandId): View {
  const island = ISLANDS.find((i) => i.id === id) ?? ISLANDS[0];
  const [w, n, e, s] = island.bbox;
  const [x0, y0] = project(w, n);
  const [x1, y1] = project(e, s);
  return [x0, y0, x1 - x0, y1 - y0];
}

/** Moves the SVG viewBox so island switches read as a pan and zoom; with reduced motion it simply changes. */
function useAnimatedViewBox(target: View) {
  const [vb, setVb] = React.useState(target);
  const from = React.useRef(target);
  React.useEffect(() => {
    const a = from.current;
    const move = (k: number) => {
      from.current = a.map((v, i) => v + (target[i] - v) * k) as View;
      setVb(from.current);
    };
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      move(1);
      return;
    }
    const start = performance.now();
    let raf = 0;
    const step = (now: number) => {
      const k = Math.min(1, (now - start) / 450);
      move(1 - Math.pow(1 - k, 3));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [target.join(",")]);
  return vb;
}

interface Pin {
  slug: string;
  text: string;
  status: TrailStatus;
  /** Position on the map, and on the screen from the map's top left corner. */
  x: number;
  y: number;
  sx: number;
  sy: number;
}

type Box = [left: number, top: number, right: number, bottom: number];
const covers = (a: Box, b: Box) => a[0] < b[2] && b[0] < a[2] && a[1] < b[3] && b[1] < a[3];

/** A place for each name beside its pin where it covers no other name or pin and stays on the map. */
function placeNames(named: Pin[], all: Pin[], pinW: number, pinH: number, [w, h]: [number, number]) {
  const taken: (Box & { of?: string })[] = all.map((p) => Object.assign([p.sx - pinW / 2, p.sy - pinH, p.sx + pinW / 2, p.sy] as Box, { of: p.slug }));
  return named.map((p) => {
    const len = p.text.length * 6.9;
    const mid = p.sy - pinH / 2;
    const spots = [
      { dx: pinW / 2 + 5, dy: 5 - pinH / 2, anchor: "start" as const, box: [p.sx + pinW / 2 + 3, mid - 9, p.sx + pinW / 2 + 7 + len, mid + 9] as Box },
      { dx: -pinW / 2 - 5, dy: 5 - pinH / 2, anchor: "end" as const, box: [p.sx - pinW / 2 - 7 - len, mid - 9, p.sx - pinW / 2 - 3, mid + 9] as Box },
      { dx: 0, dy: -pinH - 6, anchor: "middle" as const, box: [p.sx - len / 2, p.sy - pinH - 20, p.sx + len / 2, p.sy - pinH - 2] as Box },
      { dx: 0, dy: 17, anchor: "middle" as const, box: [p.sx - len / 2, p.sy + 2, p.sx + len / 2, p.sy + 21] as Box },
    ];
    const free = spots.find(({ box }) => box[0] > 2 && box[1] > 2 && box[2] < w - 2 && box[3] < h - 2 && !taken.some((b) => b.of !== p.slug && covers(box, b)));
    const inside = spots.find(({ box }) => box[0] > 2 && box[2] < w - 2);
    const spot = free ?? inside ?? spots[0];
    taken.push(spot.box);
    return { pin: p, ...spot };
  });
}

/** The home page's mountain shape, drawn in a 20 x 15 box. */
const MOUNTAIN = "M0 15C5 12 7 5 8.6 0h2.8C13 5 15 12 20 15z";

export function ArchipelagoMap({
  trails,
  island,
  selected,
  onSelect,
  only = null,
  className,
}: {
  trails: Trail[];
  island: IslandId;
  selected: string | null;
  onSelect: (slug: string) => void;
  /** Fade every pin that does not have this status. */
  only?: TrailStatus | null;
  /** For the map itself, such as its shape. */
  className?: string;
}) {
  const t = useT();
  const f = useFormat();
  const svg = React.useRef<SVGSVGElement>(null);
  const size = useSize(svg, [750, 398]);
  const vb = useAnimatedViewBox(viewBoxFor(island));
  const [hover, setHover] = React.useState<string | null>(null);

  // Map units per screen pixel: the whole view always fits, so the tighter side decides.
  const px = Math.max(vb[2] / size[0], vb[3] / size[1]);
  const zoomed = island !== "all";
  const pinW = zoomed ? 20 : 13;
  const pinH = pinW * 0.75;

  const pins: Pin[] = trails
    .filter((x) => x.summitCoordinates)
    .map((x) => {
      const [mx, my] = project(x.summitCoordinates!.lng, x.summitCoordinates!.lat);
      return {
        slug: x.slug,
        text: `${x.name.replace(/\s*\(.*\)/, "")}${x.elevationM ? ` ${f.height(x.elevationM)}` : ""}`,
        status: trailStatus(x),
        x: mx,
        y: my,
        sx: (mx - vb[0] - vb[2] / 2) / px + size[0] / 2,
        sy: (my - vb[1] - vb[3] / 2) / px + size[1] / 2,
      };
    })
    // Southern mountains stand in front of northern ones.
    .sort((a, b) => a.y - b.y);
  const active = only ? pins.filter((p) => p.status === only) : pins;

  // Name every pin only on a sparse island; dense ones (Java has 38 summits)
  // name the pin you point at or picked, so names don't pile up.
  const chosen = pins.filter((p) => p.slug === selected || p.slug === hover);
  const sparse = zoomed && active.length <= 12;
  const names = placeNames(sparse ? [...chosen, ...active.filter((p) => !chosen.includes(p))] : chosen, pins, pinW, pinH, size);

  /** The pin closest to the pointer: on a phone the pins are far smaller than a fingertip. */
  const nearest = (e: { clientX: number; clientY: number }, reach: number) => {
    const box = svg.current!.getBoundingClientRect();
    const away = (p: Pin) => Math.hypot(p.sx - (e.clientX - box.left), p.sy - pinH / 2 - (e.clientY - box.top));
    const best = [...active].sort((a, b) => away(a) - away(b))[0];
    return best && away(best) <= reach ? best.slug : null;
  };

  const mountain = (p: Pin, scale: number, className: string) => {
    const k = (pinW * scale * px) / 20;
    return (
      <path
        d={MOUNTAIN}
        transform={`translate(${p.x - 10 * k} ${p.y - 15 * k}) scale(${k})`}
        className={className}
        stroke="#fff"
        strokeWidth={(1.2 * px) / k}
        paintOrder="stroke"
      />
    );
  };

  return (
    <figure>
      <div className={cn("relative overflow-hidden rounded-2xl bg-[#e3e9e0]", className)}>
        <svg
          ref={svg}
          viewBox={vb.map((v) => v.toFixed(2)).join(" ")}
          className={cn("absolute inset-0 size-full", hover && "cursor-pointer")}
          role="group"
          aria-label={t("Map of Indonesia with a pin for each mountain")}
          onClick={(e) => {
            const slug = nearest(e, 28);
            if (slug) onSelect(slug);
          }}
          onPointerMove={(e) => e.pointerType === "mouse" && setHover(nearest(e, 16))}
          onPointerLeave={() => setHover(null)}
        >
          <defs>
            <pattern id="graticule" width="50" height="50" patternUnits="userSpaceOnUse">
              <path d="M50 0H0V50" fill="none" stroke="#2d5a3d" strokeOpacity=".08" strokeWidth={px} />
            </pattern>
          </defs>
          <rect x={-500} y={-500} width={geo.width + 1000} height={geo.height + 1000} fill="url(#graticule)" />
          <path d={geo.neighbours} fill="#d6ddd2" />
          <path d={geo.d} fill="#c2d0c0" stroke="#9db09f" strokeWidth={0.8 * px} />

          {pins.map((p) => (
            <g
              key={p.slug}
              role="button"
              tabIndex={0}
              aria-label={`${p.text}, ${t(STATUS_LABEL[p.status])}`}
              aria-pressed={p.slug === selected}
              opacity={only && p.status !== only ? 0.22 : 1}
              onFocus={(e) => e.target.matches(":focus-visible") && setHover(p.slug)}
              onBlur={() => setHover(null)}
              onKeyDown={(e) => {
                if (e.key !== "Enter" && e.key !== " ") return;
                e.preventDefault();
                onSelect(p.slug);
              }}
              // Screen readers "click" without a position; a real click is matched to the nearest pin above.
              onClick={(e) => {
                if (e.detail > 0) return;
                e.stopPropagation();
                onSelect(p.slug);
              }}
            >
              {mountain(p, 1, STATUS_COLOR[p.status].pin)}
            </g>
          ))}

          {/* The chosen pins again, larger and on top, with their names. */}
          <g className="pointer-events-none" aria-hidden="true">
            {chosen.map((p) => (
              <g key={p.slug}>
                <circle cx={p.x} cy={p.y - (pinH * px) / 2} r={pinW * 1.15 * px} fill="#fff" fillOpacity={0.6} />
                {mountain(p, 1.35, STATUS_COLOR[p.status].pin)}
              </g>
            ))}
            {names.map(({ pin, dx, dy, anchor }) => (
              <text
                key={pin.slug}
                x={pin.x + dx * px}
                y={pin.y + dy * px}
                textAnchor={anchor}
                fontSize={13.5 * px}
                className="select-none fill-foreground font-semibold"
                stroke="#eef1ea"
                strokeWidth={3.5 * px}
                strokeLinejoin="round"
                paintOrder="stroke"
              >
                {pin.text}
              </text>
            ))}
          </g>
        </svg>
      </div>
      <figcaption className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
        {STATUS_ORDER.map((s) => (
          <span key={s} className="inline-flex items-center gap-2">
            <svg viewBox="0 0 20 15" className="h-3 w-4" aria-hidden="true">
              <path d={MOUNTAIN} className={STATUS_COLOR[s].pin} />
            </svg>
            {t(STATUS_LABEL[s])}
          </span>
        ))}
        <span className="sm:ml-auto">{t("Coastline: Natural Earth 1:50m, WGS 84")}</span>
      </figcaption>
    </figure>
  );
}
