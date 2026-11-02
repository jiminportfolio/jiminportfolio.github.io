import type { ProjectCardData } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { ProjectCard } from "./ProjectCard";
import styles from "./ProjectGrid.module.css";

/**
 * Three equal columns on desktop, two on tablet, one on mobile. Every card has
 * the same width and the same 3:4 thumbnail, so rows line up exactly.
 */
export function ProjectGrid({ projects }: { projects: ProjectCardData[] }) {
  return (
    <Container className={styles.wrap}>
      <ul className={styles.grid} role="list">
        {projects.map((project, i) => (
          <li key={project.slug} className="enter-item" style={{ "--i": i } as React.CSSProperties}>
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </Container>
  );
}
