import Image from "next/image";
import type { CSSProperties } from "react";
import type { ImageSize, MediaImage, ProjectBlock } from "@/lib/types";
import { Text } from "@/components/ui/Typography";
import { Container } from "@/components/ui/Container";
import { LoopingVideo } from "./LoopingVideo";
import styles from "./ProjectMedia.module.css";

type Cols = { base: number; md?: number; lg?: number };
type Vars = CSSProperties & Record<`--${string}`, string | number>;

function vars(span: Cols, start?: Cols): Vars {
  return {
    "--span-base": span.base,
    "--span-md": span.md ?? span.base,
    "--span-lg": span.lg ?? span.md ?? span.base,
    "--start-base": start?.base ?? "auto",
    "--start-md": start?.md ?? start?.base ?? "auto",
    "--start-lg": start?.lg ?? start?.md ?? start?.base ?? "auto",
  };
}

/** A single image, or a whole group, at its declared size. "wide" currently renders as "full". */
function placementFor(size: ImageSize | undefined): { span: Cols; start?: Cols } {
  if (size === "inset") return { span: { base: 6, md: 4, lg: 4 }, start: { base: 1, md: 2, lg: 2 } };
  return { span: { base: 6 } };
}

/**
 * How many of the row's 6 columns one image in an N-image group takes, by breakpoint.
 * Desktop follows the project's editorial table: 2 -> 3+3, 3 -> 2+2+2, 4 -> two rows of 3+3,
 * 5 -> 3 then 2 (an intentional leftover, not a forced grid), 6 -> two rows of 2+2+2. Tablet
 * caps at 2 per row; mobile always stacks to 1, so nothing is ever squeezed small.
 */
function groupSpan(n: number): Cols {
  const lg = n <= 1 ? 6 : n === 2 || n === 4 ? 3 : 2;
  const md = n <= 1 ? 6 : 3;
  return { base: 6, md, lg };
}

export function ProjectMedia({ blocks }: { blocks: ProjectBlock[] }) {
  // Consecutive blocks on the same surface share one full-width band.
  const runs: { light: boolean; blocks: ProjectBlock[] }[] = [];
  for (const block of blocks) {
    const light = block.surface === "light";
    const last = runs.at(-1);
    if (last && last.light === light) last.blocks.push(block);
    else runs.push({ light, blocks: [block] });
  }

  return runs.map((run, r) => (
    <div key={r} className={run.light ? styles.light : undefined}>
      <Container>
        <div className={styles.stack}>
          {run.blocks.map((block, i) => (
            <BlockRow key={i} block={block} />
          ))}
        </div>
      </Container>
    </div>
  ));
}

function BlockRow({ block }: { block: ProjectBlock }) {
  if (block.type === "text") {
    return <Text measure className={styles.text}>{block.body}</Text>;
  }

  if (block.type === "image") {
    const { span, start } = placementFor(block.size);
    return (
      <figure className={styles.row}>
        <div className={styles.cell} style={vars(span, start)}>
          <Picture image={block.image} spanLg={span.lg ?? span.base} />
        </div>
        {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
      </figure>
    );
  }

  if (block.type === "video") {
    const { span, start } = placementFor(block.size);
    return (
      <figure className={styles.row}>
        <div className={styles.cell} style={vars(span, start)}>
          {block.loop ? (
            <LoopingVideo video={block.video} className={styles.media} />
          ) : (
            <video
              className={styles.media}
              src={block.video.src}
              poster={block.video.poster}
              width={block.video.width}
              height={block.video.height}
              aria-label={block.video.label}
              controls
              playsInline
              preload="metadata"
            />
          )}
        </div>
        {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
      </figure>
    );
  }

  // imagePair / imageGrid: a group of related images, shown together.
  const images = block.images;

  if (block.size === "inset") {
    const { span, start } = placementFor("inset");
    return (
      <figure className={styles.row}>
        <div className={styles.cell} style={vars(span, start)}>
          <div className={styles.insetGroup}>
            {images.map((image) => (
              <Picture key={image.src} image={image} spanLg={Math.round((span.lg ?? span.base) / images.length)} />
            ))}
          </div>
        </div>
        {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
      </figure>
    );
  }

  const cellSpan = groupSpan(images.length);
  const centered = block.type === "imagePair" && block.align === "center";
  return (
    <figure className={centered ? `${styles.row} ${styles.centered}` : styles.row}>
      {images.map((image) => (
        <div key={image.src} className={styles.cell} style={vars(cellSpan)}>
          <Picture image={image} spanLg={cellSpan.lg ?? 6} />
        </div>
      ))}
      {block.caption ? <figcaption className={styles.caption}>{block.caption}</figcaption> : null}
    </figure>
  );
}

/** Every image keeps its natural proportions; nothing here crops or stretches. */
function Picture({ image, spanLg }: { image: MediaImage; spanLg: number }) {
  return (
    <Image
      src={image.src}
      alt={image.alt}
      width={image.width}
      height={image.height}
      sizes={sizesFor(spanLg)}
      quality={85}
      className={styles.media}
    />
  );
}

/** Approximate `sizes` hint: the image's share of the 6-column row, capped by the page's max width. */
function sizesFor(spanLg: number): string {
  const share = spanLg / 6;
  return `(min-width: 90rem) ${(90 * share).toFixed(1)}rem, (min-width: 48rem) ${Math.round(100 * share)}vw, 100vw`;
}
