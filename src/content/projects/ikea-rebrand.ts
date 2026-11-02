import type { Project } from "@/lib/types";
import { cover, mediaIfPresent } from "@/content/media";
import { pruneBlocks } from "./blocks";

const m = (id: string, alt: string) => mediaIfPresent(`ikea-rebrand/${id}`, alt);

export const ikeaRebrand: Project = {
  slug: "ikea-rebrand",
  title: "IKEA Rebrand",
  status: "published",
  layout: "default",
  category: "Branding",
  year: 2026,
  tags: [],
  description: {
    professional:
      "IKEA rebrand is a conceptual brand extension that reimagines IKEA's identity beyond furniture, introducing a fragrance collection designed to complete the atmosphere of a home.\n\n" +
      "Inspired by IKEA's modular design philosophy, the project explores how scent can become part of everyday living. The visual identity combines IKEA's recognizable design language with a distinct new expression, using typography, color, and form to communicate different fragrances.\n\n" +
      "The system extends across fragrance products, packaging, and catalogs, creating a cohesive sensory experience that connects furniture, space, and scent.",
    myLanguage:
      "This is a conceptual brand extension of IKEA that introduces a new fragrance collection for the home. I wanted to explore how IKEA could expand beyond furniture because one of the important elements that complete a home is its scent.\n\n" +
      "Since IKEA is known for its simple and functional designs, I brought those same qualities into the new brand. I created a visual identity using typography, colors, and shapes to represent different scents, and applied the system to packaging, products, and catalogs to create a consistent experience across the collection.",
  },
  cover: cover(
    "ikea-rebrand",
    "ikea-rebrand/mg-6842",
    "Printed cards fanned out on a light surface",
    "Warm sunlight through a doorway with a dark card reading IKEA: døft",
  ),
  blocks: pruneBlocks([
    // Hero
    { type: "image", size: "full", image: m("mg-6842", "Printed scent cards fanned out on a light surface") },

    // Line posters
    {
      type: "imageGrid",
      images: [
        m("line-poster-21", "Poster with the IKEA: døft mark on a corduroy sofa arm"),
        m("line-poster-22", "Poster with a glass dropper releasing amber liquid"),
        m("line-poster-23", "Poster with amber liquid running over skin"),
      ],
    },

    // Feature
    { type: "image", size: "full", image: m("mg-6838", "Scent cards scattered close together") },

    // Printed cards, photographed
    {
      type: "imagePair",
      images: [
        m("card-front", "Printed card with a glass dropper releasing a drop of amber liquid against a grey background"),
        m("card-back", "Back of a printed card with a green plant photograph and a list of notes"),
      ],
    },

    // Fragrance posters
    {
      type: "imageGrid",
      images: [
        m("spec-poster-02", "Skog fragrance poster with green leaves"),
        m("spec-poster-03", "Ren fragrance poster with a mountain landscape"),
        m("spec-poster-04", "Lugn fragrance poster with soft curtain light"),
      ],
    },
    {
      type: "imageGrid",
      images: [
        m("spec-poster-05", "Varm fragrance poster with a sunset gradient"),
        m("spec-poster-06", "Frisk fragrance poster with sunlight through a window"),
        m("spec-poster-07", "Linne fragrance poster with creased fabric"),
      ],
    },

    // Label silhouettes
    {
      type: "imageGrid",
      images: [
        m("label-08", "Black bottle silhouette over green leaves"),
        m("label-09", "Black tag silhouette over a forest view"),
        m("label-10", "Black pump bottle silhouette over soft curtains"),
        m("label-11", "Black bottle silhouette over a sunset gradient"),
        m("label-13", "Black pump bottle silhouette over creased fabric"),
        m("label-01", "Black tag silhouette over sunlight through a window"),
      ],
    },

    // Packaging and product
    { type: "image", size: "full", image: m("shampoo-set", "Conditioner, shampoo and bodywash bottles in a row") },
    {
      type: "imagePair",
      images: [
        m("box", "Kraft shipping box printed with IKEA: døft"),
        m("pouch", "Kraft refill pouch beside a small card"),
      ],
    },
    { type: "image", size: "inset", image: m("bottles", "Three glass dropper bottles lying stacked on a light surface") },

    // Social
    {
      type: "imagePair",
      size: "inset",
      images: [
        m("social-gallery", "Phone showing the ikea_doft profile grid"),
        m("social-post", "Phone showing an ikea_doft post"),
      ],
    },
  ]),
};
