import type { Metadata } from "next";
import ProgramPage, { pageMeta } from "@/components/pages/program";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 300;

export const metadata: Metadata = { ...pageMeta("id"), ...inBothLanguages("id", "/program") };

export default function Page() {
  return <ProgramPage lang="id" />;
}
