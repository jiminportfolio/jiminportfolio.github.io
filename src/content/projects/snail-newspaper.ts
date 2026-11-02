import type { Project } from "@/lib/types";
import { cover, mediaIfPresent } from "@/content/media";
import { pruneBlocks } from "./blocks";

const m = (id: string, alt: string) => mediaIfPresent(`snail-newspaper/${id}`, alt);

export const snailNewspaper: Project = {
  slug: "snail-newspaper",
  title: "Snail Newspaper",
  status: "published",
  layout: "default",
  category: "Editorial",
  favorite: true,
  year: 2026,
  tags: [],
  description: {
    professional:
      "Snail Newspaper is an editorial project exploring everything about snails through biology, culture, and art.\n\n" +
      "Translucent paper, layered imagery, and subtle references to snail trails create a tactile reading experience that reflects the slowness of snails.\n\n" +
      "Through experimental layouts and material choices, the project transforms an ordinary newspaper into an exploration of slowness, curiosity, and observation.",
    myLanguage:
      "This is one of my favorite projects because I like snails. I remember going outside every time it rained as a child to bring them home to feed them, so they feel like childhood friends to me.\n\n" +
      "So I tried to explore snails from different perspectives, including biology, culture, and art. Since snails are known for moving slowly, I wanted to bring that idea into the reading experience and encourage people to take their time with the newspaper.\n\n" +
      "I experimented with different layouts, translucent paper, and details inspired by snail trails to make the newspaper itself reflect the characteristics of snails, not just through the content but also through the way people interact with it.",
  },
  cover: cover(
    "snail-newspaper",
    "snail-newspaper/mg-6816",
    "Close view of a printed newspaper with large black type and a snail beside it",
    "Open newspaper spread with the headline WHY SNAILS? and a large black snail illustration",
  ),
  blocks: pruneBlocks([
    // Hero: every spread together
    { type: "image", size: "full", image: m("overview", "All newspaper spreads laid out together on black") },

    // Cover
    { type: "image", size: "full", image: m("mg-6816", "Close view of the newspaper cover with large black type and a snail beside it") },
    {
      type: "imagePair",
      images: [
        m("mg-6731", "Folded printed newspaper on a black surface"),
        m("pg1", "Front page of the newspaper on black"),
      ],
    },

    // Spreads
    { type: "image", size: "full", image: m("mg-6796", "Hand lifting a transparent sheet over a spread on shell anatomy") },
    {
      type: "imagePair",
      images: [
        m("pg2", "Spread headed Why Snails with a large black snail"),
        m("pg3", "Spread headed Snails Around the World"),
      ],
    },
    { type: "image", size: "full", image: m("pg4", "Spread with a black world map and shell illustrations") },
    {
      type: "imagePair",
      images: [
        m("pg5", "Spread on what makes shells different, with shell photographs"),
        m("pg6", "Spread headed Inside the Snail"),
      ],
    },
    {
      type: "imagePair",
      images: [
        m("pg7", "Spread headed Snails in Space"),
        m("pg8", "Spread headed The Snail in Culture"),
      ],
    },
    {
      type: "imagePair",
      images: [
        m("pg9", "Spread with paintings featuring snails"),
        m("pg10", "Spread headed Snail and Science"),
      ],
    },

    // Closing pages
    {
      type: "imagePair",
      images: [
        m("pg11", "Spread with illustrated snails and body text"),
        m("pg12", "Back page of the newspaper with a dotted spiral"),
      ],
    },
  ]),
};
