"use client";

import { useEffect, useRef } from "react";
import type { MediaVideo } from "@/lib/types";
import { useReducedMotion } from "@/lib/useReducedMotion";

/**
 * A video that plays like a GIF: muted, on repeat, no controls. Visitors who prefer reduced
 * motion get it paused, with controls to play it themselves. React does not reliably render the
 * `muted` attribute, and browsers only autoplay muted video, so playback is started here.
 */
export function LoopingVideo({ video, className }: { video: MediaVideo; className?: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.muted = true;
    if (reduced) el.pause();
    else el.play().catch(() => {});
  }, [reduced]);

  return (
    <video
      ref={ref}
      className={className}
      src={video.src}
      poster={video.poster}
      width={video.width}
      height={video.height}
      aria-label={video.label}
      muted
      loop
      playsInline
      autoPlay={!reduced}
      controls={reduced}
      preload={reduced ? "metadata" : "auto"}
    />
  );
}
