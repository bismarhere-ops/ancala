import type { Metadata } from "next";
import DashboardPage, { pageMeta } from "@/components/pages/dashboard";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 60;

export const metadata: Metadata = { ...pageMeta("en"), ...inBothLanguages("en", "/dashboard") };

export default function Page() {
  return <DashboardPage lang="en" />;
}
