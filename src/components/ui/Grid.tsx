import type { CSSProperties, ElementType, ReactNode } from "react";
import styles from "./Grid.module.css";

type Span = { base?: number; md?: number; lg?: number };

type GridProps = {
  as?: ElementType;
  className?: string;
  children: ReactNode;
};

/** The site's one 6-column grid (see --grid-columns). Children position themselves with <GridItem>. */
export function Grid({ as: Tag = "div", className, children }: GridProps) {
  return <Tag className={[styles.grid, className].filter(Boolean).join(" ")}>{children}</Tag>;
}

type GridItemProps = {
  as?: ElementType;
  /** Column span per breakpoint (1-6). Defaults to full width. */
  span?: Span;
  /** Starting column per breakpoint (1-6); omit for auto placement. */
  start?: Span;
  className?: string;
  /** Extra inline style (e.g. CSS custom properties such as --i). */
  style?: CSSProperties & Record<`--${string}`, string | number>;
  children: ReactNode;
};

export function GridItem({ as: Tag = "div", span, start, className, style: extra, children }: GridItemProps) {
  const style = {
    "--span": span?.base ?? 6,
    "--span-md": span?.md ?? span?.base ?? 6,
    "--span-lg": span?.lg ?? span?.md ?? span?.base ?? 6,
    "--start": start?.base ?? "auto",
    "--start-md": start?.md ?? start?.base ?? "auto",
    "--start-lg": start?.lg ?? start?.md ?? start?.base ?? "auto",
    ...extra,
  } as CSSProperties;

  return (
    <Tag className={[styles.item, className].filter(Boolean).join(" ")} style={style}>
      {children}
    </Tag>
  );
}
