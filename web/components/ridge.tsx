import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";
import { RIDGES, TREELINE, TREES } from "./ridge-shapes";
import styles from "./ridge.module.css";

/**
 * The edge between two sections: a ridge, or a line of trees. `from` is the
 * colour of the section above and `to` the one below. Leave `from` out to lay
 * the ridge over a photo.
 */
export function Ridge({
  shape = "a",
  from,
  to,
  className,
  id,
}: {
  shape?: keyof typeof RIDGES | "trees";
  from?: string;
  to: string;
  className?: string;
  id?: string;
}) {
  const trees = (list: (typeof TREELINE)["near"]) =>
    list.map(([kind, x, y, size], i) => <path key={i} d={TREES[kind]} transform={`translate(${x} ${y}) scale(${size})`} />);
  return (
    <svg
      id={id}
      viewBox="0 0 1440 120"
      preserveAspectRatio="xMidYMax slice"
      aria-hidden="true"
      className={cn(styles.ridge, !from && styles.lift, className)}
      style={{ ...(from && { "--from": from }), "--to": to } as CSSProperties}
    >
      {shape === "trees" ? (
        <>
          <g className={styles.far}>
            {trees(TREELINE.far)}
            <path d="M-100 108H1540V124H-100z" />
          </g>
          <g className={styles.near}>
            {trees(TREELINE.near)}
            <path d="M-100 111H1540V124H-100z" />
          </g>
        </>
      ) : (
        <>
          <path className={styles.far} d={RIDGES[shape].far} />
          <path className={styles.near} d={RIDGES[shape].near} />
        </>
      )}
    </svg>
  );
}
