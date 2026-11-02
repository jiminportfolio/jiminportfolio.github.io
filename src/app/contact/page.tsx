import type { Metadata } from "next";
import { contact } from "@/content/contact";
import { Container } from "@/components/ui/Container";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Label, Text } from "@/components/ui/Typography";
import styles from "./contact.module.css";

export const metadata: Metadata = { title: "contact" };

export default function ContactPage() {
  const hasContent = Boolean(contact.email) || contact.links.length > 0;

  return (
    <>
      <PageHeader title="Contact" />
      {hasContent ? (
        <Container className={styles.list}>
          {contact.note ? <Text measure>{contact.note}</Text> : null}
          {contact.email ? (
            <div className={styles.group}>
              <Label>Email</Label>
              <Text className={styles.email}>
                <a href={`mailto:${contact.email}`} className={styles.link}>
                  {contact.email}
                </a>
              </Text>
            </div>
          ) : null}
          {contact.links.length > 0 ? (
            <div className={styles.group}>
              <Label>Social</Label>
              {contact.links.map((link) => (
                <Text key={link.href} className={styles.social}>
                  <a href={link.href} rel="noopener noreferrer" className={styles.link}>
                    {link.label}
                  </a>
                </Text>
              ))}
            </div>
          ) : null}
        </Container>
      ) : (
        <EmptyState message="Contact details have not been added yet." />
      )}
    </>
  );
}
