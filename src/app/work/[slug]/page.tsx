import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getPublishedProjectBySlug, getPublishedSlugs } from "@/lib/projects";
import { projectLayouts } from "@/components/project-layouts";

export async function generateStaticParams() {
  return (await getPublishedSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }: PageProps<"/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) return {};
  const description = project.summary ?? project.description?.professional;
  return { title: project.title.toLowerCase(), ...(description ? { description } : {}) };
}

export default async function ProjectPage({ params }: PageProps<"/work/[slug]">) {
  const { slug } = await params;
  const project = await getPublishedProjectBySlug(slug);
  if (!project) notFound();

  const Layout = projectLayouts[project.layout];
  return <Layout project={project} />;
}
