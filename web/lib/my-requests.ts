"use client";

import { useLocalStorageState } from "./use-local-storage";

/** Tracking codes of requests sent from this device, newest first. */
export function useMyRequests() {
  const [stored, setStored] = useLocalStorageState<string[]>("fg-requests", []);
  const codes = Array.isArray(stored) ? stored.filter((c) => typeof c === "string") : [];
  return {
    codes,
    add: (code: string) => setStored((now) => [code, ...(Array.isArray(now) ? now : []).filter((c) => c !== code)].slice(0, 20)),
    remove: (code: string) => setStored((now) => (Array.isArray(now) ? now : []).filter((c) => c !== code)),
  };
}
