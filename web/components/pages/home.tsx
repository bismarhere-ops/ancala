import type { Metadata } from "next";
import Image from "next/image";
import { Climb } from "@/components/home/climb";
import { Hero } from "@/components/home/hero";
import styles from "@/components/home/home.module.css";
import { Panels, type PanelMountain } from "@/components/home/panels";
import { Rise } from "@/components/home/rise";
import { Skyline } from "@/components/home/skyline";
import Link from "@/components/link";
import { Ridge } from "@/components/ridge";
import { listAllTrails } from "@/lib/api";
import type { Lang } from "@/lib/i18n/config";
import { getT, setLang, tFor } from "@/lib/i18n/server";
import { provinceLabel } from "@/lib/regions";
import { fallback } from "@/lib/server-fallback";
import { TONE, closures, toPeaks, type Peak } from "@/lib/skyline";
import { trailStatus, type TrailStatus } from "@/lib/trail-status";
import type { Trail } from "@/lib/types";
import { cn } from "@/lib/utils";

/** The photo panels, one from each end of the country and the three most asked-for in between. */
const FEATURED = ["kerinci", "merbabu", "semeru", "rinjani", "latimojong"];

const KEY: [TrailStatus, string][] = [
  ["open", "open"],
  ["warning", "open with a warning"],
  ["check", "check the volcano level"],
  ["closed", "closed"],
];

const CHECKS = [
  { at: "Pos 1", title: "Is it open?", text: "Look the night before, and again on the morning you start. Red means don't go.", alt: "Crater lake at Kawah Ijen" },
  { at: "Pos 2", title: "Is it the season?", text: "Rain brings lightning to open ridges. Leave before dawn and be off the summit by midday.", alt: "Hiker in a savanna valley on Semeru" },
  { at: "Pos 3", title: "Right kit?", text: "A mask on crater routes, warm layers above 3,000 m, dry bags in the rain.", alt: "First light from the Semeru summit slope" },
  { at: "Pos 4", title: "Who knows?", text: "Someone at home has your route and the hour you'll be back.", alt: "Hiker with the summit sign on Rinjani" },
  { at: "Summit", title: "Leave no trace", text: "Carry out every wrapper, and report damage so rangers can fix it.", alt: "Hikers carrying litter down from Semeru" },
];

const COMMITMENTS = ["Certified timber sourcing", "Local reforestation partners", "Transparent impact reports"];

/** Closed notices shown before "Show the other …". */
const SHOWN = 4;

const PAPER = "hsl(var(--background))";
const SAGE = "#d8e3d6";
const DEEP = "#15261b";

export function pageMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return { title: { absolute: `Forest Guardian — ${t("Hike. Protect. Restore.")}` } };
}

const Cone = ({ tone }: { tone: string }) => (
  <svg viewBox="0 0 20 15" aria-hidden="true">
    <path d="M0 15C5 12 7 5 8.6 0h2.8C13 5 15 12 20 15z" fill={tone} />
  </svg>
);

function ClosedList({ notices }: { notices: { why: string; peaks: Peak[] }[] }) {
  return (
    <dl>
      {notices.map((n) => (
        <div key={n.why}>
          <dt>
            {n.peaks.map((p, i) => (
              <span key={p.slug}>
                {i > 0 && ", "}
                <Link href={`/trails/${p.slug}`} prefetch={false}>
                  {p.name}
                </Link>
              </span>
            ))}
          </dt>
          <dd>{n.why}</dd>
        </div>
      ))}
    </dl>
  );
}

export default async function HomePage({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT();
  const trails = await listAllTrails({ sort: "popular" }, lang).catch(fallback([] as Trail[], "trails"));

  const peaks = toPeaks(trails, t);
  const count = (s: TrailStatus) => peaks.filter((p) => p.status === s).length;
  const closed = count("closed");
  const notices = closures(peaks);
  const hidden = notices.slice(SHOWN).reduce((n, x) => n + x.peaks.length, 0);

  const featured = FEATURED.map((slug) => trails.find((x) => x.slug === slug)).filter((x): x is Trail => Boolean(x?.coverImage && x.elevationM));
  const panels: PanelMountain[] = featured.map((x) => ({
    slug: x.slug,
    name: x.name.replace(/\s*\(.*\)/, ""),
    m: x.elevationM as number,
    region: provinceLabel(x.region),
    status: trailStatus(x),
    photo: x.coverImage as string,
  }));
  const credits = featured
    .map((x) => t("{name} by {credit}", { name: x.name.replace(/\s*\(.*\)/, ""), credit: (x.coverCredit ?? "").replace(/^Photo: |, via Wikimedia Commons$/g, "") }))
    .join("; ");

  return (
    <div className={styles.home} data-ends-dark>
      <Hero peaks={peaks.map(({ slug, name }) => ({ slug, name }))}>
        {peaks.length > 0 && (
          <a className={styles.live} href="#today">
            {closed > 0 && <i />}
            <span>
              {closed > 0 ? t("{n} of the {total} mountains are closed today.", { n: closed, total: peaks.length }) : t("No mountain is closed today.")}{" "}
              <u>{t("See which")}</u>
            </span>
          </a>
        )}
      </Hero>

      <div className={styles.curtain}>
        <Ridge id="curtain" shape="a" to={PAPER} className={styles.lift} />

        <section id="today" className={cn(styles.section, styles.pad)}>
          <div className={styles.wrap}>
            {peaks.length > 0 ? (
              <>
                <Rise className={styles.head}>
                  <h2 className={styles.h2}>
                    {peaks.length === 50 ? t("Fifty mountains, west to east, as they stand today.") : t("{n} mountains, west to east, as they stand today.", { n: peaks.length })}
                  </h2>
                  <p>{t("Each peak is drawn to its real height and coloured by its status. Move across them, or drag with a finger, to see why.")}</p>
                </Rise>
                <Skyline peaks={peaks} start="semeru" />
                <ul className={styles.key}>
                  {KEY.map(([s, label]) => (
                    <li key={s}>
                      <Cone tone={TONE[s]} />
                      <b>{count(s)}</b> {t(label)}
                    </li>
                  ))}
                </ul>
                {notices.length > 0 && (
                  <Rise className={styles.shut}>
                    <ClosedList notices={notices.slice(0, SHOWN)} />
                    {hidden > 0 && (
                      <details>
                        <summary>{t("Show the other {n} closed mountains", { n: hidden })}</summary>
                        <ClosedList notices={notices.slice(SHOWN)} />
                      </details>
                    )}
                  </Rise>
                )}
                <p className={styles.small}>
                  {t("Statuses come from published closures and volcano alerts. Always confirm with the basecamp before you go.")}
                </p>
              </>
            ) : (
              <>
                <p className="max-w-[52ch] text-lg">
                  {t("Live conditions are unavailable right now. Please try again in a minute, and ask the basecamp before you go.")}
                </p>
                <Link href="/trails" className={styles.more}>
                  {t("See the trail list")}
                </Link>
              </>
            )}
          </div>
        </section>

        <Ridge shape="b" from={PAPER} to={SAGE} />

        <section id="checks" className={cn(styles.section, styles.afterRidge, styles.checks, styles.pad)}>
          <div className={styles.wrap}>
            <Rise className={styles.head}>
              <h2 className={styles.h2}>{t("Five checks between home and the summit.")}</h2>
              <p>{t("Each mountain page takes you up them in order, and the packing list changes with the mountain and the month.")}</p>
            </Rise>
            <Climb>
              {CHECKS.map((c, i) => (
                <article key={c.at} className={styles.post} style={{ "--n": CHECKS.length - 1 - i } as React.CSSProperties}>
                  <div data-post className={styles.circle}>
                    <Image src={`/home/pos-${i + 1}.jpg`} alt={t(c.alt)} width={256} height={256} />
                  </div>
                  <div className={styles.at}>{t(c.at)}</div>
                  <div>
                    <h3>{t(c.title)}</h3>
                    <p>{t(c.text)}</p>
                  </div>
                </article>
              ))}
            </Climb>
            <p className={styles.small}>
              {t("Photos: Kawah Ijen by Thomas Fuhrmann, CC BY-SA 4.0. Semeru and Rinjani by Jejak Ancala.")}
            </p>
          </div>
        </section>

        <Ridge shape="c" from={SAGE} to={PAPER} />

        <section id="mountains" className={cn(styles.section, styles.afterRidge, styles.pad)}>
          <div className={styles.wrap}>
            <Rise className={styles.head}>
              <h2 className={styles.h2}>{t("From Sumatra to Sulawesi.")}</h2>
              <p>{t("Choose a mountain and its photo opens into its page, with the route, the season and what to pack.")}</p>
            </Rise>
            {panels.length > 0 && (
              <Rise>
                <Panels mountains={panels} />
              </Rise>
            )}
            <Link href="/trails?view=map" className={styles.more}>
              {t("See all mountains on the map")}
            </Link>
            {credits && <p className={cn(styles.small, "!mt-3")}>{t("Photos: {list}. All via Wikimedia Commons.", { list: credits })}</p>}
          </div>
        </section>

        <Ridge shape="trees" from={PAPER} to={DEEP} />

        <section id="forest" className={cn(styles.forest, styles.pad)}>
          <div className={cn(styles.wrap, styles.grove)}>
            <Rise>
              <h2 className={styles.h2}>{t("Furniture that lives, a forest that lasts.")}</h2>
              <p className={styles.text}>
                {t("For every piece we craft, we give back to the forests that give us timber, air, and awe. Forest Guardian is our long-term commitment to reforestation, responsible trail access, and the communities that care for both.")}
              </p>
              <ul>
                {COMMITMENTS.map((x) => (
                  <li key={x}>
                    <svg viewBox="0 0 15 20" aria-hidden="true">
                      <path d="M7.5 0L12 7H10l4 6h-2.500L15 18H9v2H6v-2H0l3.500-5H1l4-6H3z" fill="currentColor" />
                    </svg>
                    {t(x)}
                  </li>
                ))}
              </ul>
              <div className={styles.acts}>
                <Link href="/community#volunteer" className={cn(styles.btn, styles.primary)}>
                  {t("Become a guardian")}
                </Link>
                <Link href="/community#report" className={cn(styles.btn, styles.outline)}>
                  {t("Report a condition")}
                </Link>
              </div>
              <Link href="/program" className={styles.more}>
                {t("Read about the program")}
              </Link>
            </Rise>
            <Rise>
              <figure>
                <div>
                  <Image
                    src="/mountains/penanggungan/shady-track.jpg"
                    alt={t("Two hikers resting under sunlit trees on Penanggungan")}
                    fill
                    sizes="(min-width: 760px) 40vw, 100vw"
                  />
                </div>
                <figcaption className={styles.small}>{t("Penanggungan. Photo: Jejak Ancala")}</figcaption>
              </figure>
            </Rise>
          </div>
        </section>
      </div>
    </div>
  );
}
