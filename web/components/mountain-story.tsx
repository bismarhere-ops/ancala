import { PhotoCredit } from "@/components/captioned-photo";
import { Gallery } from "@/components/gallery";
import Link from "@/components/link";
import { Ridge } from "@/components/ridge";
import { getFormat, getT } from "@/lib/i18n/server";
import type { MountainStory as Story } from "@/lib/types";

const SECTION_LABEL: Record<string, string> = {
  highlights: "highlights",
  stats: "key numbers",
  packing: "packing list",
  assessment: "trail assessment",
};

const LINK = "underline decoration-white/40 underline-offset-4 hover:decoration-current";

/**
 * The visitor-facing end of a mountain page, on dark forest ground: what the
 * mountain is known for, its key numbers and the photos. Every part renders
 * only when it has content, so a thinly researched mountain shows less rather
 * than padded or invented text.
 */
export function MountainStory({ story, slug, name, summary }: { story: Story; slug: string; name: string; summary: string | null }) {
  const t = getT();
  const f = getFormat();
  const { highlights, stats, gallery } = story;
  const credited = gallery.filter((g) => g.sourceUrl);
  const linked = story.sources.filter((s) => s.url);
  const missing = story.unknown.map((u) => t(SECTION_LABEL[u] ?? u));

  return (
    <div data-ends-dark>
      <Ridge shape="trees" from="hsl(var(--background))" to="#15261b" />
      <div className="bg-deep pb-20 pt-10 text-[#c3d1c7] md:pb-28 md:pt-16">
        <div className="container space-y-16 md:space-y-20">
          <section>
            <div className="grid items-end gap-x-14 gap-y-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
              <h2 className="text-balance text-[clamp(2.2rem,4.6vw,3.75rem)] font-medium leading-[1.05] text-[#e4ebe4]">{t("Why {name}?", { name })}</h2>
              {summary && <p className="max-w-[52ch]">{summary}</p>}
            </div>
            {highlights.length > 0 && (
              <div className="mt-10 grid gap-x-12 gap-y-9 md:grid-cols-3">
                {highlights.map((h) => (
                  <article key={h.title}>
                    <h3 className="text-2xl font-medium leading-tight text-[#e4ebe4]">{h.title}</h3>
                    <p className="mt-2.5">
                      {h.body}{" "}
                      {h.source && (
                        <a href={h.source} target="_blank" rel="noopener noreferrer" className={`whitespace-nowrap text-[15px] ${LINK}`}>
                          {t("Source")}
                        </a>
                      )}
                    </p>
                  </article>
                ))}
              </div>
            )}
          </section>

          {stats.length > 0 && (
            <section>
              <h2 className="sr-only">{t("{name} by the numbers", { name })}</h2>
              <dl className="grid grid-cols-2 gap-x-6 gap-y-9 border-t border-white/15 pt-9 lg:grid-cols-4 lg:gap-x-12">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col-reverse justify-end">
                    <dt className="mt-2">
                      <span className="font-semibold text-[#e4ebe4]">{s.label}</span>
                      {s.note && <span className="mt-0.5 block text-[15px] leading-snug">{s.note}</span>}
                    </dt>
                    <dd className="font-display text-[clamp(1.75rem,3.2vw,2.6rem)] font-medium leading-none text-sand">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}

          {gallery.length > 0 && (
            <section id="gallery" className="scroll-mt-24">
              <h2 className="mb-6 text-3xl font-medium leading-tight text-[#e4ebe4] md:text-4xl">{t("Gallery")}</h2>
              <Gallery photos={gallery} />
              {credited.length > 0 && (
                <details className="mt-3 text-[15px]">
                  <summary className="cursor-pointer py-2.5">{t("Photo credits and licences")}</summary>
                  <ul className="space-y-1.5 pb-2">
                    {credited.map((g) => (
                      <li key={g.src}>
                        {g.caption}. {g.credit && <PhotoCredit credit={g.credit} />}{" "}
                        <a href={g.sourceUrl!} target="_blank" rel="noopener noreferrer" className={LINK}>
                          {t("photo source")}
                        </a>
                      </li>
                    ))}
                  </ul>
                </details>
              )}
            </section>
          )}

          <section className="border-t border-white/15 pt-6 text-[15px]">
            <p>
              {story.origin === "owner" ? t("From our own trip notes.") : t("Researched from public sources.")}
              {story.updated && ` ${t("Last updated {when}.", { when: f.date(`${story.updated}-01`, { month: "long", year: "numeric" }) || story.updated })}`}
            </p>
            {missing.length > 0 && <p className="mt-1">{t("Not yet verified, so not shown: {list}.", { list: missing.join(", ") })}</p>}
            {linked.length > 0 && (
              <details>
                <summary className="cursor-pointer py-2.5">{t("See the {n} sources", { n: linked.length })}</summary>
                <ul className="space-y-1.5 pb-2">
                  {linked.map((s) => (
                    <li key={s.url}>
                      <a href={s.url} target="_blank" rel="noopener noreferrer" className={LINK}>
                        {s.title}
                      </a>
                    </li>
                  ))}
                </ul>
              </details>
            )}
            <Link href={`/contribute?about=${slug}`} className={`${LINK} mt-2 inline-block py-1`}>
              {t("Something missing or out of date? Tell us")}
            </Link>
          </section>
        </div>
      </div>
    </div>
  );
}
