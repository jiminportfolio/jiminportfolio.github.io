import type { BlockSurface, ImageSize, MediaImage, ProjectBlock } from "@/lib/types";

/**
 * Project files list images by generated id. An id disappears from the manifest when its
 * original is deleted from source-assets, so images may be `null` here. `pruneBlocks` drops
 * them, which keeps deleted images out of every page without touching the project file.
 */
type Maybe = MediaImage | null;

export type RawBlock =
  | Exclude<ProjectBlock, { type: "image" | "imagePair" | "imageGrid" }>
  | { type: "image"; image: Maybe; size?: ImageSize; caption?: string; surface?: BlockSurface }
  | { type: "imagePair"; images: Maybe[]; size?: ImageSize; caption?: string; surface?: BlockSurface; align?: "center" }
  | { type: "imageGrid"; images: Maybe[]; columns?: 2 | 3; size?: ImageSize; surface?: BlockSurface };

export function pruneBlocks(raw: RawBlock[]): ProjectBlock[] {
  const blocks: ProjectBlock[] = [];
  for (const block of raw) {
    if (block.type === "image") {
      if (block.image) blocks.push({ ...block, image: block.image });
    } else if (block.type === "imagePair") {
      const images = block.images.filter((i): i is MediaImage => i !== null);
      if (images.length === 2) blocks.push({ ...block, images: [images[0], images[1]] });
      else if (images.length === 1) blocks.push({ type: "image", image: images[0], size: block.size ?? "full", caption: block.caption, surface: block.surface });
    } else if (block.type === "imageGrid") {
      const images = block.images.filter((i): i is MediaImage => i !== null);
      if (images.length) blocks.push({ ...block, images });
    } else {
      blocks.push(block);
    }
  }
  return blocks;
}
