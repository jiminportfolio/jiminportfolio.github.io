/**
 * Content model for the portfolio.
 *
 * These types describe *data only*. Nothing here knows about React or styling,
 * so the same shapes can later be fed from a database without touching the UI.
 */

export type MediaImage = {
  /** Path under /public (e.g. "/media/my-project/cover.jpg"). */
  src: string;
  alt: string;
  width: number;
  height: number;
};

export type MediaVideo = {
  src: string;
  /** Optional poster image path. */
  poster?: string;
  /** Accessible description of the video. */
  label: string;
  width: number;
  height: number;
};

/** A project page is an ordered list of blocks; layouts decide how to arrange them. */
/**
 * How a single image (or a whole image group) sits on the project's 6-column media grid.
 * Every size preserves each image's natural aspect ratio.
 * - full:  the full 6 columns
 * - wide:  currently the same as full (6 columns don't divide evenly into a centered "wide"
 *          measure); kept as a distinct value for a future layout that can use it
 * - inset: a narrower, centered column
 */
export type ImageSize = "full" | "wide" | "inset";

/**
 * "light" places the block on a full-width white band instead of the page's black background.
 * Consecutive light blocks share one band.
 */
export type BlockSurface = "light";

export type ProjectBlock = { surface?: BlockSurface } & (
  | { type: "text"; body: string }
  | { type: "image"; image: MediaImage; size?: ImageSize; caption?: string }
  /** `align: "center"` lines the two images up on their middles instead of their tops. */
  | { type: "imagePair"; images: [MediaImage, MediaImage]; size?: ImageSize; caption?: string; align?: "center" }
  | { type: "imageGrid"; images: MediaImage[]; size?: ImageSize; caption?: string }
  /** `loop`: plays muted on repeat with no controls, like a GIF (still, with controls, for reduced motion). */
  | { type: "video"; video: MediaVideo; size?: ImageSize; caption?: string; loop?: boolean }
);

/**
 * Identifiers of the available project page layouts.
 * Add a new id here and register a component in
 * `src/components/project-layouts/index.ts` (the compiler enforces both).
 */
export type ProjectLayoutId = "default";

/** Only "published" projects are ever shown by the public site. */
export type ProjectStatus = "draft" | "published";

/**
 * The case-study copy, in two stable, stored tones (never generated on the fly): a polished
 * portfolio voice and a first-person "my language" voice.
 */
export type ProjectDescriptions = { professional: string; myLanguage: string };

export type Project = {
  slug: string;
  title: string;
  status: ProjectStatus;
  layout: ProjectLayoutId;
  /** Discipline shown next to the year (e.g. "Identity"). Free text. */
  category?: string;
  /**
   * Set `favorite: true` to include this project in "My Favorites".
   * Omitted (or false) means not a favorite. Never set automatically.
   */
  favorite?: boolean;
  summary?: string;
  year?: number;
  role?: string;
  client?: string;
  tags: string[];
  cover?: MediaImage;
  /** Optional; a project without it shows no tone-toggle control. */
  description?: ProjectDescriptions;
  blocks: ProjectBlock[];
};

export type NavItem = { label: string; href: string };

export type SiteConfig = {
  name: string;
  /** Short professional descriptor shown next to the name. */
  role: string;
  /** Used as the default meta description. Left empty until provided. */
  description: string;
  nav: NavItem[];
};

export type AboutEntry = { title: string; details: string[] };

export type AboutSection = {
  heading: string;
  paragraphs?: string[];
  entries?: AboutEntry[];
};

/** `null` means "not provided yet"; pages render a neutral placeholder. */
export type AboutContent = {
  headline?: string;
  role?: string;
  location?: string;
  sections: AboutSection[];
  portrait?: MediaImage;
};

export type ContactLink = { label: string; href: string };

export type ContactContent = {
  email?: string;
  links: ContactLink[];
  note?: string;
};

/** The fields a project card needs (kept small: this data is sent to the browser). */
export type ProjectCardData = Pick<Project, "slug" | "title" | "category" | "year" | "cover" | "favorite">;
