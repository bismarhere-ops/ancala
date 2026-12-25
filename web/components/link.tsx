"use client";

import * as React from "react";
import NextLink from "next/link";
import { localePath } from "@/lib/i18n/config";
import { useLang } from "@/lib/i18n/client";

/** next/link that keeps the reader in their language. Use it for every link inside the site. */
const Link = React.forwardRef<HTMLAnchorElement, React.ComponentPropsWithoutRef<typeof NextLink>>(({ href, ...props }, ref) => {
  const lang = useLang();
  return <NextLink ref={ref} href={typeof href === "string" ? localePath(lang, href) : href} {...props} />;
});
Link.displayName = "Link";

export default Link;
