import type { Metadata } from "next";
import { RootShell, siteMeta } from "@/components/root-shell";
import { IndonesianProvider } from "@/lib/i18n/provider-id";

export { viewport } from "@/components/root-shell";
export const metadata: Metadata = siteMeta("id");

export default function Layout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <RootShell lang="id" Provider={IndonesianProvider}>
      {children}
    </RootShell>
  );
}
