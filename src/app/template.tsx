import type { ReactNode } from "react";

/** Re-mounts on every navigation, which replays the entrance animation. */
export default function Template({ children }: { children: ReactNode }) {
  return <div className="enter">{children}</div>;
}
