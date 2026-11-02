import type { Project } from "@/lib/types";
import { cover, mediaIfPresent } from "@/content/media";
import { pruneBlocks } from "./blocks";

const m = (id: string, alt: string) => mediaIfPresent(`iconography/${id}`, alt);

export const iconography: Project = {
  slug: "iconography",
  title: "Iconography",
  status: "published",
  layout: "default",
  category: "Icon Design",
  tags: [],
  cover: cover("iconography", "iconography/macbook-air-1", "White wayfinding icons drawn on a construction grid"),
  blocks: pruneBlocks([
    { type: "image", size: "full", image: m("macbook-air-1", "White wayfinding icons drawn on a construction grid") },
    { type: "image", size: "full", image: m("macbook-air-2", "The icon set beside its labels: men, women, wheelchair, baby, exit, stairs, arrows, restaurant, coffee and gym") },
  ]),
};
