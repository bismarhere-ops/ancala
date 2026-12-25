import type { Metadata } from "next";
import HomePage, { pageMeta } from "@/components/pages/home";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 300;

export const metadata: Metadata = { ...pageMeta("id"), ...inBothLanguages("id", "/") };

export default function Page() {
  return <HomePage lang="id" />;
}
