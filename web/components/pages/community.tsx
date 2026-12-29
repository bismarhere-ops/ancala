import type { Metadata } from "next";
import Image from "next/image";
import Link from "@/components/link";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { ReportForm } from "@/components/report-form";
import { PhotoHero } from "@/components/photo-hero";
import { CaptionedPhoto } from "@/components/captioned-photo";
import { VolunteerForm } from "@/components/volunteer-form";
import { InstagramFeed } from "@/components/instagram-feed";
import { INSTAGRAM_ACCOUNT, instagramPosts } from "@/lib/instagram";
import { listAllTrails, listReports } from "@/lib/api";
import { fallback } from "@/lib/server-fallback";
import { cn, riskColor } from "@/lib/utils";
import type { Lang } from "@/lib/i18n/config";
import { getFormat, getT, setLang, tFor } from "@/lib/i18n/server";

export function pageMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return {
    title: t("Community"),
    description: t("Report trail conditions, share photos, register as a volunteer."),
  };
}


export default async function CommunityPage({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT();
  const f = getFormat();
  const [trails, reportsRes] = await Promise.all([
    // Every trail must be reportable, so page through the whole set.
    listAllTrails({ sort: "name" }, lang).catch(fallback([], "trails")),
    listReports({ limit: 6 }).catch(fallback({ data: [] }, "reports")),
  ]);

  return (
    <>
      <PhotoHero
        src="/mountains/semeru/img-20180827-060033.jpg"
        credit={t("Photo: Jejak Ancala · Mahameru summit, Semeru")}
        position="center 60%"
        eyebrow={t("Community & Reporting")}
        title={t("The forest needs eyes on the ground.")}
      >
        {t("Report a hazard, share a sighting, or register to volunteer. Every contribution makes the next hiker safer and the forest stronger.")}
      </PhotoHero>

      {/* Report */}
      <section id="report" className="container py-12">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-4xl font-medium md:text-5xl">
              {t("Spotted something?")}
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              {t("Report damage, waste, or a hazard. Sending needs a signal, so take photos on the trail and send the report when you are back in range.")}
            </p>
            <ul className="mt-5 space-y-2 text-sm">
              {[
                "Geo-tag with your current position",
                "Attach up to 4 photos",
                "Anonymous or signed submission",
              ].map((x) => (
                <li key={x} className="flex items-center gap-2">
                  <span className="size-1.5 rounded-full bg-primary" /> {t(x)}
                </li>
              ))}
            </ul>
          </div>
          <Card>
            <CardContent className="p-6">
              <ReportForm trails={trails} />
            </CardContent>
          </Card>
        </div>
      </section>

      {/* Recent reports */}
      <section className="bg-secondary/40">
        <div className="container py-12">
          <div className="mb-5 flex items-end justify-between gap-4">
            <div>
              <h2 className="text-3xl font-medium">
                {t("Recent community reports")}
              </h2>
              <p className="text-sm text-muted-foreground">{t("The latest from the field.")}</p>
            </div>
            <Link href="#report" className="text-sm font-medium text-primary">
              {t("Add a report")}
            </Link>
          </div>
          {reportsRes.data.length === 0 ? (
            <div className="overflow-hidden rounded-2xl border bg-card md:flex">
              <div className="relative h-48 md:h-auto md:w-72 md:shrink-0">
                <Image
                  src="/mountains/semeru/img-20180825-162556.jpg"
                  alt={t("Hikers collecting litter on the Semeru trail")}
                  fill
                  sizes="(min-width: 768px) 288px, 100vw"
                  className="object-cover"
                />
              </div>
              <div className="flex flex-col justify-center gap-3 p-6 md:p-8">
                <h3 className="font-display text-2xl font-semibold">{t("No reports yet. Be the first.")}</h3>
                <p className="max-w-xl text-muted-foreground">
                  {t("Seen a fallen tree, litter or a damaged sign? Tell us. It takes about a minute, and you can stay anonymous.")}
                </p>
                <div>
                  <Button asChild>
                    <Link href="#report">{t("Report a condition")}</Link>
                  </Button>
                </div>
              </div>
            </div>
          ) : (
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {reportsRes.data.map((r) => (
                <Card key={r.id}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-base">{t(r.type)}</CardTitle>
                      <span className="inline-flex items-center gap-1 text-xs capitalize text-muted-foreground">
                        <span className={cn("size-1.5 rounded-full", riskColor(r.severity))} />
                        {t(r.severity)}
                      </span>
                    </div>
                    {r.trail && (
                      <div className="text-xs text-muted-foreground">
                        {r.trail.name}
                      </div>
                    )}
                  </CardHeader>
                  <CardContent>
                    {r.description && (
                      <p className="line-clamp-3 text-sm text-muted-foreground">{r.description}</p>
                    )}
                    {r.photos.length > 0 && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={r.photos[0]}
                        alt=""
                        className="mt-3 aspect-video w-full rounded-md object-cover"
                      />
                    )}
                    <div className="mt-4 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{f.date(r.createdAt, { day: "numeric", month: "short", year: "numeric" })}</span>
                      <Badge variant="outline">{t(r.anonymous ? "Anonymous" : "Signed")}</Badge>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Missing mountains */}
      <section className="container flex flex-col items-start gap-5 py-12 md:flex-row md:items-center md:justify-between">
        <div>
          <h2 className="text-3xl font-medium">{t("Is your mountain missing?")}</h2>
          <p className="mt-2 max-w-xl text-muted-foreground">
            {t("Ask us to add it, or send what you know about one that is here. You can follow your request with a code.")}
          </p>
        </div>
        <Button asChild size="lg">
          <Link href="/contribute">{t("Request a mountain")}</Link>
        </Button>
      </section>

      <InstagramFeed posts={instagramPosts()} account={INSTAGRAM_ACCOUNT} />

      {/* Volunteer */}
      <section id="volunteer" className="container py-16">
        <div className="grid gap-10 md:grid-cols-2">
          <div>
            <h2 className="text-4xl font-medium md:text-5xl">
              {t("Become a guardian.")}
            </h2>
            <p className="mt-3 max-w-md text-muted-foreground">
              {t("Volunteer for planting days, trail clean-ups, or the Guardian Bootcamp. We’ll match you with nearby programs.")}
            </p>
            <Separator className="my-6" />
            <div className="flex flex-wrap gap-2">
              {["Flexible hours", "Certified training", "Community events"].map((b) => (
                <Badge key={b} variant="secondary">{t(b)}</Badge>
              ))}
            </div>
            <CaptionedPhoto
              src="/mountains/penanggungan/lurah-temple.jpg"
              caption={t("Guardians at Candi Lurah, Penanggungan")}
              className="mt-8 hidden aspect-[4/5] max-w-md md:block"
            />
          </div>
          <Card>
            <CardContent className="p-6">
              <VolunteerForm />
            </CardContent>
          </Card>
        </div>
      </section>
    </>
  );
}
