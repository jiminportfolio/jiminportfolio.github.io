import { getPublishedProjects, toCardData } from "@/lib/projects";
import { ProjectBrowser } from "@/components/project/ProjectBrowser";

export default async function HomePage() {
  const projects = await getPublishedProjects();

  return <ProjectBrowser projects={projects.map(toCardData)} heading={{ title: "works", size: "display" }} />;
}
