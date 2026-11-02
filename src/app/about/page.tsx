import type { Metadata } from "next";
import Image from "next/image";
import { about } from "@/content/about";
import { contact } from "@/content/contact";
import { Container } from "@/components/ui/Container";
import { Grid, GridItem } from "@/components/ui/Grid";
import { PageHeader } from "@/components/ui/PageHeader";
import { EmptyState } from "@/components/ui/EmptyState";
import { Heading, Text } from "@/components/ui/Typography";
import styles from "./about.module.css";

export const metadata: Metadata = { title: "about" };

export default function AboutPage() {
  const hasContent = about && (about.headline || about.sections.length > 0 || about.portrait);

  return (
    <>
      <PageHeader title="About" />
      {about && hasContent ? (
        <Container className={styles.body}>
          <Grid>
            <GridItem span={{ base: 6, md: 2 }} className={styles.identity}>
              {about.portrait ? (
                <Image
                  src={about.portrait.src}
                  alt={about.portrait.alt}
                  width={about.portrait.width}
                  height={about.portrait.height}
                  sizes="(min-width: 48rem) 22vw, 67vw"
                  loading="eager"
                  className={styles.portrait}
                />
              ) : null}
              <div>
                {about.headline ? (
                  <Heading as="h2" size="lg">
                    {about.headline}
                  </Heading>
                ) : null}
                {about.role ? <Text>{about.role}</Text> : null}
              </div>
              {about.location ? <Text>{about.location}</Text> : null}
              {contact.email ? (
                <Text>
                  <a href={`mailto:${contact.email}`}>{contact.email}</a>
                </Text>
              ) : null}
            </GridItem>
            <GridItem span={{ base: 6, md: 4, lg: 3 }} className={styles.copy}>
              {about.sections.map((section) => (
                <section key={section.heading} className={styles.section}>
                  <Heading as="h3" size="base">
                    {section.heading}
                  </Heading>
                  {section.paragraphs?.map((p, i) => (
                    <Text key={i} measure>
                      {p}
                    </Text>
                  ))}
                  {section.entries?.map((entry) => (
                    <div key={entry.title}>
                      <Text>{entry.title}</Text>
                      {entry.details.map((line) => (
                        <Text key={line} size="sm" muted>
                          {line}
                        </Text>
                      ))}
                    </div>
                  ))}
                </section>
              ))}
            </GridItem>
          </Grid>
        </Container>
      ) : (
        <EmptyState message="This page has not been written yet." />
      )}
    </>
  );
}
