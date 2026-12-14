import type { Project } from "@/lib/types";
import { cover, mediaIfPresent } from "@/content/media";
import { pruneBlocks } from "./blocks";

const m = (id: string, alt: string) => mediaIfPresent(`above-all/${id}`, alt);

export const aboveAll: Project = {
  slug: "above-all",
  title: "Above All",
  status: "published",
  layout: "default",
  category: "Branding",
  year: 2027,
  favorite: true,
  tags: [],
  description: {
    professional:
      "Above All is a conceptual world tour identity for Korean musician Liunicorn, inspired by the message of his music: “Above All Else, It Must Be Love.”\n\n" +
      "The project translates themes of love, faith, and connection into a cohesive visual experience. Drawing inspiration from nature, the identity uses organic forms, colors, and atmospheric imagery to reflect the emotional qualities of his music.\n\n" +
      "The visual system extends across concert posters, stage design, merchandise, and a promotional website, creating a unified experience that connects the artist, his music, and the audience.",
    myLanguage:
      "Above All is a conceptual world tour project for Korean musician Liunicorn, inspired by his music and the message of his new song called \"Above All Else, It Must Be Love.\"\n\n" +
      "I wanted to create a concert experience that reflects the themes of love, faith, and connection in his music. I used colors inspired by the earth, along with organic shapes and natural elements, to create a visual identity that extends across posters, merchandise, and an album cover.\n\n" +
      "Through these elements, I wanted to create an experience that feels connected to his music while bringing the audience closer to the artist.",
  },
  cover: cover("above-all", "above-all/tabloid-1", "Blue and yellow Above All world tour poster on black"),
  blocks: pruneBlocks([
    { type: "image", size: "full", image: m("slide-16-9-24", "Liunicorn wordmark in Latin and Hangul, yellow on black") },
    { type: "image", size: "inset", image: m("tabloid-1", "Blue and yellow Above All world tour poster") },
    { type: "image", size: "inset", image: m("image-2", "Tufted heart-shaped rug reading Above All") },
    { type: "image", size: "full", image: m("album-cover-1", "Vinyl record sleeve with a yellow heart on blue, front and back") },
    { type: "image", size: "full", image: m("week-02-2", "Blue and black tour sweatshirts, front and back") },
    { type: "image", size: "full", image: m("week-02", "Die-cut stickers of the wordmark, a log, a campfire and a heart") },
  ]),
};
