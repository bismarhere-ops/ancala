import type { RequestStatus, TeamReport, TeamRequest, TeamVolunteer } from "./types";

export class WrongPassword extends Error {}

/** One call to the team's API. The password goes nowhere else. */
export async function teamCall<T>(password: string, path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api/team${path}`, {
    method: init.method,
    cache: "no-store",
    headers: {
      // Encoded, because a header carries only simple characters.
      authorization: `Bearer ${encodeURIComponent(password)}`,
      "x-fg-refresh": "1", // the service worker must not keep a copy
      ...(init.body !== undefined && { "content-type": "application/json" }),
    },
    body: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  if (res.status === 204) return undefined as T;
  const json = await res.json().catch(() => ({}));
  if (res.status === 401) throw new WrongPassword("Wrong password");
  if (!res.ok) throw new Error(json?.message || "Something went wrong.");
  return json.data as T;
}

export interface RequestsAnswer {
  list: TeamRequest[];
  counts: Partial<Record<RequestStatus, number>>;
}
export interface ReportsAnswer {
  list: TeamReport[];
  total: number;
}
export interface VolunteersAnswer {
  list: TeamVolunteer[];
  total: number;
}
