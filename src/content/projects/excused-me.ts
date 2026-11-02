import type { Project } from "@/lib/types";
import { cover, mediaIfPresent } from "@/content/media";
import { pruneBlocks } from "./blocks";

const m = (id: string, alt: string) => mediaIfPresent(`excused-me/${id}`, alt);

export const excusedMe: Project = {
  slug: "excused-me",
  title: "Excused Me",
  status: "published",
  layout: "default",
  category: "Packaging",
  tags: [],
  cover: cover("excused-me", "excused-me/frame-2", "Stack of black Excused Me cards with gilt edges on a pale surface"),
  blocks: pruneBlocks([
    { type: "image", size: "full", image: m("frame-4", "Excused Me bag, booklet and card box laid out on a pale surface") },
    { type: "image", size: "full", image: m("frame", "The full set of Excused Me cards in dark colours on white") },
    { type: "image", size: "full", image: m("frame-1", "Each Excused Me card shown with its perforated stub torn off") },
    { type: "image", size: "full", image: m("frame-2", "Stack of black Excused Me cards with gilt edges on a pale surface") },
    { type: "image", size: "full", image: m("frame-3", "Icy Road card with its perforated stub torn away") },
    { type: "image", size: "full", image: m("frame-6", "Card deck sliding out of its dark sleeve") },
    { type: "image", size: "full", image: m("frame-5", "Open white booklet showing how the cards work") },
  ]),
};
