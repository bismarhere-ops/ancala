"use client";

import { usePath } from "@/lib/i18n/client";
import { cn } from "@/lib/utils";

/** Hides site-wide chrome on phones for the full-screen field HUD. */
export function ChromeGate({ children }: { children: React.ReactNode }) {
  const pathname = usePath();
  const field = /^\/trails\/[^/]+\/telemetry$/.test(pathname);
  // "contents" takes the wrapper out of the layout: the header can only stick
  // to the top of the page if its parent is the whole page.
  return <div className={cn("contents", field && "max-lg:hidden")}>{children}</div>;
}
