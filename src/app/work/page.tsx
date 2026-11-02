import type { Metadata } from "next";
import { getPublishedProjects, toCardData } from "@/lib/projects";
import { ProjectBrowser } from "@/components/project/ProjectBrowser";

export const metadata: Metadata = { title: "works" };

export default async function WorkPage() {
  const projects = await getPublishedProjects();

  return <ProjectBrowser projects={projects.map(toCardData)} heading={{ title: "works", size: "title" }} />;
}
