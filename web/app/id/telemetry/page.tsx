import type { Metadata } from "next";
import TelemetryIndexPage, { pageMeta } from "@/components/pages/telemetry";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 60;

export const metadata: Metadata = { ...pageMeta("id"), ...inBothLanguages("id", "/telemetry") };

export default function Page() {
  return <TelemetryIndexPage lang="id" />;
}
