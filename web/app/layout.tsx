import type { Metadata, Viewport } from "next";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/ui/sonner";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { ChromeGate } from "@/components/chrome-gate";
import { DevPreviewSwitcher } from "@/components/dev-preview-switcher";
import "./globals.css";

// Netlify provides URL at build time; without it link previews would point at localhost.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.NETLIFY_SITE_URL || process.env.URL || "http://localhost:3001";

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Forest Guardian — Hike. Protect. Restore.",
    template: "%s · Forest Guardian",
  },
  description:
    "A CSR program for hikers and forest communities: trails, safety, and measurable impact.",
  keywords: [
    "hiking", "trails", "reforestation", "CSR",
    "forest", "volunteer", "sustainability",
  ],
  openGraph: {
    title: "Forest Guardian",
    description: "Hike the wild. Guard the forest.",
    url: siteUrl,
    siteName: "Forest Guardian",
    type: "website",
    images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: "Sunrise above the clouds from the Mahameru summit" }],
  },
  twitter: { card: "summary_large_image" },
  manifest: "/manifest.webmanifest",
  icons: {
    icon: "/icon.svg",
    shortcut: "/favicon.svg",
    apple: "/icon.svg",
  },
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Forest Guardian",
  },
};

export const viewport: Viewport = {
  themeColor: "#2D5A3D",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-background font-sans">
        <ChromeGate>
          <SiteHeader />
        </ChromeGate>
        <main id="main">{children}</main>
        <ChromeGate>
          <SiteFooter />
        </ChromeGate>
        <Toaster position="bottom-right" richColors />
        <ServiceWorkerRegister />
        <DevPreviewSwitcher />
      </body>
    </html>
  );
}
