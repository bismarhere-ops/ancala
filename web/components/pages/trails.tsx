import type { Metadata } from "next";
import { Suspense } from "react";
import { listAllTrails } from "@/lib/api";
import { fallback } from "@/lib/server-fallback";
import { TrailDirectory } from "@/components/trail-directory";
import type { Lang } from "@/lib/i18n/config";
import { getFormat, getT, setLang, tFor } from "@/lib/i18n/server";

export function pageMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return {
    title: t("Trails"),
    description: t("Every mountain on an archipelago map, with distance, elevation, difficulty, live closures and offline field packs."),
  };
}


/**
 * All 50 routes are sent once and filtered in the browser, so search, island
 * tabs and the map respond instantly and the same list works from the offline
 * pack.
 */
export default async function TrailsPage({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT();
  const f = getFormat();
  const trails = await listAllTrails({ sort: "popular" }, lang).catch(fallback([], "trails"));

  return (
    // useSearchParams inside the directory needs a Suspense boundary.
    <Suspense>
      <TrailDirectory initialTrails={trails} />
    </Suspense>
  );
}
