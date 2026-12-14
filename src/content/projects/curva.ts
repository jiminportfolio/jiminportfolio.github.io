import type { Project } from "@/lib/types";
import { cover, mediaIfPresent } from "@/content/media";
import { pruneBlocks } from "./blocks";

const m = (id: string, alt: string) => mediaIfPresent(`curva/${id}`, alt);

export const curva: Project = {
  slug: "curva",
  title: "Curva",
  status: "published",
  layout: "default",
  category: "Branding",
  year: 2026,
  favorite: true,
  tags: [],
  description: {
    professional:
      "Curva is a modular furniture brand built around the idea of flexibility, simplicity, and sustainability.\n\n" +
      "Designed with recycled materials and a glue-free assembly system, Curva explores how furniture can adapt to changing spaces and needs. Its modular structure allows individual components to connect and transform, encouraging a more flexible approach to everyday living.\n\n" +
      "The brand identity reflects these principles through a minimal yet playful visual language, emphasizing the relationship between form, function, and connection.",
    myLanguage:
      "Curva is a modular furniture brand focused on flexibility, simplicity, and sustainability. Since Curva is a furniture brand for people, I wanted to use an element of the human body as a visual identity.\n\n" +
      "My favorite part of this project is the business cards. On the front, you can see our little mascot making a \"C\" shape in a difficult pose, and if you flip it over, you can see him sitting comfortably with a cup of wine.\n\n" +
      "For the brand identity, I used simple but playful visuals to reflect the idea of flexibility and connection, creating a consistent relationship between the furniture and its visual identity.",
  },
  cover: cover(
    "curva",
    "curva/1",
    "Curva logo mark in orange over a curved chair",
    "Scattered Curva business cards with a seated figure holding a wine glass, on black",
  ),
  blocks: pruneBlocks([
    { type: "image", size: "full", image: m("frame", "Yellow Curva wordmark over a curved chair, with the colour palette below") },
    {
      type: "imageGrid",
      images: [
        m("1", "Curva logo mark in orange over a curved chair"),
        m("2", "Orange Curva poster of a small figure under a wooden table joint"),
        m("3", "Orange Curva poster of a small figure on a bent wood frame"),
        m("4", "Orange Curva poster of a small figure on a wall clock's hands"),
        m("5", "Orange Curva poster of a small figure on a wooden shelf"),
        m("6", "Orange Curva poster of a small figure on a curved chair"),
      ],
    },
    {
      type: "imagePair",
      images: [
        m("card-1", "Flat white Curva packaging dielines"),
        m("card-2", "Folded white Curva packaging on a pale surface"),
      ],
    },
    {
      type: "imagePair",
      images: [
        m("tag-1", "Black Curva hang tag beside a white product information card"),
        m("tag-2", "Black Curva hang tag resting on its information card"),
      ],
    },
    { type: "image", size: "full", image: m("frame-5", "Scattered Curva business cards with a seated figure holding a wine glass") },
    { type: "image", size: "full", image: m("frame-6", "Kraft packaging and step-by-step assembly instructions for The Soft Hugger") },
    { type: "image", size: "full", image: m("frame-7", "Curva label applied to a kraft shipping box") },
    {
      type: "imagePair",
      size: "inset",
      images: [
        m("instagram-1", "Phone showing the Curva Instagram profile grid"),
        m("instagram-2", "Phone showing a Curva Instagram post"),
      ],
    },
  ]),
};
