import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import type { RequestStatus } from "@/lib/types";

export const REQUEST_STATUS_LABEL: Record<RequestStatus, string> = {
  new: "Received",
  checking: "Being checked",
  added: "On the site",
  declined: "Not added",
};

/** Received - being checked - on the site (or not added), with the current step marked. */
export function RequestSteps({ status, t }: { status: RequestStatus; t: (s: string) => string }) {
  const steps: RequestStatus[] = ["new", "checking", status === "declined" ? "declined" : "added"];
  const at = steps.indexOf(status);
  return (
    <ol className="flex items-start">
      {steps.map((s, i) => {
        const done = i < at || (i === at && s === "added");
        return (
          <li key={s} aria-current={i === at ? "step" : undefined} className="relative flex flex-1 flex-col items-center gap-2 text-center">
            {i > 0 && (
              <span aria-hidden="true" className={cn("absolute right-1/2 top-[13px] h-0.5 w-full", i <= at ? "bg-primary" : "bg-border")} />
            )}
            <span
              aria-hidden="true"
              className={cn(
                "relative flex size-7 items-center justify-center rounded-full border-2 bg-card",
                done && "border-primary bg-primary text-primary-foreground",
                i === at && !done && (s === "declined" ? "border-muted-foreground" : "border-primary"),
                i > at && "border-border"
              )}
            >
              {done ? <Check className="size-4" /> : i === at && <span className={cn("size-2.5 rounded-full", s === "declined" ? "bg-muted-foreground" : "bg-primary")} />}
            </span>
            <span className={cn("text-sm", i === at ? "font-semibold" : "text-muted-foreground")}>{t(REQUEST_STATUS_LABEL[s])}</span>
          </li>
        );
      })}
    </ol>
  );
}
