import type { PortableTextBlock } from "@portabletext/react";
import type { Language } from "@/lib/preferences";

type SanityImage = {
  image?: string;
  lqip?: string;
  dimensions?: { width: number; height: number };
};

export type Media = SanityImage & {
  _id: string;
  name: string;
  colorMode?: string;
  language?: string;
  video?: string;
};

export type Content = SanityImage & {
  _id: string;
  name: string;
  language?: string;
  header?: string;
  content?: PortableTextBlock[];
  /** Skill cards: hover text in the inventory (falls back to lib/skillLore). */
  description?: string;
  descriptionAr?: string;
  order?: number;
};

export type ColorImage = SanityImage & {
  _id: string;
  name: string;
  colorMode?: string;
};

export type Education = SanityImage & {
  _id: string;
  name: string;
  schoolName?: string;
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
  employment_status?: string;
  employment_period?: string;
  responsibilities?: PortableTextBlock[];
  language: Language;
  order?: number;
};

export type Project = SanityImage & {
  _id: string;
  projectTitle: string;
  description?: PortableTextBlock[];
  technologies?: { _key?: string; tech: string; color?: string }[];
  webLink?: string;
  language?: string;
};

/** Contact section backgrounds from Site settings (null if never saved). */
export type ContactSettings = {
  videoDark?: string | null;
  videoLight?: string | null;
} | null;

export type StoryPageData = {
  media: Media[];
  content: Content[];
  colorImages: ColorImage[];
  education: Education[];
  certificates: Certificate[];
  experience: Experience[];
  projects: Project[];
  contact?: ContactSettings;
};
