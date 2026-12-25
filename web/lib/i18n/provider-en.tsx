"use client";

import { LangProvider } from "./client";

export function EnglishProvider({ children }: { children: React.ReactNode }) {
  return (
    <LangProvider lang="en" dict={null}>
      {children}
    </LangProvider>
  );
}
