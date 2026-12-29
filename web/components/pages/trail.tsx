import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Activity, Download, OctagonAlert, Phone } from "lucide-react";
import { AccessBanner } from "@/components/access-banner";
import { AdvisoryList, Notice } from "@/components/advisory-banner";
import { PhotoCredit } from "@/components/captioned-photo";
import { Checklists, ThisMonth } from "@/components/checklists";
import Link from "@/components/link";
import { MountainArt } from "@/components/mountain-art";
import { MountainStory } from "@/components/mountain-story";
import { Ridge } from "@/components/ridge";
import { SeasonNotice } from "@/components/season-notice";
import { Points, Row, TrailProfile } from "@/components/trail-profile";
import { Button } from "@/components/ui/button";
import { WeatherCard } from "@/components/weather-card";
import { ACCESS_COPY, jakartaDay } from "@/lib/access";
import { getTrail, getWeather } from "@/lib/api";
import { conditionItems, conditionsFor } from "@/lib/conditions";
import { coverFor } from "@/lib/cover-photos";
import type { Lang } from "@/lib/i18n/config";
import { makeFormat } from "@/lib/i18n/format";
import { getFormat, getT, setLang, tFor } from "@/lib/i18n/server";
import { withUnit } from "@/lib/prep-checklist";
import { trailStatus, type TrailStatus } from "@/lib/trail-status";
import { cn } from "@/lib/utils";

const PAPER = "hsl(var(--background))";

/** The answer to a hiker's first question, in words. */
const STATUS: Record<TrailStatus, string> = {
  closed: "Closed",
  warning: "Open with a warning",
  check: "Check the volcano level",
  open: "Open",
};

export async function pageMeta(lang: Lang, slug: string): Promise<Metadata> {
  const t = tFor(lang);
  try {
    const trail = await getTrail(slug, lang);
    // Link previews are cached by chat apps for days, so they carry the photo
    // and height but never the live status, which could go stale.
    const title = trail.elevationM ? `${trail.name} · ${makeFormat(lang).height(trail.elevationM)}` : trail.name;
    const description = trail.story?.tagline ?? trail.summary;
    return {
      title: trail.name,
      description,
      openGraph: {
        title,
        description,
        type: "article",
        locale: lang === "id" ? "id_ID" : "en_US",
        images: [{ url: trail.coverImage ?? "/og-default.jpg", alt: trail.name }],
      },
      twitter: { card: "summary_large_image", title, description },
    };
  } catch {
    return { title: t("Trail not found") };
  }
}

/** A section's large heading, with room for a line about it on the right. */
function Heading({ children, note }: { children: string; note?: string }) {
  return (
    <div className="grid items-end gap-x-14 gap-y-4 md:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <h2 className="text-balance text-[clamp(2.2rem,4.6vw,3.75rem)] font-medium leading-[1.05]">{children}</h2>
      {note && <p className="max-w-[52ch] text-muted-foreground">{note}</p>}
    </div>
  );
}

export default async function TrailPage({ lang, slug }: { lang: Lang; slug: string }) {
  setLang(lang);
  const t = getT();
  const f = getFormat();
  let trail;
  try {
    trail = await getTrail(slug, lang);
  } catch (err) {
    // Only a real 404 means "no such trail". Anything else (API down,
    // network) is rethrown so an error page shows and nothing is cached.
    if (err instanceof Error && err.message.startsWith("API 404")) notFound();
    throw err;
  }
  if (!trail) notFound();

  // A forecast needs a position; some mountains have no sourced one yet.
  const hasPosition = Boolean(trail.coordinates ?? trail.summitCoordinates);
  const weather = hasPosition ? await getWeather({ slug: trail.slug }).catch(() => null) : null;
  const { story, profile } = trail;
  const cover = coverFor(trail.slug, trail.coverImage, trail.coverCredit ?? null);
  const photos = story?.gallery ?? [];
  const status = trailStatus(trail);
  const season = conditionsFor(trail);
  const today = jakartaDay();

  // The last tag repeats the province, which the header already shows.
  const english = trail.en?.tags ?? trail.tags;
  const terrain = trail.tags.filter((_, i) => english[i] !== trail.region.toLowerCase());

  // Some routes publish walking times between posts but no distances, so no
  // checkpoint list can be built; show the reported steps as text instead.
  const routeSteps =
    trail.checkpoints.length === 0
      ? (profile?.route.posBreakdown ?? "").split(";").map((s) => s.trim()).filter(Boolean)
      : [];

  const facts = [
    [t("Height"), f.height(trail.elevationM)],
    [t("Round trip"), f.km(trail.distanceKm)],
    [t("Climb"), f.gain(trail.elevationGainM)],
    [t("Time up"), trail.estimatedMinutes ? t("about {time}", { time: f.duration(trail.estimatedMinutes) }) : "—"],
    [t("Difficulty"), t(trail.difficulty)],
    [t("Risk"), t(trail.risk)],
  ];

  const water = profile?.safety.waterRequirementLiters;
  const beforeYouGo = [
    t("Tell someone your plan and the time you expect to be back."),
    water ? t("Carry {water} of water for this route.", { water: withUnit(f, water, "{n} L") }) : t("Carry at least 2 L of water, and filter what you refill."),
    t("Turn back if the weather gets worse. The summit is optional, coming home is not."),
    profile?.facilities.signalCoverage && t("Signal: {where}", { where: profile.facilities.signalCoverage }),
  ].filter(Boolean);

  return (
    <>
      <section className="relative isolate flex min-h-[min(66vh,620px)] flex-col overflow-hidden bg-deep text-white">
        {cover ? (
          <>
            <Image
              data-hero-photo
              src={cover.src}
              alt={photos[0]?.src === cover.src ? photos[0].caption : ""}
              fill
              priority
              sizes="100vw"
              className="-z-20 object-cover"
              // The home page grows its photo into this one.
              style={{ viewTransitionName: "shot" }}
            />
            {/* Readable words at the foot, the mountain still clear above them. */}
            <div className="absolute inset-0 -z-10 bg-[linear-gradient(0deg,rgba(8,15,12,.82),rgba(8,15,12,.3)_56%,transparent_82%),linear-gradient(180deg,rgba(8,15,12,.45),transparent_26%)]" />
          </>
        ) : (
          <MountainArt slug={trail.slug} elevationGainM={trail.elevationGainM ?? 0} />
        )}
        <div className="container relative flex flex-1 flex-col pb-[calc(max(72px,8.34vw)+0.75rem)] pt-3">
          <p className="mb-auto flex flex-wrap items-center gap-x-2.5 pb-16 text-[15px]">
            <Link href="/trails" className="inline-flex min-h-11 items-center font-semibold underline decoration-white/50 underline-offset-4 hover:decoration-current">
              {t("Trails")}
            </Link>
            <span aria-hidden>/</span>
            <span>{t(trail.region)}</span>
          </p>
          <h1 className="text-balance text-[clamp(2.9rem,7.6vw,6.25rem)] font-medium leading-none">{trail.name}</h1>
          <p className="mt-4 max-w-[46ch] text-lg leading-relaxed">{story?.tagline ?? trail.summary}</p>
          {cover && (
            <p className="mt-3 flex flex-wrap items-center gap-x-6 text-[13px] text-white/80">
              {photos.length > 1 && (
                <a href="#gallery" className="inline-flex min-h-11 items-center text-base font-semibold text-white underline decoration-sand underline-offset-4">
                  {t("See all {n} photos", { n: photos.length })}
                </a>
              )}
              {cover.credit && (
                <span>
                  <PhotoCredit credit={cover.credit} />
                </span>
              )}
            </p>
          )}
        </div>
        <Ridge shape="b" to={PAPER} className="absolute inset-x-0 bottom-0" />
      </section>

      {/* Is it open, is it the season, and what does this month ask for? */}
      <div className="container grid gap-x-16 gap-y-14 pb-16 pt-7 md:pb-24 md:pt-10 lg:grid-cols-[minmax(0,1.25fr)_minmax(0,1fr)]">
        <div>
          <div className="space-y-3">
            <Notice tone={status} title={t(STATUS[status])}>
              {trail.accessStatus === "closed" && <p>{t(ACCESS_COPY.closed.body)}</p>}
              {status === "open" && trail.advisories.length === 0 && (
                <p>
                  {t("No closure or warning listed on {date}. Conditions can change, so ask the basecamp before you set off.", {
                    date: f.date(today, { day: "numeric", month: "short", year: "numeric" }),
                  })}
                </p>
              )}
              {trail.advisories.length > 0 && <AdvisoryList advisories={trail.advisories} madeOn={today} />}
            </Notice>
            {trail.accessStatus === "conditional" && <AccessBanner status="conditional" />}
            <SeasonNotice name={trail.name} conditions={season} />
          </div>

          <dl className="mt-9 grid grid-cols-2 gap-x-6 gap-y-6 sm:grid-cols-3">
            {facts.map(([label, value]) => (
              <div key={label}>
                <dt className="text-[15px] text-muted-foreground">{label}</dt>
                <dd className="mt-0.5 font-display text-[26px] font-medium leading-tight first-letter:uppercase">{value}</dd>
              </div>
            ))}
            {!season.offSeason && (
              <div className="col-span-full">
                <dt className="text-[15px] text-muted-foreground">{t("Best months")}</dt>
                <dd className="mt-0.5 text-lg">{season.bestMonths ?? t("Unknown")}</dd>
              </div>
            )}
          </dl>

          <div className="mt-9 flex flex-wrap gap-3">
            {/* Planning is withheld for closed mountains (fire, accident or a
                volcanic exclusion zone): offering a planner would be wrong. */}
            {trail.plannable ? (
              <Button asChild className={BUTTON}>
                <Link href={`/dashboard?trail=${trail.slug}`}>{t("Plan this hike")}</Link>
              </Button>
            ) : (
              <p className="flex min-h-12 items-center gap-2.5 rounded-xl border-[1.5px] border-destructive/50 px-5 font-semibold text-destructive">
                <OctagonAlert className="size-5 flex-none" aria-hidden /> {t("Closed, so it can't be planned")}
              </p>
            )}
            <Button asChild variant="outline" className={cn(BUTTON, OUTLINE)}>
              <a href={`/api/trails/${trail.slug}/guide${lang === "en" ? "" : `?lang=${lang}`}`} download>
                <Download aria-hidden /> {t("Offline guide")}
              </a>
            </Button>
            <Button asChild variant="outline" className={cn(BUTTON, OUTLINE)}>
              <Link href={`/trails/${trail.slug}/telemetry`}>
                <Activity aria-hidden /> {t("Telemetry")}
              </Link>
            </Button>
          </div>
        </div>

        <div className="space-y-12">
          <ThisMonth slug={trail.slug} items={conditionItems(season)} />
          <WeatherCard weather={weather} noPosition={!hasPosition} />
        </div>
      </div>

      <section id="route" className="container scroll-mt-20 pb-20 md:pb-28">
        <Heading note={terrain.length > 0 ? t("Terrain: {list}.", { list: terrain.join(", ") }) : undefined}>{t("The route")}</Heading>
        <div className="mt-10 grid gap-x-16 gap-y-14 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
          <div className="space-y-14">
            {trail.checkpoints.length > 0 ? (
              <div>
                <p className="text-muted-foreground">{t("Distance and walking time are counted from the start.")}</p>
                <ol className="mt-6">
                  {trail.checkpoints.map((cp, i) => {
                    const last = i === trail.checkpoints.length - 1;
                    return (
                      <li
                        key={cp.position}
                        className={cn(
                          "relative pl-10",
                          !last && "pb-7 before:absolute before:bottom-0 before:left-[8px] before:top-6 before:border-l-[3px] before:border-dotted before:border-primary/70"
                        )}
                      >
                        <span aria-hidden className={cn("absolute left-0 top-1.5 size-[19px] rounded-full border-[3px]", last ? "border-sand bg-sand/40" : "border-primary")} />
                        <div className="grid gap-x-6 sm:grid-cols-[minmax(0,1fr)_5rem_7rem_8.5rem]">
                          <h3 className="text-[21px] font-medium leading-snug">{cp.name}</h3>
                          <p className="flex flex-wrap gap-x-5 text-muted-foreground sm:contents">
                            <span className="sm:pt-0.5 sm:text-right">{cp.km === 0 ? t("Start") : f.km(cp.km)}</span>
                            {cp.elevationM != null && <span className="sm:col-start-3 sm:pt-0.5 sm:text-right">{f.height(cp.elevationM)}</span>}
                            {!!cp.etaMin && <span className="sm:col-start-4 sm:pt-0.5 sm:text-right">{f.duration(cp.etaMin)}</span>}
                          </p>
                        </div>
                        {cp.notes && <p className="mt-1 text-muted-foreground">{cp.notes}</p>}
                      </li>
                    );
                  })}
                </ol>
              </div>
            ) : routeSteps.length > 0 ? (
              <div>
                <p className="text-muted-foreground">
                  {t("Distances between posts aren't published for this route. These are walking times as reported by hikers.")}
                </p>
                <ul className="mt-4 border-t">
                  {routeSteps.map((step) => (
                    <li key={step} className="border-b py-3">
                      {step.replace(/\s*>\s*/g, " → ")}
                    </li>
                  ))}
                </ul>
              </div>
            ) : (
              <p className="max-w-[60ch] text-lg">
                {t("No checkpoint list has been published for this route yet. Ask at the basecamp for the current posts and water points.")}
              </p>
            )}

            {story && story.assessment.length > 0 && (
              <div>
                <h3 className="text-[28px] font-medium leading-tight">{t("Trail assessment")}</h3>
                <dl className="mt-3 border-t">
                  {story.assessment.map((a) => (
                    <Row key={a.title} label={a.title} title>
                      {a.body}
                    </Row>
                  ))}
                </dl>
              </div>
            )}

            {(trail.hazards.length > 0 || profile?.assessment.criticalPoints) && (
              <Notice tone="warning" title={t("Known hazards")}>
                <Points items={trail.hazards} className="sm:columns-2 sm:gap-10" />
                {profile?.assessment.criticalPoints && (
                  <p className="border-t border-foreground/15 pt-3">
                    <span className="font-semibold">{t("Critical points:")}</span> {profile.assessment.criticalPoints}
                  </p>
                )}
              </Notice>
            )}

            {profile && <TrailProfile profile={profile} />}
          </div>

          <aside className="rounded-2xl border bg-card p-5 sm:p-7 lg:sticky lg:top-24 lg:self-start">
            <h2 className="text-[23px] font-medium leading-tight">{t("Before you go")}</h2>
            <ul className="mt-2 divide-y">
              {beforeYouGo.map((x) => (
                <li key={x as string} className="py-3">
                  {x}
                </li>
              ))}
              {profile?.safety.emergencyContact && <li className="py-3">{t("Local rescue: {contact}", { contact: profile.safety.emergencyContact })}</li>}
            </ul>
            <div className="mt-4 flex flex-wrap gap-3">
              <Button asChild variant="outline" className={cn(BUTTON, "border-destructive/60 bg-transparent text-destructive shadow-none hover:bg-destructive hover:text-white")}>
                <a href="tel:112">
                  <Phone aria-hidden /> {t("Call 112")}
                </a>
              </Button>
              <Button asChild variant="outline" className={cn(BUTTON, OUTLINE)}>
                <Link href="/community#report">{t("Report a condition")}</Link>
              </Button>
            </div>
          </aside>
        </div>
      </section>

      <section id="checklist" className="container scroll-mt-20 pb-20 md:pb-28">
        <Heading>{t("What to bring")}</Heading>
        <div className={cn("mt-9 grid gap-x-16 gap-y-12", story && story.packing.length > 0 && "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.7fr)]")}>
          {story && story.packing.length > 0 && (
            <dl className="border-t lg:self-start">
              {story.packing.map((p) => (
                <div key={p.item} className="border-b py-4">
                  <dt className="font-display text-[21px] font-medium leading-tight">{p.item}</dt>
                  <dd className="mt-1 text-muted-foreground">{p.why}</dd>
                </div>
              ))}
            </dl>
          )}
          <Checklists trail={trail} />
        </div>
      </section>

      {story && <MountainStory story={story} slug={trail.slug} name={trail.name} summary={story.tagline ? trail.summary : null} />}
    </>
  );
}

const BUTTON = "h-12 rounded-xl px-5 text-base font-semibold shadow-none";
const OUTLINE = "border-foreground/30 bg-transparent";
