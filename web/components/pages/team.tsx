import type { Metadata } from "next";
import { TeamBoard } from "@/components/team-board";
import { listAllTrails } from "@/lib/api";
import { fallback } from "@/lib/server-fallback";
import type { Lang } from "@/lib/i18n/config";
import { getT, setLang, tFor } from "@/lib/i18n/server";

export function pageMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return { title: t("Team page"), robots: { index: false, follow: false } };
}

/** The page itself holds nothing private: sign-ups, reports and requests come only after the password. */
export default async function TeamPage({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT();
  const trails = await listAllTrails({ sort: "name" }, lang).catch(fallback([], "trails"));
  return (
    <section className="container py-10 md:py-14">
      <h1 className="text-4xl font-medium md:text-5xl">{t("Team page")}</h1>
      <TeamBoard trails={trails.map(({ slug, name }) => ({ slug, name }))} />
    </section>
  );
}
