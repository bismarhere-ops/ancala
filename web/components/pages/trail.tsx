import type { Metadata } from "next";
import { notFound } from "next/navigation";
import Image from "next/image";
import Link from "@/components/link";
import { coverFor } from "@/lib/cover-photos";
import {
  Activity,
  Camera,
  MountainSnow,
  AlertTriangle,
  ClipboardCheck,
  ArrowRight,
  Clock,
  Download,
  MapPin,
  Mountain,
  OctagonAlert,
  Route,
  TriangleAlert,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { WeatherCard } from "@/components/weather-card";
import { AccessBanner } from "@/components/access-banner";
import { SeasonNotice, hasSeasonNotice } from "@/components/season-notice";
import { conditionsFor } from "@/lib/conditions";
import { AdvisoryBanner } from "@/components/advisory-banner";
import { TrailProfile } from "@/components/trail-profile";
import { MountainStory } from "@/components/mountain-story";
import { Checklists } from "@/components/checklists";
import { getTrail, getWeather } from "@/lib/api";
import { cn, difficultyColor, formatMinutes, riskColor, fmtKm, fmtGain, fmtDuration } from "@/lib/utils";
import type { Lang } from "@/lib/i18n/config";
import { getFormat, getT, setLang, tFor } from "@/lib/i18n/server";


export async function pageMeta(lang: Lang, slug: string): Promise<Metadata> {
  const t = tFor(lang);
  try {
    const trail = await getTrail(slug, lang);
    // Link previews are cached by chat apps for days, so they carry the photo
    // and height but never the live status, which could go stale.
    const title = trail.elevationM ? `${trail.name} · ${trail.elevationM.toLocaleString("en-US")} m` : trail.name;
    const description = trail.story?.tagline ?? trail.summary;
    return {
      title: trail.name,
      description,
      openGraph: {
        title,
        description,
        type: "article",
        images: [{ url: trail.coverImage ?? "/og-default.jpg", alt: trail.name }],
      },
      twitter: { card: "summary_large_image", title, description },
    };
  } catch {
    return { title: "Trail not found" };
  }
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
  const cover = coverFor(trail.slug, trail.coverImage, trail.coverCredit ?? null);
  const photoCount = trail.story?.gallery.length ?? 0;
  const season = conditionsFor(trail);
  // Some routes publish walking times between posts but no distances, so no
  // checkpoint list can be built; show the reported steps as text instead.
  const routeSteps =
    trail.checkpoints.length === 0
      ? (trail.profile?.route.posBreakdown ?? "").split(";").map((s) => s.trim()).filter(Boolean)
      : [];

  return (
    <>
      {/* Hero */}
      <section className="relative isolate overflow-hidden bg-forest-900 text-white">
        {cover && (
          <>
            <Image
              src={cover.src}
              alt=""
              fill
              priority
              sizes="100vw"
              className="-z-10 object-cover"
            />
            {/* Readable text on the left, the mountain still visible on the right. */}
            <div className="absolute inset-0 -z-10 bg-gradient-to-r from-forest-900/95 via-forest-900/70 to-black/20" />
            <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-forest-900/90 to-transparent" />
            {cover.credit && (
              <span className="absolute bottom-2 right-3 max-w-[50%] truncate text-[10px] text-white/55">{cover.credit}</span>
            )}
          </>
        )}
        <div className={cn("container py-10 md:py-14", cover && "md:pb-16 md:pt-20")}>
          <div className="mb-3 flex items-center gap-2 text-xs text-forest-100">
            <Link href="/trails" className="hover:text-white">Trails</Link>
            <ArrowRight className="size-3" />
            <span>{trail.region}</span>
          </div>
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div>
              <h1 className="font-display text-4xl font-semibold tracking-tight text-balance md:text-5xl">
                {trail.name}
              </h1>
              {trail.story?.tagline && (
                <p className="mt-3 max-w-2xl font-display text-xl italic text-amber-200">
                  {trail.story.tagline}
                </p>
              )}
              <p className="mt-3 max-w-2xl text-forest-100">{trail.summary}</p>
              <div className="mt-4 flex flex-wrap items-center gap-2">
                <Badge variant="outline" className={cn("capitalize", difficultyColor(trail.difficulty))}>
                  {trail.difficulty}
                </Badge>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs">
                  <span className={cn("size-1.5 rounded-full", riskColor(trail.risk))} />
                  {trail.risk} risk
                </span>
                {trail.tags.map((t) => (
                  <span
                    key={t}
                    className="rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-xs"
                  >
                    {t}
                  </span>
                ))}
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Button asChild variant="secondary">
                <Link href={`/trails/${trail.slug}/telemetry`}>
                  <Activity /> Telemetry
                </Link>
              </Button>
              <Button asChild variant="secondary">
                <a href="#checklist">
                  <ClipboardCheck /> Checklist
                </a>
              </Button>
              <Button asChild variant="secondary">
                <a href={`/api/trails/${trail.slug}/guide`} download>
                  <Download /> Offline guide
                </a>
              </Button>
              {/* Planning is withheld for closed mountains (fire, accident or a
                  volcanic exclusion zone): offering a planner would be wrong. */}
              {!trail.plannable ? (
                <span className="inline-flex items-center gap-2 rounded-md border border-red-300/40 bg-red-500/15 px-3 py-2 text-sm text-red-100">
                  <OctagonAlert className="size-4" /> Closed — planning disabled
                </span>
              ) : (
                <Button asChild variant="outline" className="border-white/30 bg-transparent text-white hover:bg-white/10 hover:text-white">
                  <Link href={`/dashboard?trail=${trail.slug}`}>Plan this hike</Link>
                </Button>
              )}
            </div>
          </div>

          <dl className="mt-10 grid grid-cols-2 gap-6 border-t border-white/15 pt-6 sm:grid-cols-4 md:max-w-3xl">
            <div>
              <dt className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-forest-100">
                <MountainSnow className="size-3.5" /> Summit
              </dt>
              <dd className="font-display text-2xl font-semibold">
                {trail.elevationM != null ? `${trail.elevationM.toLocaleString("en-US")} m` : "—"}
              </dd>
            </div>
            {trail.distanceKm != null && (
              <div>
                <dt className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-forest-100">
                  <Route className="size-3.5" /> Distance
                </dt>
                <dd className="font-display text-2xl font-semibold">{fmtKm(trail.distanceKm)}</dd>
              </div>
            )}
            {trail.elevationGainM != null && (
              <div>
                <dt className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-forest-100">
                  <Mountain className="size-3.5" /> Elevation gain
                </dt>
                <dd className="font-display text-2xl font-semibold">{fmtGain(trail.elevationGainM)}</dd>
              </div>
            )}
            {trail.estimatedMinutes != null && (
              <div>
                <dt className="inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-forest-100">
                  <Clock className="size-3.5" /> Est. time
                </dt>
                <dd className="font-display text-2xl font-semibold">{fmtDuration(trail.estimatedMinutes)}</dd>
              </div>
            )}
          </dl>
          {photoCount > 1 && (
            <a
              href="#gallery"
              className="mt-6 inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-3 py-1.5 text-xs font-medium backdrop-blur hover:bg-white/20"
            >
              <Camera className="size-3.5" /> See all {photoCount} photos
            </a>
          )}
        </div>
      </section>

      {(trail.advisories.length > 0 ||
        (trail.accessStatus && trail.accessStatus !== "open") ||
        hasSeasonNotice(season)) && (
        <div className="container space-y-3 pt-6">
          {/* Live conditions first — they are the most time-sensitive. */}
          <AdvisoryBanner advisories={trail.advisories} />
          <AccessBanner status={trail.accessStatus} />
          <SeasonNotice name={trail.name} conditions={season} />
        </div>
      )}

      {trail.story && <MountainStory story={trail.story} name={trail.name} />}

      {/* Body */}
      <section className="container grid gap-8 py-10 lg:grid-cols-3 lg:py-14">
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="size-5 text-primary" /> Checkpoints
              </CardTitle>
            </CardHeader>
            <CardContent>
              {trail.checkpoints.length === 0 && routeSteps.length > 0 && (
                <>
                  <p className="mb-3 text-sm text-muted-foreground">
                    Distances between posts aren&apos;t published for this route. Walking times as
                    reported by hikers:
                  </p>
                  <ul className="space-y-1.5 text-sm">
                    {routeSteps.map((step, i) => (
                      <li key={i} className="flex gap-2">
                        <span className="text-primary">•</span>
                        {step}
                      </li>
                    ))}
                  </ul>
                </>
              )}
              {trail.checkpoints.length === 0 && routeSteps.length === 0 && (
                <p className="text-sm text-muted-foreground">
                  No checkpoint list has been published for this route yet. Ask at the basecamp
                  for the current posts and water points.
                </p>
              )}
              <ol className="space-y-0">
                {trail.checkpoints.map((cp, i) => (
                  <li key={i} className="relative flex gap-4 pb-6 last:pb-0">
                    <div className="flex flex-col items-center">
                      <div className="flex size-8 items-center justify-center rounded-full bg-forest-100 text-sm font-semibold text-primary">
                        {i + 1}
                      </div>
                      {i < trail.checkpoints.length - 1 && (
                        <div className="mt-1 h-full w-px flex-1 bg-border" />
                      )}
                    </div>
                    <div className="pb-6 last:pb-0">
                      <div className="flex flex-wrap items-baseline gap-3">
                        <h3 className="font-display text-base font-semibold">{cp.name}</h3>
                        <span className="text-xs text-muted-foreground">
                          {cp.km.toFixed(1)} km
                          {cp.elevationM != null && ` · ${cp.elevationM} m`}
                          {cp.etaMin != null && ` · ETA ${formatMinutes(cp.etaMin)}`}
                        </span>
                      </div>
                      {cp.notes && <p className="mt-1 text-sm text-muted-foreground">{cp.notes}</p>}
                    </div>
                  </li>
                ))}
              </ol>
            </CardContent>
          </Card>

          {trail.hazards.length > 0 && (
            <Card className="mt-6 border-amber/30 bg-amber/5">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-amber-900">
                  <TriangleAlert className="size-5" /> Known hazards
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {trail.hazards.map((h) => (
                    <li key={h} className="flex items-start gap-2 text-sm">
                      <AlertTriangle className="mt-0.5 size-4 shrink-0 text-amber-700" />
                      <span>{h}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}

          {trail.profile && (
            <div className="mt-6">
              <TrailProfile profile={trail.profile} />
            </div>
          )}
        </div>

        <aside className="space-y-6 lg:sticky lg:top-24 lg:self-start">
          <WeatherCard weather={weather} noPosition={!hasPosition} />
          <Card>
            <CardHeader>
              <CardTitle>Before you go</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3 text-sm">
              <p>• Tell someone your plan and expected return time.</p>
              <p>
                •{" "}
                {trail.profile?.safety.waterRequirementLiters
                  ? `Carry ${trail.profile.safety.waterRequirementLiters} L of water for this route.`
                  : "Carry 2L of water minimum; filter if refilling."}
              </p>
              <p>• Turn back if weather deteriorates — summit optional, return mandatory.</p>
              {trail.profile?.facilities.signalCoverage && (
                <p>• Signal: {trail.profile.facilities.signalCoverage}</p>
              )}
              <Separator />
              <div className="flex flex-wrap gap-2">
                <Button asChild size="sm" variant="outline">
                  <a href="tel:112">Call 112</a>
                </Button>
                <Button asChild size="sm" variant="outline">
                  <Link href="/community#report">Report condition</Link>
                </Button>
              </div>
              {trail.profile?.safety.emergencyContact && (
                <p className="text-xs text-muted-foreground">
                  Local rescue: {trail.profile.safety.emergencyContact}
                </p>
              )}
            </CardContent>
          </Card>
        </aside>
      </section>

      <section id="checklist" className="container scroll-mt-20 pb-12">
        <Checklists trail={trail} />
      </section>
    </>
  );
}
