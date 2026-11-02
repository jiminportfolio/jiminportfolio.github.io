import type { AboutContent } from "@/lib/types";
import { projectMedia } from "@/content/media";

/** The first image in source-assets/about. Until there is one, the page shows no portrait. */
const portrait = projectMedia("about")[0]?.image;

export const about: AboutContent | null = {
  headline: "Jimin An",
  role: "Graphic Designer",
  location: "New York, NY",
  portrait: portrait && { ...portrait, alt: "Portrait of Jimin An" },
  sections: [
    {
      heading: "Profile",
      paragraphs: [
        "Graphic designer interested in exploring ideas through typography, visual systems, and experimentation across disciplines. Experienced in developing concept-driven identities and translating them into cohesive visual experiences across print and digital media.",
      ],
    },
    {
      heading: "Experience",
      entries: [
        { title: "Graphic Designer | The Verbs Project", details: ["May 2026 – Present"] },
        { title: "Freelance Graphic Designer | Asterisk Productions", details: ["Jul 2026 – Present"] },
        { title: "Graphic Design Intern | Howard County Public Schools, Print Services", details: ["Dec 2022 – May 2023"] },
      ],
    },
    {
      heading: "Education",
      entries: [
        {
          title: "School of Visual Arts (SVA)",
          details: ["Bachelor of Fine Arts in Design", "Sep 2023 – May 2027", "GPA: 3.89/4.00"],
        },
      ],
    },
  ],
};
