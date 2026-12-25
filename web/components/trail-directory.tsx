"use client";

import * as React from "react";
import Image from "next/image";
import Link from "@/components/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, ChevronDown, Map as MapIcon, Search, SlidersHorizontal, WifiOff, X } from "lucide-react";
import { ArchipelagoMap } from "@/components/archipelago-map";
import { OfflinePackPanel } from "@/components/offline-pack-panel";
import { TrailCard } from "@/components/trail-card";
import { TrailRow } from "@/components/trail-row";
import { StatusBadge } from "@/components/status-badge";
import { STATUS_LABEL, STATUS_ORDER, STATUS_TONE, statusCounts, trailStatus, type TrailStatus } from "@/lib/trail-status";
import { Button } from "@/components/ui/button";
import { ISLANDS, islandOf, provinceLabel, type IslandId } from "@/lib/regions";
import { trailListUrl, fetchJsonCached, useOfflineSim } from "@/lib/offline";
import type { Trail, TrailListResponse } from "@/lib/types";
import { useLang } from "@/lib/i18n/client";
import { cn, fmtKm, fmtDuration } from "@/lib/utils";

type DifficultyFilter = "all" | "easy" | "moderate" | "hard";
type StatusFilter = "all" | TrailStatus;

/** Trails shown before "Show more": enough to browse, short enough to scan. */
const PAGE = 12;

const matchesDifficulty = (t: Trail, d: DifficultyFilter) =>
  d === "all" || (d === "hard" ? t.difficulty === "hard" || t.difficulty === "expert" : t.difficulty === d);

export function TrailDirectory({ initialTrails }: { initialTrails: Trail[] }) {
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const lang = useLang();
  const [sim] = useOfflineSim();

  // Offline simulation swaps the server list for the cached pack.
  const [simTrails, setSimTrails] = React.useState<Trail[] | null>(null);
  const [simError, setSimError] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!sim) {
      setSimTrails(null);
      setSimError(null);
      return;
    }
    fetchJsonCached<TrailListResponse>(trailListUrl(lang), true)
      .then(({ data }) => setSimTrails(data.data))
      .catch((e: Error) => setSimError(e.message));
  }, [sim, lang]);
  const trails = React.useMemo(() => (sim ? simTrails ?? [] : initialTrails), [sim, simTrails, initialTrails]);

  const q = params.get("q") ?? "";
  const difficulty = (params.get("difficulty") as DifficultyFilter) || "all";
  const status = (params.get("status") as StatusFilter) || "all";
  const island = (params.get("island") as IslandId) || "all";
  const region = params.get("region") ?? "";
  const mapView = params.get("view") === "map";

  const setParams = React.useCallback(
    (updates: Record<string, string | null>) => {
      const sp = new URLSearchParams(params.toString());
      for (const [key, value] of Object.entries(updates)) {
        if (!value || value === "all") sp.delete(key);
        else sp.set(key, value);
      }
      const qs = sp.toString();
      router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
    },
    [params, pathname, router]
  );
  const setParam = React.useCallback(
    (key: string, value: string | null) => setParams({ [key]: value }),
    [setParams]
  );

  const [query, setQuery] = React.useState(q);
  React.useEffect(() => setQuery(q), [q]);
  React.useEffect(() => {
    const id = setTimeout(() => query !== q && setParam("q", query.trim() || null), 250);
    return () => clearTimeout(id);
  }, [query, q, setParam]);

  // Everything except the status filter, so the status chips can show counts.
  const inScope = React.useMemo(() => {
    const needle = q.toLowerCase();
    return trails.filter(
      (t) =>
        (island === "all" || islandOf(t.region) === island) &&
        (!region || provinceLabel(t.region) === region) &&
        matchesDifficulty(t, difficulty) &&
        (!needle || `${t.name} ${t.region} ${t.tags.join(" ")}`.toLowerCase().includes(needle))
    );
  }, [trails, island, region, difficulty, q]);
  const visible = status === "all" ? inScope : inScope.filter((t) => trailStatus(t) === status);

  const total = statusCounts(trails);
  const scoped = statusCounts(inScope);
  const provinces = React.useMemo(() => {
    const m = new Map<string, number>();
    trails
      .filter((t) => island === "all" || islandOf(t.region) === island)
      .forEach((t) => m.set(provinceLabel(t.region), (m.get(provinceLabel(t.region)) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [trails, island]);

  // Difficulty and region live behind one "Filters" button to keep the page calm.
  const extraFilters = (difficulty !== "all" ? 1 : 0) + (island !== "all" ? 1 : 0) + (region ? 1 : 0);
  const [filtersOpen, setFiltersOpen] = React.useState(extraFilters > 0);

  // Short list first; "Show more" reveals the rest. Any filter change resets it.
  const [limit, setLimit] = React.useState(PAGE);
  const filterKey = `${q}|${difficulty}|${status}|${island}|${region}`;
  React.useEffect(() => setLimit(PAGE), [filterKey]);
  const shown = visible.slice(0, limit);

  // --- Map selection ------------------------------------------------------------
  const [selected, setSelected] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!selected && trails.length) setSelected(trails.find((t) => t.slug === "rinjani")?.slug ?? trails[0].slug);
  }, [trails, selected]);
  const selectedTrail = trails.find((t) => t.slug === selected) ?? null;
  const [flash, setFlash] = React.useState<string | null>(null);
  const selectPin = (slug: string) => {
    setSelected(slug);
    setFlash(slug);
    // Make sure the picked trail is in the list before scrolling to it.
    const index = visible.findIndex((t) => t.slug === slug);
    if (index >= limit) setLimit(index + 1);
    window.setTimeout(
      () => document.getElementById(`trail-${slug}`)?.scrollIntoView({ behavior: "smooth", block: "nearest" }),
      50
    );
    window.setTimeout(() => setFlash((f) => (f === slug ? null : f)), 1800);
  };

  const unpinned = inScope.filter((t) => !t.summitCoordinates);
  const clearAll = () => setParams({ q: null, difficulty: null, status: null, island: null, region: null });

  return (
    <>
      {/* Header: one photo, one line of live numbers. */}
      <section className="relative isolate overflow-hidden bg-forest-900">
        <Image
          src="/mountains/semeru/img-20180827-053517.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover"
          style={{ objectPosition: "center 70%" }}
        />
        <div className="absolute inset-0 -z-10 bg-gradient-to-b from-black/25 via-black/35 to-black/70" />
        <span className="absolute right-3 top-2 text-[10px] text-white/60">Photo: Jejak Ancala · sunrise from Mahameru</span>
        <div className="container py-10 md:py-20">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-white drop-shadow md:text-6xl">
            Find the right trail, prepared.
          </h1>
          <p className="mt-3 text-white/90 md:text-lg">
            {trails.length} mountains · {total.open} open · {total.closed} closed today
          </p>
        </div>
      </section>

      {/* Search and filters */}
      <section className="container pt-6 md:pt-8">
        <div className="relative">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search mountain or island"
            aria-label="Search trails"
            className="h-12 w-full rounded-xl border bg-card pl-11 pr-11 text-base outline-none ring-ring focus-visible:ring-2"
          />
          {query && (
            <button
              aria-label="Clear search"
              onClick={() => setQuery("")}
              className="absolute right-2 top-1/2 flex size-9 -translate-y-1/2 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            >
              <X className="size-4" />
            </button>
          )}
        </div>

        <div className="mt-3 flex flex-col gap-2 lg:flex-row lg:items-center">
          <div className="no-scrollbar -mx-4 flex min-w-0 gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-1" role="group" aria-label="Status">
            <Chip active={status === "all"} onClick={() => setParam("status", null)}>
              All <span className="opacity-70">{inScope.length}</span>
            </Chip>
            {STATUS_ORDER.filter((s) => total[s] > 0).map((s) => (
              <Chip key={s} active={status === s} onClick={() => setParam("status", status === s ? null : s)}>
                <span className={cn("size-2 rounded-full", STATUS_TONE[s].dot)} />
                {STATUS_LABEL[s]} <span className="opacity-70">{scoped[s]}</span>
              </Chip>
            ))}
          </div>
          <div className="flex gap-2">
            <Button
              variant="outline"
              className="h-11"
              aria-expanded={filtersOpen}
              onClick={() => setFiltersOpen((o) => !o)}
            >
              <SlidersHorizontal /> Filters
              {extraFilters > 0 && (
                <span className="rounded-full bg-primary px-1.5 text-[11px] font-semibold text-primary-foreground">{extraFilters}</span>
              )}
            </Button>
            <Button
              variant={mapView ? "default" : "outline"}
              className="h-11"
              aria-pressed={mapView}
              onClick={() => setParam("view", mapView ? null : "map")}
            >
              <MapIcon /> Map
            </Button>
          </div>
        </div>

        {filtersOpen && (
          <div className="mt-3 space-y-4 rounded-2xl border bg-card p-4">
            <FilterGroup label="Difficulty">
              {(
                [
                  ["all", "Any"],
                  ["easy", "Easy"],
                  ["moderate", "Moderate"],
                  ["hard", "Hard"],
                ] as const
              ).map(([key, label]) => (
                <Chip key={key} active={difficulty === key} onClick={() => setParam("difficulty", key)}>
                  {label}
                </Chip>
              ))}
            </FilterGroup>
            <FilterGroup label="Island">
              {ISLANDS.map((i) => (
                <Chip key={i.id} active={island === i.id} onClick={() => setParams({ island: i.id, region: null })}>
                  {i.id === "all" ? "All islands" : i.label}
                </Chip>
              ))}
            </FilterGroup>
            <FilterGroup label="Province">
              {provinces.map(([p, n]) => (
                <Chip key={p} active={region === p} onClick={() => setParam("region", region === p ? null : p)}>
                  {p} <span className="opacity-70">{n}</span>
                </Chip>
              ))}
            </FilterGroup>
          </div>
        )}

        {sim && (
          <div className="mt-3 flex items-center gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900 ring-1 ring-amber-200">
            <WifiOff className="size-4" />
            {simError
              ? `Offline simulation: ${simError} Download the packs first.`
              : "Offline simulation: showing only what is saved on this device."}
          </div>
        )}
      </section>

      <section className={cn("container pt-6", mapView && "lg:grid lg:grid-cols-5 lg:items-start lg:gap-8")}>
        {mapView && (
          <div className="space-y-3 lg:sticky lg:top-20 lg:col-span-3">
            <div className="relative">
              <ArchipelagoMap
                trails={inScope}
                island={island}
                selected={selected}
                onSelect={selectPin}
                className="aspect-[1000/530]"
              />
              {selectedTrail && <Inspector trail={selectedTrail} />}
            </div>
            {unpinned.length > 0 && (
              <p className="text-xs text-muted-foreground">
                Not on the map (no sourced summit coordinate yet): {unpinned.map((t) => t.name).join(", ")}.
              </p>
            )}
          </div>
        )}

        {/* Catalog */}
        <div className={cn(mapView && "pt-6 lg:col-span-2 lg:pt-0")}>
          <div className="mb-4 flex items-center justify-between gap-3 text-sm text-muted-foreground">
            <span>
              Showing <strong className="text-foreground">{shown.length}</strong> of {visible.length} · most popular first
            </span>
            {(extraFilters > 0 || status !== "all" || q) && (
              <button onClick={clearAll} className="font-medium text-primary underline-offset-4 hover:underline">
                Clear filters
              </button>
            )}
          </div>
          {visible.length === 0 ? (
            <div className="rounded-2xl border border-dashed p-12 text-center">
              <h3 className="font-display text-lg font-semibold">No trails match these filters.</h3>
              <p className="mt-1 text-sm text-muted-foreground">Clear a filter or pick another island.</p>
            </div>
          ) : (
            <>
              {/* Rows on phones and beside the map; photo cards on wide screens. */}
              <div className={cn("grid grid-cols-[minmax(0,1fr)] gap-3", !mapView && "md:hidden")}>
                {shown.map((t) => (
                  <TrailRow key={t.slug} trail={t} highlighted={t.slug === flash} />
                ))}
              </div>
              {!mapView && (
                <div className="hidden gap-6 md:grid md:grid-cols-2 lg:grid-cols-3">
                  {shown.map((t) => (
                    <TrailCard key={t.slug} trail={t} highlighted={t.slug === flash} />
                  ))}
                </div>
              )}
              {visible.length > shown.length && (
                <div className="mt-6 flex justify-center">
                  <Button variant="outline" size="lg" className="w-full sm:w-auto" onClick={() => setLimit((l) => l + PAGE)}>
                    Show {Math.min(PAGE, visible.length - shown.length)} more <ChevronDown />
                  </Button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

      {/* Offline packs: useful, but not in the way of browsing. */}
      <section className="container pt-12">
        <OfflinePackPanel slugs={initialTrails.map((t) => t.slug)} />
      </section>
    </>
  );
}

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div>
      <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      aria-pressed={active}
      className={cn(
        "inline-flex h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full px-4 text-sm font-medium ring-1 transition-colors",
        active ? "bg-primary text-primary-foreground ring-primary" : "bg-card text-foreground/80 ring-border hover:bg-secondary"
      )}
    >
      {children}
    </button>
  );
}

function Inspector({ trail }: { trail: Trail }) {
  const headline = trail.advisories[0];
  const closed = trailStatus(trail) === "closed";
  return (
    <div className="absolute bottom-3 right-3 w-64 rounded-xl border bg-card/95 p-3 text-sm shadow-lg backdrop-blur max-sm:static max-sm:mt-3 max-sm:w-full">
      <div className="flex items-start justify-between gap-2">
        <div>
          <div className="text-[10px] uppercase tracking-wider text-muted-foreground">{trail.region}</div>
          <div className="font-display font-semibold leading-tight">{trail.name}</div>
        </div>
        <StatusBadge trail={trail} />
      </div>
      <div className="mt-2 grid grid-cols-3 gap-1 font-mono text-xs tabular-nums">
        <div>
          <div className="text-[9px] uppercase text-muted-foreground">MASL</div>
          {trail.elevationM ? `${trail.elevationM.toLocaleString("en-US")} m` : "—"}
        </div>
        <div>
          <div className="text-[9px] uppercase text-muted-foreground">Route</div>
          {fmtKm(trail.distanceKm)}
        </div>
        <div>
          <div className="text-[9px] uppercase text-muted-foreground">Time</div>
          {fmtDuration(trail.estimatedMinutes)}
        </div>
      </div>
      {closed && <p className="mt-2 text-xs font-semibold text-red-700">Closed. Do not climb.</p>}
      {headline && <p className="mt-1 line-clamp-2 text-xs text-red-700">{headline.headline}</p>}
      {closed ? (
        <Button asChild size="sm" variant="outline" className="mt-3 w-full">
          <Link href={`/trails/${trail.slug}`}>Why it is closed</Link>
        </Button>
      ) : (
        <Button asChild size="sm" className="mt-3 w-full">
          <Link href={`/trails/${trail.slug}/telemetry`}>
            <Activity /> Open topo telemetry
          </Link>
        </Button>
      )}
    </div>
  );
}
