import { Container } from "./Container";
import { Text } from "./Typography";
import styles from "./EmptyState.module.css";

/** Neutral note shown when a section has no content yet. */
export function EmptyState({ message }: { message: string }) {
  return (
    <Container className={styles.wrap}>
      <Text muted size="sm">
        {message}
      </Text>
    </Container>
  );
}
