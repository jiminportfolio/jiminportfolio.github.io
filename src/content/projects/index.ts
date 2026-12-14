import type { Project } from "@/lib/types";
import { aboveAll } from "./above-all";
import { curva } from "./curva";
import { encore } from "./encore";
import { excusedMe } from "./excused-me";
import { iconography } from "./iconography";
import { ikeaRebrand } from "./ikea-rebrand";
import { layersNajeonchilgi } from "./layers-najeonchilgi-exhibition";
import { snailNewspaper } from "./snail-newspaper";

/**
 * All project records, one file per project. Only `status: "published"`
 * entries are shown; display order is decided in src/lib/projects.ts.
 */
export const projects: Project[] = [ikeaRebrand, layersNajeonchilgi, snailNewspaper, aboveAll, curva, encore, excusedMe, iconography];
