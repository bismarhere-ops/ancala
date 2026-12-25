import type { Metadata } from "next";
import TrailTelemetryPage, { pageMeta } from "@/components/pages/trail-telemetry";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 60;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { ...(await pageMeta("id", params.slug)), ...inBothLanguages("id", `/trails/${params.slug}/telemetry`) };
}

export default function Page({ params }: Props) {
  return <TrailTelemetryPage lang="id" slug={params.slug} />;
}
