/**
 * Thumbnail convention: an image in a project's source folder whose file name
 * contains "thumbnail" (any case) is that project's Home/Work cover.
 *
 *   thumbnail.jpg, Thumbnail.jpg, project-thumbnail.png, THUMBNAIL_01.jpg
 *
 * Exactly one match wins. Several matches are ambiguous: none is used and the
 * caller must report it instead of picking one.
 */
const IMAGE_EXT = /\.(jpe?g|png|webp)$/i;

/** @param {string[]} fileNames names (not paths) of files in one project folder */
export function findThumbnails(fileNames) {
  const files = fileNames.filter((n) => /thumbnail/i.test(n) && IMAGE_EXT.test(n)).sort();
  if (files.length === 0) return { status: "none", files };
  if (files.length === 1) return { status: "one", files };
  return { status: "ambiguous", files };
}
