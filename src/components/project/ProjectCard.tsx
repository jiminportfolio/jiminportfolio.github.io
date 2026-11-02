import Image from "next/image";
import Link from "next/link";
import type { ProjectCardData } from "@/lib/types";
import styles from "./ProjectCard.module.css";

const DEFAULT_SIZES = "(min-width: 90rem) 30rem, (min-width: 64rem) 33vw, (min-width: 40rem) 50vw, 100vw";

/**
 * A caption above the thumbnail, then the thumbnail in a 3:4 portrait frame:
 * `category | title`, left-aligned, no background. The image fills the frame
 * (object-fit: cover), so grid thumbnails may be cropped; the source image and
 * the project pages are never cropped.
 */
export function ProjectCard({ project, sizes = DEFAULT_SIZES }: { project: ProjectCardData; sizes?: string }) {
  const { cover } = project;

  return (
    <Link href={`/work/${project.slug}`} className={styles.card}>
      <p className={styles.label}>
        {project.category ? (
          <>
            <span className={styles.category}>{project.category}</span>
            <span className={styles.bar} aria-hidden="true">
              |
            </span>
          </>
        ) : null}
        <span className={styles.title}>{project.title}</span>
      </p>
      <div className={styles.frame}>
        {cover ? (
          <Image src={cover.src} alt={cover.alt} fill sizes={sizes} quality={85} className={styles.image} />
        ) : null}
      </div>
    </Link>
  );
}
