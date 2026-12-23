import type { PortableTextBlock } from "@portabletext/react";
import type { Language } from "@/lib/preferences";

// The story page's content, already in the page's language (see
// sanity/lib/queries.ts and fetch.ts).

export type SanityImage = {
  image?: string | null;
  lqip?: string | null;
  dimensions?: { width: number; height: number } | null;
};

/** The same picture for dark and light mode. */
export type ThemedImages = {
  dark?: SanityImage | null;
  light?: SanityImage | null;
};

/** Hero for one theme: the cut-out photo over a looping video. */
export type HeroScene = SanityImage & { video?: string | null };

export type Hero = {
  dark?: HeroScene | null;
  light?: HeroScene | null;
  /** The "My Story" title artwork for this language. */
  titleArt?: SanityImage | null;
} | null;

export type Intro = {
  heading?: string | null;
  body?: PortableTextBlock[] | null;
  /** Background while the video loads, or when there is none. */
  artwork?: ThemedImages | null;
  videoDark?: string | null;
  videoLight?: string | null;
} | null;

export type Skill = SanityImage & {
  _id: string;
  name: string;
  /** Category key: frontend, Data or Other. */
  header?: string;
  /** Hover text in the inventory (falls back to lib/skillLore). */
  description?: string | null;
};

export type Education = SanityImage & {
  _id: string;
  name: string;
  schoolName?: string;
  /** "March 2023" / "مارس 2023". */
  graduateDate?: string;
  graduateLocation?: string;
};

export type Certificate = SanityImage & {
  _id: string;
  name: string;
};

export type Experience = {
  _id: string;
  jobTitle: string;
  company: string;
  country?: string;
  /** "Full-time" / "دوام كامل". */
  employment_status?: string;
  /** "September 2024 – Present" / "سبتمبر 2024 – حتى الآن". */
  employment_period?: string;
  responsibilities?: PortableTextBlock[];
  language: Language;
};

export type Project = SanityImage & {
  _id: string;
  projectTitle: string;
  description?: PortableTextBlock[];
  /** Picked skills and tools (null where a reference is unpublished). */
  stack?: ({ _id: string; name?: string; tagColor?: string } | null)[] | null;
  /** Typed-in tags from before the stack picker; used while stack is empty. */
  technologies?: { _key?: string; tech: string; color?: string }[];
  webLink?: string;
  language?: string;
};

/** Contact section backgrounds (null if never saved). */
export type ContactSettings = {
  videoDark?: string | null;
  videoLight?: string | null;
} | null;

export type StoryPageData = {
  hero: Hero;
  intro: Intro;
  education: Education[];
  skills: Skill[];
  skillsBackground: ThemedImages | null;
  experience: Experience[];
  certificates: Certificate[];
  projects: Project[];
  contact: ContactSettings;
};
