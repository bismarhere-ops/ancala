import * as React from "react";

/**
 * Marks an element with data-wait until it scrolls into view, so it can settle
 * into place. Only elements still below the screen wait, and only once the
 * script runs: without it, everything is simply where it belongs.
 */
export function useArrival<E extends HTMLElement>() {
  const ref = React.useRef<E>(null);
  React.useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined" || el.getBoundingClientRect().top < window.innerHeight) return;
    el.dataset.wait = "";
    const seen = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        delete el.dataset.wait;
        seen.disconnect();
      },
      { threshold: 0.18 }
    );
    seen.observe(el);
    return () => {
      seen.disconnect();
      delete el.dataset.wait;
    };
  }, []);
  return ref;
}
