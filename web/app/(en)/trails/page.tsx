import type { Metadata } from "next";
import TrailsPage, { pageMeta } from "@/components/pages/trails";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 60;

export const metadata: Metadata = { ...pageMeta("en"), ...inBothLanguages("en", "/trails") };

export default function Page() {
  return <TrailsPage lang="en" />;
}
