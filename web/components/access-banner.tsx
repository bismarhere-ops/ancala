"use client";

import { Notice } from "@/components/advisory-banner";
import { ACCESS_COPY } from "@/lib/access";
import { useT } from "@/lib/i18n/client";
import type { AccessStatus } from "@/lib/types";

/** Every volcano's current level, from PVMBG itself. */
const VOLCANO_LEVELS = "https://magma.esdm.go.id/v1/gunung-api/tingkat-aktivitas";

/**
 * What the permanent access record asks of a hiker. `open` renders nothing so
 * the banner never becomes visual noise a hiker learns to skip.
 */
export function AccessBanner({ status }: { status: AccessStatus | null }) {
  const t = useT();
  if (!status || status === "open") return null;

  const { title, body } = ACCESS_COPY[status];
  return (
    <Notice role="alert" tone={status === "closed" ? "closed" : "check"} title={t(title)}>
      <p>{t(body)}</p>
      {status === "conditional" && (
        <a href={VOLCANO_LEVELS} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-11 items-center font-semibold underline underline-offset-4">
          {t("See today's level on MAGMA Indonesia")}
        </a>
      )}
    </Notice>
  );
}
