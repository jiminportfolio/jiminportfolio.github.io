import type { ElementType, ReactNode } from "react";
import styles from "./Typography.module.css";

type Common = { className?: string; children: ReactNode };

const cx = (...parts: (string | false | undefined)[]) => parts.filter(Boolean).join(" ");

type HeadingProps = Common & {
  /** Semantic element. */
  as?: "h1" | "h2" | "h3";
  /** Visual size, independent of the semantic level. */
  size?: "display" | "title" | "lg" | "base";
};

export function Heading({ as: Tag = "h2", size = "lg", className, children }: HeadingProps) {
  return <Tag className={cx(styles.heading, styles[size], className)}>{children}</Tag>;
}

type TextProps = Common & {
  as?: ElementType;
  size?: "base" | "sm";
  muted?: boolean;
  /** Constrain to a readable line length. */
  measure?: boolean;
};

export function Text({ as: Tag = "p", size = "base", muted, measure, className, children }: TextProps) {
  return (
    <Tag className={cx(styles.text, styles[size], muted && styles.muted, measure && styles.measure, className)}>
      {children}
    </Tag>
  );
}

/** Small label for section names and metadata. */
export function Label({ className, children }: Common) {
  return <p className={cx(styles.label, className)}>{children}</p>;
}
