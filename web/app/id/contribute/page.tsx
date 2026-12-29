import type { Metadata } from "next";
import ContributePage, { pageMeta } from "@/components/pages/contribute";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 60;

export const metadata: Metadata = { ...pageMeta("id"), ...inBothLanguages("id", "/contribute") };

export default function Page() {
  return <ContributePage lang="id" />;
}
