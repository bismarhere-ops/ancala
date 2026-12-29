"use client";

import * as React from "react";

/** An element's size on screen, so a drawing can keep its words readable at any width. */
export function useSize(ref: React.RefObject<Element | null>, initial: [number, number]): [number, number] {
  const [size, setSize] = React.useState(initial);
  React.useEffect(() => {
    if (!ref.current) return;
    const watch = new ResizeObserver(([e]) => e.contentRect.width > 0 && setSize([e.contentRect.width, e.contentRect.height]));
    watch.observe(ref.current);
    return () => watch.disconnect();
  }, [ref]);
  return size;
}
