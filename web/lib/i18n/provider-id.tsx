"use client";

import { LangProvider } from "./client";
import { ID } from "./dictionary";

/** Kept apart from the English provider so English pages don't download the dictionary. */
export function IndonesianProvider({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider lang="id" dict={ID}>
      {children}
    </LangProvider>
  );
}
