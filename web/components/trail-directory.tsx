"use client";

import * as React from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Activity, ChevronDown, Map as MapIcon, Search, SlidersHorizontal, WifiOff, X } from "lucide-react";
import { ArchipelagoMap } from "@/components/archipelago-map";
import Link from "@/components/link";
import { STATUS_COLOR, StatusBadge } from "@/components/status-badge";
import { TrailCard } from "@/components/trail-card";
import { TrailRow } from "@/components/trail-row";
import { Button } from "@/components/ui/button";
import { bareName } from "@/lib/skyline";
import { useFormat, useLang, useT } from "@/lib/i18n/client";
import { fetchJsonCached, trailListUrl, useOfflineSim } from "@/lib/offline";
import { ISLANDS, islandOf, provinceLabel, type IslandId } from "@/lib/regions";
import { STATUS_LABEL, STATUS_ORDER, statusCounts, trailStatus, type TrailStatus } from "@/lib/trail-status";
import type { Trail, TrailListResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

type DifficultyFilter = "all" | "easy" | "moderate" | "hard";
type StatusFilter = "all" | TrailStatus;

/** Trails shown before "Show more": enough to browse, short enough to scan. */
const PAGE = 12;

const DIFFICULTIES = ["all", "easy", "moderate", "hard"] as const;

/** The longest label goes last, so on a phone the other chips are in view before you scroll them. */
const STATUS_CHIPS: TrailStatus[] = [...STATUS_ORDER.filter((s) => s !== "check"), "check"];

const matchesDifficulty = (x: Trail, d: DifficultyFilter) =>
  d === "all" || (d === "hard" ? x.difficulty === "hard" || x.difficulty === "expert" : x.difficulty === d);

/** What the search looks through: the shown words, and a translated trail's English ones. */
const searchText = (x: Trail, regionNames: Record<string, string>) =>
  [x.name, x.region, regionNames[x.region], ...x.tags, ...(x.en?.tags ?? [])].join(" ").toLowerCase();

interface Props {
  initialTrails: Trail[];
  /** Each region's Indonesian name, so the search finds both "East Java" and "Jawa Timur". */
  regionNames: Record<string, string>;
}

type Params = Pick<URLSearchParams, "get" | "toString">;
const NO_PARAMS: Params = new URLSearchParams();

/**
 * The filters live in the address, which a saved page cannot know in advance.
 * Until the address is read, the page shows the full list rather than nothing.
 */
export function TrailDirectory(props: Props) {
  return (
    <React.Suspense fallback={<Directory {...props} params={NO_PARAMS} />}>
      <DirectoryAtAddress {...props} />
    </React.Suspense>
  );
}

function DirectoryAtAddress(props: Props) {
  return <Directory {...props} params={useSearchParams()!} />;
}

function Directory({ initialTrails, regionNames, params }: Props & { params: Params }) {
  const router = useRouter();
  const pathname = usePathname()!;
  const lang = useLang();
  const t = useT();
  const [sim] = useOfflineSim();

  // The offline test swaps the server list for the saved pack.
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

  // What is typed reaches the address after a short pause. The space in "east java"
  // must survive that pause, so the box is only refilled when the search itself changed.
  const [query, setQuery] = React.useState(q);
  React.useEffect(() => setQuery((now) => (now.trim() === q ? now : q)), [q]);
  React.useEffect(() => {
    const next = query.trim();
    const id = setTimeout(() => next !== q && setParam("q", next || null), 250);
    return () => clearTimeout(id);
  }, [query, q, setParam]);

  // Everything except the status filter, so the status chips can show counts.
  const inScope = React.useMemo(() => {
    // Province signs and maps write "Sumatera" as often as "Sumatra".
    const needle = bareName(q).replace(/sumatera/g, "sumatra");
    return trails.filter(
      (x) =>
        (island === "all" || islandOf(x.region) === island) &&
        (!region || provinceLabel(x.region) === region) &&
        matchesDifficulty(x, difficulty) &&
        (!needle || searchText(x, regionNames).includes(needle))
    );
  }, [trails, island, region, difficulty, q, regionNames]);
  const visible = status === "all" ? inScope : inScope.filter((x) => trailStatus(x) === status);

  const total = statusCounts(trails);
  const scoped = statusCounts(inScope);
  const provinces = React.useMemo(() => {
    const m = new Map<string, number>();
    trails
      .filter((x) => island === "all" || islandOf(x.region) === island)
      .forEach((x) => m.set(provinceLabel(x.region), (m.get(provinceLabel(x.region)) ?? 0) + 1));
    return [...m.entries()].sort((a, b) => b[1] - a[1]);
  }, [trails, island]);

  // Difficulty and region live behind one "Filters" button to keep the page
  // calm. On the map the islands move out of it, to sit above the map as its zoom.
  const extraFilters = (difficulty !== "all" ? 1 : 0) + (island !== "all" && !mapView ? 1 : 0) + (region ? 1 : 0);
  const [filtersOpen, setFiltersOpen] = React.useState(extraFilters > 0);
  const filtered = extraFilters > 0 || island !== "all" || status !== "all" || q !== "";

  // Short list first; "Show more" reveals the rest. Any filter change resets it.
  const [limit, setLimit] = React.useState(PAGE);
  const filterKey = `${q}|${difficulty}|${status}|${island}|${region}`;
  React.useEffect(() => setLimit(PAGE), [filterKey]);
  const shown = visible.slice(0, limit);

  // --- Map selection ------------------------------------------------------------
  const [selected, setSelected] = React.useState<string | null>(null);
  React.useEffect(() => {
    if (!selected && trails.length) setSelected(trails.find((x) => x.slug === "rinjani")?.slug ?? trails[0].slug);
  }, [trails, selected]);
  const selectedTrail = trails.find((x) => x.slug === selected) ?? null;
  const [flash, setFlash] = React.useState<string | null>(null);
  const selectPin = (slug: string) => {
    setSelected(slug);
    // Where the list stands beside the map, bring the picked mountain into view.
    // On a phone that would scroll the map away; its details are right below it.
    if (!window.matchMedia("(min-width: 1024px)").matches) return;
    setFlash(slug);
    const index = visible.findIndex((x) => x.slug === slug);
    if (index >= limit) setLimit(index + 1);
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth";
    window.setTimeout(() => document.getElementById(`trail-${slug}`)?.scrollIntoView({ behavior: behavior as ScrollBehavior, block: "nearest" }), 50);
    window.setTimeout(() => setFlash((now) => (now === slug ? null : now)), 1800);
  };

  const unpinned = inScope.filter((x) => !x.summitCoordinates);
  const clearAll = () => setParams({ q: null, difficulty: null, status: null, island: null, region: null });

  const islands = (label: (i: (typeof ISLANDS)[number]) => string) =>
    ISLANDS.map((i) => (
      <Chip key={i.id} active={island === i.id} onClick={() => setParams({ island: i.id, region: null })}>
        {label(i)}
      </Chip>
    ));
  const islandLabel = (i: (typeof ISLANDS)[number]) => (i.id === "all" ? t("All islands") : t(i.label));

  return (
    <div className="container pt-8 md:pt-10">
      <h2 className="sr-only">{t("Trails")}</h2>

      <div className="relative">
        <Search className="pointer-events-none absolute left-5 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" aria-hidden="true" />
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("Search mountain or island")}
          aria-label={t("Search mountain or island")}
          className="h-14 w-full rounded-2xl border bg-card pl-[52px] pr-14 text-[17px] placeholder:text-muted-foreground [&::-webkit-search-cancel-button]:hidden"
        />
        {query && (
          <button
            type="button"
            aria-label={t("Clear search")}
            onClick={() => setQuery("")}
            className="absolute right-1.5 top-1.5 flex size-11 items-center justify-center rounded-xl text-muted-foreground hover:bg-secondary"
          >
            <X className="size-5" />
          </button>
        )}
      </div>

      <div className="mt-4 flex flex-col gap-3 lg:flex-row lg:items-center">
        <div
          className="no-scrollbar -mx-5 flex min-w-0 gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0 lg:flex-1"
          role="group"
          aria-label={t("Status")}
        >
          <Chip active={status === "all"} onClick={() => setParam("status", null)}>
            {t("All")} <Count n={inScope.length} />
          </Chip>
          {STATUS_CHIPS.filter((s) => total[s] > 0).map((s) => (
            <Chip key={s} active={status === s} onClick={() => setParam("status", status === s ? null : s)}>
              <span className={cn("size-2.5 rounded-full", STATUS_COLOR[s].dot, status === s && "ring-2 ring-white/80")} />
              {t(STATUS_LABEL[s])} <Count n={scoped[s]} />
            </Chip>
          ))}
        </div>
        <div className="flex gap-2">
          <Chip active={false} expanded={filtersOpen} onClick={() => setFiltersOpen((o) => !o)}>
            <SlidersHorizontal className="size-4" aria-hidden="true" /> {t("Filters")}
            {extraFilters > 0 && <Count n={extraFilters} />}
          </Chip>
          <Chip active={mapView} onClick={() => setParam("view", mapView ? null : "map")}>
            <MapIcon className="size-4" aria-hidden="true" /> {t("Map")}
          </Chip>
        </div>
      </div>

      {filtersOpen && (
        <div className="mt-4 space-y-5 rounded-2xl border bg-card p-5 md:p-6">
          <FilterGroup label={t("Difficulty")}>
            {DIFFICULTIES.map((key) => (
              <Chip key={key} active={difficulty === key} onClick={() => setParam("difficulty", key)}>
                <span className="inline-block first-letter:uppercase">{key === "all" ? t("Any") : t(key)}</span>
              </Chip>
            ))}
          </FilterGroup>
          {!mapView && <FilterGroup label={t("Island")}>{islands(islandLabel)}</FilterGroup>}
          <FilterGroup label={t("Province")}>
            {provinces.map(([p, n]) => (
              <Chip key={p} active={region === p} onClick={() => setParam("region", region === p ? null : p)}>
                {t(p)} <Count n={n} />
              </Chip>
            ))}
          </FilterGroup>
        </div>
      )}

      {sim && (
        <p className="mt-4 flex items-start gap-3 rounded-2xl bg-sand/25 px-5 py-3.5" role="status">
          <WifiOff className="mt-1 size-4 shrink-0" aria-hidden="true" />
          <span>
            <strong className="font-semibold">{t("Offline test")}.</strong>{" "}
            {simError ? `${t(simError)} ${t("Download the packs first.")}` : t("Showing only what is saved on this device.")}
          </span>
        </p>
      )}

      <div className={cn("mt-8", mapView && "lg:grid lg:grid-cols-5 lg:items-start lg:gap-12")}>
        {mapView && (
          <div className="mb-10 lg:sticky lg:top-20 lg:col-span-3 lg:mb-0">
            <div className="no-scrollbar -mx-5 mb-3 flex gap-2 overflow-x-auto px-5 py-1 sm:mx-0 sm:flex-wrap sm:px-0" role="group" aria-label={t("Island")}>
              {islands(islandLabel)}
            </div>
            <ArchipelagoMap
              trails={inScope}
              island={island}
              selected={selected}
              onSelect={selectPin}
              only={status === "all" ? null : status}
              className="aspect-[6/5] sm:aspect-[1000/530]"
            />
            {selectedTrail && <Inspector trail={selectedTrail} />}
            {unpinned.length > 0 && (
              <p className="mt-4 text-sm text-muted-foreground">
                {t("Not on the map yet, because we have no sourced summit position: {names}.", { names: unpinned.map((x) => x.name).join(", ") })}
              </p>
            )}
          </div>
        )}

        <div className={cn(mapView && "lg:col-span-2")}>
          <div className="flex min-h-11 flex-wrap items-center justify-between gap-x-6 text-muted-foreground">
            <p role="status">
              {visible.length > 0 && t("Showing {n} of {total}, most popular first", { n: shown.length, total: visible.length })}
            </p>
            {filtered && (
              <button type="button" onClick={clearAll} className="min-h-11 font-semibold text-primary underline underline-offset-4">
                {t("Clear filters")}
              </button>
            )}
          </div>
          {trails.length === 0 ? (
            // Nothing saved is explained by the notice above; no list at all means the server did not answer.
            !sim && (
              <p className="max-w-[52ch] border-t pt-6 text-lg">
                {t("The trail list can't be loaded right now. Try again in a minute, and ask the basecamp before you go.")}
              </p>
            )
          ) : visible.length === 0 ? (
            <div className="border-y py-16 text-center">
              <h3 className="text-2xl font-medium">{t("No trails match these filters.")}</h3>
              <p className="mt-2 text-muted-foreground">{t("Clear a filter or pick another island.")}</p>
              {q && !sim && (
                <p className="mt-6">
                  <Link href={`/contribute?name=${encodeURIComponent(q)}`} className="font-semibold text-primary underline underline-offset-4">
                    {t("Not on our list? Ask us to add it")}
                  </Link>
                </p>
              )}
            </div>
          ) : (
            <>
              {/* Rows on phones and beside the map; photo cards on wide screens. */}
              <ul className={cn("mt-2 divide-y border-y", !mapView && "md:hidden")}>
                {shown.map((x) => (
                  <li key={x.slug} className="py-4">
                    <TrailRow trail={x} highlighted={x.slug === flash} />
                  </li>
                ))}
              </ul>
              {!mapView && (
                <ul className="mt-4 hidden gap-x-6 gap-y-14 md:grid md:grid-cols-2 lg:grid-cols-3 xl:gap-x-8">
                  {shown.map((x) => (
                    <li key={x.slug}>
                      <TrailCard trail={x} />
                    </li>
                  ))}
                </ul>
              )}
              {visible.length > shown.length && (
                <div className="mt-10 flex justify-center">
                  <Button variant="outline" size="lg" className="w-full rounded-xl bg-transparent shadow-none sm:w-auto" onClick={() => setLimit((l) => l + PAGE)}>
                    {t("Show {n} more", { n: Math.min(PAGE, visible.length - shown.length) })} <ChevronDown aria-hidden="true" />
                  </Button>
                </div>
              )}
              <PhotoCredits trails={shown} />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

const Count = ({ n }: { n: number }) => <span className="tabular-nums opacity-70">{n}</span>;

function FilterGroup({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div role="group" aria-label={label}>
      <div className="mb-2 text-[15px] font-semibold">{label}</div>
      <div className="flex flex-wrap gap-2">{children}</div>
    </div>
  );
}

function Chip({ active, expanded, onClick, children }: { active: boolean; expanded?: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      type="button"
      onClick={onClick}
      {...(expanded === undefined ? { "aria-pressed": active } : { "aria-expanded": expanded })}
      className={cn(
        "inline-flex h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-4 text-[15px] font-medium transition-colors",
        active ? "border-primary bg-primary text-primary-foreground" : "bg-card hover:bg-secondary"
      )}
    >
      {children}
    </button>
  );
}

/** Who took the photos on show, in full, without a line of small print on every one. */
function PhotoCredits({ trails }: { trails: Trail[] }) {
  const t = useT();
  const credited = trails.filter((x) => x.coverImage && x.coverCredit);
  if (!credited.length) return null;
  return (
    <details className="mt-8 text-sm text-muted-foreground">
      <summary className="inline-flex min-h-11 cursor-pointer items-center underline underline-offset-4">{t("Photo credits")}</summary>
      <p className="max-w-[90ch] pb-2">{credited.map((x) => `${x.name}: ${x.coverCredit!.replace(/^Photo: /, "")}`).join("; ")}.</p>
    </details>
  );
}

/** The mountain picked on the map, right below it. */
function Inspector({ trail }: { trail: Trail }) {
  const t = useT();
  const f = useFormat();
  const headline = trail.advisories[0]?.headline;
  const closed = trailStatus(trail) === "closed";
  return (
    <div className="mt-5 rounded-2xl border bg-card p-5 md:p-6" aria-live="polite">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-2">
        <div>
          <h3 className="text-[28px] font-medium leading-tight">{trail.name}</h3>
          <p className="text-muted-foreground">{t(trail.region)}</p>
        </div>
        <StatusBadge trail={trail} />
      </div>
      {closed && <p className="mt-3 font-semibold text-destructive">{t("Closed. Do not climb.")}</p>}
      {headline && <p className={cn("mt-1", !closed && "mt-3")}>{headline}</p>}
      <dl className="mt-4 grid grid-cols-[auto_auto_auto] justify-between gap-x-4 sm:justify-start sm:gap-x-12">
        {[
          [t("Height"), f.height(trail.elevationM)],
          [t("Round trip"), f.km(trail.distanceKm)],
          [t("Est. time up"), f.duration(trail.estimatedMinutes)],
        ].map(([label, value]) => (
          <div key={label}>
            <dt className="text-sm text-muted-foreground">{label}</dt>
            <dd className="font-display text-lg font-medium sm:text-xl">{value}</dd>
          </div>
        ))}
      </dl>
      <div className="mt-5 flex flex-wrap gap-3">
        <Button asChild className="h-11 rounded-xl px-5 text-[15px] shadow-none">
          <Link href={`/trails/${trail.slug}`}>{closed ? t("Why it is closed") : t("Open its page")}</Link>
        </Button>
        {!closed && (
          <Button asChild variant="outline" className="h-11 rounded-xl bg-transparent px-5 text-[15px] shadow-none">
            <Link href={`/trails/${trail.slug}/telemetry`}>
              <Activity aria-hidden="true" /> {t("Open topo telemetry")}
            </Link>
          </Button>
        )}
      </div>
    </div>
  );
}
