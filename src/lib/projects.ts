import { projects } from "@/content/projects";
import type { Project, ProjectCardData } from "@/lib/types";

/**
 * The single access point for project data. Pages must go through these
 * functions so the publish gate lives in one place and the storage backend
 * (currently static files) can change without touching the UI.
 */

function published(): Project[] {
  return projects
    // A project with no blocks has nothing to show, e.g. its source folder is on hold.
    .filter((p) => p.status === "published" && p.blocks.length > 0)
    .sort((a, b) => (b.year ?? 0) - (a.year ?? 0) || a.title.localeCompare(b.title));
}

export async function getPublishedProjects(): Promise<Project[]> {
  return published();
}

export async function getPublishedProjectBySlug(slug: string): Promise<Project | undefined> {
  return published().find((p) => p.slug === slug);
}

export async function getPublishedSlugs(): Promise<string[]> {
  return published().map((p) => p.slug);
}

/** Trims a project to what cards and filters need. */
export function toCardData({ slug, title, category, year, cover, favorite }: Project): ProjectCardData {
  return { slug, title, category, year, cover, favorite };
}
