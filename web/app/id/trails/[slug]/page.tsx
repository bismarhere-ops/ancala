import type { Metadata } from "next";
import TrailPage, { pageMeta } from "@/components/pages/trail";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 60;

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  return { ...(await pageMeta("id", slug)), ...inBothLanguages("id", `/trails/${slug}`) };
}

export default async function Page({ params }: Props) {
  const { slug } = await params;
  return <TrailPage lang="id" slug={slug} />;
}
