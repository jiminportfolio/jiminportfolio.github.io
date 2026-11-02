"use client";

import { useEffect, useRef, useState } from "react";
import styles from "./WelcomeSequence.module.css";

/**
 * The opening sequence. All timing and easing lives in TIMING/EASE so it can
 * be refined without touching the rest of the intro.
 *
 *  1. "welcome to my portfolio" is uncovered left to right by an opening
 *     clip-path mask (not per-letter fades).
 *  2. A pair of parentheses "( )" falls in from above the screen with
 *     accelerating easing, lands with a small squash and rebound.
 *  3. The parentheses move apart while "hope you like it :)" is uncovered from
 *     the centre outward by a clip that opens in step with them, so the reveal
 *     is driven by their movement.
 *
 * The second line is laid out in its final position from the start; the
 * parentheses are simply shifted inward (measured) and the text is clipped.
 */
const TIMING = {
  welcomeDelay: 150,
  welcomeDur: 760,
  dropAt: 900, // when the parentheses start to fall
  dropDur: 480,
  impactDur: 440, // squash and rebound after landing
  expandOverlap: 90, // expansion starts this long before the impact settles
  expandDur: 560,
  hold: 650, // final composition stays this long before Intro lifts the panel
};

const EASE_REVEAL = "cubic-bezier(0.6, 0, 0.2, 1)";
const EASE_FALL = "cubic-bezier(0.55, 0.05, 0.9, 0.5)"; // accelerates like something heavy
const EASE_IMPACT = "cubic-bezier(0.25, 0.7, 0.3, 1)";
/** Same curve as the header/nav/filter parentheses (--paren-ease). */
const EASE_PAREN = "cubic-bezier(0.2, 0.8, 0.2, 1)";

const WELCOME = "welcome to my portfolio";
const HOPE = "hope you like it :)";

/** Clip that hides everything / shows everything (with vertical overscan for descenders). */
const CLOSED_LTR = "inset(-25% 100% -25% -2%)";
const OPEN = "inset(-25% -2% -25% -2%)";
const CLOSED_CENTER = "inset(-25% 50% -25% 50%)";

export function WelcomeSequence({ reduced, onSequenceEnd }: { reduced: boolean; onSequenceEnd: () => void }) {
  return reduced ? <ReducedSequence onSequenceEnd={onSequenceEnd} /> : <FullSequence onSequenceEnd={onSequenceEnd} />;
}

function FullSequence({ onSequenceEnd }: { onSequenceEnd: () => void }) {
  const welcomeRef = useRef<HTMLParagraphElement>(null);
  const hopeRef = useRef<HTMLDivElement>(null);
  const impactRef = useRef<HTMLDivElement>(null);
  const openRef = useRef<HTMLSpanElement>(null);
  const closeRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [geometry, setGeometry] = useState<{ inward: number; fall: number } | null>(null);
  const endRef = useRef(onSequenceEnd);
  useEffect(() => {
    endRef.current = onSequenceEnd;
  });

  // 1. Measure once the font is ready: how far the parentheses start inward, and how far above the screen to start the fall.
  useEffect(() => {
    let cancelled = false;
    const measure = () => {
      const hope = hopeRef.current;
      const open = openRef.current;
      const close = closeRef.current;
      if (cancelled || !hope || !open || !close) return;
      const fontSize = parseFloat(getComputedStyle(hope).fontSize);
      const finalGap = close.getBoundingClientRect().left - open.getBoundingClientRect().right;
      const collapsedGap = 0.3 * fontSize; // "( )" sits this far apart
      const inward = Math.max((finalGap - collapsedGap) / 2, 0);
      const fall = hope.getBoundingClientRect().bottom + 48; // clear of the top edge
      setGeometry({ inward, fall });
    };
    const timeout = window.setTimeout(measure, 1500); // never wait forever for the font
    (document.fonts?.ready ?? Promise.resolve()).then(() => {
      window.clearTimeout(timeout);
      measure();
    });
    return () => {
      cancelled = true;
      window.clearTimeout(timeout);
    };
  }, []);

  // 2. Play the timeline.
  useEffect(() => {
    if (!geometry) return;
    const { inward, fall } = geometry;
    const animations: Animation[] = [];
    const play = (el: Element | null, keyframes: Keyframe[], options: KeyframeAnimationOptions) => {
      if (el) animations.push(el.animate(keyframes, options));
    };

    // Sequence 1: left-to-right mask reveal.
    play(welcomeRef.current, [{ clipPath: CLOSED_LTR }, { clipPath: OPEN }], {
      duration: TIMING.welcomeDur,
      delay: TIMING.welcomeDelay,
      easing: EASE_REVEAL,
      fill: "both",
    });

    // Sequence 2: the pair falls from above the screen, then lands with a squash and rebound.
    play(
      hopeRef.current,
      [
        { transform: `translateY(${-fall}px)`, opacity: 1 },
        { transform: "translateY(0)", opacity: 1 },
      ],
      { duration: TIMING.dropDur, delay: TIMING.dropAt, easing: EASE_FALL, fill: "both" },
    );
    const landedAt = TIMING.dropAt + TIMING.dropDur;
    play(
      impactRef.current,
      [
        { transform: "translateY(0) scale(1.1, 0.8)", offset: 0 },
        { transform: "translateY(-9px) scale(0.98, 1.03)", offset: 0.38 },
        { transform: "translateY(0) scale(1.02, 0.97)", offset: 0.7 },
        { transform: "translateY(0) scale(1, 1)", offset: 1 },
      ],
      { duration: TIMING.impactDur, delay: landedAt, easing: EASE_IMPACT, fill: "forwards" },
    );

    // Sequence 3: parentheses move apart while the text is uncovered from the centre, in lockstep.
    const expandAt = landedAt + TIMING.impactDur - TIMING.expandOverlap;
    const expand = { duration: TIMING.expandDur, delay: expandAt, easing: EASE_PAREN, fill: "both" as const };
    play(openRef.current, [{ transform: `translateX(${inward}px)` }, { transform: "translateX(0)" }], expand);
    play(closeRef.current, [{ transform: `translateX(${-inward}px)` }, { transform: "translateX(0)" }], expand);
    play(textRef.current, [{ clipPath: CLOSED_CENTER }, { clipPath: OPEN }], expand);

    const timer = window.setTimeout(() => endRef.current(), expandAt + TIMING.expandDur + TIMING.hold);
    return () => {
      window.clearTimeout(timer);
      animations.forEach((a) => a.cancel());
    };
  }, [geometry]);

  return (
    <div className={styles.stage} role="img" aria-label={`${WELCOME}. (${HOPE})`}>
      <p ref={welcomeRef} className={`${styles.welcome} ${styles.hiddenLtr}`} aria-hidden="true">
        {WELCOME}
      </p>
      <div ref={hopeRef} className={styles.drop} aria-hidden="true">
        <div ref={impactRef} className={styles.impact}>
          {/* Initial (pre-animation) state: parentheses tucked inward, text fully clipped. */}
          <span ref={openRef} className={styles.paren} style={{ transform: `translateX(${geometry?.inward ?? 0}px)` }}>
            (
          </span>
          <span ref={textRef} className={`${styles.hope} ${styles.hiddenCenter}`}>
            {HOPE}
          </span>
          <span ref={closeRef} className={styles.paren} style={{ transform: `translateX(${-(geometry?.inward ?? 0)}px)` }}>
            )
          </span>
        </div>
      </div>
    </div>
  );
}

/** Reduced motion: no movement. The two lines simply appear, then the panel fades out. */
function ReducedSequence({ onSequenceEnd }: { onSequenceEnd: () => void }) {
  const welcomeRef = useRef<HTMLParagraphElement>(null);
  const hopeRef = useRef<HTMLDivElement>(null);
  const endRef = useRef(onSequenceEnd);
  useEffect(() => {
    endRef.current = onSequenceEnd;
  });

  useEffect(() => {
    const fade = (el: HTMLElement | null, delay: number) =>
      el?.animate({ opacity: [0, 1] }, { duration: 300, delay, easing: "ease-out", fill: "both" });
    const animations = [fade(welcomeRef.current, 0), fade(hopeRef.current, 700)];
    const timer = window.setTimeout(() => endRef.current(), 700 + 300 + 700);
    return () => {
      window.clearTimeout(timer);
      animations.forEach((a) => a?.cancel());
    };
  }, []);

  return (
    <div className={styles.stage} role="img" aria-label={`${WELCOME}. (${HOPE})`}>
      <p ref={welcomeRef} className={styles.welcome} style={{ opacity: 0 }} aria-hidden="true">
        {WELCOME}
      </p>
      <div ref={hopeRef} className={styles.drop} style={{ opacity: 0 }} aria-hidden="true">
        <div className={styles.impact}>
          <span className={styles.paren}>(</span>
          <span className={styles.hope}>{HOPE}</span>
          <span className={styles.paren}>)</span>
        </div>
      </div>
    </div>
  );
}
