"use client";

import * as React from "react";
import type * as L from "leaflet";
import "leaflet/dist/leaflet.css";
import { ArrowUp, Crosshair, Layers, Minus, Plus } from "lucide-react";
import { useT } from "@/lib/i18n/client";
import type { Coordinates } from "@/lib/types";
import { cn } from "@/lib/utils";

/**
 * Real topographic map: OpenTopoMap tiles (contours from SRTM elevation data)
 * with the summit, basecamp (when sourced) and the hiker's live GPS position.
 * Trail lines are not drawn: we don't have surveyed track geometry yet, and a
 * straight line between checkpoints would be a guess.
 */

const LAYERS = {
  topo: {
    label: "Topo map, WGS 84, SRTM contours",
    url: "https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png",
    attribution: "Map data © {osm}, SRTM. Map style © {otm} (CC-BY-SA)",
    maxZoom: 17,
  },
  street: {
    label: "Street map, WGS 84",
    url: "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png",
    attribution: "Map data © {osm}",
    maxZoom: 19,
  },
} as const;

const OWNERS = {
  osm: '<a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
  otm: '<a href="https://opentopomap.org">OpenTopoMap</a>',
};

type LayerKey = keyof typeof LAYERS;

export interface TopoMapProps {
  summit: Coordinates | null;
  summitLabel: string;
  basecamp?: Coordinates | null;
  /** Live GPS position (or the simulated demo position). */
  position?: (Coordinates & { accuracy?: number }) | null;
  positionIsDemo?: boolean;
  night?: boolean;
  className?: string;
}

function pinIcon(Lf: typeof L, html: string) {
  return Lf.divIcon({ html, className: "", iconSize: [0, 0] });
}

const FONT = "13px/1.3 var(--font-sans),system-ui,sans-serif";

export function TopoMap({ summit, summitLabel, basecamp, position, positionIsDemo, night, className }: TopoMapProps) {
  const t = useT();
  const el = React.useRef<HTMLDivElement>(null);
  const map = React.useRef<L.Map | null>(null);
  const Lref = React.useRef<typeof L | null>(null);
  const tiles = React.useRef<L.TileLayer | null>(null);
  const me = React.useRef<{ dot: L.Marker; ring: L.Circle } | null>(null);
  const [layer, setLayer] = React.useState<LayerKey>("topo");
  const [ready, setReady] = React.useState(false);
  // The map's own code chunk can be missing offline; say so instead of failing.
  const [unavailable, setUnavailable] = React.useState(false);

  // Create the map once (Leaflet touches `window`, so load it in the browser).
  React.useEffect(() => {
    let cancelled = false;
    import("leaflet").then((Lf) => {
      if (cancelled || !el.current || map.current) return;
      Lref.current = Lf;
      const center = summit ?? basecamp ?? { lat: -7.5, lng: 110 };
      const motion = !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const m = Lf.map(el.current, {
        zoomControl: false,
        attributionControl: true,
        zoomAnimation: motion,
        fadeAnimation: motion,
        markerZoomAnimation: motion,
        inertia: motion,
      }).setView([center.lat, center.lng], summit ? 13 : 6);
      m.attributionControl.setPrefix('<a href="https://leafletjs.com">Leaflet</a>');
      Lf.control.scale({ metric: true, imperial: false, position: "bottomleft" }).addTo(m);
      if (summit) {
        Lf.marker([summit.lat, summit.lng], {
          icon: pinIcon(
            Lf,
            `<div style="transform:translate(-50%,-100%);display:flex;flex-direction:column;align-items:center">
               <div style="background:#15261b;color:#fff;font:600 ${FONT};padding:3px 9px;border-radius:8px;white-space:nowrap">${summitLabel}</div>
               <div style="width:0;height:0;border-left:7px solid transparent;border-right:7px solid transparent;border-top:9px solid #15261b"></div>
             </div>`
          ),
        }).addTo(m);
      }
      if (basecamp) {
        Lf.marker([basecamp.lat, basecamp.lng], {
          icon: pinIcon(
            Lf,
            `<div style="transform:translate(-50%,-50%);background:#2d5a3d;color:#fff;font:600 ${FONT};padding:3px 9px;border-radius:8px;white-space:nowrap">${t("Basecamp")}</div>`
          ),
        }).addTo(m);
      }
      map.current = m;
      setReady(true);
    }).catch(() => {
      if (!cancelled) setUnavailable(true);
    });
    return () => {
      cancelled = true;
      map.current?.remove();
      map.current = null;
    };
    // Summit/basecamp are fixed for a page; recreating the map would reset the view.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Tile layer.
  React.useEffect(() => {
    const Lf = Lref.current;
    const m = map.current;
    if (!ready || !Lf || !m) return;
    tiles.current?.remove();
    const cfg = LAYERS[layer];
    tiles.current = Lf.tileLayer(cfg.url, { attribution: t(cfg.attribution, OWNERS), maxZoom: cfg.maxZoom, subdomains: "abc" }).addTo(m);
  }, [layer, ready, t]);

  // Live / demo position.
  React.useEffect(() => {
    const Lf = Lref.current;
    const m = map.current;
    if (!ready || !Lf || !m) return;
    if (!position) {
      me.current?.dot.remove();
      me.current?.ring.remove();
      me.current = null;
      return;
    }
    const color = positionIsDemo ? "#f59e0b" : "#22c55e";
    const html = `<div style="transform:translate(-50%,-50%);width:16px;height:16px;border-radius:50%;background:${color};border:2px solid #fff;box-shadow:0 0 0 6px ${color}55"></div>`;
    if (!me.current) {
      me.current = {
        dot: Lf.marker([position.lat, position.lng], { icon: pinIcon(Lf, html) }).addTo(m),
        ring: Lf.circle([position.lat, position.lng], {
          radius: position.accuracy ?? 0,
          color,
          weight: 1,
          fillOpacity: 0.12,
        }).addTo(m),
      };
    } else {
      me.current.dot.setLatLng([position.lat, position.lng]);
      me.current.dot.setIcon(pinIcon(Lf, html));
      me.current.ring.setLatLng([position.lat, position.lng]).setRadius(position.accuracy ?? 0);
    }
  }, [position, positionIsDemo, ready]);

  const recenter = () => {
    const target = position ?? summit;
    if (target) map.current?.setView([target.lat, target.lng], Math.max(map.current.getZoom(), 14));
  };

  return (
    <div className={cn("relative overflow-hidden", className)}>
      <div
        ref={el}
        role="region"
        className={cn(
          "absolute inset-0 z-0 [&.leaflet-container]:font-sans",
          night &&
            "bg-hud-950 [&.leaflet-container]:bg-hud-950 [&_.leaflet-tile-pane]:[filter:invert(1)_hue-rotate(180deg)_brightness(0.85)_saturate(0.6)] [&_.leaflet-bottom]:bottom-4 [&_.leaflet-control-attribution]:bg-hud-950/85 [&_.leaflet-control-attribution]:text-emerald-100/80 [&_.leaflet-control-attribution_a]:text-emerald-200 [&_.leaflet-control-scale-line]:border-emerald-100/60 [&_.leaflet-control-scale-line]:bg-hud-950/70 [&_.leaflet-control-scale-line]:text-emerald-100 [&_.leaflet-control-scale-line]:[text-shadow:none]"
        )}
        aria-label={t("Topographic map around {place}", { place: summitLabel })}
      />
      {unavailable && (
        <div className="absolute inset-0 z-[450] flex items-center justify-center p-6 text-center">
          <p className={cn("max-w-[34ch] rounded-2xl px-5 py-4", night ? "bg-hud-900 text-emerald-100" : "bg-card text-foreground")}>
            {t("The map can't load without signal. Telemetry, checkpoints and SOS still work.")}
          </p>
        </div>
      )}

      {/* Controls */}
      <div className="absolute right-3 top-3 z-[400] flex flex-col gap-2">
        <MapButton label={t("Zoom in")} onClick={() => map.current?.zoomIn()} night={night}>
          <Plus className="size-5" />
        </MapButton>
        <MapButton label={t("Zoom out")} onClick={() => map.current?.zoomOut()} night={night}>
          <Minus className="size-5" />
        </MapButton>
        <MapButton label={position ? t("Center on me") : t("Center on the summit")} onClick={recenter} night={night}>
          <Crosshair className="size-5" />
        </MapButton>
        <MapButton
          label={layer === "topo" ? t("Switch to the street map") : t("Switch to the topo map")}
          onClick={() => setLayer((l) => (l === "topo" ? "street" : "topo"))}
          night={night}
        >
          <Layers className="size-5" />
        </MapButton>
      </div>

      {/* The map is always north-up. */}
      <div
        className={cn(
          "pointer-events-none absolute left-3 top-3 z-[400] flex max-w-[calc(100%-5.5rem)] items-center gap-2 rounded-lg px-2.5 py-1.5 text-[13px] leading-tight",
          night ? "bg-hud-950/85 text-emerald-100" : "bg-card/95 text-foreground"
        )}
      >
        <span className="inline-flex flex-none items-center font-semibold" title={t("North is up")}>
          <ArrowUp className="size-4" aria-hidden="true" />
          {t("N")}
        </span>
        {t(LAYERS[layer].label)}
      </div>
    </div>
  );
}

function MapButton({
  label,
  onClick,
  night,
  children,
}: {
  label: string;
  onClick: () => void;
  night?: boolean;
  children: React.ReactNode;
}) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      onClick={onClick}
      className={cn(
        "flex size-11 items-center justify-center rounded-xl border transition-colors",
        night ? "border-hud-line bg-hud-950/90 text-emerald-100 hover:bg-hud-800" : "bg-card text-foreground hover:bg-secondary"
      )}
    >
      {children}
    </button>
  );
}
