/**
 * The sentence for something that could not be sent. A dropped connection
 * reaches us as a TypeError ("Failed to fetch"), even when the phone still
 * claims to be online.
 */
export function sendError(err: unknown, t: (s: string) => string, noSignal = "No signal. Try again when you are back in range.") {
  if (navigator.onLine === false || err instanceof TypeError) return t(noSignal);
  return t(err instanceof Error ? err.message : "Something went wrong.");
}
