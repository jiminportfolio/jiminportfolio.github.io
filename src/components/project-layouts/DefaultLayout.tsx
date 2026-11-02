import type { Project } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { Grid, GridItem } from "@/components/ui/Grid";
import { Heading, Text } from "@/components/ui/Typography";
import { ToneToggle } from "@/components/project/ToneToggle";
import { ProjectMedia } from "@/components/project/ProjectMedia";
import styles from "./DefaultLayout.module.css";

/** Project information, then a plain, natively-scrolling editorial case study. */
export function DefaultLayout({ project }: { project: Project }) {
  const meta = [project.category, project.year].filter(Boolean).join(", ");

  return (
    <article data-project-detail="">
      <Container as="header" className={styles.header}>
        <Grid>
          <GridItem span={{ base: 6, md: 4 }}>
            <Heading as="h1" size="title">
              {project.title}
            </Heading>
          </GridItem>
          {meta ? (
            <GridItem span={{ base: 6, md: 2 }} className={styles.meta}>
              <Text size="sm" muted>
                {meta}
              </Text>
            </GridItem>
          ) : null}
          {project.description ? (
            <GridItem span={{ base: 6, md: 4, lg: 3 }}>
              <ToneToggle description={project.description} />
            </GridItem>
          ) : project.summary ? (
            <GridItem span={{ base: 6, md: 4, lg: 3 }}>
              <Text measure className={styles.summary}>
                {project.summary}
              </Text>
            </GridItem>
          ) : null}
        </Grid>
      </Container>

      <ProjectMedia blocks={project.blocks} />
    </article>
  );
}
