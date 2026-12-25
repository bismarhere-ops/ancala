import type { Metadata } from "next";
import { RootShell, siteMeta } from "@/components/root-shell";
import { EnglishProvider } from "@/lib/i18n/provider-en";

export { viewport } from "@/components/root-shell";
export const metadata: Metadata = siteMeta("en");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootShell lang="en" Provider={EnglishProvider}>
      {children}
    </RootShell>
  );
}
