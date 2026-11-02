import type { ReactNode } from "react";
import { Container } from "./Container";
import { Heading } from "./Typography";
import styles from "./PageHeader.module.css";

type Props = { title: string; children?: ReactNode };

/** Standard page title block used by top-level pages. */
export function PageHeader({ title, children }: Props) {
  return (
    <Container as="header" className={styles.header}>
      <Heading as="h1" size="title">
        {title}
      </Heading>
      {children}
    </Container>
  );
}
