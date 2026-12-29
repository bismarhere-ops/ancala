"use client";

import * as React from "react";

const KEY = "fg-requests";
const MOST = 20;

function read(): string[] {
  try {
    const stored = JSON.parse(window.localStorage.getItem(KEY) ?? "[]");
    return Array.isArray(stored) ? stored.filter((c) => typeof c === "string") : [];
  } catch {
    return [];
  }
}

/**
 * Tracking codes of requests sent from this device, newest first. Every change
 * starts from what is stored now, because another tab may have added a code.
 */
export function useMyRequests() {
  const [codes, setCodes] = React.useState<string[]>([]);

  React.useEffect(() => {
    setCodes(read());
    const changed = (e: StorageEvent) => (e.key === KEY || e.key === null) && setCodes(read());
    window.addEventListener("storage", changed);
    return () => window.removeEventListener("storage", changed);
  }, []);

  const save = React.useCallback((change: (now: string[]) => string[]) => {
    setCodes((shown) => {
      const stored = read();
      const next = change(stored.length ? stored : shown);
      try {
        window.localStorage.setItem(KEY, JSON.stringify(next));
      } catch {
        /* storage full or blocked: the code stays on screen */
      }
      return next;
    });
  }, []);

  const add = React.useCallback((code: string) => save((now) => [code, ...now.filter((c) => c !== code)].slice(0, MOST)), [save]);
  const remove = React.useCallback((code: string) => save((now) => now.filter((c) => c !== code)), [save]);
  return { codes, add, remove };
}
