"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import { useReducedMotion } from "@/lib/useReducedMotion";
import { WelcomeSequence } from "./WelcomeSequence";
import styles from "./Intro.module.css";

/** Module-level on purpose: a full page load replays the intro, in-app navigation does not. */
let hasPlayed = false;

const EXIT_MS = 650;
const EXIT_EASE = "cubic-bezier(0.7, 0, 0.2, 1)";

/**
 * Opening sequence shown the first time the homepage is entered.
 *
 * A full-viewport black panel plays <WelcomeSequence /> and then lifts away to
 * reveal the homepage. It is self-contained: to redesign the motion, replace
 * WelcomeSequence (or this component) without touching the homepage itself.
 *
 * - Server-rendered, so there is no flash of the page underneath.
 * - Click or any key skips it.
 * - Reduced motion: no movement, just the two lines appearing (see WelcomeSequence), and a fade exit.
 */
export function Intro() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [done, setDone] = useState(hasPlayed);
  const stageRef = useRef<HTMLDivElement>(null);
  const exiting = useRef(false);

  const visible = pathname === "/" && !done;

  const finish = useCallback(() => {
    hasPlayed = true;
    setDone(true);
  }, []);

  const exit = useCallback(
    (fast = false) => {
      if (exiting.current) return;
      exiting.current = true;
      const stage = stageRef.current;
      if (!stage) return finish();

      const animation =
        reduced || fast
          ? stage.animate({ opacity: [1, 0] }, { duration: fast ? 200 : 350, easing: "ease-out", fill: "forwards" })
          : stage.animate(
              { transform: ["translateY(0)", "translateY(-100%)"] },
              { duration: EXIT_MS, easing: EXIT_EASE, fill: "forwards" },
            );
      animation.finished.then(finish, finish);
    },
    [reduced, finish],
  );

  // No page scrolling underneath while the intro is up.
  useEffect(() => {
    if (!visible) return;
    const html = document.documentElement;
    const previous = html.style.overflow;
    html.style.overflow = "hidden";
    return () => {
      html.style.overflow = previous;
    };
  }, [visible]);

  // Skip with a click or a key.
  useEffect(() => {
    if (!visible) return;
    const skip = () => exit(true);
    window.addEventListener("pointerdown", skip);
    window.addEventListener("keydown", skip);
    return () => {
      window.removeEventListener("pointerdown", skip);
      window.removeEventListener("keydown", skip);
    };
  }, [visible, exit]);

  if (!visible) return null;

  return (
    <div ref={stageRef} className={styles.intro} data-intro="" aria-hidden="true">
      <noscript>
        <style>{"[data-intro]{display:none!important}"}</style>
      </noscript>
      <WelcomeSequence reduced={reduced} onSequenceEnd={() => exit()} />
    </div>
  );
}
