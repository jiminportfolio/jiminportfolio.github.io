import type { MediaImage } from "@/lib/types";
import manifest from "./manifest.json";

/** Ids of generated derivatives, e.g. "ikea-rebrand/mg-6842". Produced by `npm run media`. */
export type MediaId = keyof typeof manifest;

type Entry = { src: string; width: number; height: number; original?: string };
const entries: Record<string, Entry> = manifest;

function toImage(entry: Entry, alt: string): MediaImage {
  return { src: entry.src, width: entry.width, height: entry.height, alt };
}

/**
 * Builds a MediaImage from the generated manifest so pixel sizes are never
 * typed by hand. `alt` is always supplied by the content author.
 */
export function media(id: MediaId, alt: string): MediaImage {
  return toImage(manifest[id], alt);
}

/** Like `media`, but `null` when the id is not in the manifest (its original was deleted). */
export function mediaIfPresent(id: string, alt: string): MediaImage | null {
  const entry = entries[id];
  return entry ? toImage(entry, alt) : null;
}

/**
 * A project's Home/Work cover. If the project's source folder contains a
 * thumbnail-named file, `npm run media` publishes it as `<project>/thumbnail`
 * and it always wins; otherwise `fallback` is used. `alt` describes the
 * fallback image; `thumbnailAlt` describes the thumbnail when there is one.
 */
export function cover(project: string, fallback: string, alt: string, thumbnailAlt: string = alt): MediaImage | undefined {
  const thumbnail = entries[`${project}/thumbnail`];
  if (thumbnail) return toImage(thumbnail, thumbnailAlt);
  const image = entries[fallback] ?? projectMedia(project)[0]?.entry;
  return image ? toImage(image, alt) : undefined;
}

/**
 * Every detail image generated for a project (thumbnails excluded), in file-name order.
 * Lets a project page show newly added originals without listing them in its content file.
 */
export function projectMedia(project: string): { id: string; entry: Entry; image: MediaImage }[] {
  return Object.entries(entries)
    .filter(([id]) => id.startsWith(`${project}/`) && id !== `${project}/thumbnail`)
    .sort(([a], [b]) => a.localeCompare(b, "en", { numeric: true }))
    .map(([id, entry]) => ({ id, entry, image: toImage(entry, "") }));
}
