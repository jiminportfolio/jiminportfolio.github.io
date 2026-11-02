import { site } from "@/content/site";
import { contact } from "@/content/contact";
import { Container } from "@/components/ui/Container";
import { Grid, GridItem } from "@/components/ui/Grid";
import { Text } from "@/components/ui/Typography";
import { BackToTop } from "./BackToTop";
import styles from "./SiteFooter.module.css";

/**
 * Shown at the end of every public page (rendered in the root layout). Contact details come
 * from src/content/contact.ts: add an email or links there and they appear here with no other
 * change.
 */
export function SiteFooter() {
  const hasContact = Boolean(contact.email) || contact.links.length > 0;

  return (
    <footer className={styles.footer}>
      <Container className={styles.body}>
        <Grid>
          <GridItem span={{ base: 6, md: 3 }}>
            <Text className={styles.name}>{site.name}</Text>
            <Text size="sm" muted>
              {site.role}
            </Text>
            <Text size="sm" muted>
              © {new Date().getFullYear()}
            </Text>
          </GridItem>
          <GridItem span={{ base: 6, md: 3 }} className={styles.contact}>
            {hasContact && contact.email ? (
              <Text size="sm">
                <a href={`mailto:${contact.email}`}>{contact.email}</a>
              </Text>
            ) : null}
            {contact.links.map((link) => (
              <Text key={link.href} size="sm">
                <a href={link.href} rel="noopener noreferrer">
                  {link.label}
                </a>
              </Text>
            ))}
            <Text size="sm">
              <BackToTop />
            </Text>
          </GridItem>
        </Grid>
      </Container>
    </footer>
  );
}
