import type { Metadata } from "next";
import Link from "@/components/link";
import { PhotoHero } from "@/components/photo-hero";
import { RequestDesk } from "@/components/request-desk";
import { REQUEST_STATUS_LABEL } from "@/components/request-steps";
import { listAllTrails, listRequests } from "@/lib/api";
import { fallback } from "@/lib/server-fallback";
import type { Lang } from "@/lib/i18n/config";
import { getT, setLang, tFor } from "@/lib/i18n/server";
import type { RequestListResponse } from "@/lib/types";
import { cn } from "@/lib/utils";

export function pageMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return {
    title: t("Request a mountain"),
    description: t("Ask us to add a mountain, send what you know, and follow your request."),
  };
}

const BUILDING = process.env.NEXT_PHASE === "phase-production-build";

const STEPS = [
  { title: "You send it", text: "The name is enough. Anything you know about the route helps." },
  { title: "We check it", text: "We look for the park office and other sources we can trust. Hikers rely on this, so nothing goes on the site unchecked." },
  { title: "You follow it", text: "Your code shows whether we are checking it, and what we found." },
];

export default async function ContributePage({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT();
  const [trails, requests] = await Promise.all([
    listAllTrails({ sort: "name" }, lang).catch(fallback([], "trails")),
    // A build has no database to ask. Without an answer the list is left out:
    // "nothing here yet" would be untrue.
    BUILDING ? null : listRequests().catch(fallback<RequestListResponse | null>(null, "requests")),
  ]);

  return (
    <>
      <PhotoHero
        src="/mountains/rinjani/20240408-093512.jpg"
        credit={t("Photo: Jejak Ancala · a ridge above the clouds, Rinjani")}
        position="center 55%"
        eyebrow={t("Request a mountain")}
        title={t("Which mountain should we add next?")}
      >
        {trails.length > 0
          ? t("{n} mountains are here so far. Ask for another, or tell us what we got wrong.", { n: trails.length })
          : t("Ask for a mountain that is missing, or tell us what we got wrong.")}
      </PhotoHero>

      <RequestDesk
        trails={trails.map(({ slug, name }) => ({ slug, name }))}
        form={
          <>
            <h2 className="text-4xl font-medium md:text-5xl">{t("How it works")}</h2>
            <ol className="mt-7 space-y-6">
              {STEPS.map((s, i) => (
                <li key={s.title} className="flex gap-4">
                  <span aria-hidden="true" className="w-6 shrink-0 font-display text-2xl leading-7 text-primary">
                    {i + 1}
                  </span>
                  <div>
                    <h3 className="text-xl font-medium leading-7">{t(s.title)}</h3>
                    <p className="mt-1 max-w-[46ch] text-muted-foreground">{t(s.text)}</p>
                  </div>
                </li>
              ))}
            </ol>
          </>
        }
        tracker={
          <>
            <h2 className="text-4xl font-medium md:text-5xl">{t("Follow your request")}</h2>
            <p className="mt-3 max-w-[46ch] text-muted-foreground">
              {t("Requests sent from this device show up by themselves. For any other, type its code.")}
            </p>
          </>
        }
      />

      {requests && (
        <section id="asked" className="container py-12 md:py-16">
          <h2 className="text-3xl font-medium">{t("Mountains people asked for")}</h2>
          {requests.data.length > 0 && (
            <ul className="mt-6 divide-y border-y">
              {requests.data.map((r) => (
                <li key={`${r.mountain}|${r.province ?? ""}`} className="flex flex-wrap items-center justify-between gap-x-8 gap-y-1 py-4">
                  <div className="min-w-0 [overflow-wrap:anywhere]">
                    <h3 className="text-xl font-medium">
                      {r.status === "added" && r.trail ? (
                        <Link href={`/trails/${r.trail.slug}`} className="underline underline-offset-4">
                          {r.mountain}
                        </Link>
                      ) : (
                        r.mountain
                      )}
                    </h3>
                    <p className="text-[15px] text-muted-foreground">
                      {[r.province, r.people > 1 && t("asked for {n} times", { n: r.people })].filter(Boolean).join(" · ")}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-2 text-[15px]">
                    <span aria-hidden="true" className={cn("size-2.5 rounded-full", r.status === "added" ? "bg-primary" : "bg-sand")} />
                    {t(REQUEST_STATUS_LABEL[r.status])}
                  </span>
                </li>
              ))}
            </ul>
          )}
          <p className="mt-4 max-w-[60ch] text-muted-foreground">
            {requests.data.length === 0 && t("Nothing here yet. A mountain appears once we start checking it.")}{" "}
            {requests.waiting > 0 && t("Waiting for a first look: {n}.", { n: requests.waiting })}
          </p>
        </section>
      )}
    </>
  );
}
