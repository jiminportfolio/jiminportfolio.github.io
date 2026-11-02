import type { ComponentType } from "react";
import type { Project, ProjectLayoutId } from "@/lib/types";
import { DefaultLayout } from "./DefaultLayout";

/**
 * Maps a project's `layout` id to the component that renders its page.
 * Typed as a full Record, so adding an id to `ProjectLayoutId` without
 * registering a component here is a compile error.
 */
export const projectLayouts: Record<ProjectLayoutId, ComponentType<{ project: Project }>> = {
  default: DefaultLayout,
};
