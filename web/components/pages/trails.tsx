import type { Metadata } from "next";
import Image from "next/image";
import { OfflinePackPanel } from "@/components/offline-pack-panel";
import { Ridge } from "@/components/ridge";
import { TrailDirectory } from "@/components/trail-directory";
import { listAllTrails } from "@/lib/api";
import type { Lang } from "@/lib/i18n/config";
import { getT, setLang, tFor } from "@/lib/i18n/server";
import { fallback } from "@/lib/server-fallback";
import { statusCounts } from "@/lib/trail-status";

const PAPER = "hsl(var(--background))";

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
  const trails = await listAllTrails({ sort: "popular" }, lang).catch(fallback([], "trails"));
  const count = statusCounts(trails);
  const id = tFor("id");

  return (
    <>
      <section className="relative isolate overflow-hidden bg-deep text-white">
        <Image
          src="/mountains/semeru/img-20180827-053517.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
          className="-z-10 object-cover object-bottom"
        />
        <div className="absolute inset-0 -z-10 bg-[linear-gradient(100deg,rgba(8,15,12,0.62),rgba(8,15,12,0.18)_60%,transparent)]" />
        <div className="container pb-[calc(max(72px,8.34vw)+32px)] pt-14 md:min-h-[520px] md:pt-20">
          <h1 className="max-w-[15ch] text-[40px] font-medium leading-[1.05] text-balance md:text-6xl">
            {t("Find the right trail, prepared.")}
          </h1>
          {trails.length > 0 && (
            <p className="mt-4 text-lg text-white/95">
              {t("{n} mountains: {open} open, {closed} closed today", { n: trails.length, open: count.open, closed: count.closed })}
            </p>
          )}
          <p className="mt-3 text-sm text-white/80">{t("Sunrise from Mahameru. Photo: Jejak Ancala")}</p>
        </div>
        <Ridge shape="b" to={PAPER} className="absolute inset-x-0 bottom-0" />
      </section>

      <TrailDirectory initialTrails={trails} regionNames={Object.fromEntries(trails.map((x) => [x.region, id(x.region)]))} />

      <Ridge shape="trees" from={PAPER} to="#15261b" className="mt-20" />
      <section id="offline" data-ends-dark className="scroll-mt-20 bg-deep pb-16 pt-8 text-[#e4ebe4] md:pb-24 md:pt-12">
        <OfflinePackPanel slugs={trails.map((x) => x.slug)} className="container" />
      </section>
    </>
  );
}
