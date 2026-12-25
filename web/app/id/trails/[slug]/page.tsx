import type { Metadata } from "next";
import TrailPage, { pageMeta } from "@/components/pages/trail";
import { inBothLanguages } from "@/lib/i18n/meta";

export const revalidate = 60;

type Props = { params: { slug: string } };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  return { ...(await pageMeta("id", params.slug)), ...inBothLanguages("id", `/trails/${params.slug}`) };
}

export default function Page({ params }: Props) {
  return <TrailPage lang="id" slug={params.slug} />;
}
