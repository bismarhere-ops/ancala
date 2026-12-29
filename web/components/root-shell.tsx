import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Toaster } from "@/components/ui/sonner";
import { ServiceWorkerRegister } from "@/components/service-worker-register";
import { ChromeGate } from "@/components/chrome-gate";
import { DevPreviewSwitcher } from "@/components/dev-preview-switcher";
import { LANG_KEY, type Lang } from "@/lib/i18n/config";
import { setLang, tFor } from "@/lib/i18n/server";
import "@/app/globals.css";

// Hosted with the site (66 KB for all three) and saved with the offline packs.
const display = localFont({
  src: [
    { path: "../app/fonts/newsreader.woff2", weight: "400 600", style: "normal" },
    { path: "../app/fonts/newsreader-italic.woff2", weight: "400 500", style: "italic" },
  ],
  variable: "--font-display",
  display: "swap",
  fallback: ["Iowan Old Style", "Palatino", "Georgia", "serif"],
});
const sans = localFont({
  src: "../app/fonts/figtree.woff2",
  weight: "400 700",
  variable: "--font-sans",
  display: "swap",
  fallback: ["system-ui", "Segoe UI", "Roboto", "Helvetica Neue", "Arial", "sans-serif"],
});

// The host provides its address at build time (next.config.mjs); without it link previews would point at localhost.
const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || process.env.HOSTED_SITE_URL || "http://localhost:3001";

export function siteMeta(lang: Lang): Metadata {
  const t = tFor(lang);
  return {
    metadataBase: new URL(siteUrl),
    title: { default: `Forest Guardian — ${t("Hike. Protect. Restore.")}`, template: "%s · Forest Guardian" },
    description: t("Check whether your mountain is open, what to pack this season, and how to look after the forest. 50 mountains across Indonesia."),
    openGraph: {
      title: "Forest Guardian",
      description: `${t("Hike the wild.")} ${t("Guard the forest.")}`,
      siteName: "Forest Guardian",
      type: "website",
      locale: lang === "id" ? "id_ID" : "en_US",
      images: [{ url: "/og-default.jpg", width: 1200, height: 630, alt: t("Sunrise above the clouds from the Mahameru summit") }],
    },
    twitter: { card: "summary_large_image" },
    manifest: "/manifest.webmanifest",
    icons: { icon: "/icon.svg", shortcut: "/favicon.svg", apple: "/icon-192.png" },
    appleWebApp: { capable: true, statusBarStyle: "default", title: "Forest Guardian" },
  };
}

export const viewport: Viewport = { themeColor: "#15261b", width: "device-width", initialScale: 1 };

/**
 * Runs before anything is drawn on an English page: a visitor who chose
 * Indonesian, or whose phone is set to it and who never chose, goes to the
 * Indonesian address. With no signal it only goes there if that page is saved
 * on the phone. Someone who chose English always stays.
 */
const PICK_LANGUAGE = `try{var s=localStorage.getItem("${LANG_KEY}");if(s?s==="id":/^(id|in)\\b/i.test(navigator.language||"")){var l=location,p="/id"+(l.pathname==="/"?"":l.pathname),go=function(){l.replace(p+l.search+l.hash)};if(navigator.onLine!==false)go();else if(window.caches)caches.match(p).then(function(r){if(r)go()})}}catch(e){}`;

export function RootShell({
  lang,
  Provider,
  children,
}: Readonly<{ lang: Lang; Provider: React.ComponentType<{ children: React.ReactNode }>; children: React.ReactNode }>) {
  setLang(lang);
  const t = tFor(lang);
  return (
    // data-scroll-behavior: Next then opens a new page at its top at once, instead of scrolling there smoothly.
    <html lang={lang} data-scroll-behavior="smooth" className={`${display.variable} ${sans.variable}`}>
      <body className="min-h-screen bg-background font-sans">
        {/* Not in <head>: Netlify adds a comment there, and React then fails to start the page. */}
        {lang === "en" && <script dangerouslySetInnerHTML={{ __html: PICK_LANGUAGE }} />}
        <Provider>
          <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-lg focus:bg-primary focus:px-4 focus:py-3 focus:text-primary-foreground">
            {t("Skip to the content")}
          </a>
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
        </Provider>
      </body>
    </html>
  );
}
