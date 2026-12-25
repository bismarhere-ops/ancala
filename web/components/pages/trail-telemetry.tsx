import type { Metadata } from "next";
import { Suspense } from "react";
import { notFound } from "next/navigation";
import { getTrail, getWeather } from "@/lib/api";
import { TelemetryView } from "@/components/telemetry/telemetry-view";
import type { Lang } from "@/lib/i18n/config";
import { getFormat, getT, setLang, tFor } from "@/lib/i18n/server";


export async function pageMeta(lang: Lang, slug: string): Promise<Metadata> {
  const t = tFor(lang);
  try {
    const trail = await getTrail(slug, lang);
    return { title: `Telemetry · ${trail.name}` };
  } catch {
    return { title: "Telemetry" };
  }
}

export default async function TrailTelemetryPage({ lang, slug }: { lang: Lang; slug: string }) {
  setLang(lang);
  const t = getT();
  const f = getFormat();
  let trail;
  try {
    trail = await getTrail(slug, lang);
  } catch (err) {
    if (err instanceof Error && err.message.startsWith("API 404")) notFound();
    throw err;
  }
  const weather = await getWeather({ slug: trail.slug }).catch(() => null);

  return (
    <Suspense>
      <TelemetryView trail={trail} weather={weather} />
    </Suspense>
  );
}
