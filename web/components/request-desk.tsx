"use client";

import * as React from "react";
import { RequestForm } from "@/components/request-form";
import { RequestTracker } from "@/components/request-tracker";
import { useMyRequests } from "@/lib/my-requests";

export interface KnownTrail {
  slug: string;
  name: string;
}

/** The form and the tracker share the codes sent from this device. */
export function RequestDesk({ trails, form, tracker }: { trails: KnownTrail[]; form: React.ReactNode; tracker: React.ReactNode }) {
  const mine = useMyRequests();
  return (
    <>
      <section id="request" className="container py-12 md:py-16">
        <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>{form}</div>
          <RequestForm trails={trails} onSent={mine.add} />
        </div>
      </section>
      <section id="follow" className="bg-secondary/40">
        <div className="container grid gap-8 py-12 md:py-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] lg:gap-16">
          <div>{tracker}</div>
          <RequestTracker codes={mine.codes} onFound={mine.add} onForget={mine.remove} />
        </div>
      </section>
    </>
  );
}
