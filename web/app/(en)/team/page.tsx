import type { Metadata } from "next";
import TeamPage, { pageMeta } from "@/components/pages/team";

export const revalidate = 3600;

export const metadata: Metadata = pageMeta("en");

export default function Page() {
  return <TeamPage lang="en" />;
}
