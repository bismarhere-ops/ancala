import type { Metadata } from "next";
import { TripPlanner } from "@/components/trip-planner";
import { Checklists } from "@/components/checklists";
import { EmergencyPanel } from "@/components/emergency-panel";
import { PlanWeather } from "@/components/plan-weather";
import { PlanProvider } from "@/components/plan-provider";
import { PhotoHero } from "@/components/photo-hero";
import { listAllTrails } from "@/lib/api";
import { fallback } from "@/lib/server-fallback";
import type { Lang } from "@/lib/i18n/config";
import { getT, setLang, tFor } from "@/lib/i18n/server";

export function pageMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return {
    title: t("Hiker Dashboard"),
    description: t("Plan your hike: checklists, timeline, emergency contacts — saved on your device."),
  };
}


export default async function DashboardPage({ lang }: { lang: Lang }) {
  setLang(lang);
  const t = getT();
  // The planner needs every trail, not the first page of them.
  const trails = await listAllTrails({ sort: "popular" }, lang).catch(fallback([], "trails"));

  return (
    <>
      <PhotoHero
        src="/mountains/semeru/img-20180827-063919.jpg"
        credit={t("Photo: Jejak Ancala · above the clouds on Semeru")}
        position="center 55%"
        eyebrow={t("Hiker Dashboard")}
        title={t("Plan. Pack. Move with confidence.")}
      >
        {t("Checklists, timelines and emergency info, saved on your device and ready for hikes without signal.")}
      </PhotoHero>

      <section className="container py-10">
        <PlanProvider trails={trails}>
          <div className="grid gap-6 lg:grid-cols-2">
            <TripPlanner />
            <Checklists />
            <EmergencyPanel />
            <PlanWeather />
          </div>
        </PlanProvider>
      </section>
    </>
  );
}
