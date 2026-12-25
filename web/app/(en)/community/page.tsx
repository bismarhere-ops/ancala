import type { Metadata } from "next";
import CommunityPage, { pageMeta } from "@/components/pages/community";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 30;

export const metadata: Metadata = { ...pageMeta("en"), ...inBothLanguages("en", "/community") };

export default function Page() {
  return <CommunityPage lang="en" />;
}
