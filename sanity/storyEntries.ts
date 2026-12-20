// The story page looks some entries up by their `name` key. This maps each
// key to a clear title for the Studio and says where it appears on the site.
// The keys themselves must not change: the site depends on them.

export type StoryEntry = { title: string; where: string };

export const STORY_ENTRIES: Record<string, StoryEntry> = {
  indexDark: {
    title: "Hero · Dark mode",
    where: "The full-screen photo and looping video at the top of the story page, in dark mode.",
  },
  indexLight: {
    title: "Hero · Light mode",
    where: "The full-screen photo and looping video at the top of the story page, in light mode.",
  },
  section1En: {
    title: "Title art · English",
    where: "The “My Story” title artwork over the hero, on the English page.",
  },
  section1Ar: {
    title: "Title art · Arabic",
    where: "The title artwork over the hero, on the Arabic page.",
  },
  "section1Body-en": {
    title: "Introduction · English",
    where: "Heading and text of the Introduction section, on the English page.",
  },
  "section1Body-ar": {
    title: "Introduction · Arabic",
    where: "Heading and text of the Introduction section, on the Arabic page.",
  },
  "section1BodyImage-1-dark": {
    title: "Introduction artwork · Dark mode",
    where: "The background of the Introduction and Education screen in dark mode, shown when no dark-mode video is uploaded (Site settings) and while it loads.",
  },
  "section1BodyImage-1-light": {
    title: "Introduction artwork · Light mode",
    where: "The background of the Introduction and Education screen in light mode, shown when no light-mode video is uploaded (Site settings) and while it loads.",
  },
  "section3BodyImage-1-dark": {
    title: "Skills background · Dark mode",
    where: "The background behind the Technical skills section, in dark mode.",
  },
  "section3BodyImage-1-light": {
    title: "Skills background · Light mode",
    where: "The background behind the Technical skills section, in light mode.",
  },
};

export const HERO_KEYS = ["indexDark", "indexLight", "section1En", "section1Ar"];
export const INTRO_KEYS = [
  "section1Body-en",
  "section1Body-ar",
  "section1BodyImage-1-dark",
  "section1BodyImage-1-light",
];
export const SKILLS_BACKGROUND_KEYS = ["section3BodyImage-1-dark", "section3BodyImage-1-light"];

// `header` of a skill card decides which group of the Technical skills
// section it appears in. Values are what the site matches on.
export const SKILL_CATEGORIES = [
  { title: "Frontend development", value: "frontend" },
  { title: "Data analysis / science", value: "Data" },
  { title: "Other skills", value: "Other" },
];

export const skillCategoryLabel = (value?: string) =>
  SKILL_CATEGORIES.find((category) => category.value === value)?.title;

type EntryDocument = { type?: string; name?: string } | undefined;

export const isKnownEntry = (name?: unknown) =>
  typeof name === "string" && name in STORY_ENTRIES;

export const isIntroText = (doc: EntryDocument) =>
  doc?.type === "content" && String(doc?.name ?? "").startsWith("section1Body");

export const isSkillCard = (doc: EntryDocument) =>
  doc?.type === "content" && !isIntroText(doc);
