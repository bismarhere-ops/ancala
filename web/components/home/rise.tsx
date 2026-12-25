"use client";

import { cn } from "@/lib/utils";
import styles from "./home.module.css";
import { useArrival } from "./use-arrival";

export function Rise({ className, children }: { className?: string; children: React.ReactNode }) {
  const ref = useArrival<HTMLDivElement>();
  return (
    <div ref={ref} className={cn(styles.rise, className)}>
      {children}
    </div>
  );
}
