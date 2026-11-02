"use client";

import { useMemo, useState } from "react";
import type { ProjectCardData } from "@/lib/types";
import { Container } from "@/components/ui/Container";
import { EmptyState } from "@/components/ui/EmptyState";
import { Heading } from "@/components/ui/Typography";
import { ProjectFilter } from "./ProjectFilter";
import { ProjectGrid } from "./ProjectGrid";
import styles from "./ProjectBrowser.module.css";

const collator = new Intl.Collator("en", { sensitivity: "base", numeric: true });

type Props = {
  projects: ProjectCardData[];
  /** The page heading; the filter sits on the same row. */
  heading: { title: string; size: "display" | "title" };
};

/**
 * The project index: a heading row (title left, filter right), then the grid.
 *
 * Category and favorites are independent filters and combine. Categories come
 * from the project data, so a new category appears automatically. "All" clears
 * both; clicking an active filter turns it off again. Server-rendered in the
 * default order, so the full grid is in the HTML before any interaction.
 */
export function ProjectBrowser({ projects, heading }: Props) {
  const [category, setCategory] = useState<string | null>(null);
  const [favoritesOnly, setFavoritesOnly] = useState(false);

  const categories = useMemo(
    () => [...new Set(projects.flatMap((p) => (p.category ? [p.category] : [])))].sort(collator.compare),
    [projects],
  );
  const anyFavorites = projects.some((p) => p.favorite);

  const visible = useMemo(
    () => projects.filter((p) => (!category || p.category === category) && (!favoritesOnly || p.favorite)),
    [projects, category, favoritesOnly],
  );

  const title = (
    <Heading as="h1" size={heading.size}>
      {heading.title}
    </Heading>
  );

  if (projects.length === 0) {
    return (
      <>
        <Container as="header" className={styles.head}>
          {title}
        </Container>
        <EmptyState message="No projects have been published yet." />
      </>
    );
  }

  return (
    <>
      <Container as="header" className={styles.head}>
        {title}
        <ProjectFilter
          categories={categories}
          category={category}
          favoritesOnly={favoritesOnly}
          showingAll={category === null && !favoritesOnly}
          onCategory={setCategory}
          onFavorites={setFavoritesOnly}
          onShowAll={() => {
            setCategory(null);
            setFavoritesOnly(false);
          }}
        />
      </Container>
      <p className="srOnly" aria-live="polite">
        {visible.length} {visible.length === 1 ? "project" : "projects"} shown
      </p>
      {visible.length > 0 ? (
        <ProjectGrid projects={visible} />
      ) : (
        <EmptyState
          message={favoritesOnly && !anyFavorites ? "No favorites have been selected yet." : "No projects match this selection."}
        />
      )}
    </>
  );
}
