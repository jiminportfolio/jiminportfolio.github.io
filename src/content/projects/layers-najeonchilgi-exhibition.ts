import type { Project } from "@/lib/types";
import { cover, mediaIfPresent } from "@/content/media";
import { pruneBlocks } from "./blocks";

const m = (id: string, alt: string) => mediaIfPresent(`layers-najeonchilgi-exhibition/${id}`, alt);

export const layersNajeonchilgi: Project = {
  slug: "layers-najeonchilgi-exhibition",
  title: "Layers",
  status: "published",
  layout: "default",
  category: "Branding",
  year: 2026,
  tags: [],
  description: {
    professional:
      "Layers is a visual identity for a cultural event celebrating Najeonchilgi, the traditional Korean craft of mother-of-pearl inlay.\n\n" +
      "Inspired by the way pearls form through layers building up over time, the identity explores the ideas of accumulation, connection, and transformation. These concepts are translated into connected letters, overlapping elements, and organic shapes derived from the logo itself.\n\n" +
      "The visual system extends across posters, tickets, and event materials, bringing a contemporary perspective to traditional craftsmanship while maintaining a cohesive identity.",
    myLanguage:
      "Layers is a brand identity project where we were allowed to choose a cultural subject. So I decided to create an event featuring Korea's traditional craft, Najeonchilgi.\n\n" +
      "During the research, I found that organic pigments secreted by mollusks combine with fine structural layering to create a colorful, shimmering surface of mother-of-pearl. So I created a logo with connected letters, overlapping tickets, and organic shapes made from different parts of the logo.\n\n" +
      "By using these elements throughout the project, I wanted to create a visual system where everything feels connected.",
  },
  cover: cover(
    "layers-najeonchilgi-exhibition",
    "layers-najeonchilgi-exhibition/mg-6857",
    "Stack of printed tickets on a black surface",
    "Mother-of-pearl texture with the word Layers",
  ),
  blocks: pruneBlocks([
    // Hero
    { type: "image", size: "full", image: m("mg-6866", "Overlapping printed tickets in black, white and pearl tones") },

    // Tickets
    {
      type: "imagePair",
      images: [
        m("mg-6857", "Stack of printed tickets on a black surface"),
        m("mg-6860", "Printed ticket lying at an angle on a black surface"),
      ],
    },
    { type: "image", size: "full", image: m("mg-6850", "Small stack of printed tickets on a black surface") },
    { type: "image", size: "full", image: m("flat-tickets", "Six ticket designs laid out flat on black") },

    // Posters
    {
      type: "imagePair",
      images: [
        m("poster-a", "White poster with large black organic shapes and the Layers wordmark"),
        m("poster-b", "White poster with a black arch shape and the Layers wordmark"),
      ],
    },

    // Folded program
    { type: "image", size: "full", image: m("flat-program", "Program leaflet shown open, both sides, on black") },
    { type: "image", size: "inset", image: m("mg-6867", "White folded booklet on a black surface") },
    {
      type: "imagePair",
      images: [
        m("mg-6869", "Accordion-folded program partly opened"),
        m("mg-6870", "Accordion-folded program stretched into a zigzag"),
      ],
    },
    { type: "image", size: "full", image: m("mg-6876", "Hand holding the opened program") },

    // Social
    {
      type: "imagePair",
      size: "inset",
      images: [
        m("social-gallery", "Phone showing the layers profile grid"),
        m("social-post", "Phone showing a layers post"),
      ],
    },
  ]),
};
