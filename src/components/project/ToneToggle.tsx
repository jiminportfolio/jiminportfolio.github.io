"use client";

import { useState } from "react";
import type { ProjectDescriptions } from "@/lib/types";
import { Text } from "@/components/ui/Typography";
import styles from "./ToneToggle.module.css";

/**
 * Switches the case-study copy between two stable, stored tones: a polished portfolio voice
 * ("professional") and a first-person voice ("( my language )"). Both strings are fixed content
 * (see the project's `description`), never generated on the fly. The active tone is bold; the
 * hovered button, active or not, is also bold. "professional" never has parentheses; "( my
 * language )" always keeps its literal, permanent parentheses (never added or removed).
 */
export function ToneToggle({ description }: { description: ProjectDescriptions }) {
  const [tone, setTone] = useState<"professional" | "myLanguage">("professional");

  return (
    <div>
      <div className={styles.controls} role="group" aria-label="Description tone">
        <button type="button" aria-pressed={tone === "professional"} className={tone === "professional" ? styles.active : undefined} onClick={() => setTone("professional")}>
          professional
        </button>
        <button type="button" aria-pressed={tone === "myLanguage"} className={tone === "myLanguage" ? styles.active : undefined} onClick={() => setTone("myLanguage")}>
          ( my language )
        </button>
      </div>
      <Text measure className={styles.copy}>
        {tone === "professional" ? description.professional : description.myLanguage}
      </Text>
    </div>
  );
}
